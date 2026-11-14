const prisma = require("../../src/config/prisma");

const getProducts = async (options) =>
{
  return(await prisma.product.findMany(options));
}

module.exports = {getProducts};