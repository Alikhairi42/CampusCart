const AppError = require("../utils/AppError");
const productModel = require("../../prisma/models/product.model");
const categoryModel = require("../../prisma/models/category.model");
const path = require("path");
const fs = require("fs/promises");
const { skip } = require("@prisma/client/runtime/client");

const getProducts = async (campus, categoryId, search, sort, page) => {
  const where = {
    status: "ACTIVE"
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
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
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
  console.log("page is " + page);
  const products = await productModel.getProducts({ where, orderBy, select , take :1, skip : 1 * (page -1 )});
  return  products.map((product) => ({
      ...product,
      price: Number(product.price),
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
      images: {
        create: imageUrls.map((url) => ({
          url: url
        })),
      }
  }
    const product = await productModel.createProduct({data : options});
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
    if (sellerId !== product.sellerId)
      {
        throw new AppError("You do not have permission to delete this product",403, "FORBIDDEN");
      }
      try 
      {
    await productModel.deleteProductById(productId, sellerId);
    for (const image of product.images)
    {
      try {
      const image_path = path.join(__dirname,  "../../", image.url);
        await fs.unlink(image_path);
      }
      catch(error)
      {
      if (error.code !== "ENOENT")
        {
          throw error;
        }
      }
    }
    }
    catch(error)
    {
      if (error.code === "P2025")
      {
        throw new AppError ("Product no longer exist", 404, "PRODUCT_NOT_FOUND");
      }
      throw error;
    }
}

module.exports = { getProducts, postProduct , deleteProduct};
