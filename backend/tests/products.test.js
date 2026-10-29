const request = require("supertest");

jest.mock("../src/config/prisma", () => ({
  product: { findMany: jest.fn(), count: jest.fn() },
  $transaction: jest.fn(),
}));
const prisma = require("../src/config/prisma");
const app = require("../src/app");

beforeEach(() => {
  jest.clearAllMocks();
  prisma.product.findMany.mockResolvedValue([]);
  prisma.product.count.mockResolvedValue(0);
  prisma.$transaction.mockImplementation(queries => Promise.all(queries));
});

describe("GET /api/products", () => {
  it.each([undefined, "ITEM", "SERVICE"])("supports type %s without login", async (type) => {
    const res = await request(app).get("/api/products").query(type ? { type } : {});
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ success: true, data: {
      items: [], pagination: { page: 1, limit: 12, total: 0, totalPages: 0 },
    } });
    const options = prisma.product.findMany.mock.calls[0][0];
    expect(options.where).toEqual({ status: "ACTIVE", seller: { isDeleted: false }, ...(type ? { type } : {}) });
    expect(prisma.product.count).toHaveBeenCalledWith({ where: options.where });
    expect(options.select.seller.select).not.toHaveProperty("passwordHash");
    expect(options.select.seller.select).not.toHaveProperty("email");
  });

  it("paginates with stable ordering and returns numeric price and primary image", async () => {
    prisma.product.findMany.mockResolvedValue([{ id: "sample", price: "25.50", images: [{ url: "/uploads/sample.png" }] }]);
    prisma.product.count.mockResolvedValue(21);
    const res = await request(app).get("/api/products?type=ITEM&page=2&limit=10");
    expect(res.statusCode).toBe(200);
    expect(res.body.data.items[0]).toMatchObject({ price: 25.5, primaryImage: "/uploads/sample.png" });
    expect(res.body.data.pagination).toEqual({ page: 2, limit: 10, total: 21, totalPages: 3 });
    expect(prisma.product.findMany).toHaveBeenCalledWith(expect.objectContaining({
      skip: 10, take: 10, orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    }));
  });

  it("returns null primaryImage when the listing has no images", async () => {
    prisma.product.findMany.mockResolvedValue([{ price: "0", images: [] }]);
    const res = await request(app).get("/api/products");
    expect(res.body.data.items[0]).toMatchObject({ price: 0, primaryImage: null });
  });

  it.each([
    "type=ALL", "type=item", "type=", "type=ITEM&type=SERVICE",
    "page=0", "page=-1", "page=1.5", "page=2abc",
    "limit=0", "limit=101", "limit=NaN", "limit=10&limit=20",
    "page=9007199254740991&limit=100", "sort=unknown",
  ])("rejects invalid query %s", async (query) => {
    const res = await request(app).get(`/api/products?${query}`);
    expect(res.statusCode).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(prisma.product.findMany).not.toHaveBeenCalled();
  });
});
