const productService = require("../services/product.service");

const getProducts = async (req, res, next) => {
  try {
    const data = await productService.getProducts();
    return res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const postProduct = async (req, res, next) => {
  try {
    const data = await productService.postProduct(req.user.userId, req.body);
    return res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const uploadImage = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "No image uploaded" } });
  }
  return res.status(201).json({ success: true, url: `/uploads/${req.file.filename}` });
};

module.exports = { getProducts, postProduct, uploadImage };
