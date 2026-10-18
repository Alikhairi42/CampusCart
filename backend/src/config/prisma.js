const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

const connectionString =
  process.env.DOCKER === "true"
    ? process.env.DATABASE_URL
    : process.env.DIRECT_URL;

    // const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
    // i removed that line and change it to a condition 
    // if the connection is direct from host i use direct_url and if it is from backend container use the DATABASE_URL
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });



module.exports = prisma;
