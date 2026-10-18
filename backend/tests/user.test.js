const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const userService = require("../src/services/user.service");

jest.mock("../src/services/user.service");

const COOKIE_NAME = "token";

describe("👤 User Profile API Tests (Thin Controller + User Service Layer)", () => {
  beforeAll(() => {
    process.env.JWT_SECRET = "test-secret";
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ================= PUBLIC PROFILE =================
  describe("GET /api/users/:id", () => {
    it("✅ Should return public profile (200)", async () => {
      userService.getPublicProfile.mockResolvedValue({
        id: "123",
        username: "abdelali",
        firstName: "Abdelali",
        lastName: "Khairi",
        bio: "PO of the project",
        campus: "Rabat",
        isOnline: true,
        createdAt: "2026-09-01T00:00:00.000Z",
      });

      const res = await request(app).get("/api/users/123");

      expect(res.statusCode).toBe(200);
      expect(res.body.data.username).toBe("abdelali");
      expect(res.body.data.passwordHash).toBeUndefined();
    });

    it("❌ Should return 404 if user not found (Service throws 404)", async () => {
      userService.getPublicProfile.mockRejectedValue({
        statusCode: 404,
        code: "USER_NOT_FOUND",
        message: "User not found",
      });

      const res = await request(app).get("/api/users/999");
      expect(res.statusCode).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  // ================= UPDATE PROFILE =================
  describe("PUT /api/users/me", () => {
    it("✅ Should update profile if authorized via cookie (200)", async () => {
      const validToken = jwt.sign({ userId: "1" }, process.env.JWT_SECRET);

      userService.updateMyProfile.mockResolvedValue({
        id: "1",
        email: "abdelali@student.1337.ma",
        username: "abdelali",
        firstName: "Abdelali",
        lastName: "Khairi",
        bio: "New Bio Updated",
        phone: "0600000000",
        campus: "Rabat",
        preferredLanguage: "en",
      });

      const res = await request(app)
        .put("/api/users/me")
        .set("Cookie", [`${COOKIE_NAME}=${validToken}`])
        .send({ bio: "New Bio Updated" });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.bio).toBe("New Bio Updated");
      expect(userService.updateMyProfile).toHaveBeenCalledTimes(1);
    });

    it("❌ Should return 401 if no cookie provided", async () => {
      const res = await request(app)
        .put("/api/users/me")
        .send({ bio: "Hacked Bio" });

      expect(res.statusCode).toBe(401);
      expect(userService.updateMyProfile).not.toHaveBeenCalled();
    });

    it("❌ Should return 401 if cookie token is invalid", async () => {
      const res = await request(app)
        .put("/api/users/me")
        .set("Cookie", [`${COOKIE_NAME}=invalid.token.value`])
        .send({ bio: "Hacked Bio" });

      expect(res.statusCode).toBe(401);
      expect(userService.updateMyProfile).not.toHaveBeenCalled();
    });
  });
});