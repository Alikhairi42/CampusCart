const express = require("express");
const router = express.Router();
//===============this is salah's part===========================================
const getCategory = require("../controllers/category.controller");

router.get("/", getCategory);

module.exports = router;