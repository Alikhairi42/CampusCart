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
const getPasswordHash = async (id) => {
    const user = await prisma.user.findUnique({
        where: { id },
        select: { passwordHash: true },
    });
    return user ? user.passwordHash : null;
};

const anonymizeUser = async (id) => { 
    // find the user  by id ;
    // if not found , or already deleted , return null ;
    const userData = await  prisma.user.findUnique({ where: { id },}); // we need  only id

    if (!userData || userData.isDeleted ) 
        return null;
    const anonEmail = `deleted-${id}@deleted.local`;
    const anonUsername = `deleted_${id.slice(0, 8)}`;

    await prisma.$transaction([
        //operation1
    prisma.user.update({
        where: { id },
        data: {
            email : anonEmail,
            username : anonUsername,
            passwordHash : null,
            firstName : "Deleted",
            lastName : "User",
            avatarUrl: null,
            bio: null,
            phone: null,
            campus: null,
            oauthProvider: null,
            oauthProviderId: null,
            isDeleted : true,
            isOnline : false
        },
    })  ,// operation2
    prisma.product.updateMany({
        where: { sellerId: id },
        data: { status: "ARCHIVED" },
    }),
    prisma.notification.deleteMany({ where: { userId: id } }), // operation 3
    prisma.recommendationEvent.deleteMany({ where: { userId: id } }), // operation 4
    // operation 5
    prisma.friendship.deleteMany({
        where: { OR: [{ requesterId: id }, { addresseeId: id }] },
    }),
    prisma.gdprRequest.create({
        data: {
            userId: id,
            requestType: "DELETE",
            status: "COMPLETED",
            completedAt: new Date(),
        },
    }),
    ]);
    return { id, anonymizedAt: new Date() };
} ;
const getConsent = async (id) => {
    return await prisma.user.findUnique({
        where: { id },
        select: { gdprConsentAt: true },
    });
};

module.exports = {fulldata, anonymizeUser, getPasswordHash,getConsent};
