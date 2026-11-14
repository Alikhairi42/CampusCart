const prisma = require("../../src/config/prisma");

const getCategory = async() => {
    const categories = await prisma.category.findMany({
            orderBy :{
            id: "asc"
        }
    });
 return categories;
}

module.exports =  {getCategory};