// Demo dataset for CampusCart: users, friendships and listings with real photos.
//
//   node seed_demo.js           create or refresh the demo data (safe to re-run)
//   node seed_demo.js --reset   delete every demo user (their listings, images and
//                               friendships cascade) and the demo image files
//
// Inside Docker:  docker compose exec backend node seed_demo.js
// Demo accounts:  <username>@demo.campuscart.test / Demo1234
//
// Demo users are recognised only by their email domain, so real accounts are never touched.

require("dotenv").config();
const fs = require("node:fs/promises");
const path = require("node:path");
const bcrypt = require("bcrypt");
const { fromFile } = require("file-type");
const prisma = require("./src/config/prisma");

const DEMO_DOMAIN = "demo.campuscart.test";
const DEMO_PASSWORD = "Demo1234";
const IMAGES_DIR = path.join(__dirname, "seed", "demo-images");
const UPLOADS_DIR = path.join(__dirname, "uploads");
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const users = require("./seed/demo-users.json");
const friendships = require("./seed/demo-friendships.json");
const products = require("./seed/demo-products.json");

const emailOf = (user) => `${user.username}@${DEMO_DOMAIN}`;

// lastSeenAt for each presence state ("online" only lasts 64 s, so re-run just before a demo)
const lastSeenFor = (presence) => {
  const now = Date.now();
  if (presence === "online") return new Date(now);
  if (presence === "recent") return new Date(now - 25 * 60 * 1000);
  if (presence === "days") return new Date(now - 3 * 24 * 60 * 60 * 1000);
  return null;
};

// Copy a demo image into uploads/ (once) and return its public URL
const publishImage = async (fileName) => {
  const source = path.join(IMAGES_DIR, fileName);
  const type = await fromFile(source);
  if (!type || !ALLOWED_TYPES.includes(type.mime)) {
    throw new Error(`${fileName} is not a valid JPEG/PNG/WebP image`);
  }
  const target = path.join(UPLOADS_DIR, `demo-${fileName}`);
  try {
    await fs.access(target);
  } catch {
    await fs.copyFile(source, target);
  }
  return `/uploads/demo-${fileName}`;
};

const reset = async () => {
  const demoUsers = await prisma.user.findMany({
    where: { email: { endsWith: `@${DEMO_DOMAIN}` } },
    select: { id: true },
  });
  const ids = demoUsers.map((user) => user.id);
  await prisma.gdprRequest.deleteMany({ where: { userId: { in: ids } } });
  await prisma.deleteToken.deleteMany({ where: { userId: { in: ids } } });
  const deleted = await prisma.user.deleteMany({ where: { id: { in: ids } } });

  let files = 0;
  for (const name of await fs.readdir(UPLOADS_DIR)) {
    if (name.startsWith("demo-")) {
      await fs.unlink(path.join(UPLOADS_DIR, name));
      files++;
    }
  }
  console.log(`Removed ${deleted.count} demo users (with their listings and friendships) and ${files} demo images.`);
};

const seed = async () => {
  await fs.mkdir(UPLOADS_DIR, { recursive: true });

  // 1. Users: created once, profile and presence refreshed on every run
  const idByKey = {};
  for (const user of users) {
    const email = emailOf(user);
    const profile = {
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      campus: user.campus,
      bio: user.bio,
      avatarUrl: await publishImage(user.avatar),
      lastSeenAt: lastSeenFor(user.presence),
    };
    const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    const saved = existing
      ? await prisma.user.update({ where: { email }, data: profile })
      : await prisma.user.create({
          data: {
            ...profile,
            email,
            username: user.username,
            passwordHash: await bcrypt.hash(DEMO_PASSWORD, 10),
            gdprConsentAt: new Date(),
          },
        });
    idByKey[user.key] = saved.id;
  }

  // 2. Friendships: only created when the pair has no row yet (in either direction)
  let newFriendships = 0;
  for (const [from, to, status] of friendships) {
    const requesterId = idByKey[from];
    const addresseeId = idByKey[to];
    const existing = await prisma.friendship.findFirst({
      where: {
        OR: [
          { requesterId, addresseeId },
          { requesterId: addresseeId, addresseeId: requesterId },
        ],
      },
    });
    if (!existing) {
      await prisma.friendship.create({ data: { requesterId, addresseeId, status } });
      newFriendships++;
    }
  }

  // 3. Listings: one per (seller, title); newest first in the order of the data file
  const categories = await prisma.category.findMany();
  const categoryId = Object.fromEntries(categories.map((c) => [c.name, c.id]));
  let newProducts = 0;
  for (const [index, product] of products.entries()) {
    const sellerId = idByKey[product.seller];
    const seller = users.find((user) => user.key === product.seller);
    if (!categoryId[product.category]) {
      throw new Error(`Unknown category "${product.category}" (run add_category.js first)`);
    }
    const imageUrls = [];
    for (const image of product.images) imageUrls.push(await publishImage(image));

    const existing = await prisma.product.findFirst({
      where: { sellerId, title: product.title },
      include: { images: true },
    });
    if (existing) {
      if (existing.images.length === 0) {
        await prisma.productImage.createMany({
          data: imageUrls.map((url) => ({ productId: existing.id, url })),
        });
      }
      continue;
    }
    await prisma.product.create({
      data: {
        sellerId,
        categoryId: categoryId[product.category],
        title: product.title,
        description: product.description,
        price: product.price,
        location: product.location || seller.campus,
        createdAt: new Date(Date.now() - index * 3 * 60 * 60 * 1000),
        images: { create: imageUrls.map((url) => ({ url })) },
      },
    });
    newProducts++;
  }

  const demoWhere = { email: { endsWith: `@${DEMO_DOMAIN}` } };
  const counts = {
    users: await prisma.user.count({ where: demoWhere }),
    friendships: await prisma.friendship.count({ where: { requester: demoWhere } }),
    products: await prisma.product.count({ where: { seller: demoWhere } }),
    images: await prisma.productImage.count({ where: { product: { seller: demoWhere } } }),
  };
  console.log(`Demo data ready (new this run: ${newFriendships} friendships, ${newProducts} listings).`);
  console.log(`Totals: ${counts.users} users, ${counts.friendships} friendships, ${counts.products} listings, ${counts.images} listing images.`);
  console.log(`Log in with any demo account, e.g. ${emailOf(users[0])} / ${DEMO_PASSWORD}`);
};

(process.argv.includes("--reset") ? reset() : seed())
  .catch((error) => {
    console.error("Demo seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
