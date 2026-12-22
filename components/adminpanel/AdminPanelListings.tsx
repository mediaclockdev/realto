"use client";

import { SkeletonRows } from "@/components/Skeleton";
import { useCallback, useEffect, useState } from "react";
import { placeMenu, useCloseMenu } from "./useCloseMenu";
import axiosClient from "@/lib/api/axiosClient";
import { Endpoints } from "@/lib/api/Endpoints";
import {
  categoryImages,
  exportItems,
  type ApiCategory,
} from "@/lib/api/categories";
import { deleteProperty } from "@/lib/api/properties";
import Image from "next/image";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Download,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import dashboardicon from "@/public/agentpanelicons/sidebarmylistingicon.svg";
import totalicon from "@/public/homepagecommercialicon.svg";
import buyicon from "@/public/homepagesaleicon.svg";
import renticon from "@/public/homepagerenticon.svg";
import activeicon from "@/public/agentpanelicons/profileactivelistingicon.svg";
import eyeicon from "@/public/authicons/eyeopen.svg";
import dotsicon from "@/public/agentpanelicons/leadmanagement3doticon.svg";
import FilterPill from "./FilterPill";
import propertyimg from "@/public/Luxury Modern Villa.jpg";

const SOFT_SHADOW = "shadow-[-8px_8px_16px_0_#999FB4,6px_-6px_12px_0_#FFFFFF]";
const GOLD_BORDER = {
  background:
    "linear-gradient(135deg,#FFFFFF 0%,#ECEDF0 50%,#C2C6CD 100%) padding-box, linear-gradient(180deg,#BA9000 0%,#F7D257 50%,#BA9000 100%) border-box",
};
const goldBtn = `flex items-center gap-2 rounded-xl border-2 border-transparent px-3 py-1.5 font-semibold text-[#E1AB18] ${SOFT_SHADOW}`;

const statCards = [
  { label: "Total Properties", img: totalicon, key: "total_properties" },
  { label: "Buy Properties", img: buyicon, key: "buy_properties" },
  { label: "Rent Properties", img: renticon, key: "rent_properties" },
  { label: "Active Properties", img: activeicon, key: "active_properties" },
];
type Stat = {
  value?: number;
  change?: string;
  is_increase?: boolean;
  change_type?: string;
};

const categoryStyle: Record<string, string> = {
  "Luxury Property": "bg-[#FFF4D6] text-[#C99A10]",
  Land: "bg-[#DDF5E6] text-[#16803C]",
  Commercial: "bg-[#DCEEFF] text-[#0A4FA0]",
  Flatmates: "bg-[#CFF0FF] text-[#0A6FA0]",
  "Student Residency": "bg-[#FDE0E0] text-[#B42318]",
};

// ponytail: field names beyond the visible response (images, agent, status) are guesses
export type ApiProperty = Record<string, unknown> & { id: number | string };
export const toRow = (p: ApiProperty) => {
  const agent = (p.agent ?? {}) as Record<string, unknown>;
  return {
    id: p.id,
    title: String(p.title ?? ""),
    type: String(p.purpose ?? ""),
    cat: String(p.category ?? ""),
    location: String(p.location ?? ""),
    price: String(p.price_range ?? p.price ?? ""),
    beds: String(p.bedrooms ?? "—"),
    baths: String(p.bathrooms ?? "—"),
    area: String(p.area_sqft ?? ""),
    img: categoryImages({
      ...p,
      images: (p.photos ?? p.images) as string[],
    } as ApiCategory)[0],
    agent: String(agent.name ?? p.agent_name ?? ""),
    agency: String(agent.company_name ?? agent.agency ?? ""),
    status: String(p.status ?? "active"),
  };
};
export type Row = ReturnType<typeof toRow>;

const filters = [
  "Property Type",
  "Category",
  "Location",
  "Price Range",
  "Bedrooms",
  "Status",
  "Agent",
];
// these tabs ask the server for their own list; Buy/Rent filter the full list in the browser
const tabParams: Record<string, Record<string, string>> = {
  "Land for Sale": { type: "Land" },
  Commercial: { category: "Commercial" },
  Luxury: { category: "Luxury" },
};
const tabs = ["All Properties", "Buy", "Rent", ...Object.keys(tabParams)];
const columns = [
  "Property",
  "Type",
  "Category",
  "Location",
  "Price",
  "Bedrooms",
  "Agent",
  "Status",
  "Action",
];

export default function AdminPanelListings() {
  const [stats, setStats] = useState<Record<string, Stat>>({});
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [menu, setMenu] = useState<Row["id"] | null>(null);
  const closeMenu = useCallback(() => setMenu(null), []);
  useCloseMenu(menu !== null, closeMenu);
  const [error, setError] = useState("");
  const remove = async (r: Row) => {
    setMenu(null);
    if (!confirm(`Delete "${r.title}"?`)) return;
    const res = await deleteProperty(r.id);
    if (!res.success) return setError(res.message ?? "Delete failed");
    setError("");
    setRows((rs) => rs.filter((x) => x.id !== r.id));
  };
  const [tab, setTab] = useState("All Properties");
  useEffect(() => {
    axiosClient
      .get(Endpoints.adminProperties.stats)
      .then((r) => setStats(r.data?.data ?? {}))
      .catch(() => {});
  }, []);
  // Buy/Rent share the full list, so only refetch when the server-side filter changes
  const serverFilter = tabParams[tab];
  useEffect(() => {
    let stale = false;
    setLoading(true);
    axiosClient
      // ponytail: fetches up to 1000 and pages in the browser; switch to server page/limit/search past that
      .get(Endpoints.adminProperties.list, {
        params: { limit: 1000, sort: "newest", ...serverFilter },
      })
      .then((r) => !stale && setRows(((r.data?.data ?? []) as ApiProperty[]).map(toRow)))
      .catch(() => {})
      .finally(() => !stale && setLoading(false));
    return () => {
      stale = true;
    };
  }, [serverFilter]);
  const [page, setPage] = useState(1);
  const PER_PAGE = 10;
  const needle = q.trim().toLowerCase();
  const filtered = rows.filter(
    (r) =>
      (!(tab === "Buy" || tab === "Rent") ||
        r.type.toLowerCase() === tab.toLowerCase()) &&
      (!needle ||
        `${r.id} ${r.title} ${r.location} ${r.cat} ${r.agent}`
          .toLowerCase()
          .includes(needle)),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const shown = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const [selected, setSelected] = useState<Set<object>>(new Set());
  const allOn = shown.length > 0 && shown.every((r) => selected.has(r));
  const toggle = (r: object) =>
    setSelected((s) => {
      const n = new Set(s);
      if (!n.delete(r)) n.add(r);
      return n;
    });
  const toggleAll = () => setSelected(allOn ? new Set() : new Set(shown));
  const tick = (on: boolean, onClick: () => void) => (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className="shrink-0 cursor-pointer"
    >
      {on ? (
        <CheckCircle2 className="size-5 fill-green-500 text-white" />
      ) : (
        <span className="block size-5 rounded-full border-2 border-gray-300 bg-white" />
      )}
    </button>
  );

  return (
    <div className="space-y-5 text-gray-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1
          className={`flex w-fit items-center gap-6 rounded-xl border-2 border-transparent px-3 py-2 text-2xl font-bold text-[#E1AB18] ${SOFT_SHADOW}`}
          style={GOLD_BORDER}
        >
          Property Listing
          <Image src={dashboardicon} alt="" className="size-10" />
        </h1>
        <div className="flex gap-4">
          <button
            onClick={async () => {
              const r = await exportItems(
                Endpoints.adminProperties,
                "properties.csv",
              );
              setError(r.success ? "" : (r.message ?? "Export failed"));
            }}
            className={`${goldBtn} text-xl`}
            style={GOLD_BORDER}
          >
            <Download className="size-8 rounded-full bg-[#D9A91B] p-1.5 text-white" />{" "}
            Export
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((s) => {
          const st = stats[s.key];
          return (
            <div
              key={s.label}
              className={`flex items-center gap-3 rounded-2xl bg-gradient-to-br from-[#DCEBFF] to-[#EEF1FB] p-3 ${SOFT_SHADOW}`}
            >
              <Image
                src={s.img}
                alt=""
                className="size-12 shrink-0 object-contain"
              />
              <div>
                <p className="text-lg font-semibold text-[#0496FF]">
                  {s.label}
                </p>
                <p className="mt-1 text-2xl font-bold">
                  {st?.value?.toLocaleString() ?? "—"}
                </p>
                <p className="mt-1 flex items-center gap-3 text-sm text-gray-500">
                  <span
                    className={`rounded bg-white px-2 py-0.5 font-semibold ${st?.change_type === "neutral" ? "text-gray-500" : st?.is_increase === false ? "text-red-500" : "text-green-600"}`}
                  >
                    {st?.change_type === "neutral"
                      ? ""
                      : st?.is_increase === false
                        ? "↓ "
                        : "↑ "}
                    {st?.change?.replace(/^[+-]/, "") ?? "—"}
                  </span>
                  vs last month
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <section className="rounded-2xl bg-white p-4 shadow-[0_0_12px_#DDE3EE]">
        <div className="flex flex-wrap items-center gap-8">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => {
                setTab(t);
                setPage(1);
                setPage(1);
              }}
              className={`border-b-2 pb-2 text-lg font-semibold ${tab === t ? "border-[#0A4FA0] text-[#0A4FA0]" : "border-transparent text-gray-500"}`}
            >
              {t}
            </button>
          ))}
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

        <div className="mt-4 flex flex-wrap justify-between gap-0">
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
          <FilterPill icon={<RotateCcw className="size-4" />}>Reset</FilterPill>
        </div>

        {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left">
            <thead className="bg-[#EAF2FC] text-sm font-semibold text-[#0A7BD6]">
              <tr>
                {columns.map((c, ci) => (
                  <th
                    key={c}
                    className="whitespace-nowrap px-3 py-3 text-center align-middle"
                  >
                    <span className="inline-flex items-center gap-1">
                      {ci === 0 && (
                        <span className="mr-2">{tick(allOn, toggleAll)}</span>
                      )}
                      {c}
                      {c !== "Action" && <ChevronDown className="size-3" />}
                    </span>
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
                    No properties found
                  </td>
                </tr>
              )}
              {shown.map((r) => (
                <tr key={r.id} className="border-b border-gray-100">
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-3">
                      {tick(selected.has(r), () => toggle(r))}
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
                        <p className="max-w-[170px] text-lg font-semibold leading-tight">
                          {r.title}
                        </p>
                        <p className="text-xs text-gray-500">ID: {r.id}</p>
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
                  <td className="px-3 text-center font-bold">{r.price}</td>
                  <td className="px-3 text-center text-gray-700">
                    {r.beds} Beds
                  </td>
                  <td className="px-3 text-center">
                    <p className="text-sm font-bold">{r.agent || "—"}</p>
                    <p className="text-xs text-gray-400">{r.agency}</p>
                  </td>
                  <td className="px-3 text-center">
                    <span
                      className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold capitalize ${r.status === "active" ? "bg-[#CFF5DD] text-[#16A34A]" : "bg-gray-100 text-gray-500"}`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="px-3 text-center">
                    <div className="flex items-center justify-center gap-3">
                      <Image
                        src={eyeicon}
                        alt="View"
                        className="h-7 w-auto cursor-pointer"
                      />
                      <div data-menu className="relative">
                        <button
                          aria-label="More"
                          onClick={() => setMenu(menu === r.id ? null : r.id)}
                        >
                          <Image src={dotsicon} alt="" className="h-6 w-auto" />
                        </button>
                        {menu === r.id && (
                          <div ref={placeMenu} className="fixed z-50 w-32 rounded-lg bg-white py-1 text-left text-sm shadow-lg">
                            <button
                              onClick={() => remove(r)}
                              className="block w-full px-3 py-2 text-left text-red-500 hover:bg-gray-50"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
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
            {(page - 1) * PER_PAGE + shown.length} of {filtered.length}{" "}
            properties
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
