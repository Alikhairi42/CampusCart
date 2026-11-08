const express = require("express");
const Product = require("../controllers/product.controller");
const { verifyToken } = require("../middleware/auth");
const upload = require("../middleware/upload");
const router = express.Router();

router.get("/", Product.getProducts);
router.post("/", verifyToken, Product.postProduct);
router.post("/upload", verifyToken, upload.single("image"), Product.uploadImage);

module.exports = router;
