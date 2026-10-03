const prisma = require("./prisma");

async function statusHandler(req, res) {
  let database = "up";
  try {
    await prisma.$queryRaw`SELECT 1`; // cheapest possible DB ping
  } catch (err) {
    database = "down";
  }

    const ok = database === "up";
  res.status(ok ? 200 : 503).json({
    status: ok ? "ok" : "degraded",
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    services: { backend: "up", database },
  });
}

module.exports = { statusHandler };