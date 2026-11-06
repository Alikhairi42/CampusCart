const axios = require("axios");
const _sort = require("lodash");
const recommendationModel = require("../../prisma/models/ai.model");
const AppError = require("../utils/AppError")

const AI_SERVICE_URL = process.env.AI_SERVICE_URL;

const calculateTag = (tagsA, tagsB) => {
  if (!tagsA || !tagsB || (!tagsA.length && !tagsB.length))
    return 0;
  const setA = new Set(tagsA);
  const setB = new Set(tagsB);

  const intersection = [...setA].filter(tag => setB.has(tag));
  const all = new Set([...setA, ...setB]);
  return intersection.length / all.size;
};

const fetchPersonalizedFeed = async (userId) => {
  const userEvents = await recommendationModel.allUserEvent(userId);
  const allProducts = await recommendationModel.allProductAc();

  if (userEvents.length === 0) {
    const trending = await recommendationModel.getTrendingProducts(10);
    return { data: trending, new_trend: true };
  }

  const aiResponse = await axios.post(`${AI_SERVICE_URL}/recommend`, {
    user_id: userId,
    user_events: userEvents,
    all_products: allProducts,
  });

  const recommendedIds = aiResponse.data.recommended_ids;
  const recommendedProducts = await recommendationModel.recommendProduct(recommendedIds);

  return { data: recommendedProducts, new_trend: false };
};

const fetchSimilarProducts = async (productId) => {
  const sourceProduct = await recommendationModel.getProductById(productId);

  if (!sourceProduct) {
    throw new AppError("Product not found", 404, "PRODUCT_NOT_FOUND");
  }

  const similarByCategory = await recommendationModel.getProductsByCategory(
    sourceProduct.categoryId,
    productId
  );

  const scored = similarByCategory.map(product => ({
    ...product,
    similarityScore: calculateTag(sourceProduct.tags, product.tags)
  }));

  const sorted = _sort.orderBy(scored, ["similarityScore"], ['desc']);
  return sorted.slice(0, 6);
};

const fetchTrendingProducts = async (limit) => {
  return await recommendationModel.getTrendingProducts(limit);
};

module.exports = {
  fetchPersonalizedFeed,
  fetchSimilarProducts,
  fetchTrendingProducts,
  logUserEvent: recommendationModel.logUserEvent
};