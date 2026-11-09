import { io } from "socket.io-client";
const socket = io();


export function openConversation(targetUserId)
{
    socket.emit("conversation:open", {targetUserId});
}

socket.on("chat:send", (text) => {
  console.log("Reply from backend:", text);
});

// export function send(text) {
//     socket.emit("Reply from backend:", text);
// }