const productService = require("../services/product.service");
const isDigit = require("../utils/isDigit.js");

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



const getProducts = async (req, res, next) => {
  try {
    const campusInput = req.query.campus || "ALL";
    const categoryIdInput = req.query.categoryId || "ALL";
    const allowedCampuses = [
      "KHOURIBGA",
      "BENGUERIR",
      "TETOUAN",
      "RABAT"
    ];
    // Validate campus (required)
    if (typeof campusInput !== "string")
    {
         return res.status(400).json({
        success: false,
        error: {
            code: "VALIDATION_ERROR",
            message: "Invalid campus 2"
            }
  });
    }
    const campus = campusInput.toUpperCase();
    if (campus !== "ALL" && !allowedCampuses.includes(campus)) {
        return res.status(400).json({
        success: false,
        error: {
            code: "VALIDATION_ERROR",
            message: "Invalid campus 3"
            }
  });
}
    // Validate category (optional)
     if (typeof categoryIdInput !== "string")
    {
         return res.status(400).json({
        success: false,
        error: {
            code: "VALIDATION_ERROR",
            message: "Invalid category 2"
            }
  });
    }
    const categoryId = categoryIdInput.toUpperCase();
    if (categoryId !== "ALL" && (!isDigit(categoryId) || Number(categoryId) <= 0 || Number(categoryId) > 2147483647)) {
        return res.status(400).json({
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid category2"
          }
        });
    }
    const search = req.query.search;
    if (search!== undefined && typeof search !== "string")
    {
         return res.status(400).json({
        success: false,
        error: {
            code: "VALIDATION_ERROR",
            message: "Invalid search "
            }
  });
    }

    const sort = req.query.sort || "Default";
    if (typeof sort !== "string")
    {
         return res.status(400).json({
        success: false,
        error: {
            code: "VALIDATION_ERROR",
            message: "Invalid sort"
            }
  });
    }

    // Get products from service
    const data = await productService.getProducts(
      campus,
      categoryId,
      search,
      sort
    );

    return res.status(200).json({
      success: true,
      data: data
    });

  } catch (error) {
    next(error);
  }
};

module.exports = { getProducts, createProduct };
