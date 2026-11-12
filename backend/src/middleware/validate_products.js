const validateProduct = (req, res, next) => {
  const body = req.body;

  console.log('PRODUCT BODY:', JSON.stringify(req.body));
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

module.exports = validateProduct;