const prisma = require("../config/prisma");

const getCategory = () =>
{
 return (prisma.category.findMany({orderBy: {id : "asc"}}));
}

module.exports = {getCategory};