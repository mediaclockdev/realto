"use client";

import { useEffect, useRef, useState } from "react";
import {
  getChatContacts,
  deleteChatMessage,
  getChatMessages,
  getConversations,
  openChat,
  sendChatMessage,
  type ChatContact,
  type ChatConversation,
  type ChatMessage,
} from "@/lib/api/leads";
import { photoUrl } from "@/lib/api/properties";
import Image from "next/image";
import { CheckCheck, FileText, MoreVertical, Paperclip, PenLine, Search, Smile, Trash2, X } from "lucide-react";
import messageicon from "@/public/userpanelicons/userpanelmessagesicon.svg";
import houseicon from "@/public/propertyhouse.svg";
import funnelicon from "@/public/hotelfunnelicon.svg";
import callicon from "@/public/agentcallicon.svg";
import mailicon from "@/public/contactemailicon.svg";
import phoneicon from "@/public/contactformphoneicon.svg";
import clockicon from "@/public/newclockicon.svg";
import sendicon from "@/public/sendbtn.svg";

const SOFT_SHADOW = "shadow-[-8px_8px_16px_0_#999FB4,6px_-6px_12px_0_#FFFFFF]";
const GOLD_BORDER = {
  background:
    "linear-gradient(135deg,#FFFFFF 0%,#ECEDF0 50%,#C2C6CD 100%) padding-box, linear-gradient(180deg,#BA9000 0%,#F7D257 50%,#BA9000 100%) border-box",
};

const PERSON = "/agentpanelicons/sidebarprofileicon.svg";
const avatar = (c?: ChatContact) => (c?.image ? photoUrl(c.image) : PERSON);
const keyOf = (c: ChatContact) => `${c.role}-${c.id}`;

export default function UserPanelMessages() {
  const [contacts, setContacts] = useState<ChatContact[]>([]);
  const [query, setQuery] = useState("");
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [active, setActive] = useState<string>();
  const loadConversations = () => getConversations().then((r) => r.data && setConversations(r.data));
  useEffect(() => {
    getChatContacts().then((r) => setContacts(r.data ?? []));
    loadConversations();
    const timer = setInterval(loadConversations, 5000); // ponytail: polling, same as messages
    return () => clearInterval(timer);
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
  const [conversationId, setConversationId] = useState<number>();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");

  const contact = people.find((c) => keyOf(c) === active); // none until clicked: opening marks it read
  // the other person's messages carry their id + role; everything else is ours
  const fromThem = (m: ChatMessage) => m.sender_id === contact?.id && m.sender_role === contact?.role;
  const timeOf = (m: ChatMessage) =>
    m.created_at ? new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";

  useEffect(() => {
    if (!contact) return;
    let id: number | undefined;
    const load = async () => { if (id) setMessages((await getChatMessages(id)).data); };
    setMessages([]);
    openChat(contact).then((cid) => {
      id = cid;
      setConversationId(cid);
      load().then(loadConversations); // mark_read clears this contact's badge
    });
    const timer = setInterval(load, 5000); // ponytail: 5s polling, swap for the socket once the backend has one
    return () => clearInterval(timer);
  }, [contact?.id, contact?.role]);

  // keep the newest message in view
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages.length]);

  const [file, setFile] = useState<File>();
  const [error, setError] = useState("");
  const reload = () => conversationId && getChatMessages(conversationId).then((m) => setMessages(m.data));

  async function send() {
    const text = draft.trim();
    if ((!text && !file) || !conversationId) return;
    setDraft("");
    setError("");
    const r = await sendChatMessage(conversationId, text, file);
    if (r.success) {
      setFile(undefined);
      reload();
    } else {
      setDraft(text);
      setError(r.message ?? "Message not sent.");
    }
  }

  async function remove(m: ChatMessage) {
    if (!confirm("Delete this message?")) return;
    const r = await deleteChatMessage(m.id);
    if (r.success) reload();
    else setError(r.message ?? "Could not delete the message.");
  }

  // image inline, anything else as a download link
  const body = (m: ChatMessage, mine: boolean) => (
    <>
      {m.attachment_url &&
        (m.message_type === "image" ? (
          <a href={photoUrl(m.attachment_url)} target="_blank" rel="noreferrer">
            <img src={photoUrl(m.attachment_url)} alt={m.attachment_name ?? ""} className="mb-1 max-h-60 rounded-lg" />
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
        <button
          className={`flex items-center gap-2 rounded-lg border-t border-r border-[#DCDCDC] bg-white px-2 py-1 font-semibold ${SOFT_SHADOW}`}
        >
          <Image src={houseicon} alt="" className="h-10 w-14 object-contain" />
          <span><span className="text-red-600">New</span> Message</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[290px_1fr_260px]">
        {/* contacts */}
        <aside className={`flex h-[640px] flex-col overflow-hidden rounded-xl bg-[#E4E9F3] ${SOFT_SHADOW}`}>
          <div className="space-y-4 p-2">
            <div
              className={`flex items-center justify-between rounded-lg border-2 border-transparent px-2 py-1 ${SOFT_SHADOW}`}
              style={GOLD_BORDER}
            >
              <span className={`flex items-center gap-2 rounded-full bg-white px-3 py-1 font-amasis text-lg font-black text-[#0a4fa0] ${SOFT_SHADOW}`}>
                <Image src={mailicon} alt="" className="size-7" /> Inbox
              </span>
              <div className="flex items-center gap-2">
                <Image src={funnelicon} alt="" className="size-9" />
                <span className="flex size-10 items-center justify-center rounded-md border-2 border-[#8B5A2B] bg-white">
                  <PenLine className="size-6 text-[#E1AB18]" />
                </span>
              </div>
            </div>
            <label className={`flex items-center rounded-full bg-white px-4 py-2 ${SOFT_SHADOW}`}>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Contacts"
                className="w-full bg-transparent font-TimesNewRoman text-lg italic outline-none placeholder:text-gray-400"
              />
              <Search className="size-6 text-[#E1AB18]" />
            </label>
          </div>
          <ul className="flex-1 overflow-y-auto">
            {shown.length === 0 && <li className="px-6 py-4 text-sm text-gray-500">No contacts yet</li>}
            {shown.map((c) => (
              <li key={keyOf(c)}>
                <button
                  onClick={() => setActive(keyOf(c))}
                  className={`flex w-full items-center gap-3 px-6 py-2 text-left ${
                    keyOf(c) === (contact && keyOf(contact)) ? `rounded-xl bg-[#F4F6FA] ${SOFT_SHADOW}` : ""
                  }`}
                >
                  <img src={avatar(c)} alt="" className={`size-14 rounded-full border-2 border-white object-cover ${SOFT_SHADOW}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-medium">{c.name}</span>
                    <span className={`block truncate text-xs ${unread(c) ? "font-semibold text-gray-800" : "text-gray-500"}`}>
                      {convOf.get(keyOf(c))?.last_message || c.company_name || c.role}
                    </span>
                  </span>
                  {unread(c) > 0 && (
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#FF0000] text-xs font-bold text-white shadow-[0_6px_16px_rgba(255,77,103,0.4),-5px_5px_4.2px_rgba(255,0,0,0.3)]">
                      {unread(c) > 99 ? "99+" : unread(c)}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </aside>

        {/* chat */}
        <section className={`flex h-[640px] flex-col rounded-xl bg-[#F7F9FC] ${SOFT_SHADOW}`}>
          <header className="flex items-center gap-3 border-b border-gray-200 px-6 py-3">
            <span className="relative">
              <img src={avatar(contact)} alt="" className={`size-11 rounded-full border-2 border-white object-cover ${SOFT_SHADOW}`} />
              {contact?.is_online && <span className="absolute bottom-0 right-0 size-2.5 rounded-full border border-white bg-green-500" />}
            </span>
            <div className="flex-1">
              <p className="font-semibold">{contact?.name ?? "Select a contact"}</p>
              {contact && (
                <p className={`text-xs ${contact.is_online ? "text-green-500" : "text-gray-400"}`}>
                  {contact.is_online ? "Online" : "Offline"}
                </p>
              )}
            </div>
            <button className={`flex size-10 items-center justify-center rounded-full bg-white ${SOFT_SHADOW}`}>
              <Image src={callicon} alt="Call" className="size-6" />
            </button>
            <button className={`flex size-10 items-center justify-center rounded-full bg-white ${SOFT_SHADOW}`}>
              <MoreVertical className="size-5 text-[#E1AB18]" />
            </button>
          </header>

          <div ref={listRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
            <div className="flex items-center gap-2 text-[10px] text-gray-400">
              <span className="h-px flex-1 bg-gray-200" />
              <span className={`rounded-full bg-white px-3 py-1 ${SOFT_SHADOW}`}>Today</span>
              <span className="h-px flex-1 bg-gray-200" />
            </div>
            {messages.map((m, i) =>
              !fromThem(m) ? (
                <div key={m.id ?? i} className="group flex flex-col items-end">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => remove(m)}
                      aria-label="Delete message"
                      className="opacity-0 transition group-hover:opacity-100 focus:opacity-100"
                    >
                      <Trash2 className="size-4 text-gray-400 hover:text-red-600" />
                    </button>
                    <div className="max-w-md rounded-xl rounded-br-none bg-[#0A9BFF] px-3 py-2 text-sm text-white shadow-[-6px_6px_12px_0_#999FB4]">
                      {body(m, true)}
                    </div>
                  </div>
                  <span className="mt-1 flex items-center gap-1 text-[10px] text-gray-400">
                    {timeOf(m)} <CheckCheck className={`size-3 ${m.is_read ? "text-[#0A9BFF]" : "text-gray-400"}`} />
                  </span>
                </div>
              ) : (
                <div key={m.id ?? i} className="flex items-start gap-3">
                  <img src={avatar(contact)} alt="" className="size-7 rounded-full object-cover" />
                  <div>
                    <div className={`max-w-md rounded-xl rounded-tl-none bg-white px-3 py-2 text-sm ${SOFT_SHADOW}`}>{body(m, false)}</div>
                    <span className="mt-1 block text-[10px] text-gray-400">{timeOf(m)}</span>
                  </div>
                </div>
              ),
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex flex-wrap items-center gap-2 px-4 pb-4"
          >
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
            <label className="shrink-0 cursor-pointer" aria-label="Attach a file">
              <Paperclip className="size-7 text-[#E1AB18]" />
              <input
                type="file"
                className="hidden"
                onChange={(e) => {
                  setFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            <div className="flex flex-1 items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 bg-transparent font-TimesNewRoman italic outline-none"
              />
              <Smile className="size-8 shrink-0 fill-yellow-300 text-amber-600" />
              <button type="submit" aria-label="Send">
                <Image src={sendicon} alt="" className="size-11" />
              </button>
            </div>
          </form>
        </section>

        {/* support */}
        <div className="space-y-6">
          <div className={`space-y-4 rounded-xl bg-[#E9F0FB] p-4 text-xs ${SOFT_SHADOW}`}>
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-full bg-[#DCE6F5] font-bold text-[#E1AB18]">ST</span>
              <div className="flex-1">
                <p className="text-sm font-semibold">Support Team</p>
                <p className="text-[10px] text-green-500">● Online</p>
              </div>
              <span className="rounded bg-[#D6E4FA] px-1 text-[9px] font-semibold text-[#0a4fa0]">Official</span>
            </div>
            <div className="border-b border-white pb-3">
              <p className="text-sm font-bold text-[#2495FF]">Description</p>
              <p className="mt-1 text-gray-600">Our support team is here to help with your queries and booking related issues.</p>
            </div>
            <div className="border-b border-white pb-3">
              <p className="flex items-center gap-2 text-sm font-bold text-[#2495FF]">
                <Image src={mailicon} alt="" className="size-8" /> Email
              </p>
              <p className="mt-1 text-[#0a4fa0]">support@realto.com.au</p>
            </div>
            <div className="border-b border-white pb-3">
              <p className="flex items-center gap-2 text-sm font-bold text-[#2495FF]">
                <Image src={phoneicon} alt="" className="size-8" /> Phone
              </p>
              <p className="mt-1 text-[#0a4fa0]">+61 485 812 008</p>
            </div>
            <div>
              <p className="flex items-center gap-2 text-sm font-bold text-[#2495FF]">
                <Image src={clockicon} alt="" className="size-7" /> Working Hours
              </p>
              <dl className="mt-2 grid grid-cols-[70px_1fr] gap-y-1 font-semibold">
                <dt>Mon - Fri:</dt><dd>8:00 AM - 8:00 PM</dd>
                <dt>Sat - Sun:</dt><dd>9:00 AM - 5:00 PM</dd>
              </dl>
            </div>
          </div>

          <div className="rounded-xl border-2 border-[#5DB8FF] bg-gradient-to-br from-[#1E6BFF] to-[#00B4FF] p-4 text-white shadow-[0_0_16px_#5DB8FF]">
            <p className="font-bold">Need Help ?</p>
            <p className="mt-1 text-[10px]">Contact our support team 24/7</p>
            <button className="mt-3 rounded-md border border-[#E1AB18] bg-white px-3 py-1 text-[10px] font-semibold text-[#B8962E]">
              Contact support
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
