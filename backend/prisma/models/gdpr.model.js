const prisma = require("../../src/config/prisma");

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
      id: true,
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
          id: true,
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
    },
  });
};

const deleteuser = async (id) => {
  await prisma.user.delete({ where: { id: id } });
};

const saveDeleteToken = async (id, token, expiresAt) => {
  await prisma.deleteToken.upsert({
    where: {
      userId: id,
    },
    create: {
      userId: id,
      token: token,
      expiresAt: expiresAt,
    },
    update: {
      token: token,
      expiresAt: expiresAt,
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

const deleteToken = async (token) => {
  await prisma.deleteToken.delete({ where: { token: token } });
};


const getUserImages = async (userId) => {
  const products = await prisma.product.findMany({
    where: { sellerId: userId },
    include: {
      images: true,
    },
  });

  const imageUrls = [];
  for (const product of products) {
    for (const image of product.images) {
      imageUrls.push(image.url);
    }
  }
  return imageUrls;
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
  deleteuser,
  saveDeleteToken,
  createDeleteRequest,
  failDeleteRequest,
  deleteToken,
  gettoken,
  getUserImages,
  completeDelete
};

