"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import analyticsicon from "@/public/agentpanelicons/sidebaranalyticsicons.svg";
import calendericon from "@/public/agentpanelicons/analtyicscalendericon.svg";
import totalviewsicon from "@/public/agentpanelicons/analtyicstotalviews.svg";
import mylistingsicon from "@/public/agentpanelicons/sidebarmylistingicon.svg";
import soldicon from "@/public/agentpanelicons/mylistingsoldicon.svg";
import totalleadsicon from "@/public/agentpanelicons/dashboardtotalleadicon.svg";
import enquiriesicon from "@/public/agentpanelicons/analyticsEnquiriesicon.svg";
import newleadsicon from "@/public/agentpanelicons/analyticsNewleadsicon.svg";
import closeddealsicon from "@/public/agentpanelicons/dashboardcloseddealsicon.svg";
import {
  leadsViewsOverview,
  LeadsViewsPoint,
  listingsOverview,
  ListingsOverviewPoint,
  TopListing,
  topPerformingListings,
} from "@/lib/api/analytics";

const GOLD_PILL =
  "flex items-center gap-8 rounded-2xl border border-transparent px-4 py-2 text-2xl font-bold text-[#E1AB18] shadow-[-8px_8px_16px_0_#999FB4,6px_-6px_12px_0_#FFFFFF]";

const GOLD_PILL_STYLE = {
  background:
    "linear-gradient(135deg,#FFFFFF 0%,#ECEDF0 50%,#C2C6CD 100%) padding-box, linear-gradient(180deg,#BA9000 0%,#F7D257 50%,#BA9000 100%) border-box",
};

const TILE =
  "bg-[linear-gradient(135deg,#D8EFFD_0%,#E9EDFE_100%)] shadow-[-8px_8px_16px_0_#999FB4,6px_-6px_12px_0_#FFFFFF,inset_0_4px_4px_0_rgba(43,108,176,0.2)]";

const stats = [
  { label: "Total Listings", value: "10", icon: mylistingsicon },
  { label: "Total Views", value: "2,458", icon: totalviewsicon },
  { label: "Total Leads", value: "112", icon: totalleadsicon },
  { label: "Total Deals", value: "4", icon: soldicon },
];

const listingSeries = [
  { label: "Total Listings", color: "#3b82f6", key: "total_listings" },
  { label: "Active", color: "#22c55e", key: "active" },
  { label: "Sold", color: "#a855f7", key: "sold" },
] as const;

const leadSources = [
  { label: "Website", pct: 45, color: "#22c55e" },
  { label: "Property Portal", pct: 25, color: "#3b82f6" },
  { label: "Social Media", pct: 15, color: "#7dd3fc" },
  { label: "Referrals", pct: 10, color: "#fbcfe8" },
  { label: "Others", pct: 5, color: "#ef4444" },
];

const activity = [
  { label: "New Listings", value: "3", icon: mylistingsicon },
  { label: "Property Views", value: "2,458", icon: totalviewsicon },
  { label: "Enquiries", value: "156", icon: enquiriesicon },
  { label: "New Leads", value: "112", icon: newleadsicon },
  { label: "Close Deals", value: "4", icon: closeddealsicon },
];

function Card({
  title,
  action,
  children,
  className = "border border-gray-200 bg-white shadow-sm",
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-xl p-4 ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-bold text-orange-500">{title}</h2>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function RangeSelect({
  options,
  value,
  onChange,
}: {
  options: string[];
  value?: string;
  onChange?: (v: string) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
      className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-semibold text-gray-700 shadow-sm"
    >
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );
}

function ListingsOverviewChart({ data }: { data: ListingsOverviewPoint[] }) {
  // keep a floor of 5 so an all-zero response still draws a sane grid
  const max = Math.max(
    5,
    ...data.flatMap((d) => [d.total_listings, d.active, d.sold]),
  );
  const w = 100;
  const h = 40;
  const x = (i: number) => (data.length > 1 ? (i / (data.length - 1)) * w : 0);
  const y = (v: number) => h - (v / max) * h;

  return (
    <div>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        preserveAspectRatio="none"
        className="h-52 w-full"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <line
            key={f}
            x1={0}
            x2={w}
            y1={y(f * max)}
            y2={y(f * max)}
            stroke="#f1f5f9"
            strokeWidth={0.4}
          />
        ))}
        {listingSeries.map(({ label, color, key }) => (
          <polyline
            key={label}
            points={data.map((d, i) => `${x(i)},${y(d[key])}`).join(" ")}
            fill="none"
            stroke={color}
            strokeWidth={0.6}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      <div className="flex justify-between text-[11px] text-gray-500">
        {data.map((d) => (
          <span key={d.period}>{d.period}</span>
        ))}
      </div>
    </div>
  );
}

function LeadsDonut() {
  let start = 0;
  const stops = leadSources
    .map(({ pct, color }) => {
      const seg = `${color} ${start}% ${start + pct}%`;
      start += pct;
      return seg;
    })
    .join(", ");

  return (
    <div className="flex flex-wrap items-center justify-around gap-4">
      <div
        className="relative size-44 rounded-full"
        style={{ background: `conic-gradient(${stops})` }}
      >
        <div className="absolute inset-7 flex flex-col items-center justify-center rounded-full bg-white">
          <span className="text-2xl font-bold text-gray-900">112</span>
          <span className="text-xs text-gray-500">Total Leads</span>
        </div>
      </div>
      <ul className="space-y-2 text-sm">
        {leadSources.map(({ label, pct, color }) => (
          <li key={label} className="flex items-center gap-2">
            <span
              className="size-2.5 rounded-full"
              style={{ background: color }}
            />
            <span className="w-32 text-gray-600">{label}</span>
            <span className="font-bold text-gray-900">{pct}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const LEADS_VIEWS_FILTERS = {
  "This Month": "this_month",
  "Last 6 Months": "last_6_months",
  "This Year": "this_year",
  Weekly: "weekly",
};

function LeadsViewsChart({ data }: { data: LeadsViewsPoint[] }) {
  const maxViews = Math.max(1, ...data.map((d) => d.views));
  const maxLeads = Math.max(1, ...data.map((d) => d.leads));

  return (
    <div>
      <div className="flex h-52 justify-between gap-2">
        {data.map(({ period, leads, views, views_formatted }) => (
          <div key={period} className="flex flex-1 justify-center gap-1">
            <div className="flex flex-1 flex-col items-center justify-end">
              <span className="text-[10px] font-semibold text-blue-500">
                {leads}
              </span>
              <div
                className="w-full max-w-4 rounded-t bg-blue-500"
                style={{ height: `${(leads / maxLeads) * 100}%` }}
              />
            </div>
            <div className="flex flex-1 flex-col items-center justify-end">
              <span className="text-[10px] font-semibold text-green-600">
                {views_formatted}
              </span>
              <div
                className="w-full max-w-4 rounded-t bg-green-500"
                style={{ height: `${(views / maxViews) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-gray-500">
        {data.map((d) => (
          <span key={d.period} className="flex-1 text-center">
            {d.short_label}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function AgentPanelAnalytics() {
  const [period, setPeriod] = useState("Monthly");
  const [overview, setOverview] = useState<ListingsOverviewPoint[]>([]);

  useEffect(() => {
    listingsOverview(period.toLowerCase()).then((r) =>
      setOverview(r.success ? (r.data?.overview ?? []) : []),
    );
  }, [period]);

  const [lvFilter, setLvFilter] = useState("Last 6 Months");
  const [leadsViews, setLeadsViews] = useState<LeadsViewsPoint[]>([]);
  useEffect(() => {
    leadsViewsOverview(
      LEADS_VIEWS_FILTERS[lvFilter as keyof typeof LEADS_VIEWS_FILTERS],
    ).then((r) => setLeadsViews(r.success ? (r.data?.overview ?? []) : []));
  }, [lvFilter]);

  const [topListings, setTopListings] = useState<TopListing[]>([]);
  useEffect(() => {
    topPerformingListings(4).then((r) =>
      setTopListings(r.success ? (r.data?.listings ?? []) : []),
    );
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className={GOLD_PILL} style={GOLD_PILL_STYLE}>
          Analytics
          <Image src={analyticsicon} alt="" className="size-11" />
        </span>
        <span className={GOLD_PILL} style={GOLD_PILL_STYLE}>
          <Image src={calendericon} alt="" className="size-11" />
          12 Feb 2026 - 12 May 2026
        </span>
      </div>
      <p className="font-serif text-2xl italic text-[#64748B]">
        Track your performance and grow your real estate business.
      </p>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className={`flex items-center gap-3 rounded-xl p-4 ${TILE}`}
          >
            <Image src={Icon} alt="" className="size-14 shrink-0" />
            <div>
              <p className="text-lg font-bold text-[#2495FF]">{label}</p>
              <p className="text-2xl font-bold text-[#0F172A]">{value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card
          title="Listings Overview"
          action={
            <div className="flex items-center gap-3">
              <ul className="hidden items-center gap-3 text-[11px] text-gray-600 sm:flex">
                {listingSeries.map(({ label, color }) => (
                  <li key={label} className="flex items-center gap-1">
                    <span
                      className="size-2 rounded-full"
                      style={{ background: color }}
                    />
                    {label}
                  </li>
                ))}
              </ul>
              <RangeSelect
                options={["Monthly", "Weekly", "Yearly"]}
                value={period}
                onChange={setPeriod}
              />
            </div>
          }
        >
          <ListingsOverviewChart data={overview} />
        </Card>

        <Card
          title="Leads by Source"
          action={<RangeSelect options={["This Month", "Last Month"]} />}
        >
          <LeadsDonut />
        </Card>

        <Card
          title="Top Performing Listings"
          action={
            <button className="rounded-lg border border-gray-200 px-4 py-1.5 text-sm font-semibold text-gray-700 shadow-sm">
              View All
            </button>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-left font-bold text-blue-600">
                  <th className="pb-2">Property</th>
                  <th className="pb-2 text-right">Views</th>
                  <th className="pb-2 text-right">Leads</th>
                  <th className="pb-2 text-right">Enquiries</th>
                  <th className="pb-2 text-right">Conversion Rate</th>
                </tr>
              </thead>
              <tbody>
                {topListings.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-gray-500">
                      No listings yet
                    </td>
                  </tr>
                ) : (
                  topListings.map((l) => (
                    <tr
                      key={l.id}
                      className="border-b border-gray-100 last:border-0"
                    >
                      <td className="flex items-center gap-2 py-2">
                        {l.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={l.image}
                            alt=""
                            className="size-9 rounded object-cover"
                          />
                        ) : null}
                        <span>
                          <span className="block font-bold text-gray-900">
                            {l.title}
                          </span>
                          <span className="block text-xs text-gray-500">
                            {l.location}
                          </span>
                        </span>
                      </td>
                      <td className="text-right text-gray-700">{l.views ?? 0}</td>
                      <td className="text-right text-gray-700">{l.leads ?? 0}</td>
                      <td className="text-right text-gray-700">
                        {l.enquiries ?? 0}
                      </td>
                      <td className="text-right font-bold text-green-600">
                        {l.conversion_rate ?? 0}%
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Card
          title="Leads & Views Overview"
          action={
            <div className="flex items-center gap-3">
              <ul className="hidden items-center gap-3 text-[11px] text-gray-600 sm:flex">
                <li className="flex items-center gap-1">
                  <span className="size-2 rounded-full bg-blue-500" /> Leads
                </li>
                <li className="flex items-center gap-1">
                  <span className="size-2 rounded-full bg-green-500" /> Views
                </li>
              </ul>
              <RangeSelect
                options={Object.keys(LEADS_VIEWS_FILTERS)}
                value={lvFilter}
                onChange={setLvFilter}
              />
            </div>
          }
        >
          <LeadsViewsChart data={leadsViews} />
        </Card>
      </div>

      <Card title="Activity Summary" className={TILE}>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {activity.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center gap-3">
              <Image src={Icon} alt="" className="size-14 shrink-0" />
              <div>
                <p className="text-lg font-bold text-[#2495FF]">{label}</p>
                <p className="text-2xl font-bold text-[#0F172A]">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
