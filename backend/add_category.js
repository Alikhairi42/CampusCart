require("dotenv").config();
const prisma = require("./src/config/prisma");


const add_category = async() =>
{
    await prisma.category.createMany(
        {
            data: 
                [
                    {name : "books"},
                    {name : "electronics"},
                    {name : "phones"},
                    {name : "clothes"},
                    {name : "shoes"}
                ],
                skipDuplicates: true
        })
};

try
{
   await add_category();
}
catch (error)
{
    console.log("Failed to created categories the error is : " + error);
}