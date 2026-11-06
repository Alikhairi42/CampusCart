const recommendationService = require("../services/recommendation.service");

const getPersonalizedFeed = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const result = await recommendationService.fetchPersonalizedFeed(userId);

    const response = {
      success: true,
      data: result.data
    };

    if (result.new_trend) {
      response.new_trend = true;
    }
    return res.status(200).json(response);
  } catch (error) {
    console.error("Recommendation Error (foryou):", error.message);
    next(error);
  }
};

const getSimilarProducts = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const topScored = await recommendationService.fetchSimilarProducts(productId);

    return res.status(200).json({ success: true, data: topScored });
  } catch (error) {
    console.error("Recommendation Error (similar):", error.message);
    next(error);
  }
};

const getTrendingProducts = async (req, res,next) => {
  try {
    const limit = Number(req.query.limit) || 10;
    const products = await recommendationService.fetchTrendingProducts(limit);
    
    return res.status(200).json({ success: true, data: products });
  } catch (error) {
    console.error("Recommendation Error (trending):", error.message);
    next(error);
  }
};

module.exports = {
  getPersonalizedFeed,
  getSimilarProducts,
  getTrendingProducts
};