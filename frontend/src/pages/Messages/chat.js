import { io } from "socket.io-client";
const socket = io();


export function openConversation(targetUserId, receiveId)
{
  socket.once("conversation:opened", ({ conversationId }) => {
    receiveId(conversationId);
  });
  socket.emit("conversation:open", {targetUserId});
}


export function send_msg(convid, text) {
    socket.emit("chat:send", {convid, text});
}
