const axios = require("axios");
const recommendationService = require("../services/recommendation.service");
const AI_SERVICE_URL = process.env.AI_SERVICE_URL
const _sort = require('lodash');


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
      return res.status(500).json({
      success: false,
      error: { code: "RECOMMENDATION_ERROR", message: "Unable to fetch personalized feed" }
      });
    }
};

const calculateTag = (tagsA, tagsB) =>{
  if(!tagsA.length && !tagsB.length)
      return 0;
  const setA = new Set(tagsA);
  const setB = new Set(tagsB);

  const intersection = [...setA].filter(tag=> setB.has(tag));
  const all = new Set([...setA,...setB]);
  return intersection.length / all.size;

}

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
    const similarByCategory = await recommendationService.getProductsByCategory(
        sourceProduct.categoryId,
        productId
    )

    const scored = similarByCategory.map(product => ({
      ...product,
      similarityScore : calculateTag(sourceProduct.tags, product.tags)
    }));

    const sorted = _sort.orderBy(scored,["similarityScore"],['desc'])
    const topSocred = sorted.slice(0,6);

    return res.status(200).json({ success: true, data: topSocred });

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
    const limit = Number(req.query.limit) || 10;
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