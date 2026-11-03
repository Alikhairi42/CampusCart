const request = require("supertest");
jest.mock("../src/config/prisma", () => ({ product: { findMany: jest.fn() } }));
const prisma = require("../src/config/prisma");
const app = require("../src/app");

beforeEach(() => {
  jest.clearAllMocks();
  prisma.product.findMany.mockResolvedValue([]);
});

describe("GET /api/products", () => {
  it.each([undefined, "item", "service", "ITEM", "SERVICE"])("returns all active products without login, ignoring legacy type %s", async (type) => {
    const res = await request(app).get("/api/products").query(type ? { type } : {});
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ success: true, data: { items: [] } });
    const options = prisma.product.findMany.mock.calls[0][0];
    expect(options.where).toEqual({ status: "ACTIVE", seller: { isDeleted: false } });
    expect(options).not.toHaveProperty("skip");
    expect(options).not.toHaveProperty("take");
    expect(options.select.id).toBe(true);
    expect(options.select.seller.select).not.toHaveProperty("passwordHash");
    expect(options.select.seller.select).not.toHaveProperty("email");
  });

  it("returns numeric prices and primary image or null", async () => {
    prisma.product.findMany.mockResolvedValue([
      { price: "25.50", images: [{ url: "/uploads/sample.png" }] },
      { price: "0", images: [] },
    ]);
    const res = await request(app).get("/api/products");
    expect(res.body.data.items[0]).toMatchObject({ price: 25.5, primaryImage: "/uploads/sample.png" });
    expect(res.body.data.items[1]).toMatchObject({ price: 0, primaryImage: null });
  });

  it("forwards database errors to the error handler", async () => {
    prisma.product.findMany.mockRejectedValue(new Error("Database unavailable"));
    const res = await request(app).get("/api/products");
    expect(res.statusCode).toBe(500);
    expect(res.body.error.message).toBe("Database unavailable");
  });
});
