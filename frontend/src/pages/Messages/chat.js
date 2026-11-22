import { io } from "socket.io-client";

let socket = null;

export function getSocket() {
  if (!socket && typeof window !== "undefined") {
    try {
      socket = io({ autoConnect: true });
    } catch (e) {
      console.warn("Socket init failed", e);
    }
  }
  return socket;
}

export function openConversation(targetUserId, receiveId) {
  const s = getSocket();
  if (!s) return;
  s.once("conversation:opened", ({ conversationId }) => {
    receiveId?.(conversationId);
  });
  s.emit("conversation:open", { targetUserId });
}

export function send_msg(convid, text) {
  const s = getSocket();
  if (!s) return;
  s.emit("chat:send", { convid, text });
}
