const { success } = require("zod");
const productService = require("../services/product.service");


const createProduct = async (req, res, next) => {
  try {
    const sellerId = req.user.userId;
    const body = req.body;
    const files = req.files;

    const product = await productService.postProduct(
      sellerId,
      body,
      files
    );

    return res.status(201).json({
      success: true,
      data: product
    });

  } catch (error) {
    next(error);
  }
};



const getProducts = async (req, res, next) => {
  try {
    // console.log(req);
    // console.log(JSON.stringify(req.query, null, 2));
  
    const {campus, categoryId, search, sort} = req.validatedParams;
    // Get products from service
    const data = await productService.getProducts(
      campus,
      categoryId,
      search,
      sort
    );

    return res.status(200).json({
      success: true,
      data: data
    });

  } catch (error) {
    next(error);
  }
};



const deleteProduct = async (req, res, next) =>{
  try
  {
    const productId = req.params.id;
    const sellerId = req.user.userId;
    await productService.deleteProduct(productId, sellerId);
    res.status(200).json({
      success: true,
      data : "Product deleted successfully"
    });
  }
  catch(error)
  {
    console.log("error is delete product " + error);
    next(error);
  }
}
module.exports = { getProducts, createProduct , deleteProduct};
