jest.mock("fs/promises", () => ({
  unlink: jest.fn().mockResolvedValue(),
}));

const { z } = require("zod");
const fs = require("fs/promises");
const validate = require("../middleware/validate");

describe("uploaded files on validation failures", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("removes staged files when a profile body fails validation", async () => {
    const req = {
      body: { bio: 123 },
      file: { path: "/uploads/avatar.png" },
    };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    const next = jest.fn();

    await validate(z.object({ bio: z.string() }))(req, res, next);

    expect(fs.unlink).toHaveBeenCalledWith("/uploads/avatar.png");
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("removes all staged files when product body validation fails", async () => {
    const req = {
      body: { price: "invalid" },
      files: [
        { path: "/uploads/first.png" },
        { path: "/uploads/second.png" },
      ],
    };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    const next = jest.fn();

    await validate(z.object({ price: z.number() }))(req, res, next);

    expect(fs.unlink).toHaveBeenCalledWith("/uploads/first.png");
    expect(fs.unlink).toHaveBeenCalledWith("/uploads/second.png");
    expect(res.status).toHaveBeenCalledWith(400);
  });
});
