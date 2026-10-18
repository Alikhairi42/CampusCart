const recommendationService = require("../services/recommendation.service");

const getPersonalizedFeed = async (req, res) => {
  try {
    const userId = req.user.userId;
    const result = await recommendationService.fetchPersonalizedFeed(userId);

    return res.status(200).json({ 
      success: true, 
      data: result.data, 
      ...(result.fallback && { fallback: true }) 
    });
  } catch (error) {
    console.error("Recommendation Error (foryou):", error.message);
    return res.status(500).json({
      success: false,
      error: { code: "RECOMMENDATION_ERROR", message: "Unable to fetch personalized feed" }
    });
  }
};

const getSimilarProducts = async (req, res) => {
  try {
    const { productId } = req.params;
    const topScored = await recommendationService.fetchSimilarProducts(productId);

    return res.status(200).json({ success: true, data: topScored });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        error: { code: error.code, message: error.message }
      });
    }

    console.error("Recommendation Error (similar):", error.message);
    return res.status(500).json({
      success: false,
      error: { code: "RECOMMENDATION_ERROR", message: "Unable to fetch similar products" }
    });
  }
};

const getTrendingProducts = async (req, res) => {
  try {
    const limit = Number(req.query.limit) || 10;
    const products = await recommendationService.fetchTrendingProducts(limit);
    
    return res.status(200).json({ success: true, data: products });
  } catch (error) {
    console.error("Recommendation Error (trending):", error.message);
    return res.status(500).json({
      success: false,
      error: { code: "RECOMMENDATION_ERROR", message: "Unable to fetch trending products" },
    });
  }
};

module.exports = {
  getPersonalizedFeed,
  getSimilarProducts,
  getTrendingProducts
};