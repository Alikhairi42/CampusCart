const prisma = require("../config/prisma");

const getProducts = async (type) => {
  if (type !== undefined) {
    if (typeof type !== "string" || !["ITEM", "SERVICE"].includes(type.toUpperCase())) {
      const error = new Error("Type must be item or service, or omitted for all products");
      error.statusCode = 400;
      error.code = "VALIDATION_ERROR";
      throw error;
    }
    type = type.toUpperCase();
  }

  const where = {
    status: "ACTIVE",
    seller: { isDeleted: false },
    ...(type ? { type } : {}),
  };

  const products = await prisma.product.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: {
        id: true, title: true, description: true, price: true,
        type: true, condition: true, status: true, location: true,
        viewsCount: true, createdAt: true,
        category: { select: { id: true, name: true, slug: true } },
        images: {
          orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }, { id: "asc" }],
          select: { id: true, url: true, isPrimary: true },
        },
        seller: { select: {
          id: true, username: true, firstName: true, lastName: true,
          avatarUrl: true, campus: true,
        } },
      },
  });

  return {
    items: products.map(product => ({
      ...product,
      price: Number(product.price),
      primaryImage: product.images[0]?.url || null,
    })),
  };
};

module.exports = { getProducts };
