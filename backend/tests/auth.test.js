const request = require("supertest");
const app = require("../src/app");

describe("Auth API Tests", () => {
  
  it("Should return 400 Validation Error for weak password", async () => {
    const res = await request(app).post("/api/auth/register").send({
      email: "test_ci@student.1337.ma",
      password: "123", // Password d3if
      username: "test_ci",
      firstName: "Test",
      lastName: "CI",
      gdprConsent: true
    });
    
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it("Should return 401 for wrong credentials", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "wrong@student.ma",
      password: "wrongpassword"
    });
    
    expect(res.statusCode).toBe(401);
  });

});