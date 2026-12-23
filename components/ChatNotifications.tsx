"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import toast from "react-hot-toast";
import { chatSocket, chatView } from "@/lib/chatSocket";

type Incoming = {
  id: number;
  conversation_id: number;
  sender_id: number;
  sender_role: string;
  message?: string | null;
};

// login and logout both reload the page, so reading the token once is enough
function currentUser() {
  try {
    const token = localStorage.getItem("token");
    const me = JSON.parse(atob(token!.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return me.role === "user" || me.role === "agent" ? (me as { id: number; role: string }) : undefined;
  } catch {
    return undefined;
  }
}

// keeps the chat socket open on every page and announces messages from chats that aren't on screen
export default function ChatNotifications() {
  const router = useRouter();
  useEffect(() => {
    const me = currentUser();
    if (!me) return; // signed out, or an admin (who has no chat page)
    const onMessage = (m: Incoming) => {
      const mine = m.sender_role === me.role && Number(m.sender_id) === Number(me.id);
      if (mine || m.conversation_id === chatView.conversationId) return;
      const id = `chat-${m.conversation_id}`; // one toast per chat, updated by newer messages
      const open = () => {
        toast.dismiss(id);
        const contact = `${m.sender_role}-${m.sender_id}`;
        if (chatView.select) return chatView.select(contact);
        chatView.contact = contact;
        router.push(`/${me.role}panel/messages`);
      };
      toast(
        <button type="button" onClick={open} className="w-72 max-w-full py-1 text-left">
          <span className="block text-lg font-semibold">New message</span>
          <span className="line-clamp-2 break-words text-base text-gray-600">{m.message || "Sent an attachment"}</span>
        </button>,
        { id, icon: <span className="text-3xl">💬</span>, duration: 6000, style: { maxWidth: 420, padding: "14px 18px" } },
      );
    };
    chatSocket.on("new_message", onMessage);
    chatSocket.connect();
    return () => {
      chatSocket.off("new_message", onMessage);
      chatSocket.disconnect();
    };
  }, [router]);
  return null;
}
