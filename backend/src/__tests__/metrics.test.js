const request = require("supertest");
const app = require("../app");

describe("GET /api/metrics", () => {
  it("exposes prometheus metrics", async () => {
    await request(app).get("/api/health"); // generate one request to count
    const res = await request(app).get("/api/metrics");
    expect(res.status).toBe(200);
    expect(res.text).toContain("http_requests_total");
  });
});