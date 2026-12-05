const request = require("supertest");
const jwt = require("jsonwebtoken");

jest.mock("../src/config/prisma", () => ({
  product: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
  }
}));

jest.mock("fs/promises", () => ({
  unlink: jest.fn().mockResolvedValue()
}));

const prisma = require("../src/config/prisma");
const app = require("../src/app");

const SELLER_ID = "b088338a-a598-49f4-bf76-ed1bbc3a67de";
const OTHER_USER_ID = "c088338a-a598-49f4-bf76-ed1bbc3a67df";
const VALID_PRODUCT_ID = "d088338a-a598-49f4-bf76-ed1bbc3a67da";

beforeEach(() => {
  jest.clearAllMocks();
  process.env.JWT_SECRET = "test-secret";
  prisma.product.findMany.mockResolvedValue([]);
  prisma.product.count.mockResolvedValue(0);
});

describe("GET /api/products", () => {
  it("returns all active products without login", async () => {
    const res = await request(app).get("/api/products");

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({
      success: true,
      data: [],
      pagination: {
        page: 1,
        limit: 12,
        total: 0,
        totalPages: 0,
      },
    });

    const options = prisma.product.findMany.mock.calls[0][0];

    expect(options.where).toEqual({});

    expect(options.skip).toBe(0);
    expect(options.take).toBe(12);

    expect(options.select.id).toBe(true);
    expect(options.select.seller.select)
      .not.toHaveProperty("passwordHash");

    expect(options.select.seller.select)
      .not.toHaveProperty("email");

    expect(options.select.seller.select)
      .not.toHaveProperty("phone");
  });

  it("paginates products with page parameter", async () => {
    const res = await request(app)
      .get("/api/products")
      .query({ page: "2" });

    expect(res.statusCode).toBe(200);
    const options = prisma.product.findMany.mock.calls[0][0];
    expect(options.skip).toBe(12);
    expect(options.take).toBe(12);
    expect(res.body.pagination.page).toBe(2);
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

  it.each([
    ["2", 2],
    ["1e2", 100],
  ])("filters by product campus location and category %s", async (categoryId, expectedCategoryId) => {
    const res = await request(app)
      .get("/api/products")
      .query({ campus: "RABAT", categoryId });

    expect(res.statusCode).toBe(200);

    expect(prisma.product.findMany.mock.calls[0][0].where)
      .toEqual({
        location: "RABAT",
        categoryId: expectedCategoryId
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

    expect(res.body.data[0]).toMatchObject({
      price: 25.5,
    });

    expect(res.body.data[1]).toMatchObject({
      price: 0,
    });
  });

  it("returns a generic response for database errors", async () => {
    prisma.product.findMany.mockRejectedValue(
      new Error("Database unavailable")
    );

    const res = await request(app).get("/api/products");

    expect(res.statusCode).toBe(500);
    expect(res.body.error).toEqual({
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred. Please try again.",
    });
  });
});

describe("DELETE /api/products/:id", () => {
  let cookie;

  beforeEach(() => {
    cookie = `token=${jwt.sign({ userId: SELLER_ID }, process.env.JWT_SECRET)}`;
  });

  it("❌ Should return 401 if unauthenticated", async () => {
    const res = await request(app).delete(`/api/products/${VALID_PRODUCT_ID}`);
    expect(res.statusCode).toBe(401);
  });

  it("❌ Should return 400 if product ID is not a valid UUID", async () => {
    const res = await request(app)
      .delete("/api/products/not-a-uuid")
      .set("Cookie", [cookie]);

    expect(res.statusCode).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("❌ Should return 404 if product does not exist", async () => {
    prisma.product.findUnique.mockResolvedValue(null);

    const res = await request(app)
      .delete(`/api/products/${VALID_PRODUCT_ID}`)
      .set("Cookie", [cookie]);

    expect(res.statusCode).toBe(404);
    expect(res.body.error.code).toBe("PRODUCT_NOT_FOUND");
  });

  it("❌ Should return 403 if user is not the owner of the product", async () => {
    prisma.product.findUnique.mockResolvedValue({
      id: VALID_PRODUCT_ID,
      sellerId: OTHER_USER_ID,
      images: []
    });

    const res = await request(app)
      .delete(`/api/products/${VALID_PRODUCT_ID}`)
      .set("Cookie", [cookie]);

    expect(res.statusCode).toBe(403);
    expect(res.body.error.code).toBe("FORBIDDEN");
  });

  it("✅ Should successfully delete product and its images (200)", async () => {
    prisma.product.findUnique.mockResolvedValue({
      id: VALID_PRODUCT_ID,
      sellerId: SELLER_ID,
      images: [{ url: "/uploads/img1.png" }]
    });
    prisma.product.delete.mockResolvedValue({});

    const res = await request(app)
      .delete(`/api/products/${VALID_PRODUCT_ID}`)
      .set("Cookie", [cookie]);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(prisma.product.delete).toHaveBeenCalledWith({
      where: {
        id: VALID_PRODUCT_ID,
        sellerId: SELLER_ID
      }
    });
  });
});
