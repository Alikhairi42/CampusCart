const prisma = require("./prisma");

async function statusHandler(req, res) {
  
  let db = "up";
  try{
    await prisma.$queryRaw`SELECT 1`; // ping  db 
    res.status(200).json({
      status : "ok",
      services: { database: "up" },
    });
  }
  catch(err){
    res.status(503).json({
      status: "degraded",
      services: { database: "down" },
    });
  }
}

module.exports = { statusHandler };