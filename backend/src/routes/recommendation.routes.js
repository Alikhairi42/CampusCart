const express = require("express");
const router = express.Router();
const recommendationController = require("../controllers/recommendation.controller");
const {verifyToken} = require("../middleware/auth");
const validate = require("../middleware/validate");
const {similar_product_params, trending_query} = require("../validators/auth.validator");


router.get("/", verifyToken,recommendationController.getPersonalizedFeed);

router.get("/similar/:productId", validate(similar_product_params, "params"), recommendationController.getSimilarProducts);

router.get("/trending", validate(trending_query, "query"), recommendationController.getTrendingProducts);

module.exports = router;