import { io } from "socket.io-client";
const socket = io();

export function send(text) {
    socket.emit("chat:send", text);
}