const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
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
        bio: "PO of the project",
        campus: "Rabat",
        isOnline: true,
        createdAt: "2026-09-01T00:00:00.000Z",
      });

      const res = await request(app).get(`/api/users/${VALID_UUID}`);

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

  // ================= UPDATE PROFILE =================
  describe("PUT /api/users/me", () => {
    it("✅ Should update profile if authorized via cookie (200)", async () => {
      userService.updateMyProfile.mockResolvedValue({
        id: VALID_UUID,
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

  // ================= FRIENDS =================
  describe("GET /api/users/me/friends and /:id/friends", () => {
    it("✅ Should return friends list for current user", async () => {
      userService.getFriends.mockResolvedValue([
        { id: NOT_FOUND_UUID, username: "friend1", firstName: "Friend", lastName: "One" }
      ]);

      const res = await request(app)
        .get("/api/users/me/friends")
        .set("Cookie", [`${COOKIE_NAME}=${validToken}`]);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
    });

    it("✅ Should return friends list for another user by UUID", async () => {
      userService.getFriends.mockResolvedValue([]);

      const res = await request(app)
        .get(`/api/users/${NOT_FOUND_UUID}/friends`)
        .set("Cookie", [`${COOKIE_NAME}=${validToken}`]);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it("❌ Should return 400 when fetching friends with invalid UUID", async () => {
      const res = await request(app)
        .get("/api/users/invalid-uuid/friends")
        .set("Cookie", [`${COOKIE_NAME}=${validToken}`]);

      expect(res.statusCode).toBe(400);
      expect(res.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("❌ Should return 401 if not authenticated", async () => {
      const res = await request(app).get("/api/users/me/friends");
      expect(res.statusCode).toBe(401);
    });
  });
});
