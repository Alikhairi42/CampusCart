jest.mock("../config/prisma", () => ({
  friendship: {
    update: jest.fn(),
  },
}));

jest.mock("../services/presence.service", () => ({
  isUserOnline: jest.fn((lastSeenAt) => Boolean(lastSeenAt)),
}));

const prisma = require("../config/prisma");
const friendsModel = require("../../prisma/models/friends.model");

describe("friend response presence", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("attaches online state to the included requester", async () => {
    const lastSeenAt = new Date();
    prisma.friendship.update.mockResolvedValue({
      id: "friendship-id",
      status: "ACCEPTED",
      requester: {
        id: "requester-id",
        lastSeenAt,
      },
    });

    const result = await friendsModel.updateFriend("friendship-id", {
      status: "ACCEPTED",
    });

    expect(result.requester.isOnline).toBe(true);
  });
});
