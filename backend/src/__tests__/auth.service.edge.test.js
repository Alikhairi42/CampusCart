jest.mock("../../prisma/models/user.model", () => ({
  findUserByEmail: jest.fn(),
  findUserByUsername: jest.fn(),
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
    userModel.findUserByEmail.mockResolvedValue({ ...USER });
    userModel.findUserByUsername.mockResolvedValue(null);
    userModel.createUser.mockResolvedValue({ ...USER, lastSeenAt: null });
    userModel.updateUser.mockImplementation(async (id, updates) => ({
      ...USER,
      id,
      ...updates,
    }));
  });

  it("records online presence at registration instead of returning conflicting state", async () => {
    userModel.findUserByEmail.mockResolvedValue(null);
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
});
