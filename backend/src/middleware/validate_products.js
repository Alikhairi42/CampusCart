const isDigit = require("../utils/isDigit.js");
const AppError = require("../utils/AppError");

const validategetProduct = (req, res, next) =>
{
  const allowedparams = ["campus", "categoryId", "sort", "search", "page"];

  for (const key of Object.keys(req.query))
  {
    if (!allowedparams.includes(key))
    {
      throw new AppError("invalid parameter", 400, "VALIDATION_ERROR");
    }
  }
  const campusInput = req.query.campus ?? "ALL";
  const categoryIdInput = req.query.categoryId ?? "ALL";
      const allowedCampuses = [
        "RABAT",
        "KHOURIBGA",
        "BENGUERIR",
        "TETOUAN"
      ];
      // Validate campus 
      if (typeof campusInput !== "string")
      {
      throw new AppError("invalid campus 2 ", 400, "VALIDATION_ERROR");
      }
      const campus = campusInput.toUpperCase();
      if (campus !== "ALL" && !allowedCampuses.includes(campus)) {
      throw new AppError("invalid campus 3 ", 400, "VALIDATION_ERROR");
  
  }
      // Validate category 
       if (typeof categoryIdInput !== "string")
      {

      throw new AppError("invalid category 2 ", 400, "VALIDATION_ERROR");
  
      }
      const categoryId = categoryIdInput.toUpperCase();
      if (categoryId !== "ALL" && (!isDigit(categoryId) || Number(categoryId) <= 0 || Number(categoryId) > 2147483647)) 
        {
      throw new AppError("invalid category 3 ", 400, "VALIDATION_ERROR");
      }

      // Validate search 

      const search = req.query.search;
      if (search!== undefined && typeof search !== "string")
      {
      throw new AppError("invalid search ", 400, "VALIDATION_ERROR");
  
      }

      // Validate sort

      const sort = req.query.sort ?? "Default";
      const sortValue = ["Default", "price_asc", "price_desc"];
      if (typeof sort !== "string" || !sortValue.includes(sort))
      {
      throw new AppError("invalid sort 22 ", 400, "VALIDATION_ERROR");
      }
      // const page = req.query.page;
      // if (!isFinite(page))
      //     {
      // throw new AppError("invalid sort 22 ", 400, "VALIDATION_ERROR");
      // }
      req.validatedParams = 
      {
        campus,
        categoryId,
        search,
        sort,
      };
      next();
}

const validatePostProduct = (req, res, next) => {
  const body = req.body;

  // console.log('PRODUCT BODY:', JSON.stringify(req.body));
  const allowedCampuses = [
    "KHOURIBGA",
    "BENGUERIR",
    "TETOUAN",
    "RABAT"
  ];

  // Convert values
  const price = Number(body.price);
  const categoryId = Number(body.categoryId);
  const location = body.location;
  const title = body.title;
  // Validate title
  if (typeof title !== "string" ||
      !title.trim() ||
      title.trim().length > 120) {
    return res.status(400).json({
      success: false,
      message: "Invalid title"
    });
  }

  // Validate price
  if (body.price === undefined ||
      body.price === "" ||
      !Number.isFinite(price) ||
      price < 0 ||
      price > 99999999.99 ||
      Math.abs(price * 100 - Math.round(price * 100)) > 0.00001) {
    return res.status(400).json({
      success: false,
      message: "Invalid price"
    });
  }

  // Validate category
if (!Number.isSafeInteger(categoryId) || categoryId <= 0) {
  return res.status(400).json({
    success: false,
    message: "Invalid category 3"
  });
}

  // Validate campus
  if (typeof location !== "string" ||
      !allowedCampuses.includes(location.toUpperCase())) {
    return res.status(400).json({
      success: false,
      message: "Invalid campus 3"
    });
  }

  // Validate optional description
  if (body.description !== undefined &&
      typeof body.description !== "string") {
    return res.status(400).json({
      success: false,
      message: "Invalid description"
    });
  }

  // Save converted values
  body.title = body.title.trim();
  body.price = price;
  body.categoryId = categoryId;
  body.location = location.toUpperCase();

  next();
};

module.exports = {validatePostProduct,  validategetProduct};