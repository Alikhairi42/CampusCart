const categorymodel = require("../../prisma/models/category.model");
//===============this is salah's part===========================================
const getCategory = async () =>
{
 return (await categorymodel.getCategory());
}

module.exports = {getCategory};