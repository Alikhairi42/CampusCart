const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
//===============this is salah's part and ali's part===========================================
const connectionString =
  process.env.DOCKER === "true"
    ? process.env.DATABASE_URL
    : process.env.DIRECT_URL;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });
module.exports = prisma;
