const express = require("express");
const Product = require("../controllers/product.controller");
const { verifyToken } = require("../middleware/auth");
const upload = require("../middleware/upload");
const validateProduct = require("../middleware/validate_products");
const router = express.Router();

router.get("/", Product.getProducts);
router.post("/", verifyToken, upload.array("images", 6), validateProduct, Product.createProduct);
router.post("/upload", verifyToken, upload.single("image"), Product.uploadImage);

module.exports = router;
