const { PrismaClient } = require("@prisma/client");
const { Pool } = require("pg");
const { PrismaPg } = require("@prisma/adapter-pg");

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });


const allUserEvent = async (userId) => {
  return await prisma.recommendationEvent.findMany({
    where: { userId }
  });
};


const allProductAc = async () => {
  return await prisma.product.findMany({
    where: { status: "ACTIVE" }
  });
};

const getTrendingProducts = async (limit = 10) => {
  return await prisma.product.findMany({
    where: { status: "ACTIVE" },
    orderBy: { viewsCount: "desc" },//ok
    take: limit
  });
};

const recommendProduct = async (listRecommendedIds) => {
  return await prisma.product.findMany({
    where: { id: { in: listRecommendedIds } }
  });
};


const logUserEvent = async (userId, productId, eventType, weight = 1) => {
  try {
    await prisma.recommendationEvent.create({
      data: { userId, productId, eventType, weight }
    });
  } catch (error) {
    console.error("Error logging event:", error);
  }
};


const getProductById = async (productId) => {
  return await prisma.product.findUnique({
    where: { id: productId }
  });
};

const getProductsByCategory = async(categoryId, removeProductId, limit = 20)=>{
    return await prisma.product.findMany({
    where: {
      categoryId,
      status: "ACTIVE",
      id: { not: removeProductId } // meme produit
    },
    take: limit
    })
}

module.exports = {
  logUserEvent,
  allProductAc,
  allUserEvent,
  recommendProduct,
  getTrendingProducts,
  getProductById,
  getProductsByCategory
};