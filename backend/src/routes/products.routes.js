const express = require("express");
const Product = require("../controllers/product.controller");
const { verifyToken } = require("../middleware/auth");
const {upload, validateFileType} = require("../middleware/upload");
const router = express.Router();
const validate = require("../middleware/validate");
const { verifyUuid } = require("../validators/auth.validator");
//===============this is salah's part===========================================

const {
    getProductSchema,
    postProductSchema
} = require("../validators/product.validator");

router.get("/", validate(getProductSchema, "query") ,Product.getProducts);
router.post("/", verifyToken, upload.array("images"),validateFileType, validate(postProductSchema, "body"), Product.createProduct);
router.delete("/:id",verifyToken, validate(verifyUuid,"params"), Product.deleteProduct);
module.exports = router;
