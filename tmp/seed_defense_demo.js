// CampusCart demo + defense dataset: the only demo seed script.
//
//   20 demo students (backend/seed/demo-users.json, <username>@demo.campuscart.test / Demo1234)
//   their friendships (backend/seed/demo-friendships.json)
//   100 listings with real photos (backend/seed/demo-products.json)
//   + the defense account test@gmail.com / Abdelali-2025 with accepted (some online) friends,
//     incoming and outgoing pending requests, and its own listings.
//
//   node seed_defense_demo.js                 create the data, or restore it to the demo state
//   node seed_defense_demo.js --keep-online   then keep the "online" users online (Ctrl+C to stop)
//   node seed_defense_demo.js --reset         remove everything this script created
//
// It runs inside the backend container (the database host "db" only resolves there):
//   make demo | make demo-online | make demo-reset
// The makefile copies this file into the container and sets BACKEND_DIR=/app.
//
// Re-running is safe: users are refreshed, every friendship is put back to its demo state
// (so accept/decline can be demoed again), and listings are created once and kept with their
// demo seller. "Online" lasts 64 s (PRESENCE_TIMEOUT_MS) unless --keep-online is running,
// which refreshes it every 30 s like a real heartbeat.

const path = require("node:path");
const fs = require("node:fs/promises");
const { createRequire } = require("node:module");

const BACKEND = process.env.BACKEND_DIR || path.resolve(__dirname, "..", "backend");
const backendRequire = createRequire(path.join(BACKEND, "package.json"));
backendRequire("dotenv").config({ path: path.join(BACKEND, ".env"), quiet: true });

const bcrypt = backendRequire("bcrypt");
const { fromFile } = backendRequire("file-type");
const prisma = backendRequire("./src/config/prisma");

const SEED_DIR = path.join(BACKEND, "seed");
const IMAGES_DIR = path.join(SEED_DIR, "demo-images");
const UPLOADS_DIR = path.join(BACKEND, "uploads");
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // same limit as middleware/upload.js
const DEMO_DOMAIN = "demo.campuscart.test";
const DEMO_PASSWORD = "Demo1234";

const MAIN = {
  key: "me",
  email: "test@gmail.com",
  password: "campusCart123",
  username: "asaidi",
  firstName: "Abdelali",
  lastName: "Saidi",
  phone: "0662418395",
  campus: "RABAT",
  avatar: "avatar-tnaciri.jpg",
  presence: "online",
};

// [requester, addressee, status]: direction decides incoming vs outgoing for test@gmail.com
const MAIN_FRIENDSHIPS = [
  ["me", "u01", "ACCEPTED"],
  ["u02", "me", "ACCEPTED"],
  ["me", "u07", "ACCEPTED"],
  ["u11", "me", "ACCEPTED"],
  ["me", "u12", "ACCEPTED"],
  ["u16", "me", "ACCEPTED"],
  ["u17", "me", "ACCEPTED"],
  ["u04", "me", "PENDING"], // incoming
  ["u09", "me", "PENDING"], // incoming
  ["u14", "me", "PENDING"], // incoming
  ["me", "u06", "PENDING"], // outgoing
  ["me", "u19", "PENDING"], // outgoing
];

// Listings (by title in demo-products.json) given to another seller than the data file says,
// so the defense account and its friends have listings of their own
const SELLER_OVERRIDES = {
  "Programming & CS books shelf clear-out": "u01",
  "MacBook Pro 13\" (2012) - 8GB RAM, SSD": "u01",
  "C Pocket Reference + PHP/Python cookbooks": "me",
  "24\" monitor 1080p with HDMI": "me",
  "Calculus + General Chemistry textbooks (bundle)": "u02",
  "iPhone 13 - 128GB, pink": "u04",
  "Grey zip hoodie - size M": "u04",
  "Manga collection - 15 volumes": "u07",
  "Levi's jeans - W32 L32": "u09",
  "New Balance running shoes (EU 42)": "u09",
  "Nike Air Force 1 Low - white (EU 42)": "u06",
  "60% mechanical keyboard - blue keycaps": "u12",
  "True wireless earbuds + charging case": "u11",
  "ASICS Gel running shoes (EU 39)": "u11",
  "Samsung Galaxy Note10 / Note10+ / Note10 Lite": "u14",
  "iPad mini + Bluetooth keyboard": "u14",
  "Over-ear headphones - black & red": "u16",
  "Xiaomi 12S Ultra - 256GB": "u17",
  "Hand-knitted beanie": "u17",
  "Black leather jacket - size L": "u19",
};

const lastSeenFor = (presence) => {
  const now = Date.now();
  if (presence === "online") return new Date(now);
  if (presence === "recent") return new Date(now - 25 * 60 * 1000);
  if (presence === "days") return new Date(now - 3 * 24 * 60 * 60 * 1000);
  return null;
};

const loadJson = async (name) => JSON.parse(await fs.readFile(path.join(SEED_DIR, name), "utf8"));

// Copy a demo photo into uploads/ after checking its real type and size; return its public URL
const publishImage = async (fileName) => {
  const source = path.join(IMAGES_DIR, fileName);
  const { size } = await fs.stat(source);
  const type = await fromFile(source);
  if (!type || !ALLOWED_TYPES.includes(type.mime) || size > MAX_IMAGE_BYTES) {
    throw new Error(`${fileName} is not a valid JPEG/PNG/WebP under 5 MB`);
  }
  const target = path.join(UPLOADS_DIR, `demo-${fileName}`);
  const copied = await fs.stat(target).catch(() => null);
  if (!copied || copied.size !== size) await fs.copyFile(source, target);
  return `/uploads/demo-${fileName}`;
};

const buildPeople = async () => {
  const demoUsers = await loadJson("demo-users.json");
  const students = demoUsers.map((user) => ({
    ...user,
    email: `${user.username}@${DEMO_DOMAIN}`,
    password: DEMO_PASSWORD,
  }));
  return [MAIN, ...students];
};

// Only columns the migrated database really has (the remove_bio migration dropped users.bio,
// so the "bio" field in demo-users.json is deliberately not written)
const USER_SELECT = { id: true, email: true, username: true, campus: true };

const upsertUser = async (person) => {
  const profile = {
    firstName: person.firstName,
    lastName: person.lastName,
    phone: person.phone,
    campus: person.campus,
    avatarUrl: await publishImage(person.avatar),
    lastSeenAt: lastSeenFor(person.presence),
  };
  const existing = await prisma.user.findUnique({ where: { email: person.email }, select: { id: true } });
  if (existing) {
    return prisma.user.update({ where: { id: existing.id }, data: profile, select: USER_SELECT });
  }
  return prisma.user.create({
    data: {
      ...profile,
      email: person.email,
      username: person.username,
      passwordHash: await bcrypt.hash(person.password, 10),
      gdprConsentAt: new Date(),
    },
    select: USER_SELECT,
  });
};

// Put a pair in exactly the wanted state (direction + status), whatever happened during a demo
const setFriendship = async (requesterId, addresseeId, status) => {
  const existing = await prisma.friendship.findFirst({
    where: {
      OR: [
        { requesterId, addresseeId },
        { requesterId: addresseeId, addresseeId: requesterId },
      ],
    },
  });
  if (existing && existing.requesterId === requesterId) {
    if (existing.status !== status) {
      await prisma.friendship.update({ where: { id: existing.id }, data: { status } });
    }
    return;
  }
  if (existing) await prisma.friendship.delete({ where: { id: existing.id } });
  await prisma.friendship.create({ data: { requesterId, addresseeId, status } });
};

const seedListings = async (people, idByKey) => {
  const catalogue = await loadJson("demo-products.json");
  const categories = await prisma.category.findMany();
  const categoryId = Object.fromEntries(categories.map((c) => [c.name, c.id]));
  const campusByKey = Object.fromEntries(people.map((p) => [p.key, p.campus]));
  const sellerIds = Object.values(idByKey);

  for (const title of Object.keys(SELLER_OVERRIDES)) {
    if (!catalogue.some((p) => p.title === title)) throw new Error(`demo-products.json has no listing "${title}"`);
  }

  let created = 0;
  for (const [index, item] of catalogue.entries()) {
    const sellerKey = SELLER_OVERRIDES[item.title] || item.seller;
    const sellerId = idByKey[sellerKey];
    if (!sellerId) throw new Error(`Listing "${item.title}" has unknown seller ${sellerKey}`);
    if (!categoryId[item.category]) throw new Error(`Unknown category "${item.category}" (run add_category.js)`);
    const urls = [];
    for (const image of item.images) urls.push(await publishImage(image));

    // Titles are unique in the catalogue: find the listing under any demo seller,
    // and give it back to its demo seller if it was created under another one
    const existing = await prisma.product.findFirst({
      where: { title: item.title, sellerId: { in: sellerIds } },
      include: { images: true },
    });
    if (existing) {
      if (existing.sellerId !== sellerId) {
        await prisma.product.update({
          where: { id: existing.id },
          data: { sellerId, location: campusByKey[sellerKey] },
        });
      }
      if (existing.images.length === 0) {
        await prisma.productImage.createMany({ data: urls.map((url) => ({ productId: existing.id, url })) });
      }
      continue;
    }
    await prisma.product.create({
      data: {
        sellerId,
        categoryId: categoryId[item.category],
        title: item.title,
        description: item.description,
        price: item.price,
        location: campusByKey[sellerKey],
        createdAt: new Date(Date.now() - (index * 3 + 1) * 60 * 60 * 1000),
        images: { create: urls.map((url) => ({ url })) },
      },
    });
    created++;
  }
  return created;
};

const seed = async () => {
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  const people = await buildPeople();

  const idByKey = {};
  for (const person of people) {
    const user = await upsertUser(person);
    idByKey[person.key] = user.id;
  }

  const studentFriendships = await loadJson("demo-friendships.json");
  for (const [from, to, status] of [...MAIN_FRIENDSHIPS, ...studentFriendships]) {
    if (!idByKey[from] || !idByKey[to]) throw new Error(`Friendship ${from} -> ${to} uses an unknown user`);
    await setFriendship(idByKey[from], idByKey[to], status);
  }

  const created = await seedListings(people, idByKey);

  const ids = Object.values(idByKey);
  const me = idByKey.me;
  const summary = {
    users: await prisma.user.count({ where: { id: { in: ids } } }),
    friendships: await prisma.friendship.count({ where: { requesterId: { in: ids }, addresseeId: { in: ids } } }),
    products: await prisma.product.count({ where: { sellerId: { in: ids } } }),
    images: await prisma.productImage.count({ where: { product: { sellerId: { in: ids } } } }),
    newProducts: created,
    main: {
      email: MAIN.email,
      accepted: await prisma.friendship.count({ where: { status: "ACCEPTED", OR: [{ requesterId: me }, { addresseeId: me }] } }),
      incoming: await prisma.friendship.count({ where: { addresseeId: me, status: "PENDING" } }),
      outgoing: await prisma.friendship.count({ where: { requesterId: me, status: "PENDING" } }),
      products: await prisma.product.count({ where: { sellerId: me } }),
    },
  };
  console.log(JSON.stringify(summary));
  console.log(`Log in with ${MAIN.email} / ${MAIN.password}, or any <username>@${DEMO_DOMAIN} / ${DEMO_PASSWORD}`);
  return { people, idByKey };
};

const keepOnline = async (people, idByKey) => {
  const onlineIds = people.filter((p) => p.presence === "online").map((p) => idByKey[p.key]);
  const beat = () => prisma.user.updateMany({ where: { id: { in: onlineIds } }, data: { lastSeenAt: new Date() } });
  console.log(`Keeping ${onlineIds.length} users online (heartbeat every 30 s). Ctrl+C to stop.`);
  const timer = setInterval(() => beat().catch((e) => console.error("heartbeat failed:", e.message)), 30_000);
  await new Promise((resolve) => {
    process.once("SIGINT", resolve);
    process.once("SIGTERM", resolve);
  });
  clearInterval(timer);
};

const reset = async () => {
  const users = await prisma.user.findMany({
    where: { OR: [{ email: MAIN.email }, { email: { endsWith: `@${DEMO_DOMAIN}` } }] },
    select: { id: true },
  });
  const ids = users.map((u) => u.id);
  await prisma.gdprRequest.deleteMany({ where: { userId: { in: ids } } });
  await prisma.deleteToken.deleteMany({ where: { userId: { in: ids } } });
  const deleted = await prisma.user.deleteMany({ where: { id: { in: ids } } }); // cascades listings, images, friendships

  // Remove demo photos that nothing references any more
  const stillUsed = new Set([
    ...(await prisma.user.findMany({ where: { avatarUrl: { startsWith: "/uploads/demo-" } }, select: { avatarUrl: true } })).map((u) => u.avatarUrl),
    ...(await prisma.productImage.findMany({ where: { url: { startsWith: "/uploads/demo-" } }, select: { url: true } })).map((i) => i.url),
  ]);
  let files = 0;
  const uploads = await fs.readdir(UPLOADS_DIR).catch(() => []);
  for (const name of uploads) {
    if (name.startsWith("demo-") && !stillUsed.has(`/uploads/${name}`)) {
      await fs.unlink(path.join(UPLOADS_DIR, name));
      files++;
    }
  }
  console.log(`Removed ${deleted.count} users (with their listings and friendships) and ${files} demo photos.`);
};

const main = async () => {
  if (process.argv.includes("--reset")) return reset();
  const { people, idByKey } = await seed();
  if (process.argv.includes("--keep-online")) await keepOnline(people, idByKey);
};

main()
  .catch((error) => {
    console.error("Demo seed failed:", error.code || "", error.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
