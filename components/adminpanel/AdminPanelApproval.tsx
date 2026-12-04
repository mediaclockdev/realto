"use client";

import { SkeletonRows } from "@/components/Skeleton";
import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import axiosClient from "@/lib/api/axiosClient";
import { Endpoints } from "@/lib/api/Endpoints";
import { toRow, type ApiProperty, type Row } from "./AdminPanelListings";
import Image from "next/image";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Download,
  MoreVertical,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import pendingapprovalicon from "@/public/adminpanelicons/pendingapproval.svg";
import approvedicon from "@/public/adminpanelicons/approvedicon.svg";
import rejectedapprovalicon from "@/public/adminpanelicons/rejectedapproval.svg";
import approvaldate from "@/public/adminpanelicons/approvaldate.svg";
import approvalicon from "@/public/userpanelicons/verifieddocumentsicon.svg";
import FilterPill from "./FilterPill";
import propertyimg from "@/public/Luxury Modern Villa.jpg";

const SOFT_SHADOW = "shadow-[-8px_8px_16px_0_#999FB4,6px_-6px_12px_0_#FFFFFF]";
const GOLD_BORDER = {
  background:
    "linear-gradient(135deg,#FFFFFF 0%,#ECEDF0 50%,#C2C6CD 100%) padding-box, linear-gradient(180deg,#BA9000 0%,#F7D257 50%,#BA9000 100%) border-box",
};
const goldBtn = `flex items-center gap-2 rounded-xl border-2 border-transparent px-3 py-1.5 font-semibold text-[#E1AB18] ${SOFT_SHADOW}`;

const statCards = [
  { label: "Pending Approval", key: "pending_approval", Icon: pendingapprovalicon },
  { label: "Approved", key: "approved", Icon: approvedicon },
  { label: "Rejected", key: "rejected", Icon: rejectedapprovalicon },
  { label: "Approval Rate", key: "approval_rate", Icon: approvaldate },
];
type Stat = {
  formatted_value?: string;
  change?: string;
  is_increase?: boolean;
  change_type?: string;
};

const categoryStyle: Record<string, string> = {
  "Luxury Property": "bg-[#FFF4D6] text-[#C99A10]",
  Land: "bg-[#DDF5E6] text-[#16803C]",
  Commercial: "bg-[#DCEEFF] text-[#0A4FA0]",
  Flatmates: "bg-[#CFF0FF] text-[#0A6FA0]",
  "Student Res  idency": "bg-[#FDE0E0] text-[#B42318]",
};

const PER_PAGE = 10;
const errMsg = (e: unknown) =>
  (isAxiosError(e) && e.response?.data?.message) || "Action failed";

const filters = ["Property Type", "Category", "Location", "Agent"];
const columns = ["Property", "Type", "Category", "Location", "Agent", "Action"];

export default function AdminPanelApproval() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const load = () =>
    axiosClient
      // ponytail: fetches up to 1000 and pages in the browser; switch to server page/limit/search past that
      .get(Endpoints.adminProperties.list, {
        params: { status: "pending", limit: 1000, sort: "newest" },
      })
      .then((r) => setRows(((r.data?.data ?? []) as ApiProperty[]).map(toRow)))
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  const [stats, setStats] = useState<Record<string, Stat>>({});
  const loadStats = () =>
    axiosClient
      .get(Endpoints.adminProperties.approvalStats)
      .then((r) => setStats(r.data?.data ?? {}))
      .catch((e) => setError(errMsg(e)));
  useEffect(() => {
    load();
    loadStats();
  }, []);
  const needle = q.trim().toLowerCase();
  const filtered = rows.filter(
    (r) =>
      !needle ||
      `${r.id} ${r.title} ${r.location} ${r.cat} ${r.agent}`
        .toLowerCase()
        .includes(needle),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const shown = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const decide = async (r: Row, action: "approve" | "reject") => {
    let body;
    if (action === "reject") {
      const reason = prompt(`Reason for rejecting "${r.title}"?`);
      if (reason === null) return;
      // ponytail: reject body assumed { reason }; adjust if backend uses another key
      body = { reason };
    }
    try {
      await axiosClient.post(
        Endpoints.adminProperties[action].replace(":id", String(r.id)),
        body,
      );
      setError("");
      setRows((rs) => rs.filter((x) => x.id !== r.id));
      loadStats();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <div className="space-y-5 text-gray-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1
          className={`flex w-fit items-center gap-6 rounded-xl border-2 border-transparent px-3 py-2 text-2xl font-bold text-[#E1AB18] ${SOFT_SHADOW}`}
          style={GOLD_BORDER}
        >
          Listing Approval
          <Image src={approvalicon} alt="" className="size-10" />
        </h1>
        <button className={`${goldBtn} text-xl`} style={GOLD_BORDER}>
          <Download className="size-8 rounded-full bg-[#D9A91B] p-1.5 text-white" />{" "}
          Export
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map(({ label, key, Icon }) => (
          <div
            key={label}
            className={`flex items-center gap-3 rounded-2xl bg-gradient-to-br from-[#DCEBFF] to-[#EEF1FB] p-3 ${SOFT_SHADOW}`}
          >
            <Image
              src={Icon}
              alt="icons"
              className="size-12 shrink-0"
            />
            <div>
              <p className="text-lg font-semibold text-[#0496FF]">{label}</p>
              <p className="mt-1 text-2xl font-bold">{stats[key]?.formatted_value ?? "—"}</p>
              <p className="mt-1 flex items-center gap-3 text-sm text-gray-500">
                <span
                  className={`rounded bg-white px-2 py-0.5 font-semibold ${stats[key]?.change_type === "neutral" ? "text-gray-500" : stats[key]?.is_increase === false ? "text-red-500" : "text-green-600"}`}
                >
                  {stats[key]?.change ?? "—"}
                </span>
                vs last month
              </p>
            </div>
          </div>
        ))}
      </div>

      <section className="rounded-2xl bg-white p-4 shadow-[0_0_12px_#DDE3EE]">
        <div className="flex flex-wrap items-center gap-3">
          {filters.map((f) => (
            <FilterPill key={f} arrow>
              {f}
            </FilterPill>
          ))}
          <FilterPill
            icon={<SlidersHorizontal className="size-4" />}
            badge={
              <span className="flex size-5 items-center justify-center rounded-full bg-[#2F7BE8] text-xs text-white">
                2
              </span>
            }
          >
            Filters
          </FilterPill>
          <FilterPill
            icon={<RotateCcw className="size-4" />}
            onClick={() => {
              setQ("");
              setPage(1);
              load();
              loadStats();
            }}
          >
            Reset
          </FilterPill>
          <label
            className={`ml-auto flex min-w-48 max-w-sm flex-1 items-center rounded-full bg-white px-4 py-2 ${SOFT_SHADOW}`}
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
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-[#EAF2FC] text-sm font-semibold text-[#0A7BD6]">
              <tr>
                {columns.map((c) => (
                  <th
                    key={c}
                    className={`whitespace-nowrap px-3 py-3 text-center align-middle`}
                  >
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
              {!loading && shown.length === 0 && (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="py-8 text-center text-gray-400"
                  >
                    No listings awaiting approval
                  </td>
                </tr>
              )}
              {shown.map((r) => (
                <tr key={r.id} className="border-b border-gray-100">
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="size-5 shrink-0 fill-green-500 text-white" />
                      {r.img ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={r.img}
                          alt=""
                          className="h-16 w-20 rounded object-cover"
                        />
                      ) : (
                        <Image
                          src={propertyimg}
                          alt=""
                          className="h-16 w-20 rounded object-cover"
                        />
                      )}
                      <div>
                        <p className="text-lg font-semibold leading-tight">
                          {r.title}
                        </p>
                        <p className="text-xs text-gray-500">ID: {r.id}</p>
                        <p className="text-xs text-gray-600">
                          {r.beds} Beds | {r.baths} Baths
                          {r.area && ` | ${r.area} sqft`}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 text-center text-gray-700">{r.type}</td>
                  <td className="px-3 text-center">
                    <span
                      className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${categoryStyle[r.cat] ?? "bg-[#EAF2FC] text-[#1D6FE8]"}`}
                    >
                      {r.cat}
                    </span>
                  </td>
                  <td className="px-3 text-center text-gray-700">
                    <span className="line-clamp-2 max-w-[180px]">
                      {r.location}
                    </span>
                  </td>
                  <td className="px-3 text-center">
                    <p className="text-sm font-bold">{r.agent || "—"}</p>
                    <p className="text-xs text-gray-400">{r.agency}</p>
                  </td>
                  <td className="px-3">
                    <div className="flex items-center justify-center gap-4 font-semibold">
                      <button
                        onClick={() => decide(r, "approve")}
                        className="flex cursor-pointer items-center gap-1 text-green-600"
                      >
                        <Check className="size-4" /> Approve
                      </button>
                      <button
                        onClick={() => decide(r, "reject")}
                        className="flex cursor-pointer items-center gap-1 text-red-600"
                      >
                        <X className="size-4" /> Reject
                      </button>
                      <MoreVertical className="size-5 text-[#E1AB18]" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-gray-600">
          <span>
            Showing {filtered.length ? (page - 1) * PER_PAGE + 1 : 0} to{" "}
            {(page - 1) * PER_PAGE + shown.length} of {filtered.length} listings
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
