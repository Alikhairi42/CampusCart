const AppError = require("../utils/AppError");
const productModel = require("../../prisma/models/product.model");
const categoryModel = require("../../prisma/models/category.model");
const { product } = require("../config/prisma");

const getProducts = async (campus, categoryId, search, sort) => {
  const where = {
    status: "ACTIVE",
    seller: {
      isDeleted: false,
    },
  };

  if (search) {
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
        username: true,
        avatarUrl: true,
        isOnline: true,
      },
    },
  };

  const products = await productModel.getProducts({ where, orderBy, select });
  return  products.map((product) => ({
      ...product,
      price: Number(product.price),
      primaryImage: product.images[0]?.url ?? null,
    }));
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
    const product = await productModel.createProduct({data : options});
  

  // return product;
  return {
    ...product,
    price: Number(product.price),
  };
};



const deleteProduct = async (productId, sellerId) =>
{
  const product = await productModel.getProductById(productId);
  if (!product)
    {
      throw new AppError("No such product",404, "PRODUCT_NOT_FOUND");
    }
    // console.log("prodcut seelerId is " + sellerId + "product's sellerD is " + product.seller.id);
    if (sellerId !== product.sellerId)
    {
      throw new AppError("You do not have permission to delete this product",403, "FORBIDDEN");
    }
    try 
    {
      await productModel.deleteProductById(productId, sellerId);
    }
    catch(error)
    {
      if (error.code === "P2025")
      {
        throw new AppError ("Product no longer exist", 404, "PRODUCT_NOT_FOUND");
      }
      throw error;
    }
  // console.log("product infoa are = " + product);
}

module.exports = { getProducts, postProduct , deleteProduct};
