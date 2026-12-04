const userModel = require("../../prisma/models/user.model");
const presenceService = require("../services/presence.service");

jest.mock("../../prisma/models/user.model");

describe("User presence", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("marks a user online with a last-seen timestamp", async () => {
    userModel.updateUser.mockResolvedValue({ id: "1", lastSeenAt: new Date() });

    await presenceService.setUserPresence("1", true);

    expect(userModel.updateUser).toHaveBeenCalledWith("1", {
      lastSeenAt: expect.any(Date),
    });
  });

  it("clears the last-seen timestamp when marked offline", async () => {
    userModel.updateUser.mockResolvedValue({ id: "1", lastSeenAt: null });

    await presenceService.setUserPresence("1", false);

    expect(userModel.updateUser).toHaveBeenCalledWith("1", {
      lastSeenAt: null,
    });
  });

  it("computes online status from lastSeenAt within timeout", () => {
    expect(presenceService.isUserOnline(new Date())).toBe(true);
    expect(presenceService.isUserOnline(new Date(Date.now() - 65_000))).toBe(false);
    expect(presenceService.isUserOnline(null)).toBe(false);
  });
});
