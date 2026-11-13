const productService = require("../services/product.service");
const isDigit = require("../utils/isDigit.js");
const AppError = require("../utils/AppError");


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
    // console.log(req.query);
    console.log(JSON.stringify(req.query, null, 2));
    const campusInput = req.query.campus || "ALL";
    const categoryIdInput = req.query.categoryId || "ALL";
    const allowedCampuses = [
      "RABAT",
      "KHOURIBGA",
      "BENGUERIR",
      "TETOUAN"
    ];
    // Validate campus (required)
    if (typeof campusInput !== "string")
    {
    throw new AppError("invalid campus 2 ", 400, "VALIDATION_ERROR");
  //        return res.status(400).json({
  //       success: false,
  //       error: {
  //           code: "VALIDATION_ERROR",
  //           message: "Invalid campus 2"
  //           }
  // });
    }
    const campus = campusInput.toUpperCase();
    if (campus !== "ALL" && !allowedCampuses.includes(campus)) {
  //       return res.status(400).json({
  //       success: false,
  //       error: {
  //           code: "VALIDATION_ERROR",
  //           message: "Invalid campus 3"
  //           }
  // });
    throw new AppError("invalid campus 3 ", 400, "VALIDATION_ERROR");

}
    // Validate category (optional)
     if (typeof categoryIdInput !== "string")
    {
  //        return res.status(400).json({
  //       success: false,
  //       error: {
  //           code: "VALIDATION_ERROR",
  //           message: "Invalid category 2"
  //           }
  // });
    throw new AppError("invalid category 2 ", 400, "VALIDATION_ERROR");

    }
    const categoryId = categoryIdInput.toUpperCase();
    if (categoryId !== "ALL" && (!isDigit(categoryId) || Number(categoryId) <= 0 || Number(categoryId) > 2147483647)) {
        // return res.status(400).json({
        //   success: false,
        //   error: {
        //     code: "VALIDATION_ERROR",
        //     message: "Invalid category2"
        //   }
        // });
    throw new AppError("invalid category 3 ", 400, "VALIDATION_ERROR");

    }
    const search = req.query.search;
    if (search!== undefined && typeof search !== "string")
    {
  //        return res.status(400).json({
  //       success: false,
  //       error: {
  //           code: "VALIDATION_ERROR",
  //           message: "Invalid search "
  //           }
  // });
    throw new AppError("invalid search ", 400, "VALIDATION_ERROR");

    }

    const sort = req.query.sort || "Default";
    if (typeof sort !== "string")
    {
  //        return res.status(400).json({
  //       success: false,
  //       error: {
  //           code: "VALIDATION_ERROR",
  //           message: "Invalid sort"
  //           }
  // });
    throw new AppError("invalid sort 2 ", 400, "VALIDATION_ERROR");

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
    console.log("this is test for next fucntion");
  }
};

module.exports = { getProducts, createProduct };
