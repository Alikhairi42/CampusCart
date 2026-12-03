jest.mock("../../prisma/models/product.model", () => ({
  getProductById: jest.fn(),
  deleteProductById: jest.fn(),
}));

jest.mock("../../prisma/models/category.model", () => ({
  getCategoryById: jest.fn(),
}));

jest.mock("fs/promises", () => ({
  unlink: jest.fn(),
}));

const productModel = require("../../prisma/models/product.model");
const fs = require("fs/promises");
const productService = require("../services/product.service");

describe("product deletion cleanup failures", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
    productModel.getProductById.mockResolvedValue({
      id: "product-id",
      sellerId: "seller-id",
      images: [{ url: "/uploads/product-image.png" }],
    });
    productModel.deleteProductById.mockResolvedValue();
    fs.unlink.mockRejectedValue(new Error("disk unavailable"));
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("logs an image cleanup failure after deleting the product", async () => {
    await expect(
      productService.deleteProduct("product-id", "seller-id"),
    ).resolves.toBeUndefined();

    expect(productModel.deleteProductById).toHaveBeenCalledWith(
      "product-id",
      "seller-id",
    );
    expect(fs.unlink).toHaveBeenCalledTimes(1);
    expect(console.error).toHaveBeenCalledWith(
      "Failed to delete product images",
      [{ path: expect.any(String), error: expect.any(Error) }],
    );
  });
});
