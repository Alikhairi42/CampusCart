// const axios = require("axios");
const recommendservice = require("../services/recommendation.service");

const getPersonalizedFeed = async (req, res) => {
  res.status(200).json({ success: true, message: "Route 1: Personalized Feed khedama!" });
};

const getSimilarProducts = async (req, res) => {
  res.status(200).json({ success: true, message: `Route 2: Similar to product ${req.params.productId} khedama!` });
};

const getTrendingProducts = async (req, res) => {
  res.status(200).json({ success: true, message: "Route 3: Trending Feed khedama!" });
};

module.exports = {
  getPersonalizedFeed,
  getSimilarProducts,
  getTrendingProducts
};