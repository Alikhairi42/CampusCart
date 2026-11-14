const prisma = require("../config/prisma");
const AppError = require("../utils/AppError");
const productModel = require("../../prisma/models/product.model");
const categoryModel = require("../../prisma/models/category.model");

const getProducts = async (campus, categoryId, search, sort) => {
  const where = {
    status: "ACTIVE",
    seller: {
      isDeleted: false,
    },
  };

  console.log("searc is = " + search);
  if (search) {
    console.log("Search is" + search);
    where.OR = [
      {
        title: { contains: search, mode: "insensitive" },
      },
      {
        description: { contains: search, mode: "insensitive" },
      },
    ];
  }
  let orderBy;
  switch (sort) {
    case "price_desc":
      orderBy = [{ price: "desc" }, { id: "desc" }];
      break;
    case "price_asc":
      orderBy = [{ price: "asc" }, { id: "asc" }];
      break;
    case "Default":
      orderBy = [{ createdAt: "desc" }, { id: "desc" }];
      break;
    default:
      throw new AppError("invalid sort2 ", 400, "INVALID_sort");
  }
  if (campus !== "ALL") where.location = campus;

  if (categoryId !== "ALL") where.categoryId = Number(categoryId);

  const select = {
    id: true,
    title: true,
    description: true,
    price: true,
    location: true,
    images: {
      orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }, { id: "asc" }],
      select: { url: true },
    },
    seller: {
      select: {
        id: true,
        firstName: true,
        lastName: true,
        avatarUrl: true,
        isOnline: true,
      },
    },
  };

  const products = await productModel.getProducts({ where, orderBy, select });
  console.log(products);
  return {
    items: products.map((product) => ({
      ...product,
      price: Number(product.price),
      primaryImage: product.images[0]?.url ?? null,
    })),
  };
};

const postProduct = async (sellerId, body, files = []) => {
  const category = await categoryModel.getCategoryById(body.categoryId);
  if (!category) {
    throw new AppError("Category does not exist", 400, "INVALID_CATEGORY");
  }
  const imageUrls = files.map((file) => {
    return "/uploads/" + file.filename;
  });
  const options = {
   sellerId: sellerId,
      categoryId: body.categoryId,
      title: body.title,
      price: body.price,
      description: body.description || "",
      location: body.location,
      type: "ITEM",

      images: {
        create: imageUrls.map((url, index) => ({
          url: url,
          isPrimary: index === 0,
        })),
      }
  }
    const product = productModel.createProduct({data : options});
  

  return product;
  // return {
  //   ...product,
  //   price: Number(product.price),
  // };
};
module.exports = { getProducts, postProduct };
