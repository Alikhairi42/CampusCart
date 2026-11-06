const request = require("supertest");
const jwt = require("jsonwebtoken");
jest.mock("../src/config/prisma", () => ({
  product: { create: jest.fn(), findMany: jest.fn() },
  category: { findUnique: jest.fn() },
  user: { findFirst: jest.fn() },
}));
jest.mock("fs/promises", () => ({ mkdir: jest.fn().mockResolvedValue(), writeFile: jest.fn().mockResolvedValue(), access: jest.fn().mockResolvedValue() }));
const prisma = require("../src/config/prisma");
const app = require("../src/app");
const sellerId = "b088338a-a598-49f4-bf76-ed1bbc3a67de";
let cookie;
beforeEach(() => {
  jest.clearAllMocks();
  process.env.JWT_SECRET = "upload-test-secret";
  cookie = `token=${jwt.sign({ userId: sellerId }, process.env.JWT_SECRET)}`;
  prisma.user.findFirst.mockResolvedValue({ id: sellerId });
  prisma.category.findUnique.mockResolvedValue({ id: 5 });
});

test("upload and product creation require authentication", async () => {
  expect((await request(app).post("/api/products/upload")).status).toBe(401);
  expect((await request(app).post("/api/products").send({})).status).toBe(401);
});

test("rejects non-image content even when labelled image/jpeg", async () => {
  const res = await request(app).post("/api/products/upload").set("Cookie", cookie)
    .attach("image", Buffer.from("not an image"), { filename: "fake.jpg", contentType: "image/jpeg" });
  expect(res.status).toBe(400);
  expect(require("fs/promises").writeFile).not.toHaveBeenCalled();
});

test("uploads PNG with its actual extension and associates URL with a product", async () => {
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1sAAAAASUVORK5CYII=", "base64");
  const upload = await request(app).post("/api/products/upload").set("Cookie", cookie)
    .attach("image", png, { filename: "photo.png", contentType: "image/png" });
  expect(upload.status).toBe(201);
  expect(upload.body.url).toMatch(new RegExp(`^/uploads/${sellerId}-.*\\.png$`));
  prisma.product.create.mockResolvedValue({ id: "product-id", price: "12.50", images: [{ url: upload.body.url }] });
  const res = await request(app).post("/api/products").set("Cookie", cookie)
    .send({ title: "Book", price: 12.5, categoryId: 5, type: "SERVICE", sellerId: "someone-else", images: [upload.body.url] });
  expect(res.status).toBe(201);
  expect(res.body.data).toMatchObject({ id: "product-id", price: 12.5, primaryImage: upload.body.url });
  expect(prisma.product.create.mock.calls[0][0].data).toMatchObject({ sellerId, type: "ITEM", categoryId: 5, images: { create: [{ url: upload.body.url, isPrimary: true }] } });
});

// test("oversized uploads return 413", async () => {
//   const res = await request(app).post("/api/products/upload").set("Cookie", cookie)
//     .attach("image", Buffer.alloc(5 * 1024 * 1024 + 1), { filename: "big.jpg", contentType: "image/jpeg" });
//   expect(res.status).toBe(413);
// });

test('accepts product JSON with base64 photos larger than 100 KB', async () => {
  const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), Buffer.alloc(120 * 1024)]);
  prisma.product.create.mockResolvedValue({ id: 'product-id', price: '12.50', images: [] });
  const res = await request(app).post('/api/products').set('Cookie', cookie)
    .send({ title: 'Book', price: 12.5, categoryId: 5, images: [`data:image/png;base64,${png.toString('base64')}`] });
  expect(res.status).toBe(201);
  expect(prisma.category.findUnique).toHaveBeenCalledWith({ where: { id: 5 }, select: { id: true } });
  expect(require('fs/promises').writeFile).toHaveBeenCalledWith(expect.stringMatching(/\.png$/), png, { flag: 'wx' });
  expect(prisma.product.create.mock.calls[0][0].data.images.create[0].url).toMatch(/^\/uploads\/.*\.png$/);
});

test('rejects invalid base64 image content without saving it', async () => {
  const res = await request(app).post('/api/products').set('Cookie', cookie)
    .send({ title: 'Book', price: 1, categoryId: 5, images: ['data:image/jpeg;base64,bm90IGFuIGltYWdl'] });
  expect(res.status).toBe(400);
  expect(require('fs/promises').writeFile).not.toHaveBeenCalled();
  expect(prisma.product.create).not.toHaveBeenCalled();
});

test.each([
  { title: "Book", price: -1, categoryId: 5 },
  { title: "Book", price: 1, categoryId: "5" },
  { title: "Book", price: 1, categoryId: 5, images: ["/uploads/../../secret"] },
])("invalid product input returns 400", async (body) => {
  const res = await request(app).post("/api/products").set("Cookie", cookie).send(body);
  expect(res.status).toBe(400);
  expect(prisma.product.create).not.toHaveBeenCalled();
});

test("missing category returns 400", async () => {
  prisma.category.findUnique.mockResolvedValue(null);
  const res = await request(app).post("/api/products").set("Cookie", cookie).send({ title: "Book", price: 1, categoryId: 999 });
  expect(res.status).toBe(400);
});
