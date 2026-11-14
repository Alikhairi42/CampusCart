const prisma = require("../../src/config/prisma");

const getCategory = async() => {
    const categories = await prisma.category.findMany({
            orderBy :{
            id: "asc"
        }
    });
 return categories;
}

const getCategoryById = async(id) => {
    const categories = await prisma.category.findUnique({
        where :{
            id : id
        },
        select :
        {
            id : true
        }
    });
 return categories;
}

module.exports =  {getCategory, getCategoryById};