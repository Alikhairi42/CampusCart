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
  const imageBuffers = new Map();
  const imageUrls = images.map((image) => {
    if (typeof image !== 'string' || !image.startsWith('data:')) return image;
    const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(image);
    if (!match) throw invalid('Only JPEG, PNG and WebP images are allowed');
    if (match[2].length > Math.ceil(5 * 1024 * 1024 / 3) * 4) {
      throw Object.assign(new Error('Image must be under 5 MB'), { statusCode: 413 });
    }
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 5 * 1024 * 1024) throw Object.assign(new Error('Image must be under 5 MB'), { statusCode: 413 });
    const extension = require('../middleware/upload').imageExtension(buffer);
    if (!extension || extension !== { jpeg: '.jpg', png: '.png', webp: '.webp' }[match[1]]) throw invalid('Invalid image file');
    const url = `/uploads/${sellerId}-${require('crypto').randomUUID()}${extension}`;
    imageBuffers.set(url, buffer);
    return url;
  });
  for (const url of imageUrls) {
    if (typeof url !== "string" || !url.startsWith(`/uploads/${sellerId}-`) || !/^\/uploads\/[a-f0-9-]+\.(jpg|png|webp)$/.test(url)) throw invalid("Use images uploaded by your account");
    try { if (!imageBuffers.has(url)) await fs.access(path.join(__dirname, "../../uploads", path.basename(url))); }
    catch { throw invalid("An uploaded image no longer exists"); }
  }
  const seller = await prisma.user.findFirst({ where: { id: sellerId, isDeleted: false }, select: { id: true } });
  if (!seller) throw Object.assign(new Error("Seller account is unavailable"), { statusCode: 403 });
  if (!await prisma.category.findUnique({ where: { id: categoryId }, select: { id: true } })) throw invalid("Category does not exist");

  if (imageBuffers.size) await fs.mkdir(path.join(__dirname, '../../uploads'), { recursive: true });
  for (const [url, buffer] of imageBuffers) {
    await fs.writeFile(path.join(__dirname, '../../uploads', path.basename(url)), buffer, { flag: 'wx' });
  }

  const product = await prisma.product.create({
    data: {
      sellerId, categoryId, title: title.trim(), price, type: "ITEM", description, location,
      images: { create: imageUrls.map((url, index) => ({ url, isPrimary: index === 0 })) },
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
