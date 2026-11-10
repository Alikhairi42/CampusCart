const prisma = require("../config/prisma");
const getProducts = async (campus, categoryId) => {
  const where = {
    status: "ACTIVE",
    seller: {
      isDeleted: false
    }
  };

  if (campus !== "ALL") where.location = campus;

  if (categoryId !== undefined && categoryId !== "ALL") {
    where.categoryId = Number(categoryId);
  }

  const products = await prisma.product.findMany({
    where: where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: {
      id: true,
      title: true,
      description: true,
      price: true,
      location: true,
      categoryId: true,
      category: {
        select: { id: true, name: true },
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

const postProduct = async (sellerId, body, files = []) => {

  const imageUrls = files.map((file) => {
    return "/uploads/" + file.filename;
  });
  // console.log("id is " + body.categoryId);
  const product = await prisma.product.create({
    data: {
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
          isPrimary: index === 0
        }))
      }
    }
  });

  return {
    ...product,
    price: Number(product.price)
  };
};
module.exports = { getProducts, postProduct };
