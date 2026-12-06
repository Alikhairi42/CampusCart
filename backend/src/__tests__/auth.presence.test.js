jest.mock("bcrypt", () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));
jest.mock("jsonwebtoken", () => ({
  sign: jest.fn(() => "access-token"),
}));
jest.mock("../../prisma/models/user.model", () => ({
  FindUniqueUser: jest.fn(),
  createUser: jest.fn(),
}));
jest.mock("../services/presence.service", () => ({
  setUserPresence: jest.fn(),
}));

const bcrypt = require("bcrypt");
const userModel = require("../../prisma/models/user.model");
const presenceService = require("../services/presence.service");
const authService = require("../services/auth.service");

describe("Authentication presence", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.JWT_SECRET = "test-secret";
    process.env.JWT_EXPIRES_IN = "1h";
  });

  it("persists online presence after registration", async () => {
    const user = { id: "user-1", email: "student@example.com" };
    const updatedUser = { ...user, lastSeenAt: new Date() };
    userModel.FindUniqueUser.mockResolvedValue(null);
    userModel.createUser.mockResolvedValue(user);
    bcrypt.hash.mockResolvedValue("hashed-password");
    presenceService.setUserPresence.mockResolvedValue(updatedUser);

    const result = await authService.registerUser({
      email: user.email,
      username: "student",
      password: "password",
    });

    expect(presenceService.setUserPresence).toHaveBeenCalledWith(user.id, true);
    expect(result.user).toBe(updatedUser);
  });

  it("persists online presence after login", async () => {
    const user = {
      id: "user-1",
      email: "student@example.com",
      passwordHash: "hashed-password",
    };
    const updatedUser = { ...user, lastSeenAt: new Date() };
    userModel.FindUniqueUser.mockResolvedValue(user);
    bcrypt.compare.mockResolvedValue(true);
    presenceService.setUserPresence.mockResolvedValue(updatedUser);

    const result = await authService.loginUser(user.email, "password");

    expect(presenceService.setUserPresence).toHaveBeenCalledWith(user.id, true);
    expect(result.user).toBe(updatedUser);
  });
});
