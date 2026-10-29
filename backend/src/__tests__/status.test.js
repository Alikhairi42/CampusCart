const request = require("supertest");

// Fake Prisma so the test doesn't need a real database (CI-safe)
jest.mock("../config/prisma", () => ({ $queryRaw: jest.fn() }));

const prisma = require("../config/prisma");
const app = require("../app");

describe("GET /api/status", () => {
  it("returns 200 when the database is up", async () => {
    prisma.$queryRaw.mockResolvedValue([{ "?column?": 1 }]);
    const res = await request(app).get("/api/status");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.services.database).toBe("up");
  });

  it("returns 503 when the database is down", async () => {
    prisma.$queryRaw.mockRejectedValue(new Error("db down"));
    const res = await request(app).get("/api/status");
    expect(res.status).toBe(503);
    expect(res.body.services.database).toBe("down");
  });
});