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