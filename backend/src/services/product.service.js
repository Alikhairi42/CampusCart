const AppError = require("../utils/AppError");
const productModel = require("../../prisma/models/product.model");
const categoryModel = require("../../prisma/models/category.model");
const path = require("path");
const fs = require("fs/promises");
const {isUserOnline} =  require("../services/presence.service");

const delete_images = async (images) => {
  const errors = [];
  for (const image of images) {
    try {
      await fs.unlink(image.path);
    } catch (error) {
      if (error.code !== "ENOENT") {
        errors.push(error);
      }
    }
  }
  return errors;
};

const PRODUCT_SELECT = {
  id: true,
  title: true,
  description: true,
  price: true,
  location: true,
  images: {
    orderBy: { id: "asc" },
    select: { url: true },
  },
  seller: {
    select: {
      id: true,
      username: true,
      avatarUrl: true,
      lastSeenAt: true,
    },
  },
};

const getProducts = async (campus, categoryId, search, sort, page = 1) => {
  const where = {};

  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
    ];
  }

  if (campus !== "ALL") where.location = campus;
  if (categoryId !== "ALL") where.categoryId = Number(categoryId);

  const sortMap = {
    price_desc: [{ price: "desc" }, { id: "desc" }],
    price_asc: [{ price: "asc" }, { id: "asc" }],
    Default: [{ createdAt: "desc" }, { id: "desc" }],
  };

  const orderBy = sortMap[sort];
  if (!orderBy) {
    throw new AppError("Invalid sort option", 400, "INVALID_SORT");
  }

  const { products, totalProducts } = await productModel.getProducts({
    where,
    orderBy,
    select: PRODUCT_SELECT,
    take: 12,
    skip: 12 * (page - 1),
  });
  for (const product of products) {
    product.price = Number(product.price);
    if (product.seller)
      product.seller.isOnline = isUserOnline(product.seller.lastSeenAt);
  }
  const totalPages = Math.ceil(totalProducts / 12);
  return { products, totalPages, totalProducts };
};

const postProduct = async (sellerId, body, files = []) => {
  try {
    const category = await categoryModel.getCategoryById(body.categoryId);
    if (!category) {
      throw new AppError("Category does not exist", 400, "INVALID_CATEGORY");
    }
    const imageUrls = files.map((file) => `/uploads/${file.filename}`);
    const product = await productModel.createProduct({
      data: {
        sellerId: sellerId,
        categoryId: body.categoryId,
        title: body.title,
        price: body.price,
        description: body.description || "",
        location: body.location,
        images: {
          create: imageUrls.map((url) => ({ url: url })), //converts the array of url into an array of object like [ { url: "image1.jpg" },{ url: "image2.jpg" }, { url: "image3.jpg" } ]
        },
      },
      include: {
        images: true,
      },
    });
    product.price = Number(product.price);
    return product;
  } catch (error) {
    const errors = await delete_images(files);
    if (errors.length > 0) 
      console.error("Error is deleting images " + errors);
    throw error;
  }
};

const deleteProduct = async (productId, sellerId) => {
  const product = await productModel.getProductById(productId);
  if (!product) {
    throw new AppError("Product not found", 404, "PRODUCT_NOT_FOUND");
  }
  if (sellerId !== product.sellerId) {
    throw new AppError(
      "You are not authorized to delete this product",
      403,
      "FORBIDDEN",
    );
  }
  try {
    await productModel.deleteProductById(productId, sellerId);
    const errors = await delete_images(
      product.images.map((image) => ({
        path: path.join(__dirname, "../../", image.url),
      })),
    );
    if (errors.length > 0) {
      console.error("Failed to delete product images", errors);
    }
  } catch (error) {
    if (error.code === "P2025") {
      throw new AppError("Product no longer exists", 404, "PRODUCT_NOT_FOUND");
    }
    throw error;
  }
};

module.exports = { getProducts, postProduct, deleteProduct };
