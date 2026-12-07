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


add_category().catch((error)=>{
      console.error("Failed to initialize categories:", error);
    process.exitCode = 1;
});