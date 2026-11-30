"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import axiosClient from "@/lib/api/axiosClient";
import { Endpoints } from "@/lib/api/Endpoints";
import { MapPin } from "lucide-react";
import dashboardicon from "@/public/agentpanelicons/sidebardashboardicon.svg";

const SOFT_SHADOW = "shadow-[-8px_8px_16px_0_#999FB4,6px_-6px_12px_0_#FFFFFF]";
const GOLD_BORDER = {
  background:
    "linear-gradient(135deg,#FFFFFF 0%,#ECEDF0 50%,#C2C6CD 100%) padding-box, linear-gradient(180deg,#BA9000 0%,#F7D257 50%,#BA9000 100%) border-box",
};

// Shape of GET /api/admin/dashboard/stats (only the parts this page shows)
type Card = {
  id: string;
  title: string;
  formatted_value: string;
  change: string;
  is_increase: boolean;
  change_type: string;
  color: string;
  sparkline: number[];
};
type Stats = {
  cards: Card[];
  properties_chart: {
    categories: string[];
    series: { name: string; color: string; data: number[] }[];
  };
  listings_by_type: {
    label: string;
    count: number;
    percentage: number;
    color: string;
  }[];
  recent_signups: {
    id: number;
    name: string;
    avatar: string;
    contact_display: string;
    time_ago: string;
    role_badge: { text: string; color: string; bg_color: string };
  }[];
  top_locations: { location: string; count: number; color: string }[];
};
const cardBg = ["#DCEBFF", "#DDF5E6", "#FDEBD3", "#E7E0FA"];

function Sparkline({
  color,
  id,
  data,
}: {
  color: string;
  id: string;
  data: number[];
}) {
  const sparkData = data.length > 1 ? data : [0, 0];
  const max = Math.max(...sparkData, 1);
  const pts = sparkData.map((v, i) => [
    (i / (sparkData.length - 1)) * 200,
    50 - (v / max) * 42,
  ]);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  return (
    <svg
      viewBox="0 0 200 50"
      preserveAspectRatio="none"
      className="h-16 w-full"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.35" />
          <stop offset="1" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={`${line} L200,50 L0,50 Z`} fill={`url(#${id})`} />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function CardTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-2xl font-semibold text-[#0496FF]">{children}</h2>;
}

function ViewAll() {
  return (
    <button className="text-xl font-semibold text-[#0496FF]">View all</button>
  );
}

export default function AdminPanelDashboard() {
  const [d, setD] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    axiosClient
      .get(Endpoints.adminDashboard.stats)
      .then((r) => setD(r.data?.data ?? null))
      .catch(() => setError("Couldn't load dashboard stats"));
  }, []);

  const types = d?.listings_by_type ?? [];
  let acc = 0;
  const donut = types.length
    ? types
        .map((t) => {
          const from = acc;
          acc += t.percentage;
          return `${t.color} ${from}% ${acc}%`;
        })
        .join(",")
    : "#E5E7EB 0% 100%";
  const locations = d?.top_locations ?? [];
  const topMax = Math.max(1, ...locations.map((l) => l.count));
  const chart = d?.properties_chart;
  const [fresh, active] = chart?.series ?? [];
  const yMax = Math.max(4, ...(active?.data ?? []), ...(fresh?.data ?? []));
  const ticks = [4, 3, 2, 1, 0].map((i) => Math.round((yMax * i) / 4));

  return (
    <div className="space-y-5 text-gray-900">
      <div>
        <h1
          className={`flex w-fit items-center gap-10 rounded-xl border-2 border-transparent px-3 py-2 text-2xl font-bold text-[#E1AB18] ${SOFT_SHADOW}`}
          style={GOLD_BORDER}
        >
          Dashboard
          <Image src={dashboardicon} alt="" className="size-10" />
        </h1>
        <p className="mt-3 font-TimesNewRoman text-sm italic text-gray-500">
          Welcome back ! Here&apos;s what&apos;s happening with your platform.
        </p>
        {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {(d?.cards ?? []).map((s, i) => (
          <div
            key={s.id}
            className={`rounded-2xl p-4 ${SOFT_SHADOW}`}
            style={{
              background: `linear-gradient(135deg,${cardBg[i % 4]},#EEF1FB)`,
            }}
          >
            <p className="text-2xl font-semibold" style={{ color: "#0496FF" }}>
              {s.title}
            </p>
            <p className="mt-1 text-3xl font-bold">{s.formatted_value}</p>
            <div className="mt-3 flex items-center gap-4 text-sm font-medium">
              <span
                className={`rounded-full bg-white px-3 py-1 ${s.is_increase ? "text-[#0496FF]" : "text-red-500"}`}
              >
                {s.change_type === "neutral" ? "" : s.is_increase ? "↗ " : "↓ "}
                {s.change.replace(/^[+-]/, "")}
              </span>
              vs last month
            </div>
            <div className="mt-3">
              <Sparkline
                color={s.color}
                id={`spark${i}`}
                data={s.sparkline ?? []}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <section className={`rounded-2xl bg-white p-5 ${SOFT_SHADOW}`}>
          <CardTitle>Total Properties</CardTitle>
          <div className="mt-4 flex gap-3">
            <div className="flex h-56 flex-col justify-between pb-6 text-sm font-semibold">
              {ticks.map((n, i) => (
                <span key={i}>{n}</span>
              ))}
            </div>
            <div className="grid flex-1 grid-cols-7 items-end gap-3 border-b border-gray-200">
              {(chart?.categories ?? []).map((day, i) => (
                <div key={day} className="flex flex-col items-center">
                  <div className="flex h-56 w-6 flex-col justify-end pb-0">
                    <div
                      className="rounded-t-sm bg-[#B7D4F7]"
                      style={{
                        height: `${(Math.max(0, (active?.data[i] ?? 0) - (fresh?.data[i] ?? 0)) / yMax) * 100}%`,
                      }}
                    />
                    <div
                      className="bg-[#2F7BE8]"
                      style={{
                        height: `${((fresh?.data[i] ?? 0) / yMax) * 100}%`,
                      }}
                    />
                  </div>
                  <span className="mt-2 text-xs text-gray-500">{day}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-3 flex justify-center gap-6 text-sm text-gray-600">
            <span className="flex items-center gap-2">
              <i className="size-3 rounded-full bg-[#2F7BE8]" /> New Listing
            </span>
            <span className="flex items-center gap-2">
              <i className="size-3 rounded-full bg-[#B7D4F7]" /> Active Listing
            </span>
          </div>
        </section>

        <section className={`rounded-2xl bg-white p-5 ${SOFT_SHADOW}`}>
          <CardTitle>Listings by Type</CardTitle>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-8">
            <div
              className="size-48 shrink-0 rounded-full"
              style={{
                background: `conic-gradient(${donut})`,
                mask: "radial-gradient(circle,transparent 58%,#000 59%)",
                WebkitMask: "radial-gradient(circle,transparent 58%,#000 59%)",
              }}
            />
            <ul className="min-w-60 flex-1 space-y-3 text-sm">
              {types.map((t) => (
                <li
                  key={t.label}
                  className="flex items-center gap-3 text-gray-600"
                >
                  <i
                    className="size-3 rounded-full"
                    style={{ background: t.color }}
                  />
                  <span className="flex-1">{t.label}</span>
                  <span>
                    {t.percentage}% ({t.count})
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={`rounded-2xl bg-white p-5 ${SOFT_SHADOW}`}>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Signups</CardTitle>
            <ViewAll />
          </div>
          <ul className="mt-4 space-y-5">
            {(d?.recent_signups ?? []).map((s) => (
              <li key={s.id} className="flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.avatar}
                  alt=""
                  className="size-12 rounded-full object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">
                    {s.name}{" "}
                    <span
                      className="rounded px-2 py-0.5 text-sm font-medium"
                      style={{
                        color: s.role_badge.color,
                        background: s.role_badge.bg_color,
                      }}
                    >
                      {s.role_badge.text}
                    </span>
                  </p>
                  <p className="truncate text-sm text-gray-500">
                    {s.contact_display}
                  </p>
                </div>
                <span className="shrink-0 text-sm text-gray-500">
                  {s.time_ago}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className={`rounded-2xl bg-white p-5 ${SOFT_SHADOW}`}>
          <div className="flex items-center justify-between">
            <CardTitle>Top Locations</CardTitle>
            <ViewAll />
          </div>
          <ul className="mt-5 space-y-4">
            {locations.map((l, i) => (
              <li
                key={i}
                className="flex items-center gap-3 text-sm font-medium"
              >
                <MapPin className="size-5 shrink-0 fill-[#2F7BE8] text-white" />
                <span className="w-44 shrink-0 truncate" title={l.location}>
                  {l.location}
                </span>
                <span
                  className="h-1 flex-1 rounded"
                  style={{
                    background: l.color,
                    maxWidth: `${(l.count / topMax) * 100}%`,
                  }}
                />
                <span className="ml-auto w-10 text-right">{l.count}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
