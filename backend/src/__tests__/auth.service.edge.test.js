jest.mock("../../prisma/models/user.model", () => ({
  FindUniqueUser: jest.fn(),
  findUserForTwoFactorDisable: jest.fn(),
  setTwoFactorSecretIfDisabled: jest.fn(),
  createUser: jest.fn(),
  updateUser: jest.fn(),
}));

jest.mock("bcrypt", () => ({
  hash: jest.fn().mockResolvedValue("hashed-password"),
  compare: jest.fn().mockResolvedValue(true),
}));

const userModel = require("../../prisma/models/user.model");
const authService = require("../services/auth.service");

const USER = {
  id: "b088338a-a598-49f4-bf76-ed1bbc3a67de",
  email: "online@example.test",
  username: "online_user",
  firstName: "Online",
  lastName: "User",
  passwordHash: "hashed-password",
  istwofactore: false,
};

describe("authentication presence edge cases", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.JWT_SECRET = "auth-service-edge-test";
    process.env.JWT_EXPIRES_IN = "1h";
    userModel.FindUniqueUser.mockResolvedValue({ ...USER });
    userModel.createUser.mockResolvedValue({ ...USER, lastSeenAt: null });
    userModel.updateUser.mockImplementation(async (id, updates) => ({
      ...USER,
      id,
      ...updates,
    }));
  });

  it("records online presence at registration instead of returning conflicting state", async () => {
    userModel.FindUniqueUser.mockResolvedValue(null);
    const { user } = await authService.registerUser({
      email: USER.email,
      username: USER.username,
      password: "Password123",
      firstName: USER.firstName,
      lastName: USER.lastName,
      gdprConsent: true,
    });

    expect(userModel.updateUser).toHaveBeenCalledWith(
      USER.id,
      { lastSeenAt: expect.any(Date) },
    );
    expect(user.lastSeenAt).toEqual(expect.any(Date));
  });

  it("records online presence on password login", async () => {
    const result = await authService.loginUser(USER.email, "Password123");

    expect(userModel.updateUser).toHaveBeenCalledWith(
      USER.id,
      { lastSeenAt: expect.any(Date) },
    );
    expect(result.user.id).toBe(USER.id);
    expect(result.updatedUser).toBeUndefined();
  });

  it("saves a generated secret when 2FA is disabled", async () => {
    userModel.setTwoFactorSecretIfDisabled.mockResolvedValue(1);

    await expect(
      authService.generateTwoFactorSecret(USER.id, "new-secret"),
    ).resolves.toBeUndefined();

    expect(userModel.setTwoFactorSecretIfDisabled).toHaveBeenCalledWith(
      USER.id,
      "new-secret",
    );
    expect(userModel.findUserForTwoFactorDisable).not.toHaveBeenCalled();
  });

  it("rejects generating a secret when 2FA is already enabled", async () => {
    userModel.setTwoFactorSecretIfDisabled.mockResolvedValue(0);
    userModel.findUserForTwoFactorDisable.mockResolvedValue({
      id: USER.id,
      istwofactore: true,
    });

    await expect(
      authService.generateTwoFactorSecret(USER.id, "new-secret"),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "2FA_ALREADY_ENABLED",
    });
  });

  it("returns not found when the user does not exist", async () => {
    userModel.setTwoFactorSecretIfDisabled.mockResolvedValue(0);
    userModel.findUserForTwoFactorDisable.mockResolvedValue(null);

    await expect(
      authService.generateTwoFactorSecret(USER.id, "new-secret"),
    ).rejects.toMatchObject({
      statusCode: 404,
      code: "USER_NOT_FOUND",
    });
  });
});
