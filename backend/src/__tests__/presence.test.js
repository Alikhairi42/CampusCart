const userModel = require("../../prisma/models/user.model");
const authService = require("../services/auth.service");

jest.mock("../../prisma/models/user.model");

describe("User presence", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("marks a user online", async () => {
    userModel.updateUser.mockResolvedValue({ id: "1", isOnline: true });

    await authService.setUserPresence("1", true);

    expect(userModel.updateUser).toHaveBeenCalledWith("1", {
      isOnline: true,
      lastSeenAt: null,
    });
  });

  it("marks a user offline with a last-seen timestamp", async () => {
    userModel.updateUser.mockResolvedValue({ id: "1", isOnline: false });

    await authService.setUserPresence("1", false);

    expect(userModel.updateUser).toHaveBeenCalledWith(
      "1",
      expect.objectContaining({
        isOnline: false,
        lastSeenAt: expect.any(Date),
      })
    );
  });
});
