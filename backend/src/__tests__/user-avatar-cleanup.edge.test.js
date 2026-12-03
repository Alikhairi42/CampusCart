jest.mock("../../prisma/models/user.model", () => ({
  findUserById: jest.fn(),
  updateUser: jest.fn(),
}));

jest.mock("fs/promises", () => ({
  unlink: jest.fn().mockResolvedValue(),
}));

const userModel = require("../../prisma/models/user.model");
const fs = require("fs/promises");
const userService = require("../services/user.service");

describe("avatar cleanup edge cases", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
    userModel.findUserById.mockResolvedValue({ avatarUrl: null });
    userModel.updateUser.mockRejectedValue(new Error("database unavailable"));
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("does not treat a caller-provided remote avatar URL as an uploaded file", async () => {
    await expect(
      userService.updateMyProfile("user-id", {
        avatarUrl: "https://example.test/avatar.png",
      }),
    ).rejects.toThrow("database unavailable");

    expect(fs.unlink).not.toHaveBeenCalled();
  });
});
