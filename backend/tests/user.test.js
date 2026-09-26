const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const authService = require("../src/services/auth.service");

jest.mock("../src/services/auth.service");

describe("👤 User Profile API Tests", () => {
  beforeAll(() => {
    process.env.JWT_SECRET = "test-secret"; 
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ================= PUBLIC PROFILE =================
  describe("GET /api/users/:id", () => {
    
    it("✅ Should return public profile (200)", async () => {
      authService.findUserById.mockResolvedValue({ 
        id: "123", username: "abdelali", bio: "PO of the project" 
      });

      const res = await request(app).get("/api/users/123");
      
      expect(res.statusCode).toBe(200);
      expect(res.body.data.username).toBe("abdelali");
      expect(res.body.data.passwordHash).toBeUndefined(); // T2kdou bli password makykhrejshe
    });

    it("❌ Should return 404 if user not found", async () => {
      authService.findUserById.mockResolvedValue(null);

      const res = await request(app).get("/api/users/999");
      expect(res.statusCode).toBe(404);
    });
  });

  // ================= UPDATE PROFILE =================
  describe("PUT /api/users/me", () => {
    
    it("✅ Should update profile if authorized (200)", async () => {
      const validToken = jwt.sign({ userId: "1" }, process.env.JWT_SECRET);
      
      // Kan-kdbou bli update daz b naja7
      authService.updateUser.mockResolvedValue({ 
        id: "1", bio: "New Bio Updated" 
      });

      const res = await request(app)
        .put("/api/users/me")
        .set("Authorization", `Bearer ${validToken}`)
        .send({ bio: "New Bio Updated" });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.data.bio).toBe("New Bio Updated");
    });
  });

});