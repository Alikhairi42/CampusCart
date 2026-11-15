const express = require("express");
const Product = require("../controllers/product.controller");
const { verifyToken } = require("../middleware/auth");
const upload = require("../middleware/upload");
const productV = require("../middleware/validate_products");
const router = express.Router();
const validate = require("../middleware/validate");
const { verifyUuid } = require("../validators/auth.validator");


router.get("/",productV.validategetProduct ,Product.getProducts);
router.post("/", verifyToken, upload.array("images", 6), productV.validatePostProduct, Product.createProduct);
router.delete("/:id/delete",verifyToken, validate(verifyUuid,"params"), Product.deleteProduct);
module.exports = router;
