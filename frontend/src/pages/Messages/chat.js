import { io } from "socket.io-client";
const socket = io();


export function openConversation(targetUserId)
{
    socket.emit("conversation:open", {targetUserId});
}

socket.on("conversation:opened", ({ conversationId }) => {
  console.log("Opened conversation ID:", conversationId);
});

// export function send(text) {
//     socket.emit("Reply from backend:", text);
// }