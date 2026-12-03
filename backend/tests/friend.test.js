const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const friendService = require("../src/services/friend.service");

jest.mock("../src/services/friend.service");

const USER_ID = "b088338a-a598-49f4-bf76-ed1bbc3a67de";
const TARGET_ID = "c088338a-a598-49f4-bf76-ed1bbc3a67df";

process.env.JWT_SECRET = "test-secret";

describe("Friend relationship API", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("checks a friendship using the target id from the route", async () => {
    const token = jwt.sign({ userId: USER_ID }, process.env.JWT_SECRET);
    friendService.checkfriends.mockResolvedValue({ friendshipId: null });

    const res = await request(app)
      .get(`/api/friends/checkisfriend/${TARGET_ID}`)
      .set("Cookie", [`token=${token}`]);

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toEqual({ friendshipId: null });
    expect(friendService.checkfriends).toHaveBeenCalledWith(USER_ID, TARGET_ID);
  });

  it("rejects an invalid target id before checking the friendship", async () => {
    const token = jwt.sign({ userId: USER_ID }, process.env.JWT_SECRET);

    const res = await request(app)
      .get("/api/friends/checkisfriend/not-a-uuid")
      .set("Cookie", [`token=${token}`]);

    expect(res.statusCode).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(friendService.checkfriends).not.toHaveBeenCalled();
  });
});
