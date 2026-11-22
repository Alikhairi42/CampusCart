const prisma = require("../../src/config/prisma");

const creategdprrequest = async (id, requestType, Status)=>{
    await prisma.gdprRequest.create({
        data:{
            userId:id,
            requestType:requestType,
            status: Status,
            completedAt : new Date()
        }
    })
}

const findFullUserData = async (id) => {
  const data = await prisma.user.findUnique({
    where: { id },
    include: {
      products: true,
    },
  });
  return data;
};


const deleteuser = async (id) =>{
  await prisma.user.delete({where :{id:id}});
}


const saveDeleteToken = async (id, token, expiresAt) => {
  return await prisma.deleteToken.upsert({
    where: { userId: id },
    update: { token, expiresAt },
    create: {
      userId: id,
      token,
      expiresAt,
    },
  });
};

const findDeleteToken = async (token) => {
  return await prisma.deleteToken.findUnique({
    where: { token },
  });
};

const deleteDeleteToken = async (token) => {
  return await prisma.deleteToken.deleteMany({
    where: { token },
  });
};


module.exports = {creategdprrequest, findFullUserData, deleteuser, saveDeleteToken, findDeleteToken, deleteDeleteToken}