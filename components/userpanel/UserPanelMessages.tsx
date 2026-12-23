"use client";

import { useEffect, useRef, useState } from "react";
import {
  getChatContacts,
  deleteChatMessage,
  getChatMessages,
  getOnlineStatus,
  markChatRead,
  getConversations,
  openChat,
  sendChatMessage,
  type ChatContact,
  type ChatConversation,
  type ChatMessage,
} from "@/lib/api/leads";
import { photoUrl } from "@/lib/api/properties";
import { chatSocket, chatView } from "@/lib/chatSocket";
import Image from "next/image";
import { CheckCheck, ChevronLeft, FileText, Home, MoreVertical, Paperclip, Reply, Search, Trash2, X } from "lucide-react";
import messageicon from "@/public/userpanelicons/userpanelmessagesicon.svg";
import funnelicon from "@/public/hotelfunnelicon.svg";
import mailicon from "@/public/contactemailicon.svg";

const SOFT_SHADOW = "shadow-[-8px_8px_16px_0_#999FB4,6px_-6px_12px_0_#FFFFFF]";
const GOLD_BORDER = {
  background:
    "linear-gradient(135deg,#FFFFFF 0%,#ECEDF0 50%,#C2C6CD 100%) padding-box, linear-gradient(180deg,#BA9000 0%,#F7D257 50%,#BA9000 100%) border-box",
};

const PERSON = "/agentpanelicons/sidebarprofileicon.svg";
const avatar = (c?: ChatContact) => (c?.image ? photoUrl(c.image) : PERSON);
const keyOf = (c: ChatContact) => `${c.role}-${c.id}`;
const EMOJIS = ["😀","😂","😊","😍","👍","🙏","👏","🎉","❤️","🔥","😢","😮","🤔","👋","🏠","🔑"];

export default function UserPanelMessages() {
  const [contacts, setContacts] = useState<ChatContact[]>([]);
  const [query, setQuery] = useState("");
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [active, setActive] = useState(chatView.contact); // set when a notification was clicked
  const [now, setNow] = useState(0); // refreshed with each inbox poll, for the "2d" labels
  const loadConversations = () =>
    getConversations().then((r) => {
      setNow(Date.now());
      if (r.data) setConversations(r.data);
    });
  useEffect(() => {
    const loadContacts = () => getChatContacts().then((r) => r.data && setContacts(r.data));
    loadContacts();
    loadConversations();
    chatView.contact = undefined;
    chatView.select = setActive;
    const timer = setInterval(loadConversations, 5000); // ponytail: polling, same as messages
    const contactsTimer = setInterval(loadContacts, 30000); // keeps the online dots fresh
    return () => {
      clearInterval(timer);
      clearInterval(contactsTimer);
      chatView.select = undefined;
    };
  }, []);

  // contacts + anyone we already chat with, unread first, then the newest message
  const convOf = new Map(conversations.map((c) => [keyOf(c.other_participant), c]));
  const people = [...contacts, ...conversations.map((c) => c.other_participant)].filter(
    (c, i, all) => all.findIndex((o) => keyOf(o) === keyOf(c)) === i,
  );
  const unread = (c: ChatContact) => convOf.get(keyOf(c))?.unread_count ?? 0;
  const lastAt = (c: ChatContact) => Date.parse(convOf.get(keyOf(c))?.last_message_at ?? "") || 0;
  people.sort((a, b) => Number(unread(b) > 0) - Number(unread(a) > 0) || lastAt(b) - lastAt(a));
  const shown = people.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()));
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [file, setFile] = useState<File>();
  const [error, setError] = useState("");
  const [replyTo, setReplyTo] = useState<ChatMessage>();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [online, setOnline] = useState<{ is_online: boolean; last_seen_at: string | null }>();
  const [oldestPage, setOldestPage] = useState(1);
  const searchRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastPage = useRef(1);

  const contact = people.find((c) => keyOf(c) === active); // none until clicked: opening marks it read
  const conversation = contact && convOf.get(keyOf(contact));
  // an existing chat has an id; a new one is only created on the first send
  const [created, setCreated] = useState<{ key: string; id: number }>();
  const conversationId = conversation?.id ?? (created && created.key === active ? created.id : undefined);
  // the other person's messages carry their id + role; everything else is ours
  const fromThem = (m: ChatMessage) => m.sender_id === contact?.id && m.sender_role === contact?.role;
  const timeOf = (m: ChatMessage) =>
    m.created_at ? new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";

  // who is typing, by conversation id; the value is the sender so our own other tabs don't count
  const [typing, setTyping] = useState<Record<number, string | undefined>>({});
  const isTyping = (c: ChatContact, id = convOf.get(keyOf(c))?.id) => !!id && typing[id] === keyOf(c);
  const theyType = !!contact && isTyping(contact, conversationId);
  useEffect(() => {
    type Typing = { conversation_id: number; sender_id: number; sender_role: string };
    const timers: Record<number, ReturnType<typeof setTimeout>> = {};
    const hide = ({ conversation_id: id }: { conversation_id: number }) => {
      clearTimeout(timers[id]);
      setTyping((t) => ({ ...t, [id]: undefined }));
    };
    const show = (e: Typing) => {
      clearTimeout(timers[e.conversation_id]);
      timers[e.conversation_id] = setTimeout(() => hide(e), 5000); // in case the stop event never arrives
      setTyping((t) => ({ ...t, [e.conversation_id]: `${e.sender_role}-${e.sender_id}` }));
    };
    const onMessage = (m: { conversation_id: number }) => {
      hide(m);
      loadConversations();
    };
    const onUpdated = (e: { conversation_id: number; last_message: string | null; last_message_at: string }) =>
      setConversations((list) =>
        list.map((c) =>
          c.id === e.conversation_id ? { ...c, last_message: e.last_message, last_message_at: e.last_message_at } : c,
        ),
      );
    chatSocket.on("conversation_updated", onUpdated);
    chatSocket.on("user_typing", show);
    chatSocket.on("user_stop_typing", hide);
    chatSocket.on("new_message", onMessage);
    return () => {
      Object.values(timers).forEach(clearTimeout);
      chatSocket.off("conversation_updated", onUpdated);
      chatSocket.off("user_typing", show);
      chatSocket.off("user_stop_typing", hide);
      chatSocket.off("new_message", onMessage);
    };
  }, []);

  // tell the other person we're typing: at most every 2s, and stop after 2.5s without input
  const typingIn = useRef<{ id: number; at: number }>(undefined);
  const stopTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const stopTyping = () => {
    clearTimeout(stopTimer.current);
    if (typingIn.current && chatSocket.connected) chatSocket.emit("stop_typing", { conversation_id: typingIn.current.id });
    typingIn.current = undefined;
  };
  const changeDraft = (text: string) => {
    setDraft(text);
    if (!text.trim()) return stopTyping();
    if (!conversationId || !chatSocket.connected) return; // a brand-new chat has no conversation yet
    if (Date.now() - (typingIn.current?.at ?? 0) >= 2000) {
      typingIn.current = { id: conversationId, at: Date.now() };
      chatSocket.emit("typing", { conversation_id: conversationId });
    }
    clearTimeout(stopTimer.current);
    stopTimer.current = setTimeout(stopTyping, 2500);
  };

  // merge by id so polling the newest page keeps older pages already loaded
  const merge = (list: ChatMessage[]) =>
    setMessages((prev) => {
      const byId = new Map(prev.map((m) => [m.id, m]));
      list.forEach((m) => byId.set(m.id, m));
      return [...byId.values()].sort((x, y) => x.id - y.id);
    });

  async function loadNewest(id: number) {
    let r = await getChatMessages(id, lastPage.current);
    if (r.totalPages > lastPage.current) {
      lastPage.current = r.totalPages;
      r = await getChatMessages(id, r.totalPages);
    }
    merge(r.data);
  }

  useEffect(() => {
    setMessages([]);
    setReplyTo(undefined);
    if (!conversationId) return;
    let live = true;
    chatView.conversationId = conversationId; // no notifications for the chat on screen
    const markRead = () => chatSocket.emit("mark_read", { conversation_id: conversationId });
    markRead();
    (async () => {
      const first = await getChatMessages(conversationId, 1);
      if (!live) return;
      lastPage.current = first.totalPages;
      setOldestPage(first.totalPages);
      if (first.totalPages > 1) await loadNewest(conversationId);
      else merge(first.data);
      loadConversations(); // mark_read clears this contact's badge
    })();
    const timer = setInterval(() => loadNewest(conversationId), 5000); // fallback for when the socket is down, and picks up read ticks
    const onMessage = (m: { conversation_id: number }) => {
      if (m.conversation_id !== conversationId) return;
      markRead();
      loadNewest(conversationId);
    };
    chatSocket.on("new_message", onMessage);
    return () => {
      live = false;
      chatView.conversationId = undefined;
      clearInterval(timer);
      chatSocket.off("new_message", onMessage);
      stopTyping();
    };
  }, [conversationId]);

  // online status of the open contact
  useEffect(() => {
    setOnline(undefined);
    if (!contact) return;
    const load = () => getOnlineStatus(contact).then((r) => r.data && setOnline(r.data));
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, [contact?.id, contact?.role]);

  // keep the newest message in view, but not when older ones are prepended
  const listRef = useRef<HTMLDivElement>(null);
  const newestId = messages.at(-1)?.id;
  const pinned = useRef(true); // user is at the bottom, so late-loading images should keep it there
  const toBottom = () => listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  useEffect(() => {
    pinned.current = true;
    toBottom();
  }, [newestId]);
  useEffect(() => {
    if (theyType && pinned.current) toBottom();
  }, [theyType]);

  async function loadOlder() {
    if (!conversationId || oldestPage <= 1) return;
    const el = listRef.current;
    const from = el ? el.scrollHeight - el.scrollTop : 0;
    const r = await getChatMessages(conversationId, oldestPage - 1);
    merge(r.data);
    setOldestPage(oldestPage - 1);
    requestAnimationFrame(() => el && (el.scrollTop = el.scrollHeight - from));
  }

  async function send() {
    const text = draft.trim();
    if ((!text && !file) || !contact) return;
    setError("");
    stopTyping();
    let id = conversationId;
    if (!id) {
      id = await openChat(contact);
      if (!id) return setError("Could not start the chat.");
    }
    setDraft("");
    const r = await sendChatMessage(id, text, file, replyTo?.id);
    if (r.success) {
      setFile(undefined);
      setReplyTo(undefined);
      if (id !== conversationId) setCreated({ key: keyOf(contact), id });
      else loadNewest(id);
      loadConversations();
    } else {
      setDraft(text);
      setError(r.message ?? "Message not sent.");
    }
  }

  async function remove(m: ChatMessage) {
    if (!confirm("Delete this message?")) return;
    const r = await deleteChatMessage(m.id);
    if (r.success) setMessages((prev) => prev.filter((x) => x.id !== m.id));
    else setError(r.message ?? "Could not delete the message.");
  }

  const [menuOpen, setMenuOpen] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const startNew = () => {
    setQuery("");
    setUnreadOnly(false);
    searchRef.current?.focus();
  };
  const lastSeen = online?.last_seen_at
    ? `Last seen ${new Date(online.last_seen_at).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}`
    : "Offline";
  const phone = contact?.phone ? `${contact.country_code ?? ""}${contact.phone}`.replace(/\s/g, "") : "";

  // "5m", "3h", "2d" like the design
  const ago = (iso: string) => {
    const min = Math.max(0, (now - Date.parse(iso)) / 60000);
    return min < 60 ? `${Math.floor(min) || 1}m` : min < 1440 ? `${Math.floor(min / 60)}h` : `${Math.floor(min / 1440)}d`;
  };
  const dayLabel = (m?: ChatMessage) => {
    if (!m?.created_at) return "";
    const d = new Date(m.created_at);
    const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 86400000);
    return days === 0 ? "Today" : days === 1 ? "Yesterday" : d.toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" });
  };
  const visible = unreadOnly ? shown.filter((c) => unread(c) > 0) : shown;
  const preview = (m: ChatMessage) => m.message || m.attachment_name || "Attachment";
  const replyButton = (m: ChatMessage) => (
    <button
      type="button"
      onClick={() => {
        setReplyTo(m);
        inputRef.current?.focus();
      }}
      aria-label="Reply"
      className="opacity-0 transition group-hover:opacity-100 focus:opacity-100"
    >
      <Reply className="size-4 text-gray-400 hover:text-[#0A9BFF]" />
    </button>
  );

  // image inline, anything else as a download link
  const body = (m: ChatMessage, mine: boolean) => (
    <>
      {m.reply_to_message_id && (
        <span
          className={`mb-1 block truncate rounded border-l-4 px-2 py-1 text-xs ${
            mine ? "border-white/70 bg-white/20" : "border-[#0A9BFF] bg-gray-100 text-gray-600"
          }`}
        >
          {(() => {
            const o = messages.find((x) => x.id === m.reply_to_message_id);
            return o ? preview(o) : "Earlier message";
          })()}
        </span>
      )}
      {m.attachment_url &&
        (m.message_type === "image" ? (
          <a href={photoUrl(m.attachment_url)} target="_blank" rel="noreferrer">
            <img
              src={photoUrl(m.attachment_url)}
              alt={m.attachment_name ?? ""}
              onLoad={() => pinned.current && toBottom()}
              className="mb-1 max-h-60 rounded-lg"
            />
          </a>
        ) : (
          <a
            href={photoUrl(m.attachment_url)}
            target="_blank"
            rel="noreferrer"
            className={`mb-1 flex items-center gap-2 underline ${mine ? "text-white" : "text-[#0a4fa0]"}`}
          >
            <FileText className="size-4 shrink-0" /> {m.attachment_name ?? "Attachment"}
          </a>
        ))}
      {m.message}
    </>
  );

  return (
    <main className="space-y-4 p-4 text-gray-900">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1
            className={`flex w-fit items-center gap-6 rounded-xl border-2 border-transparent px-3 py-1 text-2xl font-bold text-[#E1AB18] ${SOFT_SHADOW}`}
            style={GOLD_BORDER}
          >
            Messages
            <Image src={messageicon} alt="" className="size-10" />
          </h1>
          <p className="mt-3 font-TimesNewRoman text-xl italic text-gray-500">
            Communicate with our team and get real-time support
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div className={`grid h-[720px] grid-cols-1 overflow-hidden rounded-2xl bg-[#F7F9FC] md:grid-cols-[minmax(260px,340px)_1fr] ${SOFT_SHADOW}`}>
          {/* contacts */}
          <aside className={`min-h-0 flex-col bg-[#E4E9F3] ${contact ? "hidden md:flex" : "flex"}`}>
            <div className="space-y-4 p-2">
              <div
                className={`flex items-center justify-between rounded-xl border-2 border-transparent px-2 py-1 ${SOFT_SHADOW}`}
                style={GOLD_BORDER}
              >
                <span className={`flex items-center gap-2 rounded-full bg-white px-3 py-1 font-amasis text-lg font-black text-[#0a4fa0] ${SOFT_SHADOW}`}>
                  <Image src={mailicon} alt="" className="size-7" /> Inbox
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setUnreadOnly(!unreadOnly)}
                    aria-label={unreadOnly ? "Show all chats" : "Show unread chats only"}
                    aria-pressed={unreadOnly}
                    title={unreadOnly ? "Showing unread only" : "Show unread only"}
                    className={`rounded-md ${unreadOnly ? "ring-2 ring-[#E1AB18]" : ""}`}
                  >
                    <Image src={funnelicon} alt="" className="size-10" />
                  </button>
                  <button type="button" onClick={startNew} aria-label="New message">
                    <img src="/chaticons/pen.svg" alt="" className="size-11" />
                  </button>
                </div>
              </div>
              <label className={`flex items-center rounded-full bg-white px-5 py-2.5 ${SOFT_SHADOW}`}>
                <input
                  ref={searchRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search Contacts"
                  className="w-full bg-transparent font-TimesNewRoman text-xl italic outline-none placeholder:text-gray-400"
                />
                <Search className="size-6 text-[#E1AB18]" />
              </label>
            </div>
            <ul className="min-h-0 flex-1 overflow-y-auto pb-2">
              {visible.length === 0 && (
                <li className="px-6 py-4 text-sm text-gray-500">{unreadOnly ? "No unread chats" : "No contacts yet"}</li>
              )}
              {visible.map((c) => {
                const conv = convOf.get(keyOf(c));
                const selected = keyOf(c) === (contact && keyOf(contact));
                return (
                  <li key={keyOf(c)}>
                    <button
                      onClick={() => setActive(keyOf(c))}
                      className={`flex w-full items-center gap-4 px-5 py-3 text-left ${
                        selected ? `rounded-2xl bg-[#F4F6FA] ${SOFT_SHADOW}` : ""
                      }`}
                    >
                      <span className="relative shrink-0">
                        <img src={avatar(c)} alt="" className={`size-16 rounded-full border-2 border-white object-cover ${SOFT_SHADOW}`} />
                        {(conv?.other_participant.is_online ?? c.is_online) && (
                          <span role="img" aria-label="Online" className="absolute bottom-0.5 right-0.5 size-4 rounded-full border-2 border-white bg-green-500" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xl font-medium">{c.name}</span>
                        <span className={`flex gap-3 text-sm ${unread(c) ? "text-gray-800" : "text-gray-400"}`}>
                          {isTyping(c) ? (
                            <span className="text-green-500">Typing...</span>
                          ) : (
                            <span className="truncate">{conv?.last_message || c.company_name || c.role}</span>
                          )}
                          {conv?.last_message_at && <span className="shrink-0 text-gray-400">{ago(conv.last_message_at)}</span>}
                        </span>
                      </span>
                      {unread(c) > 0 && (
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#FF0000] text-sm font-bold text-white shadow-[0_6px_16px_rgba(255,77,103,0.4),-5px_5px_4.2px_rgba(255,0,0,0.3)]">
                          {unread(c) > 99 ? "99+" : unread(c)}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* chat */}
          <section className={`min-h-0 flex-col ${contact ? "flex" : "hidden md:flex"}`}>
            <header className="flex items-center gap-3 border-b border-gray-200 px-4 py-4 sm:gap-4 sm:px-6">
              {contact ? (
                <>
                  <button type="button" onClick={() => setActive(undefined)} aria-label="Back to contacts" className="md:hidden">
                    <ChevronLeft className="size-7 text-[#E1AB18]" />
                  </button>
                  <span className="relative">
                    <img src={avatar(contact)} alt="" className={`size-12 sm:size-16 rounded-full border-2 border-white object-cover ${SOFT_SHADOW}`} />
                    {online?.is_online && <span className="absolute bottom-0.5 right-0.5 size-3 rounded-full border-2 border-white bg-green-500" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-lg font-semibold">{contact.name}</p>
                    <p className={`text-sm ${theyType || online?.is_online ? "text-green-500" : "text-gray-400"}`}>
                      {theyType ? "Typing..." : online?.is_online ? "Online" : lastSeen}
                    </p>
                  </div>
                  {phone && (
                    <a
                      href={`tel:${phone}`}
                      aria-label={`Call ${contact.name}`}
                      className={`flex size-11 sm:size-14 shrink-0 items-center justify-center rounded-full bg-white ${SOFT_SHADOW}`}
                    >
                      <img src="/chaticons/phone.svg" alt="" className="h-6 w-auto" />
                    </a>
                  )}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setMenuOpen(!menuOpen)}
                      aria-label="Chat options"
                      aria-expanded={menuOpen}
                      className={`flex size-11 sm:size-14 items-center justify-center rounded-full bg-white ${SOFT_SHADOW}`}
                    >
                      <MoreVertical className="size-6 text-[#E1AB18]" />
                    </button>
                    {menuOpen && (
                      <div className="absolute right-0 z-10 mt-2 w-40 overflow-hidden rounded-lg bg-white text-sm shadow-lg">
                        {conversationId && (
                          <button
                            type="button"
                            onClick={() => {
                              markChatRead(conversationId).then(loadConversations);
                              setMenuOpen(false);
                            }}
                            className="block w-full px-4 py-2 text-left hover:bg-gray-100"
                          >
                            Mark as read
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setActive(undefined);
                            setMenuOpen(false);
                          }}
                          className="block w-full px-4 py-2 text-left hover:bg-gray-100"
                        >
                          Close chat
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <p className="py-4 text-lg font-semibold text-gray-400">Select a contact to start chatting</p>
              )}
            </header>
            {conversation?.property && (
              <a
                href={`/property/api-${conversation.property.id}`}
                className="flex items-center gap-2 border-b border-gray-200 bg-[#EEF4FF] px-6 py-2 text-xs text-[#0a4fa0] hover:underline"
              >
                <Home className="size-4 shrink-0" />
                About: {conversation.property.title || conversation.property.location || `Property #${conversation.property.id}`}
              </a>
            )}

            <div
              ref={listRef}
              onScroll={(e) => {
                const el = e.currentTarget;
                pinned.current = el.scrollHeight - el.clientHeight - el.scrollTop < 80;
              }}
              className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-6"
            >
              {oldestPage > 1 && (
                <button
                  type="button"
                  onClick={loadOlder}
                  className={`mx-auto block rounded-full bg-white px-3 py-1 text-xs text-[#0a4fa0] ${SOFT_SHADOW}`}
                >
                  Load older messages
                </button>
              )}
              {contact && !conversationId && <p className="text-center text-sm text-gray-400">No messages yet. Say hello!</p>}
              {messages.map((m, i) => {
                const day = dayLabel(m);
                const divider = day && day !== dayLabel(messages[i - 1]) && (
                  <div className="flex items-center gap-3 text-xs text-gray-300">
                    <span className="h-px flex-1 bg-gray-200" />
                    <span className={`rounded-full bg-white px-4 py-1 ${SOFT_SHADOW}`}>{day}</span>
                    <span className="h-px flex-1 bg-gray-200" />
                  </div>
                );
                return !fromThem(m) ? (
                  <div key={m.id ?? i} className="space-y-5">
                    {divider}
                    <div className="group flex flex-col items-end">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => remove(m)}
                          aria-label="Delete message"
                          className="opacity-0 transition group-hover:opacity-100 focus:opacity-100"
                        >
                          <Trash2 className="size-4 text-gray-400 hover:text-red-600" />
                        </button>
                        {replyButton(m)}
                        <div className="max-w-md rounded-2xl bg-[#0A84FF] px-5 py-3 text-white shadow-[-8px_8px_16px_0_rgba(10,132,255,0.25)]">
                          {body(m, true)}
                        </div>
                      </div>
                      <span className="mt-1.5 flex items-center gap-1.5 text-xs text-gray-300">
                        {timeOf(m)}
                        <CheckCheck className={`size-4 ${m.is_read ? "text-[#0A84FF]" : "text-gray-300"}`} />
                      </span>
                    </div>
                  </div>
                ) : (
                  <div key={m.id ?? i} className="space-y-5">
                    {divider}
                    <div className="group flex items-start gap-4">
                      <img src={avatar(contact)} alt="" className={`size-11 shrink-0 rounded-full border-2 border-white object-cover ${SOFT_SHADOW}`} />
                      <div>
                        <div className="flex items-center gap-2">
                          <div className={`max-w-md rounded-2xl bg-white px-5 py-3 ${SOFT_SHADOW}`}>{body(m, false)}</div>
                          {replyButton(m)}
                        </div>
                        <span className="mt-1.5 block text-xs text-gray-300">{timeOf(m)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
              {contact && theyType && (
                <div role="status" aria-label={`${contact.name} is typing`} className="flex items-start gap-4">
                  <img src={avatar(contact)} alt="" className={`size-11 shrink-0 rounded-full border-2 border-white object-cover ${SOFT_SHADOW}`} />
                  <div className={`flex gap-1.5 rounded-2xl bg-white px-5 py-4 ${SOFT_SHADOW}`}>
                    {[0, 150, 300].map((delay) => (
                      <span
                        key={delay}
                        style={{ animationDelay: `${delay}ms` }}
                        className="size-2 animate-bounce rounded-full bg-gray-400 motion-reduce:animate-none"
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
              className="space-y-2 px-3 pb-4 sm:px-6 sm:pb-5"
            >
              {replyTo && (
                <p className="flex w-full items-center gap-2 rounded-lg border-l-4 border-[#0A84FF] bg-white px-3 py-1 text-xs text-gray-600">
                  <Reply className="size-3 shrink-0" />
                  <span className="flex-1 truncate">Replying to: {preview(replyTo)}</span>
                  <button type="button" onClick={() => setReplyTo(undefined)} aria-label="Cancel reply">
                    <X className="size-3" />
                  </button>
                </p>
              )}
              {(file || error) && (
                <p className="flex w-full items-center gap-2 text-xs">
                  {file && (
                    <span className="flex items-center gap-1 rounded-full bg-white px-3 py-1 text-gray-700 shadow">
                      <Paperclip className="size-3" /> {file.name}
                      <button type="button" onClick={() => setFile(undefined)} aria-label="Remove attachment">
                        <X className="size-3" />
                      </button>
                    </span>
                  )}
                  {error && <span className="text-red-600">{error}</span>}
                </p>
              )}
              <div className="flex items-center gap-2 rounded-2xl border border-gray-200 bg-white px-3 py-2 sm:gap-3 sm:px-4">
                <label className="shrink-0 cursor-pointer" aria-label="Attach a file">
                  <Paperclip className="size-7 -rotate-45 text-[#E1AB18] sm:size-9" />
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                      setFile(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </label>
                <img src="/chaticons/write.svg" alt="" className="hidden h-12 w-auto shrink-0 sm:block" />
                <input
                  ref={inputRef}
                  value={draft}
                  onChange={(e) => changeDraft(e.target.value)}
                  placeholder="Type your message..."
                  className="min-w-0 flex-1 bg-transparent font-TimesNewRoman text-xl italic outline-none placeholder:text-gray-400"
                />
                <div className="relative shrink-0">
                  <button type="button" onClick={() => setEmojiOpen(!emojiOpen)} aria-label="Add emoji" aria-expanded={emojiOpen}>
                    <img src="/chaticons/emoji.svg" alt="" className="size-10 sm:size-12" />
                  </button>
                  {emojiOpen && (
                    <div className="absolute bottom-14 right-0 z-10 grid w-48 grid-cols-6 gap-1 rounded-lg bg-white p-2 shadow-lg">
                      {EMOJIS.map((e) => (
                        <button
                          key={e}
                          type="button"
                          onClick={() => {
                            changeDraft(draft + e);
                            setEmojiOpen(false);
                            inputRef.current?.focus();
                          }}
                          className="rounded text-lg hover:bg-gray-100"
                        >
                          {e}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <button type="submit" aria-label="Send" className="shrink-0">
                  <img src="/chaticons/sendmessage.svg" alt="" className="h-10 w-auto sm:h-12" />
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
