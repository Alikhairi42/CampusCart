const request = require("supertest");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

jest.mock("../src/config/prisma", () => {
  const prismaMock = {
    user: {
      findUnique: jest.fn(),
      delete: jest.fn(),
    },
    product: {
      findMany: jest.fn(),
    },
    gdprRequest: {
      create: jest.fn(),
      updateMany: jest.fn(),
    },
    deleteToken: {
      upsert: jest.fn(),
      deleteMany: jest.fn(),
      findUnique: jest.fn(),
      delete: jest.fn(),
    },
  };

  prismaMock.$transaction = jest.fn((callback) => callback(prismaMock));
  return prismaMock;
});

jest.mock("../src/services/email.service", () => ({
  sendEmail: jest.fn(),
  sendDeletionLinkEmail: jest.fn(),
  sendDeletionEmail: jest.fn(),
  sendDataExportEmail: jest.fn(),
}));

const prisma = require("../src/config/prisma");
const emailService = require("../src/services/email.service");
const app = require("../src/app");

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
    validToken = jwt.sign({ userId: USER_ID }, process.env.JWT_SECRET);
    process.env.PUBLIC_BASE_URL = "https://campuscart.example";
    prisma.gdprRequest.create.mockResolvedValue({ id: "req-1" });
    prisma.gdprRequest.updateMany.mockResolvedValue({ count: 1 });
    prisma.user.delete.mockResolvedValue({});
    prisma.product.findMany.mockResolvedValue([]);
    prisma.deleteToken.upsert.mockResolvedValue({});
    prisma.deleteToken.delete.mockResolvedValue({});
    emailService.sendDeletionLinkEmail.mockResolvedValue(true);
    emailService.sendDeletionEmail.mockResolvedValue(true);
    emailService.sendDataExportEmail.mockResolvedValue(true);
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
        userId: USER_ID,
        email: USER_EMAIL,
        username: "gdpr_user",
        firstName: "GDPR",
        lastName: "Tester",
        passwordHash: hashedPassword,
        twoFactorSecret: "SECRET2FA123",
        products: [{ id: "prod-1", title: "Book", price: 10, images: [] }],
      });

      const res = await request(app)
        .get("/api/gdpr/export")
        .set("Cookie", [`token=${validToken}`]);

      expect(res.statusCode).toBe(200);
      expect(res.headers["content-disposition"]).toContain('filename="gdpr-export.json"');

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

      // Verify email service called
      expect(emailService.sendDataExportEmail).toHaveBeenCalledWith(
        USER_EMAIL,
        "gdpr_user"
      );
    });
  });

  // ================= DELETE ACCOUNT TESTS =================
  describe("DELETE /api/gdpr", () => {
    it("❌ Returns 401 if unauthenticated", async () => {
      const res = await request(app).delete("/api/gdpr").send({ password: VALID_PASSWORD });
      expect(res.statusCode).toBe(401);
    });

    it("❌ Returns 404 if user not found", async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      const res = await request(app)
        .delete("/api/gdpr")
        .set("Cookie", [`token=${validToken}`])
        .send({ password: VALID_PASSWORD });

      expect(res.statusCode).toBe(404);
    });

    it("❌ Returns 401 if password is missing", async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: USER_ID,
        userId: USER_ID,
        email: USER_EMAIL,
        passwordHash: hashedPassword,
      });

      const res = await request(app)
        .delete("/api/gdpr")
        .set("Cookie", [`token=${validToken}`])
        .send({});

      expect(res.statusCode).toBe(401);
    });

    it("❌ Returns 401 if password does not match", async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: USER_ID,
        userId: USER_ID,
        email: USER_EMAIL,
        passwordHash: hashedPassword,
      });

      const res = await request(app)
        .delete("/api/gdpr")
        .set("Cookie", [`token=${validToken}`])
        .send({ password: "WrongPassword!" });

      expect(res.statusCode).toBe(401);
    });

    it("✅ Step 1: Successfully requests deletion and sends confirmation email with link", async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: USER_ID,
        userId: USER_ID,
        email: USER_EMAIL,
        username: "gdpr_user",
        passwordHash: hashedPassword,
      });

      const res = await request(app)
        .delete("/api/gdpr")
        .set("Cookie", [`token=${validToken}`])
        .send({ password: VALID_PASSWORD });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.pendingConfirmation).toBe(true);

      // Verify token upserted in DB
      expect(prisma.deleteToken.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: USER_ID },
          create: expect.objectContaining({
            userId: USER_ID,
            token: expect.any(String),
          }),
        })
      );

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
      expect(emailService.sendDeletionLinkEmail).toHaveBeenCalledWith(
        USER_EMAIL,
        "gdpr_user",
        expect.stringMatching(
          /^https:\/\/campuscart\.example\/api\/gdpr\/confirm-delete\?token=[a-f0-9]{64}$/
        )
      );
    });

    it("❌ Returns 503 if the deletion confirmation email cannot be sent", async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: USER_ID,
        email: USER_EMAIL,
        username: "gdpr_user",
        passwordHash: hashedPassword,
      });
      emailService.sendDeletionLinkEmail.mockResolvedValue(false);

      const res = await request(app)
        .delete("/api/gdpr")
        .set("Cookie", [`token=${validToken}`])
        .send({ password: VALID_PASSWORD });

      expect(res.statusCode).toBe(503);
      expect(res.body.error.code).toBe("EMAIL_DELIVERY_FAILED");
      expect(prisma.deleteToken.deleteMany).toHaveBeenCalledWith({
        where: {
          userId: USER_ID,
          token: expect.any(String),
        },
      });
      expect(prisma.gdprRequest.updateMany).toHaveBeenCalledWith({
        where: {
          id: "req-1",
          userId: USER_ID,
          requestType: "DELETE",
          status: "PENDING",
        },
        data: { status: "FAILED" },
      });
    });

    it("❌ Returns configuration error if public base URL is missing", async () => {
      delete process.env.PUBLIC_BASE_URL;

      const res = await request(app)
        .delete("/api/gdpr")
        .set("Cookie", [`token=${validToken}`])
        .send({ password: VALID_PASSWORD });

      expect(res.statusCode).toBe(500);
      expect(res.body.error.code).toBe("INTERNAL_SERVER_ERROR");
      // expect(res.body.error.code).toBe("CONFIGURATION_ERROR");
      expect(prisma.user.findUnique).not.toHaveBeenCalled();
    });
  });

  // ================= CONFIRM DELETE LINK TESTS =================
  describe("GET & POST /api/gdpr/confirm-delete", () => {
    it("✅ GET renders a safe confirmation form and cancel link", async () => {
      const token = "a".repeat(64);
      const res = await request(app).get(`/api/gdpr/confirm-delete?token=${token}`);
      expect(res.statusCode).toBe(200);
      expect(res.text).toContain('action="/api/gdpr/confirm-delete"');
      expect(res.text).toContain(`value="${token}"`);
      expect(res.text).toContain("Confirm deletion");
      expect(res.text).toContain('href="/"');
      expect(res.headers["cache-control"]).toContain("no-store");
    });

    it("❌ GET rejects an invalid token without reflecting it into HTML", async () => {
      const maliciousToken = '<script>alert("xss")</script>';
      const res = await request(app)
        .get("/api/gdpr/confirm-delete")
        .query({ token: maliciousToken });

      expect(res.statusCode).toBe(400);
      expect(res.text).not.toContain(maliciousToken);
      expect(res.text).not.toContain("<script>");
    });

    it("❌ POST returns 400 if token is missing", async () => {
      const res = await request(app).post("/api/gdpr/confirm-delete").send({});
      expect(res.statusCode).toBe(400);
      expect(res.body.error.message).toBe("Token required");
    });

    it("❌ POST returns 400 if token is invalid or expired", async () => {
      prisma.deleteToken.findUnique.mockResolvedValue(null);

      const res = await request(app)
        .post("/api/gdpr/confirm-delete")
        .send({ token: "invalid.token.here" });
      expect(res.statusCode).toBe(400);
      expect(res.body.error.message).toBe("invalid or expired token");
    });

    it("❌ POST returns 400 if token is expired in database", async () => {
      prisma.deleteToken.findUnique.mockResolvedValue({
        userId: USER_ID,
        token: "expired.token",
        expiresAt: new Date(Date.now() - 60000), // expired 1 minute ago
      });

      const res = await request(app)
        .post("/api/gdpr/confirm-delete")
        .send({ token: "expired.token" });
      expect(res.statusCode).toBe(400);
      expect(res.body.error.message).toBe("invalid or expired token");
    });

    it("✅ Completes deletion even if the final notification email fails", async () => {
      const rawToken = "valid-random-hex-token-123456789";

      prisma.deleteToken.findUnique.mockResolvedValue({
        userId: USER_ID,
        token: rawToken,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      });

      prisma.user.findUnique.mockResolvedValue({
        id: USER_ID,
        userId: USER_ID,
        email: USER_EMAIL,
        username: "gdpr_user",
      });
      emailService.sendDeletionEmail.mockResolvedValue(false);

      const res = await request(app)
        .post("/api/gdpr/confirm-delete")
        .send({ token: rawToken });

      expect(res.statusCode).toBe(200);
      expect(res.text).toContain("Account successfully deleted!");

      // Verify token deleted from database
      expect(prisma.deleteToken.delete).toHaveBeenCalledWith({
        where: { token: rawToken },
      });

      // Verify user deleted from database
      expect(prisma.user.delete).toHaveBeenCalledWith({
        where: { id: USER_ID },
      });
      expect(prisma.product.findMany).toHaveBeenCalledWith({
        where: { sellerId: USER_ID },
        include: { images: true },
      });

      // Verify the pending GDPR request is completed in the transaction.
      expect(prisma.gdprRequest.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            userId: USER_ID,
            requestType: "DELETE",
            status: "PENDING",
          },
          data: expect.objectContaining({
            status: "COMPLETED",
            completedAt: expect.any(Date),
          }),
        }),
      );

      // Verify cookie cleared
      const setCookie = res.headers["set-cookie"];
      expect(setCookie).toBeDefined();
      expect(setCookie[0]).toMatch(/token=;/);
      expect(setCookie.every((cookie) => /SameSite=Strict/i.test(cookie))).toBe(true);

      // Verify final deletion email dispatched
      expect(emailService.sendDeletionEmail).toHaveBeenCalledWith(
        USER_EMAIL,
        "gdpr_user"
      );
    });
  });
});
