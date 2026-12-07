jest.mock("../../prisma/models/user.model", () => ({
  findUserById: jest.fn(),
}));

jest.mock("../../prisma/models/gdpr.model", () => ({
  creategdprrequest: jest.fn(),
  createDeleteRequest: jest.fn(),
  failDeleteRequest: jest.fn(),
  saveDeleteToken: jest.fn(),
  deleteToken: jest.fn(),
  gettoken: jest.fn(),
  getUserImages: jest.fn(),
  completeDelete: jest.fn(),
}));

jest.mock("../services/email.service", () => ({
  sendDeletionLinkEmail: jest.fn(),
  sendDeletionEmail: jest.fn(),
  sendDataExportEmail: jest.fn(),
}));

jest.mock("bcrypt", () => ({
  compare: jest.fn().mockResolvedValue(true),
}));

jest.mock("fs/promises", () => ({
  unlink: jest.fn().mockResolvedValue(),
}));

const userModel = require("../../prisma/models/user.model");
const gdprModel = require("../../prisma/models/gdpr.model");
const emailService = require("../services/email.service");
const fs = require("fs/promises");
const { createHash } = require("node:crypto");
const gdprService = require("../services/gdpr.service");

const USER_ID = "b088338a-a598-49f4-bf76-ed1bbc3a67de";
const CONFIRMATION_TOKEN = "d".repeat(64);

describe("GDPR deletion edge cases", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
    userModel.findUserById.mockResolvedValue({
      id: USER_ID,
      email: "user@example.test",
      username: "user",
      passwordHash: "hashed-password",
      avatarUrl: null,
    });
    gdprModel.gettoken.mockResolvedValue({
      userId: USER_ID,
      expiresAt: new Date(Date.now() + 60_000),
    });
    gdprModel.getUserImages.mockResolvedValue(["/uploads/product-image.png"]);
    gdprModel.completeDelete.mockResolvedValue();
    gdprModel.createDeleteRequest.mockResolvedValue({ id: "delete-request-id" });
    gdprModel.failDeleteRequest.mockResolvedValue();
    emailService.sendDeletionLinkEmail.mockResolvedValue(false);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("invalidates the delete token if confirmation email delivery fails", async () => {
    await expect(
      gdprService.RequestDeleteAccount(
        USER_ID,
        "Password123!",
        "https://example.test",
      ),
    ).rejects.toMatchObject({ code: "EMAIL_DELIVERY_FAILED" });

    expect(gdprModel.failDeleteRequest).toHaveBeenCalledWith(
      USER_ID,
      "delete-request-id",
      expect.any(String),
    );
  });

  it("does not remove account files if the database deletion fails", async () => {
    gdprModel.completeDelete.mockRejectedValue(new Error("database unavailable"));

    await expect(
      gdprService.confirmDelete(CONFIRMATION_TOKEN),
    ).rejects.toThrow("database unavailable");

    expect(fs.unlink).not.toHaveBeenCalled();
  });

  it("reports success and logs file cleanup failures after account deletion", async () => {
    const unlinkError = Object.assign(new Error("Permission denied"), { code: "EACCES" });
    fs.unlink.mockRejectedValueOnce(unlinkError);
    emailService.sendDeletionEmail.mockResolvedValueOnce(true);

    await expect(gdprService.confirmDelete(CONFIRMATION_TOKEN)).resolves.toEqual({
      success: true,
    });

    const tokenHash = createHash("sha256").update(CONFIRMATION_TOKEN).digest("hex");
    expect(gdprModel.gettoken).toHaveBeenCalledWith(tokenHash);
    expect(gdprModel.completeDelete).toHaveBeenCalledWith(USER_ID, tokenHash);
    expect(console.error).toHaveBeenCalledWith(
      "Some cleanup operations failed during account deletion:",
      [{ path: expect.stringContaining("product-image.png"), error: unlinkError }],
    );
  });
});
