const express = require("express");
const router = express.Router();
const recommendationController = require("../controllers/recommendation.controller");
const {verifyToken} = require("../middleware/auth");


router.get("/", verifyToken, recommendationController.getPersonalizedFeed);

router.get("/similar/:productId", recommendationController.getSimilarProducts);

router.get("/trending", recommendationController.getTrendingProducts);

module.exports = router;