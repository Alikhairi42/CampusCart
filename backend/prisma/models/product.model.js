const prisma = require("../../src/config/prisma");
//===============this is salah's part===========================================
const getProducts = async (options) =>
{
  const [products, totalProducts] = await Promise.all([
    prisma.product.findMany(options),
    prisma.product.count({
      where : options.where
    })
  ]);
  return {
    products:products,
    totalProducts:totalProducts
  }
}

const createProduct =  async (options) =>
{
  const product = await prisma.product.create(options);
  return (product);
}

const getProductById = async (id) => {
  const product =  await prisma.product.findUnique({
    where : {
      id: id
    },
    select :{
      id : true,
      sellerId : true,
      images :{
        select :{
          url : true
        }
      }
    }
  });
  return product;
}

const deleteProductById = async (id, sellerId) =>{
  await prisma.product.delete({
    where :{
      id: id,
      sellerId: sellerId
    }
  })
};

module.exports = {getProducts, createProduct, getProductById, deleteProductById};