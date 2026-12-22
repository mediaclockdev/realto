import { Endpoints } from "./Endpoints";
import axiosClient from "./axiosClient";
import { call } from "./properties";

export type Lead = {
  id: number | string;
  name?: string;
  email?: string;
  phone?: string;
  status?: string;
  engagement?: string;
  message?: string;
  property_id?: number;
  created_at?: string;
  updated_at?: string;
};

export type NewLead = {
  name: string;
  email: string;
  phone: string;
  status: string;
  message: string;
  property_id: number;
  agent_id: number;
};

export const createLead = (body: NewLead) =>
  call<Lead>(() =>
    axiosClient.post(Endpoints.agentleadManagement.createLead, body),
  );

export const updateLead = (id: number | string, body: NewLead) =>
  call<Lead>(() =>
    axiosClient.put(
      Endpoints.agentleadManagement.updateInquire.replace(":id", String(id)),
      body,
    ),
  );

export const deleteLead = (id: number | string) =>
  call<null>(() =>
    axiosClient.delete(
      Endpoints.agentleadManagement.deleteLead.replace(":id", String(id)),
    ),
  );

export const bulkDeleteLeads = (ids: (number | string)[]) =>
  call<null>(() =>
    axiosClient.delete(Endpoints.agentleadManagement.bulkDelete, {
      data: { ids },
    }),
  );

export const listLeads = (params?: Record<string, string | number>) =>
  call<Lead[]>(() =>
    axiosClient.get(Endpoints.agentleadManagement.inquryListing, { params }),
  );

// user → agent chat about a listing; the API returns the existing conversation if there is one
export const startAgentChat = (agentId: number, propertyId: number) =>
  axiosClient.post(Endpoints.chat.conversations, {
    receiver_id: agentId,
    receiver_role: "agent",
    property_id: propertyId,
  });

export type ChatContact = {
  id: number;
  role: string;
  chat_type: string;
  name: string;
  email?: string;
  company_name?: string | null;
  title?: string | null;
  phone?: string | null;
  country_code?: string | null;
  image?: string | null;
  is_online?: boolean;
  last_seen_at?: string | null;
};

export const getChatContacts = () =>
  call<ChatContact[]>(() => axiosClient.get(Endpoints.chat.contacts));

export type ChatMessage = {
  id: number;
  message?: string | null;
  sender_id?: number;
  sender_role?: string;
  created_at?: string;
  is_read?: boolean;
  reply_to_message_id?: number | null;
  message_type?: string;
  attachment_url?: string | null;
  attachment_name?: string | null;
};

// start-or-get; the conversation may come back as data or data.conversation
export const openChat = async (c: ChatContact) => {
  const r = await call<any>(() =>
    axiosClient.post(Endpoints.chat.conversations, { receiver_id: c.id, receiver_role: c.role }),
  );
  return (r.data?.conversation?.id ?? r.data?.id) as number | undefined;
};

const messagesUrl = (id: number) => Endpoints.chat.messages.replace(":id", String(id));

// page 1 is the OLDEST page; the newest messages are on the last page
export const CHAT_PAGE = 30;
export const getChatMessages = async (id: number, page = 1) => {
  const r = await call<any>(() =>
    axiosClient.get(messagesUrl(id), { params: { page, limit: CHAT_PAGE, mark_read: true } }),
  );
  const d = r.data;
  const list = Array.isArray(d) ? d : Array.isArray(d?.messages) ? d.messages : [];
  const totalPages: number = (r as any).pagination?.totalPages ?? 1;
  return { ...r, data: list as ChatMessage[], totalPages, conversation: d?.conversation as ChatConversation | undefined };
};

export const sendChatMessage = (id: number, message: string, file?: File, replyTo?: number) => {
  const body = new FormData();
  body.append("message", message);
  if (replyTo) body.append("reply_to_message_id", String(replyTo));
  body.append("message_type", !file ? "text" : file.type.startsWith("image/") ? "image" : "file");
  if (file) body.append("attachment", file);
  return call<ChatMessage>(() => axiosClient.post(messagesUrl(id), body, { headers: { "Content-Type": "multipart/form-data" } }));
};

export type ChatConversation = {
  id: number;
  other_participant: ChatContact;
  property?: { id: number; title?: string | null; location?: string | null } | null;
  last_message?: string | null;
  last_message_at?: string | null;
  unread_count?: number;
};

export const getConversations = () =>
  call<ChatConversation[]>(() => axiosClient.get(Endpoints.chat.conversations, { params: { limit: 100 } }));

export const deleteChatMessage = (id: number) =>
  call(() => axiosClient.delete(Endpoints.chat.message.replace(":id", String(id))));

export const markChatRead = (id: number) =>
  call(() => axiosClient.patch(Endpoints.chat.read.replace(":id", String(id))));

export const getOnlineStatus = (c: ChatContact) =>
  call<{ is_online: boolean; last_seen_at: string | null }>(() =>
    axiosClient.get(Endpoints.chat.onlineStatus, { params: { id: c.id, role: c.role } }),
  );

export const getUnreadTotal = () =>
  call<{ total_unread: number }>(() => axiosClient.get(Endpoints.chat.unreadCount));
