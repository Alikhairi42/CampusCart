const prisma = require("../../src/config/prisma");

const getProducts = async (options) =>
{
  return(await prisma.product.findMany(options));
}


const createProduct =  async (options) =>
{
  const product = await prisma.product.create(options);
  return (product);
}

module.exports = {getProducts, createProduct};