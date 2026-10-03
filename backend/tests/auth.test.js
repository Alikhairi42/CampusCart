const request = require("supertest");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const authService = require("../src/services/auth.service");

jest.mock("../src/services/auth.service");

// Smiyt cookie li kat-stockiw fiha JWT (beddlha ila kant mokhtalifa f code dyalk)
const COOKIE_NAME = "token";

describe("🔐 Auth API Tests", () => {
  beforeAll(() => {
    process.env.JWT_SECRET = "test-secret";
    process.env.JWT_EXPIRES_IN = "1h";
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ================= REGISTER TESTS =================
  describe("POST /api/auth/register", () => {
    it("✅ Should register a new user successfully (201) and set httpOnly cookie", async () => {
      authService.findUserByEmail.mockResolvedValue(null);
      authService.findUserByUsername.mockResolvedValue(null);
      authService.createUser.mockResolvedValue({
        id: "1",
        email: "new@student.1337.ma",
      });

      const res = await request(app).post("/api/auth/register").send({
        email: "new@student.1337.ma",
        password: "StrongPassword123!",
        username: "new_user",
        firstName: "New",
        lastName: "User",
        gdprConsent: true,
      });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);

      // Token ma bqach f body, kayji f cookie httpOnly
      expect(res.body.data.token).toBeUndefined();
      const cookies = res.headers["set-cookie"];
      expect(cookies).toBeDefined();
      expect(cookies[0]).toMatch(new RegExp(`${COOKIE_NAME}=`));
      expect(cookies[0]).toMatch(/HttpOnly/i);
    });

    it("❌ Should return 409 if email already exists", async () => {
      authService.findUserByEmail.mockResolvedValue({ id: "1" });

      const res = await request(app).post("/api/auth/register").send({
        email: "exist@student.1337.ma",
        password: "StrongPassword123!",
        username: "user2",
        firstName: "Test",
        lastName: "Test",
        gdprConsent: true,
      });

      expect(res.statusCode).toBe(409);
      expect(res.body.error.message).toContain("Email");
    });

    it("❌ Should return 400 Validation Error for weak password", async () => {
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
  });

  // ================= LOGIN TESTS =================
  describe("POST /api/auth/login", () => {
    it("✅ Should login successfully (200) and set httpOnly cookie", async () => {
      const hashedPassword = await bcrypt.hash("MyPassword123!", 10);
      authService.findUserByEmail.mockResolvedValue({
        id: "1",
        email: "test@student.ma",
        passwordHash: hashedPassword,
      });

      const res = await request(app).post("/api/auth/login").send({
        email: "test@student.ma",
        password: "MyPassword123!",
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.token).toBeUndefined();

      const cookies = res.headers["set-cookie"];
      expect(cookies).toBeDefined();
      expect(cookies[0]).toMatch(new RegExp(`${COOKIE_NAME}=`));
      expect(cookies[0]).toMatch(/HttpOnly/i);
    });

    it("❌ Should return 401 for wrong password and NOT set cookie", async () => {
      const hashedPassword = await bcrypt.hash("CorrectPassword123!", 10);
      authService.findUserByEmail.mockResolvedValue({
        id: "1",
        email: "test@student.ma",
        passwordHash: hashedPassword,
      });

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
    it("✅ Should return user data if cookie token is valid (200)", async () => {
      const validToken = jwt.sign({ userId: "1" }, process.env.JWT_SECRET);
      authService.findUserById.mockResolvedValue({
        id: "1",
        username: "abdelali",
      });

      const res = await request(app)
        .get("/api/auth/me")
        .set("Cookie", [`${COOKIE_NAME}=${validToken}`]);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.username).toBe("abdelali");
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
});