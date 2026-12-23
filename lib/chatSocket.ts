import { io } from "socket.io-client";

// one shared connection; ChatNotifications (in the root layout) opens it on every page
export const chatSocket = io(process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000", {
  autoConnect: false,
  auth: (cb) => cb({ token: localStorage.getItem("token") }),
});

// lets the notifications know which chat is on screen, and lets a clicked one open its chat
export const chatView: {
  conversationId?: number;
  contact?: string; // "role-id" to open when the messages page loads
  select?: (contact: string) => void; // set while the messages page is open
} = {};
