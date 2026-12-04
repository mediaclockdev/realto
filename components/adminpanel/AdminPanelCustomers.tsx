"use client";

import { SkeletonRows } from "@/components/Skeleton";
import { useCallback, useEffect, useRef, useState } from "react";
import { placeMenu, useCloseMenu } from "./useCloseMenu";
import { isAxiosError } from "axios";
import axiosClient from "@/lib/api/axiosClient";
import { Endpoints } from "@/lib/api/Endpoints";
import { categoryImages } from "@/lib/api/categories";
import Image from "next/image";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  MoreVertical,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import agentsicon from "@/public/agentpanelicons/sidebarprofileicon.svg";
import totalcustomersicon from "@/public/adminpanelicons/totalcustomer.svg";
import activecustomersicon from "@/public/adminpanelicons/activecustomers.svg";
import newcustomersicon from "@/public/adminpanelicons/newthismonth.svg";
import highvaluecustomersicon from "@/public/adminpanelicons/highvaluecustomer.svg";

const SOFT_SHADOW = "shadow-[-8px_8px_16px_0_#999FB4,6px_-6px_12px_0_#FFFFFF]";
const GOLD_BORDER = {
  background:
    "linear-gradient(135deg,#FFFFFF 0%,#ECEDF0 50%,#C2C6CD 100%) padding-box, linear-gradient(180deg,#BA9000 0%,#F7D257 50%,#BA9000 100%) border-box",
};
const goldBtn = `flex items-center gap-2 rounded-xl border-2 border-transparent px-3 py-1.5 font-semibold text-[#E1AB18] ${SOFT_SHADOW}`;
const chip = `flex items-center gap-2 rounded-lg px-3 py-1.5 font-semibold text-[#E1AB18] ${SOFT_SHADOW}`;

// Keys match `summary` in GET /api/admin/customers
const statCards = [
  { label: "Total Customers", key: "total_customers", Icon: totalcustomersicon },
  { label: "Active Customers", key: "active_customers", Icon: activecustomersicon },
  { label: "New This Month", key: "new_this_month", Icon: newcustomersicon },
  { label: "High Value Customers", key: "high_value_customers", Icon: highvaluecustomersicon },
];
// ponytail: no customer has an agent yet, so these field names are guesses (same as the Listings screen)
type Agent = {
  id?: number | string;
  name?: string;
  company_name?: string;
  agency?: string;
  email?: string;
  image?: string | null;
};
type Customer = {
  id: number;
  customer_code: string;
  name: string;
  contact_display: string | null;
  image: string | null;
  status: string;
  budget: string | number | null;
  budget_range: string | null;
  agent: Agent | null;
  connected_agents: Agent[] | null;
  joined_on: string;
};
const statuses = ["active", "inactive", "pending", "suspended"];
const PER_PAGE = 10;
const errMsg = (e: unknown) =>
  (isAxiosError(e) && e.response?.data?.message) || "Something went wrong";
const withId = (path: string, id: number) => path.replace(":id", String(id));

function Person({ name, sub, image }: { name: string; sub?: string | null; image?: string | null }) {
  const src = categoryImages({ id: 0, name, image })[0];
  return (
    <div className="flex items-center gap-3">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="size-14 rounded-full object-cover" />
      ) : (
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[#DCEBFF] text-xl font-bold text-[#0496FF]">
          {name.charAt(0).toUpperCase()}
        </span>
      )}
      <div>
        <p className="text-lg font-semibold leading-tight">{name}</p>
        <p className="max-w-[170px] break-words text-xs text-gray-400">{sub}</p>
      </div>
    </div>
  );
}
const AgentInfo = ({ a }: { a: Agent }) => (
  <Person name={a.name || "Agent"} sub={a.company_name ?? a.agency ?? a.email} image={a.image} />
);

const filters = ["Status", "Budget Range", "Location", "Assigned Agent"];
const columns = [
  "Id",
  "Customer",
  "Budget",
  "Status",
  "Agent",
  "Joined On",
  "Action",
];

export default function AdminPanelCustomers() {
  const [page, setPage] = useState(1);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [summary, setSummary] = useState<Record<string, number>>({});
  const [q, setQ] = useState("");
  const [menu, setMenu] = useState<number | null>(null);
  const closeMenu = useCallback(() => setMenu(null), []);
  useCloseMenu(menu !== null, closeMenu);
  const [busy, setBusy] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const [viewing, setViewing] = useState<{ name: string; agents: Agent[] } | null>(null);

  const load = () =>
    axiosClient
      // ponytail: fetches up to 1000 and pages in the browser; switch to server page/limit/search past that
      .get(Endpoints.adminCustomers.list, { params: { limit: 1000 } })
      .then((r) => {
        setCustomers(r.data?.data ?? []);
        setSummary(r.data?.summary ?? {});
      })
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  useEffect(() => {
    load();
  }, []);

  // Runs one change, then reloads the list and stats
  const act = async (id: number, fn: () => Promise<unknown>) => {
    setMenu(null);
    setBusy(id);
    setError("");
    try {
      await fn();
      await load();
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(null);
    }
  };
  const viewAgents = async (c: Customer) => {
    setMenu(null);
    setError("");
    try {
      const r = await axiosClient.get(withId(Endpoints.adminCustomers.agents, c.id));
      setViewing({ name: c.name, agents: r.data?.data?.agents ?? [] });
      dialog.current?.showModal();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  const needle = q.trim().toLowerCase();
  const filtered = customers.filter((c) =>
    `${c.customer_code} ${c.name} ${c.contact_display ?? ""} ${c.status}`.toLowerCase().includes(needle),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, pages); // deleting the last row of a page steps back
  const start = (current - 1) * PER_PAGE;
  const rows = filtered.slice(start, start + PER_PAGE);

  return (
    <div className="space-y-5 text-gray-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1
          className={`flex w-fit items-center gap-6 rounded-xl border-2 border-transparent px-3 py-2 text-2xl font-bold text-[#E1AB18] ${SOFT_SHADOW}`}
          style={GOLD_BORDER}
        >
          Customers
          <Image src={agentsicon} alt="" className="size-10" />
        </h1>
        <div className="flex gap-4">
          <button className={`${goldBtn} text-xl`} style={GOLD_BORDER}>
            <Download className="size-8 rounded-full bg-[#D9A91B] p-1.5 text-white" />{" "}
            Export
          </button>
          <button className={`${goldBtn} text-xl`} style={GOLD_BORDER}>
            <Plus
              className="size-8 rounded-full bg-[#D9A91B] p-1 text-white"
              strokeWidth={4}
            />{" "}
            Add New Customer
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((s) => (
          <div
            key={s.label}
            className={`flex items-center gap-3 rounded-2xl bg-gradient-to-br from-[#DCEBFF] to-[#EEF1FB] p-3 ${SOFT_SHADOW}`}
          >
            <Image
              src={s.Icon}
              alt=""
              className="size-12 shrink-0 text-[#E1AB18]"
            />
            <div>
              <p className="text-lg font-semibold text-[#0496FF]">{s.label}</p>
              <p className="text-2xl font-bold">{summary[s.key] ?? "—"}</p>
            </div>
          </div>
        ))}
      </div>

      <section className="rounded-2xl bg-white p-4 shadow-[0_0_12px_#DDE3EE]">
        <div className="flex flex-wrap items-center gap-3 xl:flex-nowrap">
          {filters.map((f) => (
            <button key={f} className={chip}>
              {f}{" "}
              <ChevronDown className="size-4 text-[#0A9BFF]" strokeWidth={3} />
            </button>
          ))}
          <button className={chip}>
            <SlidersHorizontal className="size-4" /> Filters
            <span className="flex size-5 items-center justify-center rounded-full bg-[#2F7BE8] text-xs text-white">
              2
            </span>
          </button>
          <button
            className={chip}
            onClick={() => {
              setQ("");
              setPage(1);
              setError("");
              load();
            }}
          >
            <RotateCcw className="size-4" /> Reset
          </button>
          <label
            className={`ml-auto flex w-64 items-center rounded-full bg-white px-4 py-2 ${SOFT_SHADOW}`}
          >
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Type to search"
              className="w-full bg-transparent font-TimesNewRoman text-lg italic outline-none placeholder:text-gray-400"
            />
            <Search className="size-6 text-[#E1AB18]" />
          </label>
        </div>

        {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left">
            <thead className="bg-[#EAF2FC] text-sm font-semibold text-[#0A7BD6]">
              <tr>
                {columns.map((c) => (
                  <th key={c} className="px-3 py-3">
                    {c}
                    {c !== "Action" && (
                      <ChevronDown className="ml-1 inline size-3" />
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && <SkeletonRows cols={columns.length} />}
              {!loading && !rows.length && (
                <tr>
                  <td colSpan={columns.length} className="px-3 py-8 text-center text-gray-500">
                    No customers found
                  </td>
                </tr>
              )}
              {rows.map((r) => {
                const joined = new Date(r.joined_on);
                const ok = !isNaN(+joined);
                const agent = r.agent ?? r.connected_agents?.[0];
                return (
                  <tr key={r.id} className="border-b border-gray-100">
                    <td className="px-3 py-3 text-sm text-gray-400">{r.customer_code}</td>
                    <td className="px-3">
                      <Person name={r.name} sub={r.contact_display} image={r.image} />
                    </td>
                    <td className="px-3 font-semibold">{r.budget_range ?? r.budget ?? "—"}</td>
                    <td className="px-3">
                      <select
                        aria-label={`Status for ${r.name}`}
                        value={r.status}
                        disabled={busy === r.id}
                        onChange={(e) => {
                          const status = e.target.value;
                          act(r.id, () =>
                            axiosClient.put(withId(Endpoints.adminCustomers.status, r.id), { status }),
                          );
                        }}
                        className={`cursor-pointer rounded-full bg-white px-3 py-2 text-sm font-bold capitalize disabled:opacity-60 ${SOFT_SHADOW} ${r.status === "active" ? "text-[#16803C]" : r.status.startsWith("pending") ? "text-[#C99A10]" : "text-red-600"}`}
                      >
                        {/* keep an unexpected status visible instead of showing the wrong one */}
                        {[...new Set([r.status, ...statuses])].map((s) => (
                          <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3">{agent ? <AgentInfo a={agent} /> : "—"}</td>
                    <td className="px-3">
                      <p className="font-semibold">
                        {ok && joined.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </p>
                      <p className="text-xs text-gray-400">
                        {ok && joined.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </td>
                    <td data-menu className="relative px-3">
                      <button
                        aria-label={`Actions for ${r.name}`}
                        disabled={busy === r.id}
                        onClick={() => setMenu(menu === r.id ? null : r.id)}
                      >
                        <MoreVertical className="size-5 text-[#E1AB18]" />
                      </button>
                      {menu === r.id && (
                        <div ref={placeMenu} className="fixed z-50 w-36 rounded-lg bg-white py-1 text-sm shadow-lg">
                          <button
                            onClick={() => viewAgents(r)}
                            className="block w-full px-3 py-2 text-left hover:bg-gray-50"
                          >
                            View agents
                          </button>
                          <button
                            onClick={() =>
                              confirm(`Delete ${r.name}? This can't be undone.`) &&
                              act(r.id, () => axiosClient.delete(withId(Endpoints.adminCustomers.delete, r.id)))
                            }
                            className="block w-full px-3 py-2 text-left text-red-500 hover:bg-gray-50"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-gray-600">
          <span>
            Showing {rows.length ? start + 1 : 0} to {start + rows.length} of {filtered.length} customers
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(Math.max(1, current - 1))}
              className="rounded border bg-white p-2"
            >
              <ChevronLeft className="size-4" />
            </button>
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={`size-9 rounded border ${current === n ? "border-[#1D6FE8] bg-[#1D6FE8] font-bold text-white" : "bg-white"}`}
              >
                {n}
              </button>
            ))}
            <button
              onClick={() => setPage(Math.min(pages, current + 1))}
              className="rounded border bg-white p-2"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      </section>

      <dialog
        ref={dialog}
        aria-labelledby="customer-agents-title"
        className="m-auto w-full max-w-md rounded-2xl p-5 text-gray-900 backdrop:bg-black/40"
      >
        <h2 id="customer-agents-title" className="text-xl font-semibold text-[#0496FF]">
          Agents for {viewing?.name}
        </h2>
        <div className="my-4 space-y-3">
          {viewing?.agents.map((a, i) => <AgentInfo key={a.id ?? i} a={a} />)}
          {!viewing?.agents.length && <p className="text-gray-500">No connected agents</p>}
        </div>
        <form method="dialog">
          <button className={goldBtn} style={GOLD_BORDER}>Close</button>
        </form>
      </dialog>
    </div>
  );
}
