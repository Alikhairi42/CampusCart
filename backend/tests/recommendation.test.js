
const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const recommendationService = require("../src/services/recommendation.service");

jest.mock("../src/services/recommendation.service");
jest.mock("axios");

const COOKIE_NAME = "token";

// Must match the productId validation schema.
const VALID_PRODUCT_ID = "550e8400-e29b-41d4-a716-446655440000";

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
    it("❌ Should return 400 if productId is invalid", async () => {
      const res = await request(app).get(
        "/api/recommendations/similar/invalid-id"
      );

      expect(res.statusCode).toBe(400);

      expect(
        recommendationService.fetchSimilarProducts
      ).not.toHaveBeenCalled();
    });

    it("❌ Should return 404 if source product is not found", async () => {
      recommendationService.fetchSimilarProducts.mockRejectedValue({
        statusCode: 404,
        code: "PRODUCT_NOT_FOUND",
        message: "Product not found",
      });

      const res = await request(app).get(
        `/api/recommendations/similar/${VALID_PRODUCT_ID}`
      );

      expect(res.statusCode).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe("PRODUCT_NOT_FOUND");

      expect(
        recommendationService.fetchSimilarProducts
      ).toHaveBeenCalledWith(VALID_PRODUCT_ID);
    });

    it("✅ Should return candidates sorted by similarityScore", async () => {
      recommendationService.fetchSimilarProducts.mockResolvedValue([
        {
          id: "p2",
          tags: ["laptop", "dell", "office"],
          similarityScore: 0.5,
        },
        {
          id: "p3",
          tags: ["phone", "samsung"],
          similarityScore: 0,
        },
      ]);

      const res = await request(app).get(
        `/api/recommendations/similar/${VALID_PRODUCT_ID}`
      );

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.data[0].id).toBe("p2");

      expect(res.body.data[0].similarityScore).toBeGreaterThan(
        res.body.data[1].similarityScore
      );

      expect(
        recommendationService.fetchSimilarProducts
      ).toHaveBeenCalledWith(VALID_PRODUCT_ID);
    });

    it("✅ Should return max 6 products", async () => {
      const candidates = Array.from({ length: 6 }, (_, i) => ({
        id: `p${i}`,
        tags: ["laptop"],
        similarityScore: 1 - i * 0.1,
      }));

      recommendationService.fetchSimilarProducts.mockResolvedValue(
        candidates
      );

      const res = await request(app).get(
        `/api/recommendations/similar/${VALID_PRODUCT_ID}`
      );

      expect(res.statusCode).toBe(200);
      expect(res.body.data).toHaveLength(6);
    });

    it("❌ Should return 500 if service throws an error", async () => {
      recommendationService.fetchSimilarProducts.mockRejectedValue(
        new Error("DB down")
      );

      const res = await request(app).get(
        `/api/recommendations/similar/${VALID_PRODUCT_ID}`
      );

      expect(res.statusCode).toBe(500);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe("SERVER_ERROR");
    });
  });

  // ================= TRENDING PRODUCTS TESTS =================

  describe("GET /api/recommendations/trending", () => {
    it("✅ Should return trending products with default limit 10", async () => {
      recommendationService.fetchTrendingProducts.mockResolvedValue([
        { id: "p1", viewsCount: 100 },
      ]);

      const res = await request(app).get(
        "/api/recommendations/trending"
      );

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);

      expect(
        recommendationService.fetchTrendingProducts
      ).toHaveBeenCalledWith(10);
    });

    it("✅ Should respect custom limit query param", async () => {
      recommendationService.fetchTrendingProducts.mockResolvedValue([]);

      const res = await request(app).get(
        "/api/recommendations/trending?limit=5"
      );

      expect(res.statusCode).toBe(200);

      expect(
        recommendationService.fetchTrendingProducts
      ).toHaveBeenCalledWith(5);
    });

    it("❌ Should return 400 if limit is invalid", async () => {
      const res = await request(app).get(
        "/api/recommendations/trending?limit=abc"
      );

      expect(res.statusCode).toBe(400);

      expect(
        recommendationService.fetchTrendingProducts
      ).not.toHaveBeenCalled();
    });

    it("❌ Should return 500 if service throws an error", async () => {
      recommendationService.fetchTrendingProducts.mockRejectedValue(
        new Error("DB error")
      );

      const res = await request(app).get(
        "/api/recommendations/trending"
      );

      expect(res.statusCode).toBe(500);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe("SERVER_ERROR");
    });
  });

  // ================= PERSONALIZED FEED TESTS =================

  describe("GET /api/recommendations (personalized feed)", () => {
    const createToken = () => {
      return jwt.sign(
        { userId: "u1" },
        process.env.JWT_SECRET
      );
    };

    it("❌ Should return 401 if no cookie is provided", async () => {
      const res = await request(app).get(
        "/api/recommendations"
      );

      expect(res.statusCode).toBe(401);
    });

    it("✅ Should return trending fallback if user has no events", async () => {
      const validToken = createToken();

      recommendationService.fetchPersonalizedFeed.mockResolvedValue({
        data: [{ id: "p1" }],
        new_trend: true,
      });

      const res = await request(app)
        .get("/api/recommendations")
        .set("Cookie", [`${COOKIE_NAME}=${validToken}`]);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual([{ id: "p1" }]);
      expect(res.body.new_trend).toBe(true);

      expect(
        recommendationService.fetchPersonalizedFeed
      ).toHaveBeenCalledWith("u1");
    });

    it("✅ Should return AI recommendations if user has events", async () => {
      const validToken = createToken();

      recommendationService.fetchPersonalizedFeed.mockResolvedValue({
        data: [{ id: "p2" }],
        new_trend: false,
      });

      const res = await request(app)
        .get("/api/recommendations")
        .set("Cookie", [`${COOKIE_NAME}=${validToken}`]);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual([{ id: "p2" }]);
      expect(res.body.new_trend).toBeUndefined();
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

      expect(
        recommendationService.fetchPersonalizedFeed
      ).not.toHaveBeenCalled();
    });

    it("❌ Should return 500 if service throws an error", async () => {
      const validToken = createToken();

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
