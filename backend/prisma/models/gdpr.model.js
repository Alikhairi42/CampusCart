const prisma = require("../../src/config/prisma");

const creategdprrequest = async (id, requestType, Status)=>{
    const request = await prisma.gdprRequest.create({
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
module.exports = {creategdprrequest, findFullUserData, deleteuser}