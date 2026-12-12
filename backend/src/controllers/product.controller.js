const productService = require("../services/product.service");

//===============this is salah's part===========================================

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
    const {campus, categoryId, search, sort, page} = req.query;
    // Get products from service
    const {products, totalProducts, totalPages} = await productService.getProducts(
      campus,
      categoryId,
      search,
      sort,
      page
    );

    return res.status(200).json({
      success: true,
      data: products,
      pagination: {
        page: Number(page) || 1,
        limit: 12,
        total: totalProducts,
        totalPages: totalPages,
      },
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
      data : "Product deleted successfuly"
    });
  }
  catch(error)
  {
    console.log("error is delete product " + error);
    next(error);
  }
}
module.exports = { getProducts, createProduct , deleteProduct};
