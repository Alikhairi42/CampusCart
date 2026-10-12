const { PrismaClient } = require("@prisma/client");
const { Pool } = require("pg");
const { PrismaPg } = require("@prisma/adapter-pg");

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({ adapter }); 

const fulldata = async (id) => {
    const data = await prisma.user.findUnique({
        where: { id },
        include: {
            products: true,
            messages: true,
            transactionsAsBuyer: true,
            notifications: true,
        }
    });
    if (!data) 
        return null;
    delete data.passwordHash;
    delete data.oauthProviderId;
    delete data.isDeleted;
    delete data.isOnline;
    delete data.updatedAt;
    return data;
};

module.exports = {fulldata}
