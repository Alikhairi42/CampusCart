const request = require("supertest");
const jwt = require("jsonwebtoken");
const { authenticator } = require("otplib");
const app = require("../src/app");
const AppError = require("../src/utils/AppError");
const authService = require("../src/services/auth.service");
const presenceService = require("../src/services/presence.service");

jest.mock("../src/services/auth.service");
jest.mock("../src/services/presence.service");

const COOKIE_NAME = "token";

describe("🔐 Auth API Tests (Thin Controller + Service Layer)", () => {
  beforeAll(() => {
    process.env.JWT_SECRET = "test-secret";
    process.env.JWT_EXPIRES_IN = "1h";
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
  });

  // ================= REGISTER TESTS =================
  describe("POST /api/auth/register", () => {
    it("✅ Should register a new user successfully (201) and set httpOnly cookie", async () => {
      authService.registerUser.mockResolvedValue({
        user: {
          id: "1",
          email: "New@Student.1337.MA",
          username: "new_user",
          firstName: "New",
          lastName: "User",
          phone: "0612345678",
          avatarUrl: "https://example.com/avatar.png",
        },
        token: jwt.sign({ userId: "1" }, process.env.JWT_SECRET),
      });

      const res = await request(app).post("/api/auth/register").send({
        email: "New@Student.1337.MA",
        password: "StrongPassword123!",
        username: "new_user",
        firstName: "New",
        lastName: "User",
        phone: "0612345678",
        avatarUrl: "https://example.com/avatar.png",
        gdprConsent: true,
      });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);

      const userData = res.body.data?.user || res.body.data;
      expect(userData).toBeDefined();
      expect(userData.email).toBe("new@student.1337.ma");
      expect(userData.phone).toBe("0612345678");
      expect(res.body.data?.token).toBeUndefined();

      const cookies = res.headers["set-cookie"];
      expect(cookies).toBeDefined();
      expect(cookies[0]).toMatch(new RegExp(`${COOKIE_NAME}=`));
      expect(cookies[0]).toMatch(/HttpOnly/i);
      expect(cookies[0]).toMatch(/SameSite=Strict/i);
      expect(authService.registerUser).toHaveBeenCalledWith(
        expect.objectContaining({ email: "new@student.1337.ma" }),
      );
    });

    it("❌ Should return 409 if email already exists (Service throws 409)", async () => {
      authService.registerUser.mockRejectedValue(
        new AppError("Email already registered", 409, "EMAIL_EXISTS")
      );

      const res = await request(app).post("/api/auth/register").send({
        email: "exist@student.1337.ma",
        password: "StrongPassword123!",
        username: "user2",
        firstName: "Test",
        lastName: "Test",
        avatarUrl: "https://example.com/avatar.png",
        gdprConsent: true,
      });

      expect(res.statusCode).toBe(409);
      expect(res.body.success).toBe(false);
      expect(res.body.error.message).toContain("Email");
    });

    it("❌ Should return 400 Validation Error from Zod middleware for weak password", async () => {
      const res = await request(app).post("/api/auth/register").send({
        email: "test@student.1337.ma",
        password: "123", 
        username: "test",
        firstName: "Test",
        lastName: "Test",
        gdprConsent: true,
      });

      expect(res.statusCode).toBe(400);
    });

    it("❌ Should return 400 Validation Error for invalid phone format", async () => {
      const res = await request(app).post("/api/auth/register").send({
        email: "testphone@student.1337.ma",
        password: "StrongPassword123!",
        username: "testphone",
        firstName: "Test",
        lastName: "Phone",
        phone: "invalid-phone",
        gdprConsent: true,
      });

      expect(res.statusCode).toBe(400);
    });
  });

  // ================= LOGIN TESTS =================
  describe("POST /api/auth/login", () => {
    it("✅ Should use a temporary 2FA cookie and not set the normal token cookie", async () => {
      authService.loginUser.mockResolvedValue({
        user: {
          id: "1",
          email: "Test@Student.MA",
          username: "test_user",
          firstName: "Test",
          lastName: "User",
          avatarUrl: null,
        },
        token: jwt.sign({ userId: "1" }, process.env.JWT_SECRET),
        flag: true,
      });

      const res = await request(app).post("/api/auth/login").send({
        email: "Test@Student.MA",
        password: "MyPassword123!",
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.user.requires2fa).toBe(true);

      const cookies = res.headers["set-cookie"];
      expect(cookies).toBeDefined();
      expect(cookies[0]).toMatch(/2fa_token=/);
      expect(cookies[0]).toMatch(/SameSite=Strict/i);
      expect(cookies.join(";")).not.toMatch(new RegExp(`^token=|;\\s*token=`));
    });

    it("✅ Should login successfully (200) and set httpOnly cookie", async () => {
      authService.loginUser.mockResolvedValue({
        user: {
          id: "1",
          email: "test@student.ma",
          username: "test_user",
          firstName: "Test",
          lastName: "User",
          avatarUrl: null,
        },
        token: jwt.sign({ userId: "1" }, process.env.JWT_SECRET),
      });

      const res = await request(app).post("/api/auth/login").send({
        email: "test@student.ma",
        password: "MyPassword123!",
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);

      const userData = res.body.data?.user || res.body.data;
      expect(userData).toBeDefined();
      expect(userData.username).toBe("test_user");
      expect(userData.email).toBe("test@student.ma");

      const cookies = res.headers["set-cookie"];
      expect(cookies).toBeDefined();
      expect(cookies[0]).toMatch(new RegExp(`${COOKIE_NAME}=`));
      expect(cookies[0]).toMatch(/HttpOnly/i);
      expect(cookies[0]).toMatch(/SameSite=Strict/i);
      expect(authService.loginUser).toHaveBeenCalledWith(
        "test@student.ma",
        "MyPassword123!",
      );
    });

    it("❌ Should return 401 for wrong credentials thrown by service", async () => {
      authService.loginUser.mockRejectedValue(
        new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS")
      );

      const res = await request(app).post("/api/auth/login").send({
        email: "test@student.ma",
        password: "WrongPassword!!!",
      });

      expect(res.statusCode).toBe(401);
      expect(res.headers["set-cookie"]).toBeUndefined();
    });
  });

  // ================= GET ME TESTS =================
  describe("GET /api/auth/me", () => {
    it("❌ Should reject a 2FA challenge token used as a normal access token", async () => {
      const challengeToken = jwt.sign(
        { userId: "1", purpose: "2FA_LOGIN" },
        process.env.JWT_SECRET,
        { expiresIn: "5m" }
      );

      const res = await request(app)
        .get("/api/auth/me")
        .set("Cookie", [`${COOKIE_NAME}=${challengeToken}`]);

      expect(res.statusCode).toBe(401);
      expect(res.body.error.code).toBe("INVALID_TOKEN");
      expect(authService.getUserProfile).not.toHaveBeenCalled();
    });

    it("✅ Should return user data if cookie token is valid (200)", async () => {
      const validToken = jwt.sign({ userId: "1" }, process.env.JWT_SECRET);
      authService.getUserProfile.mockResolvedValue({
        id: "1",
        email: "abdelali@student.1337.ma",
        username: "abdelali",
        firstName: "Abdelali",
        lastName: "Khairi",
        bio: "CampusCart project owner",
        avatarUrl: null,
        istwofactore: true,
        lastSeenAt: new Date(),
        isOnline: false,
      });
      presenceService.isUserOnline.mockReturnValue(true);

      const res = await request(app)
        .get("/api/auth/me")
        .set("Cookie", [`${COOKIE_NAME}=${validToken}`]);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);

      const userData = res.body.data?.user || res.body.data;
      expect(userData).toBeDefined();
      expect(userData.username).toBe("abdelali");
      expect(userData.bio).toBe("CampusCart project owner");
      expect(userData.isOnline).toBe(true);
      expect(userData.twoFactorEnabled).toBe(true);
      expect(presenceService.isUserOnline).toHaveBeenCalledWith(
        expect.any(Date),
      );
    });

    it("✅ Should return twoFactorEnabled: false when 2FA is disabled", async () => {
      const validToken = jwt.sign({ userId: "1" }, process.env.JWT_SECRET);
      authService.getUserProfile.mockResolvedValue({
        id: "1",
        email: "abdelali@student.1337.ma",
        username: "abdelali",
        firstName: "Abdelali",
        lastName: "Khairi",
        avatarUrl: null,
        istwofactore: false,
        lastSeenAt: new Date(),
      });
      presenceService.isUserOnline.mockReturnValue(true);

      const res = await request(app)
        .get("/api/auth/me")
        .set("Cookie", [`${COOKIE_NAME}=${validToken}`]);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.user.twoFactorEnabled).toBe(false);
    });

    it("❌ Should return 401 if no cookie provided", async () => {
      const res = await request(app).get("/api/auth/me");
      expect(res.statusCode).toBe(401);
    });

    it("❌ Should return 401 if cookie token is invalid", async () => {
      const res = await request(app)
        .get("/api/auth/me")
        .set("Cookie", [`${COOKIE_NAME}=invalid.token.value`]);

      expect(res.statusCode).toBe(401);
    });

    it("❌ Should return 401 if cookie token is expired", async () => {
      const expiredToken = jwt.sign({ userId: "1" }, process.env.JWT_SECRET, {
        expiresIn: -10,
      });

      const res = await request(app)
        .get("/api/auth/me")
        .set("Cookie", [`${COOKIE_NAME}=${expiredToken}`]);

      expect(res.statusCode).toBe(401);
    });
  });

  // ================= LOGOUT TESTS =================
  describe("POST /api/auth/logout", () => {
    it("✅ Should logout successfully, clearing the token cookie (200)", async () => {
      const validToken = jwt.sign({ userId: "1" }, process.env.JWT_SECRET);

      const res = await request(app)
        .post("/api/auth/logout")
        .set("Cookie", [`${COOKIE_NAME}=${validToken}`]);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);

      const cookies = res.headers["set-cookie"];
      expect(cookies).toBeDefined();
      expect(cookies[0]).toMatch(new RegExp(`${COOKIE_NAME}=;`));
      expect(cookies[0]).toMatch(/SameSite=Strict/i);
      expect(presenceService.setUserPresence).toHaveBeenCalledWith("1", false);
    });

    it("❌ Should return 401 if not authenticated", async () => {
      const res = await request(app).post("/api/auth/logout");
      expect(res.statusCode).toBe(401);
    });
  });

  // ================= 2FA AUTH CHECKS =================
  describe("2FA Endpoints require authentication", () => {
    it("❌ /2fa/generate should return 401 without cookie", async () => {
      const res = await request(app).get("/api/auth/2fa/generate");
      expect(res.statusCode).toBe(401);
    });

    it("returns 409 instead of a new QR secret when 2FA is already enabled", async () => {
      authService.generateTwoFactorSecret.mockRejectedValue(
        new AppError("Two-factor authentication is already enabled", 409, "2FA_ALREADY_ENABLED"),
      );
      const validToken = jwt.sign({ userId: "1" }, process.env.JWT_SECRET);

      const res = await request(app)
        .get("/api/auth/2fa/generate")
        .set("Cookie", [`${COOKIE_NAME}=${validToken}`]);

      expect(res.statusCode).toBe(409);
      expect(res.body.error.code).toBe("2FA_ALREADY_ENABLED");
      expect(res.body.data).toBeUndefined();
      expect(authService.generateTwoFactorSecret).toHaveBeenCalledWith(
        "1",
        expect.any(String),
      );
    });

    it("❌ /2fa/enable should return 401 without cookie", async () => {
      const res = await request(app).post("/api/auth/2fa/enable").send({ code: "123456" });
      expect(res.statusCode).toBe(401);
    });

    it("❌ /2fa/verify-login should return 401 without cookie", async () => {
      const res = await request(app).post("/api/auth/2fa/verify-login").send({ code: "123456" });
      expect(res.statusCode).toBe(401);
    });

    it("✅ /2fa/disable should verify and disable 2FA for an authenticated user", async () => {
      const validToken = jwt.sign({ userId: "1" }, process.env.JWT_SECRET);
      authService.disableTwoFactor.mockResolvedValue();

      const res = await request(app)
        .post("/api/auth/2fa/disable")
        .set("Cookie", [`${COOKIE_NAME}=${validToken}`])
        .send({ password: "Password123!", code: "123456" });

      expect(res.statusCode).toBe(200);
      expect(res.body).toEqual({
        success: true,
        message: "2FA has been disabled successfully",
      });
      expect(authService.disableTwoFactor).toHaveBeenCalledWith(
        "1",
        "Password123!",
        "123456"
      );
    });

    it("❌ /2fa/disable should reject malformed codes before calling the service", async () => {
      const validToken = jwt.sign({ userId: "1" }, process.env.JWT_SECRET);

      const res = await request(app)
        .post("/api/auth/2fa/disable")
        .set("Cookie", [`${COOKIE_NAME}=${validToken}`])
        .send({ password: "Password123!", code: "123" });

      expect(res.statusCode).toBe(400);
      expect(res.body.error.code).toBe("VALIDATION_ERROR");
      expect(authService.disableTwoFactor).not.toHaveBeenCalled();
    });

    describe("POST /api/auth/2fa/verify-login", () => {
      it("marks the user online using the persisted timestamp after verification", async () => {
        const twoFactorToken = jwt.sign(
          { userId: "1", email: "test@student.ma", purpose: "2FA_LOGIN" },
          process.env.JWT_SECRET,
          { expiresIn: "5m" },
        );
        const lastSeenAt = new Date();
        authService.getUserProfile.mockResolvedValue({
          id: "1",
          email: "Test@Student.MA",
          username: "test_user",
          firstName: "Test",
          lastName: "User",
          istwofactore: true,
          twoFactorSecret: "test-secret",
        });
        presenceService.setUserPresence.mockResolvedValue({ lastSeenAt });
        presenceService.isUserOnline.mockReturnValue(true);
        jest.spyOn(authenticator, "check").mockReturnValue(true);

        const res = await request(app)
          .post("/api/auth/2fa/verify-login")
          .set("Cookie", [`2fa_token=${twoFactorToken}`])
          .send({ code: "123456" });

        expect(res.statusCode).toBe(200);
        expect(res.body.data.user.isOnline).toBe(true);
        expect(res.body.data.user.email).toBe("test@student.ma");
        expect(res.body.data.user.twoFactorEnabled).toBe(true);
        expect(res.headers["set-cookie"].join(";")).toMatch(/token=/);
        expect(res.headers["set-cookie"].every((cookie) => /SameSite=Strict/i.test(cookie))).toBe(true);
        expect(presenceService.setUserPresence).toHaveBeenCalledWith("1", true);
        expect(presenceService.isUserOnline).toHaveBeenCalledWith(lastSeenAt);
      });

      it("❌ Should reject an invalid TOTP code on /2fa/verify-login (401)", async () => {
        const twoFactorToken = jwt.sign(
          { userId: "1", email: "test@student.ma", purpose: "2FA_LOGIN" },
          process.env.JWT_SECRET,
          { expiresIn: "5m" },
        );
        authService.getUserProfile.mockResolvedValue({
          id: "1",
          email: "test@student.ma",
          username: "test_user",
          firstName: "Test",
          lastName: "User",
          istwofactore: true,
          twoFactorSecret: "test-secret",
        });
        jest.spyOn(authenticator, "check").mockReturnValue(false);

        const res = await request(app)
          .post("/api/auth/2fa/verify-login")
          .set("Cookie", [`2fa_token=${twoFactorToken}`])
          .send({ code: "000000" });

        expect(res.statusCode).toBe(401);
        expect(res.body.error.code).toBe("INVALID_2FA_CODE");
        expect(res.headers["set-cookie"]).toBeUndefined();
        expect(presenceService.setUserPresence).not.toHaveBeenCalled();
      });
    });
  });
});