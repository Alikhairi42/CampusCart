const prisma = require("../../src/config/prisma");


const checkship = async(sender, recv)=>{
  const check = await prisma.friendship.findFirst({
    where:{
      OR:[
        {requesterId: sender, addresseeId: recv},
        {requesterId: recv, addresseeId: sender}
      ],
    },
  });
};

const createFriendship = async(sender, recv, status) =>{
  return await prisma.friendship.create({
    data:{
      requesterId: sender,
      addresseeId: recv,
      status: status
    }
  });
};

const updateFriend = async (id, updates) => {
  const update_user = await prisma.friendship.update({
    where: { id },
    data: updates
  });
  return update_user;
};

const findFriendById = async(id) =>{
    return await prisma.friendship.findUnique({
      where: {id},
    })
};

const deleteFriend = async(id)=>{
    await prisma.friendship.delete({
        where: {id},
    })
}

module.exports = {createFriendship, checkship, updateFriend, findFriendById , deleteFriend};

