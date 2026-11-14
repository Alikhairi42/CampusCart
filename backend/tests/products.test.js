
const request = require("supertest");

jest.mock("../src/config/prisma", () => ({
  product: { findMany: jest.fn() }
}));

const prisma = require("../src/config/prisma");
const app = require("../src/app");

beforeEach(() => {
  jest.clearAllMocks();
  prisma.product.findMany.mockResolvedValue([]);
});

describe("GET /api/products", () => {

  it("returns all active products without login", async () => {
    const res = await request(app).get("/api/products");

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({
      success: true,
      data: { items: [] }
    });

    const options = prisma.product.findMany.mock.calls[0][0];

    expect(options.where).toEqual({
      status: "ACTIVE",
      seller: { isDeleted: false }
    });

    expect(options).not.toHaveProperty("skip");
    expect(options).not.toHaveProperty("take");

    expect(options.select.id).toBe(true);
    expect(options.select.seller.select)
      .not.toHaveProperty("passwordHash");

    expect(options.select.seller.select)
      .not.toHaveProperty("email");
  });

  it("rejects legacy type parameter", async () => {
    const res = await request(app)
      .get("/api/products")
      .query({ type: "item" });

    expect(res.statusCode).toBe(400);
    expect(res.body).toMatchObject({
      success: false,
      error: { code: "VALIDATION_ERROR" }
    });

    expect(prisma.product.findMany).not.toHaveBeenCalled();
  });

  it("filters by product campus location and category", async () => {
    const res = await request(app)
      .get("/api/products")
      .query({ campus: "RABAT", categoryId: "2" });

    expect(res.statusCode).toBe(200);

    expect(prisma.product.findMany.mock.calls[0][0].where)
      .toEqual({
        status: "ACTIVE",
        seller: { isDeleted: false },
        location: "RABAT",
        categoryId: 2
      });
  });

  it("returns all categories when categoryId is ALL", async () => {
    const res = await request(app)
      .get("/api/products")
      .query({ categoryId: "ALL" });

    expect(res.statusCode).toBe(200);

    expect(prisma.product.findMany.mock.calls[0][0].where)
      .not.toHaveProperty("categoryId");
  });

  it.each([
    { campus: "INVALID" },
    { campus: "" },
    { campus: ["RABAT", "TETOUAN"] },
    { categoryId: "" },
    { categoryId: "0" },
    { categoryId: "-1" },
    { categoryId: "1.5" },
    { categoryId: "1e2" },
    { categoryId: "9007199254740992" },
    { categoryId: ["1", "2"] },
    { categoryid: "2" },
    { type: "service" },
    { sort: "random" },
    { sort: "" },
    { search: ["book", "laptop"] }
  ])("rejects invalid filters %j before querying the database", async (query) => {
    const res = await request(app)
      .get("/api/products")
      .query(query);

    expect(res.statusCode).toBe(400);

    expect(res.body).toMatchObject({
      success: false,
      error: { code: "VALIDATION_ERROR" }
    });

    expect(prisma.product.findMany).not.toHaveBeenCalled();
  });

  it.each(["Default", "price_asc", "price_desc"])(
    "accepts sort %s",
    async (sort) => {
      const res = await request(app)
        .get("/api/products")
        .query({ sort });

      expect(res.statusCode).toBe(200);
      expect(prisma.product.findMany).toHaveBeenCalled();
    }
  );

  it("returns numeric prices and primary image or null", async () => {
    prisma.product.findMany.mockResolvedValue([
      {
        price: "25.50",
        images: [{ url: "/uploads/sample.png" }]
      },
      {
        price: "0",
        images: []
      }
    ]);

    const res = await request(app).get("/api/products");

    expect(res.statusCode).toBe(200);

    expect(res.body.data.items[0]).toMatchObject({
      price: 25.5,
      primaryImage: "/uploads/sample.png"
    });

    expect(res.body.data.items[1]).toMatchObject({
      price: 0,
      primaryImage: null
    });
  });

  it("forwards database errors to the error handler", async () => {
    prisma.product.findMany.mockRejectedValue(
      new Error("Database unavailable")
    );

    const res = await request(app).get("/api/products");

    expect(res.statusCode).toBe(500);
    expect(res.body.error.message)
      .toBe("Database unavailable");
  });

});
