const request = require("supertest");
const app = require("../app"); // abdellah rah hena ghdmine b node.js bash bghash idoz f test rah bdlto qrah fhm 

describe("Health API", () => {
  it("Should return status ok", async () => {
    const res = await request(app).get("/api/health");
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe("ok");
  });
});