const productService = require("../services/product.service");

const getProducts = async (req, res, next) => {
  try {
    const data = await productService.getProducts(req.query.type);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProducts };
