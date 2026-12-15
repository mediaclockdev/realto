"use client";

import { SkeletonRows } from "@/components/Skeleton";
import { useCallback, useEffect, useState } from "react";
import { placeMenu, useCloseMenu } from "./useCloseMenu";
import Image from "next/image";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Download,
  MoreVertical,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
} from "lucide-react";
import agentsicon from "@/public/agentpanelicons/sidebarleadsmanagementicon.svg";
import avatar from "@/public/agentimg1.jpg";
import newcustomersicon from "@/public/adminpanelicons/newthismonth.svg";
import activeagentsicon from "@/public/adminpanelicons/activeagents.svg";
import totalagentsicon from "@/public/adminpanelicons/totalagents.svg";
import topperformersicon from "@/public/adminpanelicons/topperformer.svg";
import {
  agentStats,
  approveAgent,
  deleteAgent,
  listAgents,
  setAgentStatus,
  type AdminAgent,
} from "@/lib/api/adminAgents";

const SOFT_SHADOW = "shadow-[-8px_8px_16px_0_#999FB4,6px_-6px_12px_0_#FFFFFF]";
const GOLD_BORDER = {
  background:
    "linear-gradient(135deg,#FFFFFF 0%,#ECEDF0 50%,#C2C6CD 100%) padding-box, linear-gradient(180deg,#BA9000 0%,#F7D257 50%,#BA9000 100%) border-box",
};
const goldBtn = `flex items-center gap-2 rounded-xl border-2 border-transparent px-3 py-1.5 font-semibold text-[#E1AB18] ${SOFT_SHADOW}`;
const chip = `flex items-center gap-2 rounded-lg px-3 py-1.5 font-semibold text-[#E1AB18] ${SOFT_SHADOW}`;

const statCards = [
  { label: "Total Agents", key: "total_agents", Icon: totalagentsicon },
  { label: "Active Agents", key: "active_agents", Icon: activeagentsicon },
  { label: "New This Month", key: "new_this_month", Icon: newcustomersicon },
  { label: "Top Performers", key: "top_performers", Icon: topperformersicon },
];
const PER_PAGE = 10;
const str = (v: unknown) => (v == null ? "" : String(v));
// ponytail: field names guessed; first non-empty key wins
const pick = (a: AdminAgent, ...keys: string[]) =>
  str(keys.map((k) => a[k]).find((v) => v != null && v !== ""));
const toRow = (a: AdminAgent) => {
  const d = new Date(pick(a, "created_at", "createdAt"));
  const ok = !isNaN(+d);
  return {
    id: a.id,
    name:
      pick(a, "name", "full_name") ||
      `${pick(a, "first_name")} ${pick(a, "last_name")}`.trim(),
    contact: [pick(a, "email"), pick(a, "phone", "phone_number", "mobile")]
      .filter(Boolean)
      .join(" | "),
    photo: pick(a, "profile_image", "profile_picture", "avatar", "image"),
    spec: pick(a, "specialization", "speciality") || "—",
    props:
      pick(a, "properties_count", "total_properties", "propertiesCount") || "0",
    rating: pick(a, "rating", "performance") || "—",
    status: pick(a, "status") || "pending",
    approved:
      a.is_approved === true || a.is_approved === 1 || a.approved === true,
    joined: ok
      ? d.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "",
    time: ok
      ? d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
      : "",
  };
};
type Row = ReturnType<typeof toRow>;
type Stat = {
  value?: number;
  comparison_text?: string;
  is_increase?: boolean;
  change_type?: string;
};

const filters = ["Status", "Location", "Specialization", "Performance"];
const columns = [
  "Id",
  "Agent",
  "Specialization",
  "Properties",
  "Performance",
  "Status",
  "Joined On",
  "Action",
];

export default function AdminPanelAgents() {
  const [page, setPage] = useState(1);
  const [agents, setAgents] = useState<Row[]>([]);
  const [stats, setStats] = useState<Record<string, Stat>>({});
  const [search, setSearch] = useState("");
  const [menu, setMenu] = useState<Row["id"] | null>(null);
  const closeMenu = useCallback(() => setMenu(null), []);
  useCloseMenu(menu !== null, closeMenu);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const [l, s] = await Promise.all([listAgents("agent"), agentStats()]);
    if (l.success) setAgents((l.data ?? []).map(toRow));
    else setError(l.message ?? "Failed to load agents");
    if (s.success) setStats((s.data ?? {}) as Record<string, Stat>);
    setLoading(false);
  };
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch
    load();
  }, []);

  const act = async (
    fn: () => Promise<{ success: boolean; message?: string }>,
  ) => {
    setMenu(null);
    const r = await fn();
    if (!r.success) return setError(r.message ?? "Action failed");
    setError("");
    load();
  };

  const q = search.trim().toLowerCase();
  const filtered = q
    ? agents.filter((r) =>
        `${r.id} ${r.name} ${r.contact} ${r.spec}`.toLowerCase().includes(q),
      )
    : agents;
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const rows = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  // ponytail: no export endpoint for agents, so build the CSV client-side
  const exportCsv = () => {
    const cell = (v: unknown) => `"${str(v).replace(/"/g, '""')}"`;
    const lines = [
      [
        "Id",
        "Name",
        "Contact",
        "Specialization",
        "Properties",
        "Rating",
        "Status",
        "Joined",
      ],
      ...filtered.map((r) => [
        r.id,
        r.name,
        r.contact,
        r.spec,
        r.props,
        r.rating,
        r.status,
        r.joined,
      ]),
    ];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([lines.map((l) => l.map(cell).join(",")).join("\n")], {
        type: "text/csv",
      }),
    );
    a.download = "agents.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-5 text-gray-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1
          className={`flex w-fit items-center gap-6 rounded-xl border-2 border-transparent px-3 py-2 text-2xl font-bold text-[#E1AB18] ${SOFT_SHADOW}`}
          style={GOLD_BORDER}
        >
          Manage Agents
          <Image src={agentsicon} alt="" className="size-10" />
        </h1>
        <div className="flex gap-4">
          <button
            onClick={exportCsv}
            className={`${goldBtn} text-xl`}
            style={GOLD_BORDER}
          >
            <Download className="size-8 rounded-full bg-[#D9A91B] p-1.5 text-white" />{" "}
            Export
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((s) => {
          const st = stats[s.key];
          return (
            <div
              key={s.label}
              className={`flex items-center gap-3 rounded-2xl bg-gradient-to-br from-[#DCEBFF] to-[#EEF1FB] p-3 ${SOFT_SHADOW}`}
            >
              <Image
                src={s.Icon}
                alt=""
                className="size-9 shrink-0 text-[#E1AB18]"
              />
              <div>
                <p className="text-lg font-semibold text-[#0496FF]">
                  {s.label}
                </p>
                <p className="text-2xl font-bold">{st?.value ?? "—"}</p>
                {st?.comparison_text && (
                  <p className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                    <span
                      className={`rounded bg-white px-2 py-0.5 font-semibold ${st.change_type === "neutral" ? "text-gray-500" : st.is_increase ? "text-orange-500" : "text-red-500"}`}
                    >
                      {st.comparison_text.replace(/\s*vs last month$/, "")}
                    </span>
                    vs last month
                  </p>
                )}
              </div>
            </div>
          );
        })}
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
          <button className={chip}>
            <RotateCcw className="size-4" /> Reset
          </button>
          <label
            className={`ml-auto flex w-64 items-center rounded-full bg-white px-4 py-2 ${SOFT_SHADOW}`}
          >
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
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
              {!loading && rows.length === 0 && (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="py-8 text-center text-gray-400"
                  >
                    No agents found
                  </td>
                </tr>
              )}
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-gray-100">
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <CheckCircle2
                        className={`size-5 shrink-0 text-white ${r.approved ? "fill-green-500" : "fill-gray-300"}`}
                      />
                      #{r.id}
                    </div>
                  </td>
                  <td className="px-3">
                    <div className="flex items-center gap-3">
                      {r.photo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={r.photo}
                          alt=""
                          className="size-14 rounded-full object-cover"
                        />
                      ) : (
                        <Image
                          src={avatar}
                          alt=""
                          className="size-14 rounded-full object-cover"
                        />
                      )}
                      <div>
                        <p className="text-lg font-semibold leading-tight">
                          {r.name}
                        </p>
                        <p className="max-w-[170px] text-xs text-gray-400">
                          {r.contact}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3">
                    <span
                      className={`rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#1D6FE8] ${SOFT_SHADOW}`}
                    >
                      {r.spec}
                    </span>
                  </td>
                  <td className="px-3 font-semibold">{r.props}</td>
                  <td className="px-3 font-semibold">
                    {r.rating}{" "}
                    <Star className="ml-1 inline size-4 fill-[#F7B500] text-[#F7B500]" />
                  </td>
                  <td className="px-3">
                    <span
                      className={`rounded-full bg-white px-3 py-1.5 text-xs font-bold capitalize ${r.status === "active" ? "text-[#16803C]" : "text-gray-500"} ${SOFT_SHADOW}`}
                    >
                      {r.approved ? r.status : "pending approval"}
                    </span>
                  </td>
                  <td className="px-3">
                    <p className="font-semibold">{r.joined}</p>
                    <p className="text-xs text-gray-400">{r.time}</p>
                  </td>
                  <td data-menu className="relative px-3">
                    <button
                      aria-label="Actions"
                      onClick={() => setMenu(menu === r.id ? null : r.id)}
                    >
                      <MoreVertical className="size-5 text-[#E1AB18]" />
                    </button>
                    {menu === r.id && (
                      <div
                        ref={placeMenu}
                        className="fixed z-50 w-40 rounded-lg bg-white py-1 text-sm shadow-lg"
                      >
                        {/* not approved yet -> the only choice is Approve; Activate/Deactivate only applies once approved */}
                        {!r.approved ? (
                          <button
                            onClick={() => act(() => approveAgent(r.id))}
                            className="block w-full px-3 py-2 text-left hover:bg-gray-50"
                          >
                            Approve
                          </button>
                        ) : (
                          <button
                            onClick={() =>
                              act(() =>
                                setAgentStatus(
                                  r.id,
                                  r.status === "active" ? "inactive" : "active",
                                ),
                              )
                            }
                            className="block w-full px-3 py-2 text-left hover:bg-gray-50"
                          >
                            {r.status === "active" ? "Inactive" : "Active"}
                          </button>
                        )}
                        <button
                          onClick={() =>
                            confirm(`Delete ${r.name}?`) &&
                            act(() => deleteAgent(r.id))
                          }
                          className="block w-full px-3 py-2 text-left text-red-500 hover:bg-gray-50"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-gray-600">
          <span>
            Showing {filtered.length ? (page - 1) * PER_PAGE + 1 : 0} to{" "}
            {(page - 1) * PER_PAGE + rows.length} of {filtered.length} agents
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              className="rounded border bg-white p-2"
            >
              <ChevronLeft className="size-4" />
            </button>
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={`size-9 rounded border ${page === n ? "border-[#1D6FE8] bg-[#1D6FE8] font-bold text-white" : "bg-white"}`}
              >
                {n}
              </button>
            ))}
            <button
              onClick={() => setPage(Math.min(pages, page + 1))}
              className="rounded border bg-white p-2"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
