const prisma = require("../config/prisma");

const getProducts = async () => {
  const products = await prisma.product.findMany({
    where: {
      status: "ACTIVE",
      seller: { isDeleted: false },
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: {
      id: true,
      title: true,
      description: true,
      price: true,
      location: true,
      categoryId: true,
      category: {
        select: { id: true, name: true},
      },
      images: {
        orderBy: [
          { isPrimary: "desc" },
          { createdAt: "asc" },
          { id: "asc" },
        ],
        select: { id: true, url: true, isPrimary: true },
      },
      seller: {
        select: {
          id: true,
          username: true,
          firstName: true,
          lastName: true,
          avatarUrl: true,
          campus: true,
        },
      },
    },
  });

  return {
    items: products.map((product) => ({
      ...product,
      price: Number(product.price),
      primaryImage: product.images[0]?.url ?? null,
    })),
  };
};
const postProduct = async (sellerId, body = {}) => {
  const { title, price, categoryId, description = "", images = [], location = null } = body;
  const invalid = (message) => Object.assign(new Error(message), { statusCode: 400, code: "VALIDATION_ERROR" });
  if (typeof title !== "string" || !title.trim() || title.trim().length > 120) throw invalid("Title must contain 1 to 120 characters");
  if (typeof price !== "number" || !Number.isFinite(price) || price < 0 || price > 99999999.99 || Math.abs(price * 100 - Math.round(price * 100)) > 0.00001) throw invalid("Price must be a non-negative number with at most two decimal places");
  if (!Number.isInteger(categoryId) || categoryId <= 0) throw invalid("A valid categoryId is required");
  if (typeof description !== "string") throw invalid("Description must be text");
  if (location !== null && (typeof location !== "string" || location.length > 100)) throw invalid("Location must be at most 100 characters");
  if (!Array.isArray(images) || images.length > 6) throw invalid("At most 6 images are allowed");
  const fs = require("fs/promises");
  const path = require("path");
  for (const url of images) {
    if (typeof url !== "string" || !url.startsWith(`/uploads/${sellerId}-`) || !/^\/uploads\/[a-f0-9-]+\.(jpg|png|webp)$/.test(url)) throw invalid("Use images uploaded by your account");
    try { await fs.access(path.join(__dirname, "../../uploads", path.basename(url))); }
    catch { throw invalid("An uploaded image no longer exists"); }
  }
  const seller = await prisma.user.findFirst({ where: { id: sellerId, isDeleted: false }, select: { id: true } });
  if (!seller) throw Object.assign(new Error("Seller account is unavailable"), { statusCode: 403 });
  if (!await prisma.category.findUnique({ where: { id: categoryId }, select: { id: true } })) throw invalid("Category does not exist");

  const product = await prisma.product.create({
    data: {
      sellerId, categoryId, title: title.trim(), price, type: "ITEM", description, location,
      images: { create: images.map((url, index) => ({ url, isPrimary: index === 0 })) },
    },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      images: { orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }, { id: "asc" }] },
      seller: { select: { id: true, username: true, firstName: true, lastName: true, avatarUrl: true, campus: true } },
    },
  });
  return { ...product, price: Number(product.price), primaryImage: product.images[0]?.url ?? null };
};
module.exports = { getProducts, postProduct };
