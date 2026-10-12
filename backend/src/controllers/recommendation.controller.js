const axios = require("axios");
const recommendService = require("../services/recommendation.service");
const AI_SERVICE_URL = process.env.AI_SERVICE_URL

const getPersonalizedFeed = async (req, res) => {
    try{
        const userId = req.user.userId;

        const userEvents = await recommendationService.allUserEvent(userId);
        const allProducts = await recommendationService.allProductAc();

        if (userEvents.length === 0) {
        const trending = await recommendationService.getTrendingProducts(10);
        return res.status(200).json({ success: true, data: trending, fallback: true });
        }
        const aiResponse = await axios.post(`${AI_SERVICE_URL}/recommend`, {
            user_id: userId,
            user_events: userEvents,
            all_products: allProducts,
        });

        const recommendedIds = aiResponse.data.recommended_ids;
        const recommendedProducts = await recommendationService.recommendProduct(recommendedIds);

        return res.status(200).json({ success: true, data: recommendedProducts });
    }catch (error) {
        console.error("Recommendation Error (foryou):", error.message);
    };
};

const getSimilarProducts = async (req, res) => {
  try {
    const { productId } = req.params;

    const sourceProduct = await recommendationService.getProductById(productId);

    if (!sourceProduct) {
      return res.status(404).json({
        success: false,
        error: { code: "PRODUCT_NOT_FOUND", message: "Product not found" }
      });
    }
    const similar = await recommendationService.getProductsByCategory(
        sourceProduct.categoryId,
        productId
    )
    return res.status(200).json({ success: true, data: similar });

  } catch (error) {
    console.error("Recommendation Error (similar):", error.message);
    return res.status(500).json({
      success: false,
      error: { code: "RECOMMENDATION_ERROR", message: "Unable to fetch similar products" }
    });
  }
};

const getTrendingProducts = async (req, res) => {
  try {
    const limit = Number(req.query.limit);
    const products = await recommendationService.getTrendingProducts(limit);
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