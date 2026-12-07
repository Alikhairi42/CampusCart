const request = require("supertest");
const jwt = require("jsonwebtoken");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const mockUploadDir = fs.mkdtempSync(path.join(os.tmpdir(), "product-upload-test-"));
jest.mock("multer", () => {
  const multer = jest.requireActual("multer");
  const diskStorage = multer.diskStorage;
  return Object.assign((options) => multer(options), multer, {
    diskStorage: (options) => diskStorage({ ...options, destination: mockUploadDir }),
  });
});

afterAll(() => {
  fs.rmSync(mockUploadDir, { recursive: true, force: true });
});
jest.mock("../src/config/prisma", () => ({
  product: { create: jest.fn(), findMany: jest.fn() },
  category: { findUnique: jest.fn() },
  user: { findFirst: jest.fn() },
}));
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
  const uploadRes = await request(app).post("/api/products")
    .attach("images", Buffer.from("not an image"), { filename: "fake.jpg", contentType: "image/jpeg" });
  expect(uploadRes.status).toBe(401);
  expect(fs.readdirSync(mockUploadDir)).toEqual([]);
  expect(prisma.product.create).not.toHaveBeenCalled();
  expect((await request(app).post("/api/products").send({})).status).toBe(401);
});

test("uploads PNG and associates it with a product", async () => {
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1sAAAAASUVORK5CYII=",
    "base64"
  );

  prisma.product.create.mockResolvedValue({
    id: "product-id",
    price: "12.50",
  });

  const res = await request(app)
    .post("/api/products")
    .set("Cookie", cookie)
    .field("title", "Book")
    .field("price", "12.50")
    .field("categoryId", "5")
    .field("location", "RABAT")
    .field("type", "SERVICE")
    .field("sellerId", "someone-else")
    .attach("images", png, {
      filename: "photo.png",
      contentType: "image/png",
    });

  expect(res.status).toBe(201);
  expect(res.body.data).toMatchObject({
    id: "product-id",
    price: 12.5,
  });

  expect(prisma.product.create).toHaveBeenCalledTimes(1);

  const data = prisma.product.create.mock.calls[0][0].data;

  expect(data).toMatchObject({
    sellerId,
    categoryId: 5,
    location: "RABAT",
    price: 12.5,
  });

  expect(data.images.create).toEqual([
    {
      url: expect.stringMatching(/^\/uploads\/.+$/)
    },
  ]);
});

test("creates a product with multiple uploaded images", async () => {
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1sAAAAASUVORK5CYII=",
    "base64"
  );

  prisma.product.create.mockResolvedValue({
    id: "product-id",
    price: "12.50",
  });

  const res = await request(app)
    .post("/api/products")
    .set("Cookie", cookie)
    .field("title", "Book")
    .field("price", "12.50")
    .field("categoryId", "5")
    .field("location", "RABAT")
    .attach("images", png, {
      filename: "front.png",
      contentType: "image/png",
    })
    .attach("images", png, {
      filename: "back.png",
      contentType: "image/png",
    });

  expect(res.status).toBe(201);
  expect(prisma.product.create).toHaveBeenCalledTimes(1);

  const images =
    prisma.product.create.mock.calls[0][0].data.images.create;

  expect(images).toEqual([
    {
      url: expect.stringMatching(/^\/uploads\/.+$/)
    },
    {
      url: expect.stringMatching(/^\/uploads\/.+$/)
    },
  ]);
});

test("rejects non-allowed image types (e.g. text/plain)", async () => {
  const res = await request(app)
    .post("/api/products")
    .set("Cookie", cookie)
    .field("title", "Book")
    .field("price", "12.50")
    .field("categoryId", "5")
    .field("location", "RABAT")
    .attach("images", Buffer.from("plain text"), { filename: "notes.txt", contentType: "text/plain" });

  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe("INVALID_IMAGE_TYPE");
  expect(prisma.product.create).not.toHaveBeenCalled();
});

test("rejects when uploading more than 6 images", async () => {
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1sAAAAASUVORK5CYII=",
    "base64"
  );

  const req = request(app)
    .post("/api/products")
    .set("Cookie", cookie)
    .field("title", "Book")
    .field("price", "12.50")
    .field("categoryId", "5")
    .field("location", "RABAT");

  for (let i = 0; i < 7; i++) {
    req.attach("images", png, { filename: `photo${i}.png`, contentType: "image/png" });
  }

  const res = await req;
  expect(res.status).toBe(400);
  expect(prisma.product.create).not.toHaveBeenCalled();
});

test('rejects invalid base64 image content without saving it', async () => {
  const filesBeforeRequest = fs.readdirSync(mockUploadDir);
  const res = await request(app).post('/api/products').set('Cookie', cookie)
    .send({ title: 'Book', price: 1, categoryId: 5, images: ['data:image/jpeg;base64,bm90IGFuIGltYWdl'] });
  expect(res.status).toBe(400);
  expect(fs.readdirSync(mockUploadDir)).toEqual(filesBeforeRequest);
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
  const res = await request(app)
    .post("/api/products")
    .set("Cookie", cookie)
    .send({ title: "Book", price: "12.50", categoryId: "999", location: "RABAT" });

  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe("INVALID_CATEGORY");
  expect(prisma.category.findUnique).toHaveBeenCalledWith({
    where: { id: 999 },
    select: { id: true },
  });
  expect(prisma.product.create).not.toHaveBeenCalled();
});
