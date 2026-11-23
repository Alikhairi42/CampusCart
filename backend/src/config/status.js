const prisma = require("./prisma");

async function statusHandler(req, res) {
  

  try{
    await prisma.$queryRaw`SELECT 1`; // ping  db 
  }
  catch(err){
    return res.status(503).json({
      status: "degraded",
      uptime: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      services: { database: "down" },
    });
  }
  res.status(200).json({
  status: "ok",
  uptime: Math.floor(process.uptime()),
  timestamp: new Date().toISOString(),
  services: { backend: "up", database: "up" },
    });
}

module.exports = { statusHandler };