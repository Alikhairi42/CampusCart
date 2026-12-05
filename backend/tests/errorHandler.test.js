const express = require("express");
const request = require("supertest");
const errorHandler = require("../src/middleware/errorHandler");

const app = express();
app.use(express.json({ limit: "64b" }));
app.post("/", (req, res) => res.sendStatus(204));
app.use(errorHandler);

test.each([
  [400, '{"private":"test-secret"', "INVALID_JSON", "Request body contains invalid JSON."],
  [
    413,
    JSON.stringify({ private: "test-secret".repeat(10) }),
    "PAYLOAD_TOO_LARGE",
    "Request body exceeds the size limit.",
  ],
])("returns a safe HTTP %i parser error", async (status, body, code, message) => {
  const response = await request(app).post("/").type("json").send(body);

  expect(response.status).toBe(status);
  expect(response.body).toEqual({
    success: false,
    message,
    error: { code, message },
  });
});
