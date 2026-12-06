const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const AppError = require("../src/utils/AppError");
const userService = require("../src/services/user.service");

jest.mock("../src/services/user.service");

const COOKIE_NAME = "token";
const VALID_UUID = "b088338a-a598-49f4-bf76-ed1bbc3a67de";
const NOT_FOUND_UUID = "c088338a-a598-49f4-bf76-ed1bbc3a67df";

process.env.JWT_SECRET = "test-secret";

describe("👤 User Profile API Tests (Thin Controller + User Service Layer)", () => {
  let validToken;

  beforeEach(() => {
    jest.clearAllMocks();
    validToken = jwt.sign({ userId: VALID_UUID }, process.env.JWT_SECRET);
  });

  // ================= PUBLIC PROFILE =================
  describe("GET /api/users/:id", () => {
    it("✅ Should return public profile (200)", async () => {
      userService.getPublicProfile.mockResolvedValue({
        id: VALID_UUID,
        username: "abdelali",
        firstName: "Abdelali",
        lastName: "Khairi",
        email: "private@example.com",
        phone: "0612345678",
        bio: "PO of the project",
        campus: "Rabat",
        isOnline: true,
        createdAt: "2026-09-01T00:00:00.000Z",
      });

      const res = await request(app).get(`/api/users/${VALID_UUID}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.username).toBe("abdelali");
      expect(res.body.data.passwordHash).toBeUndefined();
      expect(res.body.data).not.toHaveProperty("email");
      expect(res.body.data).not.toHaveProperty("phone");
    });

    it("❌ Should return 404 if user not found (Service throws 404)", async () => {
      userService.getPublicProfile.mockRejectedValue(
        new AppError("User not found", 404, "USER_NOT_FOUND")
      );

      const res = await request(app).get(`/api/users/${NOT_FOUND_UUID}`);
      expect(res.statusCode).toBe(404);
      expect(res.body.success).toBe(false);
    });

    it("❌ Should return 400 if user id is not a valid UUID", async () => {
      const res = await request(app).get("/api/users/not-a-valid-uuid");
      expect(res.statusCode).toBe(400);
      expect(res.body.error.code).toBe("VALIDATION_ERROR");
      expect(userService.getPublicProfile).not.toHaveBeenCalled();
    });
  });

  describe("PUT /api/users/me", () => {
    it.each(["123456789", "1234567890123456", "123456789012345678901"])(
      "rejects phone numbers outside 10 to 15 digits before updating: %s",
      async (phone) => {
        const res = await request(app)
          .put("/api/users/me")
          .set("Cookie", [`${COOKIE_NAME}=${validToken}`])
          .send({ phone });

        expect(res.statusCode).toBe(400);
        expect(res.body.error.code).toBe("VALIDATION_ERROR");
        expect(userService.updateMyProfile).not.toHaveBeenCalled();
      },
    );
  });
});