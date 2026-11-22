const request = require("supertest");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

jest.mock("../src/config/prisma", () => ({
  user: {
    findUnique: jest.fn(),
    delete: jest.fn(),
  },
  gdprRequest: {
    create: jest.fn(),
  },
}));

const prisma = require("../src/config/prisma");
const app = require("../src/app");
const emailService = require("../src/services/email.service");

const USER_ID = "a1111111-2222-3333-4444-555555555555";
const USER_EMAIL = "test-gdpr@student.1337.ma";
const VALID_PASSWORD = "Password123!";

describe("🛡️ GDPR API Tests (/api/gdpr)", () => {
  let validToken;
  let hashedPassword;

  beforeAll(async () => {
    process.env.JWT_SECRET = "test-gdpr-secret";
    hashedPassword = await bcrypt.hash(VALID_PASSWORD, 10);
  });

  beforeEach(() => {
    jest.clearAllMocks();
    emailService.clearSentEmails();
    validToken = jwt.sign({ userId: USER_ID }, process.env.JWT_SECRET);
    prisma.gdprRequest.create.mockResolvedValue({ id: "req-1" });
    prisma.user.delete.mockResolvedValue({});
  });

  // ================= EXPORT DATA TESTS =================
  describe("GET /api/gdpr/export", () => {
    it("❌ Returns 401 if unauthenticated", async () => {
      const res = await request(app).get("/api/gdpr/export");
      expect(res.statusCode).toBe(401);
    });

    it("❌ Returns 404 if user not found", async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      const res = await request(app)
        .get("/api/gdpr/export")
        .set("Cookie", [`token=${validToken}`]);

      expect(res.statusCode).toBe(404);
      expect(res.body.error.code).toBe("USER_NOT_FOUND");
    });

    it("✅ Successfully exports data without exposing passwordHash or twoFactorSecret", async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: USER_ID,
        email: USER_EMAIL,
        username: "gdpr_user",
        firstName: "GDPR",
        lastName: "Tester",
        passwordHash: hashedPassword,
        twoFactorSecret: "SECRET2FA123",
        products: [{ id: "prod-1", title: "Book", price: 10 }],
      });

      const res = await request(app)
        .get("/api/gdpr/export")
        .set("Cookie", [`token=${validToken}`]);

      expect(res.statusCode).toBe(200);
      expect(res.headers["content-disposition"]).toContain('filename="gdpr-export.json"');

      // The returned json should be parsed
      const exported = JSON.parse(res.text);
      expect(exported.id).toBe(USER_ID);
      expect(exported.email).toBe(USER_EMAIL);
      expect(exported.products).toHaveLength(1);

      // Sensitive security fields must be stripped
      expect(exported.passwordHash).toBeUndefined();
      expect(exported.twoFactorSecret).toBeUndefined();

      // Should log COMPLETED export request
      expect(prisma.gdprRequest.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: USER_ID,
            requestType: "EXPORT",
            status: "COMPLETED",
          }),
        })
      );

      // Verify data export confirmation email sent
      const sent = emailService.getSentEmails();
      expect(sent).toHaveLength(1);
      expect(sent[0].to).toBe(USER_EMAIL);
      expect(sent[0].subject).toContain("Data Export Confirmation");
    });
  });

  // ================= DELETE ACCOUNT TESTS =================
  describe("DELETE /api/gdpr/delete", () => {
    it("❌ Returns 401 if unauthenticated", async () => {
      const res = await request(app).delete("/api/gdpr/delete").send({ password: VALID_PASSWORD });
      expect(res.statusCode).toBe(401);
    });

    it("❌ Returns 404 if user not found", async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      const res = await request(app)
        .delete("/api/gdpr/delete")
        .set("Cookie", [`token=${validToken}`])
        .send({ password: VALID_PASSWORD });

      expect(res.statusCode).toBe(404);
    });

    it("❌ Returns 400 if password is missing", async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: USER_ID,
        email: USER_EMAIL,
        passwordHash: hashedPassword,
      });

      const res = await request(app)
        .delete("/api/gdpr/delete")
        .set("Cookie", [`token=${validToken}`])
        .send({});

      expect(res.statusCode).toBe(400);
      expect(res.body.error.code).toBe("NO_PASSWORD");

      // Should record FAILED gdpr request
      expect(prisma.gdprRequest.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            requestType: "DELETE",
            status: "FAILED",
          }),
        })
      );
    });

    it("❌ Returns 401 if password does not match", async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: USER_ID,
        email: USER_EMAIL,
        passwordHash: hashedPassword,
      });

      const res = await request(app)
        .delete("/api/gdpr/delete")
        .set("Cookie", [`token=${validToken}`])
        .send({ password: "WrongPassword!" });

      expect(res.statusCode).toBe(401);
      expect(res.body.error.code).toBe("NO_MATCH");
    });

    it("✅ Step 1: Successfully requests deletion and sends confirmation email with link", async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: USER_ID,
        email: USER_EMAIL,
        username: "gdpr_user",
        passwordHash: hashedPassword,
      });

      const res = await request(app)
        .delete("/api/gdpr/delete")
        .set("Cookie", [`token=${validToken}`])
        .send({ password: VALID_PASSWORD });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.pendingConfirmation).toBe(true);

      // Verify GDPR request logged as PENDING
      expect(prisma.gdprRequest.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: USER_ID,
            requestType: "DELETE",
            status: "PENDING",
          }),
        })
      );

      // Verify deletion confirmation link email sent
      const sent = emailService.getSentEmails();
      expect(sent).toHaveLength(1);
      expect(sent[0].to).toBe(USER_EMAIL);
      expect(sent[0].subject).toContain("Confirm Account Deletion");
      expect(sent[0].text).toContain("/api/gdpr/confirm-delete?token=");
    });
  });

  // ================= CONFIRM DELETE LINK TESTS =================
  describe("GET & POST /api/gdpr/confirm-delete", () => {
    it("❌ GET returns 400 if token is missing", async () => {
      const res = await request(app).get("/api/gdpr/confirm-delete");
      expect(res.statusCode).toBe(400);
      expect(res.text).toContain("Missing token");
    });

    it("✅ GET renders confirmation form with submit button if token provided", async () => {
      const res = await request(app).get("/api/gdpr/confirm-delete?token=valid.token.here");
      expect(res.statusCode).toBe(200);
      expect(res.text).toContain('action="/api/gdpr/confirm-delete"');
      expect(res.text).toContain('value="valid.token.here"');
      expect(res.text).toContain("Confirm deletion");
    });

    it("❌ POST returns 400 if token is missing", async () => {
      const res = await request(app).post("/api/gdpr/confirm-delete").send({});
      expect(res.statusCode).toBe(400);
      expect(res.body.error.code).toBe("MISSING_TOKEN");
    });

    it("❌ POST returns 400 if token is invalid or expired", async () => {
      const res = await request(app)
        .post("/api/gdpr/confirm-delete")
        .send({ token: "invalid.token.here" });
      expect(res.statusCode).toBe(400);
      expect(res.body.error.code).toBe("INVALID_TOKEN");
    });

    it("✅ Step 2: POST confirms deletion via token, deletes user, clears cookie, and sends final email", async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: USER_ID,
        email: USER_EMAIL,
        username: "gdpr_user",
      });

      const confirmToken = jwt.sign(
        { userId: USER_ID, action: "CONFIRM_DELETE" },
        process.env.JWT_SECRET,
        { expiresIn: "15m" }
      );

      const res = await request(app)
        .post("/api/gdpr/confirm-delete")
        .send({ token: confirmToken })
        .set("Accept", "application/json");

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);

      // Verify user deleted from database
      expect(prisma.user.delete).toHaveBeenCalledWith({
        where: { id: USER_ID },
      });

      // Verify GDPR request logged as COMPLETED
      expect(prisma.gdprRequest.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: USER_ID,
            requestType: "DELETE",
            status: "COMPLETED",
          }),
        })
      );

      // Verify cookie cleared
      const setCookie = res.headers["set-cookie"];
      expect(setCookie).toBeDefined();
      expect(setCookie[0]).toMatch(/token=;/);

      // Verify final deletion email dispatched
      const sent = emailService.getSentEmails();
      expect(sent).toHaveLength(1);
      expect(sent[0].to).toBe(USER_EMAIL);
      expect(sent[0].subject).toContain("Account Deletion Confirmation");
    });
  });
});
