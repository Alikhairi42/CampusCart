const categorymodel = require("../../prisma/models/category.model");

const getCategory = async () =>
{
 return (await categorymodel.getCategory());
}

module.exports = {getCategory};