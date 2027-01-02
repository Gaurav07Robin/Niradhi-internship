"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart3,
  CheckCircle2,
  Eye,
  Languages,
  Monitor,
  MousePointerClick,
  Smartphone,
  Tablet,
  TrendingUp,
} from "lucide-react";
import { Enrollment, OpinarAdEvent } from "@/lib/types";

type RangeOption = "7d" | "30d" | "all";

function formatPct(num: number, denom: number): string {
  if (!denom || !Number.isFinite(num / denom)) return "0.0%";
  return `${((num / denom) * 100).toFixed(1)}%`;
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDayKey(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Unknown";
  return d.toISOString().slice(0, 10);
}

export function OpinarAdsPanel({
  events,
  enrollments,
}: {
  events: OpinarAdEvent[];
  enrollments: Enrollment[];
}) {
  const [range, setRange] = useState<RangeOption>("30d");
  const [nowMs] = useState(() => Date.now());

  const filteredEvents = useMemo(() => {
    if (range === "all") return events;
    const days = range === "7d" ? 7 : 30;
    const cutoff = nowMs - days * 24 * 60 * 60 * 1000;
    return events.filter((ev) => {
      const ts = new Date(ev.timestamp || ev.createdAt).getTime();
      return !Number.isNaN(ts) && ts >= cutoff;
    });
  }, [events, range, nowMs]);

  const convertedClickIds = useMemo(() => {
    const set = new Set<string>();
    for (const enr of enrollments) {
      if (enr.opinar_click_id) set.add(enr.opinar_click_id);
    }
    return set;
  }, [enrollments]);

  const analytics = useMemo(() => {
    const impSet = new Set<string>();
    const clickSet = new Set<string>();

    const byVariant: Record<
      "referral" | "certificate",
      { imps: number; clicks: number; convs: number }
    > = {
      referral: { imps: 0, clicks: 0, convs: 0 },
      certificate: { imps: 0, clicks: 0, convs: 0 },
    };

    const byLang: Record<"en" | "hi", { imps: number; clicks: number; convs: number }> = {
      en: { imps: 0, clicks: 0, convs: 0 },
      hi: { imps: 0, clicks: 0, convs: 0 },
    };

    const byDevice: Record<"mobile" | "tablet" | "desktop", { imps: number; clicks: number }> = {
      mobile: { imps: 0, clicks: 0 },
      tablet: { imps: 0, clicks: 0 },
      desktop: { imps: 0, clicks: 0 },
    };

    const byPage = new Map<string, { imps: number; clicks: number; convs: number }>();
    const byDay = new Map<string, { imps: number; clicks: number; convs: number }>();
    const recentClicks: OpinarAdEvent[] = [];

    for (const ev of filteredEvents) {
      const variant = ev.variant === "certificate" ? "certificate" : "referral";
      const lang = ev.lang === "hi" ? "hi" : "en";
      const device =
        ev.device === "mobile" || ev.device === "tablet" ? ev.device : "desktop";
      const page = ev.page || "home";
      const day = formatDayKey(ev.timestamp || ev.createdAt);

      const pageRow = byPage.get(page) || { imps: 0, clicks: 0, convs: 0 };
      const dayRow = byDay.get(day) || { imps: 0, clicks: 0, convs: 0 };

      if (ev.event === "impression") {
        if (!impSet.has(ev.clickId)) {
          impSet.add(ev.clickId);
          byVariant[variant].imps += 1;
          byLang[lang].imps += 1;
          byDevice[device].imps += 1;
          pageRow.imps += 1;
          dayRow.imps += 1;
        }
      } else if (ev.event === "click") {
        if (!clickSet.has(ev.clickId)) {
          clickSet.add(ev.clickId);
          byVariant[variant].clicks += 1;
          byLang[lang].clicks += 1;
          byDevice[device].clicks += 1;
          pageRow.clicks += 1;
          dayRow.clicks += 1;
          if (convertedClickIds.has(ev.clickId)) {
            byVariant[variant].convs += 1;
            byLang[lang].convs += 1;
            pageRow.convs += 1;
            dayRow.convs += 1;
          }
          recentClicks.push(ev);
        }
      }

      byPage.set(page, pageRow);
      byDay.set(day, dayRow);
    }

    const totalImpressions = impSet.size;
    const totalClicks = clickSet.size;
    const totalConversions = Array.from(clickSet).filter((id) =>
      convertedClickIds.has(id)
    ).length;

    const topPages = Array.from(byPage.entries())
      .map(([page, stats]) => ({ page, ...stats }))
      .sort((a, b) => b.clicks - a.clicks || b.imps - a.imps)
      .slice(0, 8);

    const dailyTrend = Array.from(byDay.entries())
      .map(([day, stats]) => ({ day, ...stats }))
      .sort((a, b) => b.day.localeCompare(a.day))
      .slice(0, 14);

    const maxDailyClicks = Math.max(1, ...dailyTrend.map((d) => d.clicks));

    return {
      totalImpressions,
      totalClicks,
      totalConversions,
      byVariant,
      byLang,
      byDevice,
      topPages,
      dailyTrend,
      maxDailyClicks,
      recentClicks: recentClicks
        .sort((a, b) => (b.timestamp || b.createdAt).localeCompare(a.timestamp || a.createdAt))
        .slice(0, 25),
    };
  }, [filteredEvents, convertedClickIds]);

  return (
    <div className="space-y-6">
      {/* Header + Range Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Opinar.in House Ad Analytics</h2>
          <p className="text-xs text-slate-500">
            Tracking impressions, deduplicated clicks, and conversions from opinar.in promo banners.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-bold">
          {(["7d", "30d", "all"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`rounded-lg px-3 py-1.5 uppercase transition cursor-pointer ${
                range === r ? "bg-indigo-600 text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {r === "all" ? "All" : r}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Eye className="h-3.5 w-3.5 text-slate-400" />
            Impressions
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-slate-900">
            {analytics.totalImpressions}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <MousePointerClick className="h-3.5 w-3.5 text-indigo-500" />
            Unique Clicks
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-indigo-600">
            {analytics.totalClicks}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <TrendingUp className="h-3.5 w-3.5 text-blue-500" />
            CTR
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-slate-900">
            {formatPct(analytics.totalClicks, analytics.totalImpressions)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            Conversions
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-emerald-600">
            {analytics.totalConversions}
          </p>
        </div>
        <div className="col-span-2 sm:col-span-1 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
            <BarChart3 className="h-3.5 w-3.5" />
            Conv. Rate
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-emerald-700">
            {formatPct(analytics.totalConversions, analytics.totalClicks)}
          </p>
        </div>
      </div>

      {/* Breakdowns: Variant, Language, Device */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Variant */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            By Variant
          </h3>
          {(["referral", "certificate"] as const).map((v) => {
            const row = analytics.byVariant[v];
            return (
              <div
                key={v}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs"
              >
                <div>
                  <p className="font-bold capitalize text-slate-900">{v}</p>
                  <p className="text-slate-500">
                    {row.imps} imps · {row.clicks} clicks · {row.convs} conv
                  </p>
                </div>
                <span className="font-mono font-bold text-indigo-700">
                  {formatPct(row.clicks, row.imps)}
                </span>
              </div>
            );
          })}
        </div>

        {/* Language */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Languages className="h-3.5 w-3.5" />
            By Language
          </h3>
          {(
            [
              { key: "en", label: "English (en)" },
              { key: "hi", label: "Hindi (hi)" },
            ] as const
          ).map(({ key, label }) => {
            const row = analytics.byLang[key];
            return (
              <div
                key={key}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs"
              >
                <div>
                  <p className="font-bold text-slate-900">{label}</p>
                  <p className="text-slate-500">
                    {row.imps} imps · {row.clicks} clicks · {row.convs} conv
                  </p>
                </div>
                <span className="font-mono font-bold text-indigo-700">
                  {formatPct(row.clicks, row.imps)}
                </span>
              </div>
            );
          })}
        </div>

        {/* Device */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            By Device
          </h3>
          {(
            [
              { key: "mobile", label: "Mobile", Icon: Smartphone },
              { key: "tablet", label: "Tablet", Icon: Tablet },
              { key: "desktop", label: "Desktop", Icon: Monitor },
            ] as const
          ).map(({ key, label, Icon }) => {
            const row = analytics.byDevice[key];
            return (
              <div
                key={key}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2 text-xs"
              >
                <div className="flex items-center gap-2">
                  <Icon className="h-3.5 w-3.5 text-slate-500" />
                  <span className="font-bold text-slate-900">{label}</span>
                </div>
                <span className="text-slate-600">
                  {row.imps} imps · <strong>{row.clicks}</strong> clicks
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top Pages & Daily Trend */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Top Opinar Source Pages
          </h3>
          {analytics.topPages.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">
              No Opinar ad events recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {analytics.topPages.map((p) => (
                <div key={p.page} className="flex items-center justify-between py-2 gap-2">
                  <span className="font-mono font-semibold text-slate-800 truncate">{p.page}</span>
                  <span className="shrink-0 text-slate-500">
                    {p.imps} imps · <strong className="text-indigo-600">{p.clicks}</strong> clicks ·{" "}
                    <strong className="text-emerald-600">{p.convs}</strong> conv
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Daily Trend (Clicks)
          </h3>
          {analytics.dailyTrend.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">No daily data yet.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {analytics.dailyTrend.map((d) => {
                const widthPct = Math.max(4, Math.round((d.clicks / analytics.maxDailyClicks) * 100));
                return (
                  <div key={d.day} className="flex items-center gap-3">
                    <span className="w-20 shrink-0 font-mono text-slate-500">{d.day.slice(5)}</span>
                    <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-600"
                        style={{ width: d.clicks > 0 ? `${widthPct}%` : "0%" }}
                      />
                    </div>
                    <span className="w-28 shrink-0 text-right text-slate-600">
                      {d.imps}i · <strong>{d.clicks}c</strong> · {d.convs}✓
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Clicks Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Recent Clicks ({analytics.recentClicks.length})
          </h3>
        </div>
        {analytics.recentClicks.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500">
            No clicks recorded yet. Once visitors click the promo banners on opinar.in, they will
            appear here in real time.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Time</th>
                  <th className="px-4 py-2.5 font-semibold">Campaign</th>
                  <th className="px-4 py-2.5 font-semibold">Variant</th>
                  <th className="px-4 py-2.5 font-semibold">Lang</th>
                  <th className="px-4 py-2.5 font-semibold">Page</th>
                  <th className="px-4 py-2.5 font-semibold">Device</th>
                  <th className="px-4 py-2.5 font-semibold">Converted?</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {analytics.recentClicks.map((ev) => {
                  const converted = convertedClickIds.has(ev.clickId);
                  return (
                    <tr key={ev.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-2.5 text-slate-600 whitespace-nowrap">
                        {formatDateTime(ev.timestamp || ev.createdAt)}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-slate-800">{ev.campaign}</td>
                      <td className="px-4 py-2.5 capitalize text-slate-700">{ev.variant}</td>
                      <td className="px-4 py-2.5 uppercase font-bold text-slate-700">{ev.lang}</td>
                      <td className="px-4 py-2.5 font-mono text-slate-600">{ev.page}</td>
                      <td className="px-4 py-2.5 capitalize text-slate-600">{ev.device}</td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            converted
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {converted ? "Yes" : "No"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
