const express = require("express");
const Product = require("../controllers/product.controller");
const { verifyToken } = require("../middleware/auth");
const upload = require("../middleware/upload");
const productV = require("../middleware/validate_products");
const router = express.Router();

router.get("/",productV.validategetProduct ,Product.getProducts);
router.post("/", verifyToken, upload.array("images", 6), productV.validatePostProduct, Product.createProduct);
router.delete("/:id/delete",verifyToken , Product.deleteProduct);
module.exports = router;
