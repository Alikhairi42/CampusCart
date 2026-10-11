const { PrismaClient } = require("@prisma/client");

const prisma = PrismaClient();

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

module.exports ={LogUserEvent};