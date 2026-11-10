const productService = require("../services/product.service");

const createProduct = async (req, res, next) => {
  try {
    const sellerId = req.user.userId;
    const body = req.body;
    const files = req.files;

    const product = await productService.postProduct(
      sellerId,
      body,
      files
    );

    return res.status(201).json({
      success: true,
      data: product
    });

  } catch (error) {
    next(error);
  }
};

const uploadImage = (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "No image uploaded" } });
  return res.status(201).json({ success: true, url: `/uploads/${req.file.filename}` });
};


const getProducts = async (req, res, next) => {
  try {
    const campusInput = req.query.campus || "ALL";
    const categoryId = req.query.categoryId;

    const allowedCampuses = [
      "KHOURIBGA",
      "BENGUERIR",
      "TETOUAN",
      "RABAT"
    ];

    // Validate campus (required)
    // console.log("categoryId= " + categoryId);
    // console.log(typeof categoryId);

    if (typeof campusInput !== "string" ||
    (campusInput.toUpperCase() !== "ALL" &&
     !allowedCampuses.includes(campusInput.toUpperCase()))) {
  return res.status(400).json({
    success: false,
    error: {
      code: "VALIDATION_ERROR",
      message: "Invalid campus 2"
    }
  });
}

const campus = campusInput.toUpperCase();

    // Validate category (optional)
    if (categoryId !== undefined && categoryId !== "ALL") {
      if (typeof categoryId !== "string" ||
          !/^[1-9]\d*$/.test(categoryId) ||
          !Number.isSafeInteger(Number(categoryId))) {
        return res.status(400).json({
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid category2"
          }
        });
      }
    }
    
    // Get products from service
    const data = await productService.getProducts(
      campus,
      categoryId
    );

    return res.status(200).json({
      success: true,
      data: data
    });

  } catch (error) {
    next(error);
  }
};

module.exports = { getProducts, createProduct, uploadImage };
