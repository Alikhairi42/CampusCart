const prisma = require("../../src/config/prisma");
//===============this is salah's part===========================================
const creategdprrequest = async (id, requestType, Status) => {
  await prisma.gdprRequest.create({
    data: {
      userId: id,
      requestType: requestType,
      status: Status,
      completedAt: Status === "COMPLETED" ? new Date() : null,
    },
  });
};

const findFullUserData = async (id) => {
  return await prisma.user.findUnique({
    where: { id },
    select: {
      email: true,
      username: true,
      firstName: true,
      lastName: true,
      avatarUrl: true,
      bio: true,
      phone: true,
      campus: true,
      gdprConsentAt: true,
      createdAt: true,
      products: {
        orderBy: { createdAt: "desc" },
        select: {
          title: true,
          description: true,
          price: true,
          location: true,
          createdAt: true,
          images: {
            select: { url: true },
            orderBy: { id: "asc" },
          },
        },
      },
      friendshipsSent: {
        select: { status: true, createdAt: true, updatedAt: true,
                  addressee: { select: { id: true, username: true } } },
      },
      friendshipsReceived: {
        select: { status: true, createdAt: true, updatedAt: true,
                  requester: { select: { id: true, username: true } } },
      },
      gdprRequests: {
        orderBy: { createdAt: "desc" },
        select: { requestType: true, status: true, createdAt: true, completedAt: true },
      },
    },
  });
};

const createDeleteRequest = async (id, token, expiresAt) =>
  prisma.$transaction(async (tx) => {
    await tx.deleteToken.upsert({
      where: { userId: id },
      create: {
        userId: id,
        token,
        expiresAt,
      },
      update: {
        token,
        expiresAt,
      },
    });

    return tx.gdprRequest.create({
      data: {
        userId: id,
        requestType: "DELETE",
        status: "PENDING",
      },
    });
  });

const failDeleteRequest = async (id, requestId, token) =>
  prisma.$transaction(async (tx) => {
    await tx.deleteToken.deleteMany({
      where: {
        userId: id,
        token,
      },
    });
    await tx.gdprRequest.updateMany({
      where: {
        id: requestId,
        userId: id,
        requestType: "DELETE",
        status: "PENDING",
      },
      data: {
        status: "FAILED",
      },
    });
  });

const gettoken = async (token) => {
  return await prisma.deleteToken.findUnique({ where: { token: token } });
};


const completeDelete = async (userId, token) =>
  prisma.$transaction(async (tx) => {
    const result = await tx.gdprRequest.updateMany({
      where: { userId, requestType: "DELETE", status: "PENDING" },
      data: { status: "COMPLETED", completedAt: new Date() },
    });

    if (result.count === 0) {
      await tx.gdprRequest.create({
        data: {
          userId,
          requestType: "DELETE",
          status: "COMPLETED",
          completedAt: new Date(),
        },
      });
    }
    await tx.deleteToken.delete({ where: { token } });
    await tx.user.delete({ where: { id: userId } });
  });

module.exports = {
  creategdprrequest,
  findFullUserData,
  createDeleteRequest,
  failDeleteRequest,
  gettoken,
  completeDelete
};
