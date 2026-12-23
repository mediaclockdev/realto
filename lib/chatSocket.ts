import { io } from "socket.io-client";

// one shared connection; ChatUnreadBadge (on every panel page) opens and closes it
export const chatSocket = io(process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000", {
  autoConnect: false,
  auth: (cb) => cb({ token: localStorage.getItem("token") }),
});
