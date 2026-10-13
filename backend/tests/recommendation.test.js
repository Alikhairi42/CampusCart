const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const recommendationService = require("../src/services/recommendation.service");

jest.mock("../src/services/recommendation.service");
jest.mock("axios");
const axios = require("axios");

// Smiyt cookie li kat-stockiw fiha JWT (beddlha ila kant mokhtalifa f code dyalk)
const COOKIE_NAME = "token";

describe("🎯 Recommendation API Tests", () => {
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
    it("❌ Should return 404 if source product not found", async () => {
      recommendationService.getProductById.mockResolvedValue(null);

      const res = await request(app).get(
        "/api/recommendations/similar/fake-id"
      );

      expect(res.statusCode).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe("PRODUCT_NOT_FOUND");
    });

    it("✅ Should return candidates sorted by similarityScore (descending)", async () => {
      recommendationService.getProductById.mockResolvedValue({
        id: "p1",
        categoryId: 1,
        tags: ["laptop", "dell", "gaming"],
      });

      recommendationService.getProductsByCategory.mockResolvedValue([
        { id: "p2", tags: ["laptop", "dell", "office"] }, // score = 0.5
        { id: "p3", tags: ["phone", "samsung"] }, // score = 0
      ]);

      const res = await request(app).get(
        "/api/recommendations/similar/p1"
      );

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data[0].id).toBe("p2"); // l3ali f lawl
      expect(res.body.data[0].similarityScore).toBeGreaterThan(
        res.body.data[1].similarityScore
      );
    });

    it("✅ Should return max 6 products even if more candidates exist", async () => {
      recommendationService.getProductById.mockResolvedValue({
        id: "p1",
        categoryId: 1,
        tags: ["laptop"],
      });

      const manyCandidates = Array.from({ length: 10 }, (_, i) => ({
        id: `p${i}`,
        tags: ["laptop"],
      }));
      recommendationService.getProductsByCategory.mockResolvedValue(
        manyCandidates
      );

      const res = await request(app).get(
        "/api/recommendations/similar/p1"
      );

      expect(res.statusCode).toBe(200);
      expect(res.body.data.length).toBe(6);
    });

    it("❌ Should return 500 if service throws an error", async () => {
      recommendationService.getProductById.mockRejectedValue(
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
      recommendationService.getTrendingProducts.mockResolvedValue([
        { id: "p1", views_count: 100 },
      ]);

      const res = await request(app).get("/api/recommendations/trending");

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(recommendationService.getTrendingProducts).toHaveBeenCalledWith(
        10
      );
    });

    it("✅ Should respect custom limit query param", async () => {
      recommendationService.getTrendingProducts.mockResolvedValue([]);

      await request(app).get("/api/recommendations/trending?limit=5");

      expect(recommendationService.getTrendingProducts).toHaveBeenCalledWith(
        5
      );
    });

    it("❌ Should return 500 if service throws an error", async () => {
      recommendationService.getTrendingProducts.mockRejectedValue(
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

      recommendationService.allUserEvent.mockResolvedValue([]);
      recommendationService.allProductAc.mockResolvedValue([]);
      recommendationService.getTrendingProducts.mockResolvedValue([
        { id: "p1" },
      ]);

      const res = await request(app)
        .get("/api/recommendations")
        .set("Cookie", [`${COOKIE_NAME}=${validToken}`]);

      expect(res.statusCode).toBe(200);
      expect(res.body.fallback).toBe(true);
      expect(axios.post).not.toHaveBeenCalled();
    });

    it("✅ Should call AI service and return recommendations if user has events", async () => {
      const validToken = jwt.sign(
        { userId: "u1" },
        process.env.JWT_SECRET
      );

      recommendationService.allUserEvent.mockResolvedValue([
        { productId: "p1", eventType: "view" },
      ]);
      recommendationService.allProductAc.mockResolvedValue([{ id: "p1" }]);
      axios.post.mockResolvedValue({
        data: { recommended_ids: ["p2"] },
      });
      recommendationService.recommendProduct.mockResolvedValue([
        { id: "p2" },
      ]);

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

    it("❌ Should return 500 if AI service call fails", async () => {
      const validToken = jwt.sign(
        { userId: "u1" },
        process.env.JWT_SECRET
      );

      recommendationService.allUserEvent.mockResolvedValue([
        { productId: "p1", eventType: "view" },
      ]);
      recommendationService.allProductAc.mockResolvedValue([{ id: "p1" }]);
      axios.post.mockRejectedValue(new Error("AI service down"));

      const res = await request(app)
        .get("/api/recommendations")
        .set("Cookie", [`${COOKIE_NAME}=${validToken}`]);

      expect(res.statusCode).toBe(500);
      expect(res.body.success).toBe(false);
    });
  });
});
  // ================= EXTRA EDGE CASES (fake data more realistic) =================
  describe("🧪 Extra edge cases with realistic fake data", () => {

    const fakeCategories = {
      electronics: { id: 1, name: "Electronics", slug: "electronics" },
      clothes: { id: 2, name: "Clothes", slug: "clothes" },
    };

    const fakeSourceProduct = {
      id: "p1",
      title: "Dell Gaming Laptop",
      categoryId: fakeCategories.electronics.id,
      tags: ["laptop", "dell", "gaming"],
      price: 5000,
    };

    it("✅ Should give highest score to product with most tag overlap", async () => {
      recommendationService.getProductById.mockResolvedValue(fakeSourceProduct);

      const fakeCandidates = [
        {
          id: "p2",
          title: "Dell Office Laptop",
          categoryId: fakeCategories.electronics.id,
          tags: ["laptop", "dell", "office"],
        },
        {
          id: "p3",
          title: "Samsung Phone",
          categoryId: fakeCategories.electronics.id,
          tags: ["phone", "samsung"],
        },
        {
          id: "p4",
          title: "Identical Gaming Laptop",
          categoryId: fakeCategories.electronics.id,
          tags: ["laptop", "dell", "gaming"],
        },
      ];
      recommendationService.getProductsByCategory.mockResolvedValue(fakeCandidates);

      console.log("\n========== TEST 1: Tag Overlap Scoring ==========");
      console.log("📦 Source product tags:", fakeSourceProduct.tags);
      fakeCandidates.forEach(c => {
        console.log(`   🔸 Candidate "${c.title}" tags:`, c.tags);
      });

      const res = await request(app).get("/api/recommendations/similar/p1");

      console.log("\n📊 RESULT (sorted by score):");
      res.body.data.forEach((p, i) => {
        console.log(`   ${i + 1}. ${p.title} → similarityScore = ${p.similarityScore}`);
      });
      console.log("===================================================\n");

      expect(res.statusCode).toBe(200);
      expect(res.body.data[0].id).toBe("p4");
      expect(res.body.data[0].similarityScore).toBe(1);
      expect(res.body.data[1].id).toBe("p2");
      expect(res.body.data[1].similarityScore).toBe(0.5);
      expect(res.body.data[2].id).toBe("p3");
      expect(res.body.data[2].similarityScore).toBe(0);
    });

    it("✅ Should return empty array if no candidates in same category", async () => {
      recommendationService.getProductById.mockResolvedValue(fakeSourceProduct);
      recommendationService.getProductsByCategory.mockResolvedValue([]);

      console.log("\n========== TEST 2: No Candidates ==========");
      console.log("📦 Source product tags:", fakeSourceProduct.tags);
      console.log("🔸 Candidates available: NONE (empty array)");

      const res = await request(app).get("/api/recommendations/similar/p1");

      console.log("📊 RESULT:", JSON.stringify(res.body.data));
      console.log("=============================================\n");

      expect(res.statusCode).toBe(200);
      expect(res.body.data).toEqual([]);
    });

    it("✅ Should handle duplicate tags correctly (Set removes duplicates)", async () => {
      const sourceTags = ["laptop", "laptop", "dell"];
      const candidateTags = ["laptop", "dell", "dell"];

      recommendationService.getProductById.mockResolvedValue({
        id: "p1",
        tags: sourceTags,
        categoryId: 1,
      });
      recommendationService.getProductsByCategory.mockResolvedValue([
        { id: "p2", tags: candidateTags },
      ]);

      console.log("\n========== TEST 3: Duplicate Tags ==========");
      console.log("📦 Source tags (with duplicates):", sourceTags);
      console.log("🔸 Candidate tags (with duplicates):", candidateTags);
      console.log("   → After Set dedup → source: [laptop, dell], candidate: [laptop, dell]");

      const res = await request(app).get("/api/recommendations/similar/p1");

      console.log(`📊 RESULT: similarityScore = ${res.body.data[0].similarityScore}`);
      console.log("==============================================\n");

      expect(res.body.data[0].similarityScore).toBe(1);
    });

    it("✅ Trending: should return products formatted correctly", async () => {
      const fakeTrending = [
        { id: "p1", title: "Hot Item", views_count: 500, categoryId: fakeCategories.electronics.id },
        { id: "p2", title: "Warm Item", views_count: 200, categoryId: fakeCategories.clothes.id },
      ];
      recommendationService.getTrendingProducts.mockResolvedValue(fakeTrending);

      console.log("\n========== TEST 4: Trending Products ==========");
      console.log("📦 Fake trending data injected:");
      fakeTrending.forEach(p => {
        console.log(`   🔸 ${p.title} → views_count = ${p.views_count}`);
      });

      const res = await request(app).get("/api/recommendations/trending?limit=2");

      console.log("\n📊 RESULT:");
      res.body.data.forEach((p, i) => {
        console.log(`   ${i + 1}. ${p.title} → views_count = ${p.views_count}`);
      });
      console.log("=================================================\n");

      expect(res.statusCode).toBe(200);
      expect(res.body.data).toEqual(fakeTrending);
      expect(res.body.data[0].views_count).toBeGreaterThan(res.body.data[1].views_count);
    });

    it("✅ Personalized feed: should exclude already-viewed products from AI candidates", async () => {
      const validToken = jwt.sign({ userId: "u1" }, process.env.JWT_SECRET);

      const fakeEvents = [
        { productId: "p1", eventType: "view", weight: 1 },
        { productId: "p1", eventType: "purchase", weight: 5 },
      ];
      const fakeAllProducts = [
        { id: "p1", title: "Already bought", categoryId: 1 },
        { id: "p2", title: "New suggestion", categoryId: 1 },
      ];

      recommendationService.allUserEvent.mockResolvedValue(fakeEvents);
      recommendationService.allProductAc.mockResolvedValue(fakeAllProducts);
      axios.post.mockResolvedValue({
        data: { recommended_ids: ["p2"] },
      });
      recommendationService.recommendProduct.mockResolvedValue([
        { id: "p2", title: "New suggestion" },
      ]);

      console.log("\n========== TEST 5: Personalized Feed ==========");
      console.log("📦 User events:", JSON.stringify(fakeEvents));
      console.log("🔸 All available products:", fakeAllProducts.map(p => p.title));
      console.log("🤖 AI service returns recommended_ids:", ["p2"]);

      const res = await request(app)
        .get("/api/recommendations")
        .set("Cookie", [`${COOKIE_NAME}=${validToken}`]);

      console.log("\n📊 RESULT:", JSON.stringify(res.body.data));
      console.log("==================================================\n");

      expect(res.statusCode).toBe(200);
      expect(res.body.data).toEqual([{ id: "p2", title: "New suggestion" }]);
      expect(axios.post).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          user_id: "u1",
          user_events: fakeEvents,
          all_products: fakeAllProducts,
        })
      );
    });
  });