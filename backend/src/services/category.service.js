const prisma = require("../config/prisma");

const getCategory = async() =>
{
 return (await prisma.category.findMany());
}


module.exports = {getCategory};