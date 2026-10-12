const { PrismaClient } = require("@prisma/client");
const {Pool} = require("pg");
const {PrismaPg} = require("@prisma/adapter-pg")
const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({adapter});


const allUserEvent = async(Id)=>{
    return await prisma.recommendationEvent.findMany(
        {where:{Id}}
    );
};

const allProductAc = async() => {
    return await prisma.product.findMany(
        {where:{status: "ACTIVE"}});
};

const RecommendProduct = async(list_recommendeIds)=>{
    return await prisma.product.findMany({
            where:{id: {in: list_recommendeIds}}
        });
}

const LogUserEvent = async(useId, productId, eventType, weight = 1) =>{

    try{
        await prisma.recommendationEvent.create({
            data:{
                useId,
                productId,
                eventType,
                weight
            }
        });
    }catch(error){
        console.error("Error logging event:", error);
    }
}

module.exports ={
    LogUserEvent,
    allProductAc,
    allUserEvent,
    RecommendProduct
};