const axios = require("axios");
const {PrismaClient} = require("@prisma/client");
const prisma = PrismaClient();


const getForAi = async(req,res)=>{
    try{

        const userId = req.user.useId;
        const alluserevent = await prisma.recommendationEvent.findMany({where:{userId}});
        const allProduct = await prisma.product.findMany({where:{status: "ACTIVE"}});

        const response_machine = await axios.post("http://ai-engine:8000/recommend",{
            user_id: userId,
            user_events: alluserevent,
            all_products: allProduct
        });

        const list_recommendeIds = response_machine.data.recommendedIds;

        const finalProducts = await prisma.product.findMany({
            where:{id: {in: list_recommendeIds}}
        });
            res.status(200).json({ success: true, data: finalProducts });

    }catch(error){
    console.error("AI Bridge Error:", error);
    res.status(500).json({ success: false, message: "AI Engine offline" });
  }
};

module.exports = {getForAi};