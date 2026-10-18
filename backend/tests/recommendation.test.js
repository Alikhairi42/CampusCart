const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const recommendationService = require("../src/services/recommendation.service");
const axios = require("axios");

jest.mock("../src/services/recommendation.service");
jest.mock("axios");

const COOKIE_NAME = "token";

describe("🎯 Recommendation API Tests (Thin Controller + Service Layer)", () => {
  beforeAll(() => {
    process.env.JWT_SECRET = "test-secret";
    process.env.JWT_EXPIRES_IN = "1h";
    process.env.AI_SERVICE_URL = "http://fake-ai-service:8000";
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ================= SIMILAR PRODUCTS TESTS =================
  describe("GET /api/recommendations/similar/:productId", () => {
    it("❌ Should return 404 if source product not found (Service throws 404)", async () => {
      recommendationService.fetchSimilarProducts.mockRejectedValue({
        statusCode: 404,
        code: "PRODUCT_NOT_FOUND",
        message: "Product not found",
      });

      const res = await request(app).get(
        "/api/recommendations/similar/fake-id"
      );

      expect(res.statusCode).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe("PRODUCT_NOT_FOUND");
    });

    it("✅ Should return candidates sorted by similarityScore (descending)", async () => {
      recommendationService.fetchSimilarProducts.mockResolvedValue([
        { id: "p2", tags: ["laptop", "dell", "office"], similarityScore: 0.5 },
        { id: "p3", tags: ["phone", "samsung"], similarityScore: 0 },
      ]);

      const res = await request(app).get(
        "/api/recommendations/similar/p1"
      );

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data[0].id).toBe("p2");
      expect(res.body.data[0].similarityScore).toBeGreaterThan(
        res.body.data[1].similarityScore
      );
    });

    it("✅ Should return max 6 products", async () => {
      const manyCandidates = Array.from({ length: 6 }, (_, i) => ({
        id: `p${i}`,
        tags: ["laptop"],
        similarityScore: 1 - i * 0.1,
      }));
      recommendationService.fetchSimilarProducts.mockResolvedValue(
        manyCandidates
      );

      const res = await request(app).get(
        "/api/recommendations/similar/p1"
      );

      expect(res.statusCode).toBe(200);
      expect(res.body.data.length).toBe(6);
    });

    it("❌ Should return 500 if service throws an error", async () => {
      recommendationService.fetchSimilarProducts.mockRejectedValue(
        new Error("DB down")
      );

      const res = await request(app).get(
        "/api/recommendations/similar/p1"
      );

      expect(res.statusCode).toBe(500);
      expect(res.body.error.code).toBe("RECOMMENDATION_ERROR");
    });
  });

  // ================= TRENDING PRODUCTS TESTS =================
  describe("GET /api/recommendations/trending", () => {
    it("✅ Should return trending products with default limit (10)", async () => {
      recommendationService.fetchTrendingProducts.mockResolvedValue([
        { id: "p1", viewsCount: 100 },
      ]);

      const res = await request(app).get("/api/recommendations/trending");

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(recommendationService.fetchTrendingProducts).toHaveBeenCalledWith(
        10
      );
    });

    it("✅ Should respect custom limit query param", async () => {
      recommendationService.fetchTrendingProducts.mockResolvedValue([]);

      await request(app).get("/api/recommendations/trending?limit=5");

      expect(recommendationService.fetchTrendingProducts).toHaveBeenCalledWith(
        5
      );
    });

    it("❌ Should return 500 if service throws an error", async () => {
      recommendationService.fetchTrendingProducts.mockRejectedValue(
        new Error("DB error")
      );

      const res = await request(app).get("/api/recommendations/trending");

      expect(res.statusCode).toBe(500);
      expect(res.body.error.code).toBe("RECOMMENDATION_ERROR");
    });
  });

  // ================= PERSONALIZED FEED TESTS =================
  describe("GET /api/recommendations (personalized feed)", () => {
    it("❌ Should return 401 if no cookie provided", async () => {
      const res = await request(app).get("/api/recommendations");
      expect(res.statusCode).toBe(401);
    });

    it("✅ Should return trending fallback if user has no events", async () => {
      const validToken = jwt.sign(
        { userId: "u1" },
        process.env.JWT_SECRET
      );

      recommendationService.fetchPersonalizedFeed.mockResolvedValue({
        data: [{ id: "p1" }],
        fallback: true,
      });

      const res = await request(app)
        .get("/api/recommendations")
        .set("Cookie", [`${COOKIE_NAME}=${validToken}`]);

      expect(res.statusCode).toBe(200);
      expect(res.body.fallback).toBe(true);
    });

    it("✅ Should return AI recommendations if user has events", async () => {
      const validToken = jwt.sign(
        { userId: "u1" },
        process.env.JWT_SECRET
      );

      recommendationService.fetchPersonalizedFeed.mockResolvedValue({
        data: [{ id: "p2" }],
        fallback: false,
      });

      const res = await request(app)
        .get("/api/recommendations")
        .set("Cookie", [`${COOKIE_NAME}=${validToken}`]);

      expect(res.statusCode).toBe(200);
      expect(res.body.data).toEqual([{ id: "p2" }]);
      expect(res.body.fallback).toBeUndefined();
    });

    it("❌ Should return 401 if cookie token is expired", async () => {
      const expiredToken = jwt.sign(
        { userId: "u1" },
        process.env.JWT_SECRET,
        { expiresIn: -10 }
      );

      const res = await request(app)
        .get("/api/recommendations")
        .set("Cookie", [`${COOKIE_NAME}=${expiredToken}`]);

      expect(res.statusCode).toBe(401);
    });

    it("❌ Should return 500 if service throws error", async () => {
      const validToken = jwt.sign(
        { userId: "u1" },
        process.env.JWT_SECRET
      );

      recommendationService.fetchPersonalizedFeed.mockRejectedValue(
        new Error("AI service down")
      );

      const res = await request(app)
        .get("/api/recommendations")
        .set("Cookie", [`${COOKIE_NAME}=${validToken}`]);

      expect(res.statusCode).toBe(500);
      expect(res.body.success).toBe(false);
    });
  });
});