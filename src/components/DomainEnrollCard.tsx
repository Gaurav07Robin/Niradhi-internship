"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import { PRICING_TIERS } from "@/lib/catalog";
import { TierId } from "@/lib/types";
import { usePreferences } from "@/context/PreferencesContext";

export function DomainEnrollCard({ domainSlug }: { domainSlug: string }) {
  const { t } = usePreferences();
  const [selectedTierId, setSelectedTierId] = useState<TierId>("project");
  const activeTier = PRICING_TIERS.find((tier) => tier.id === selectedTierId) ?? PRICING_TIERS[1];

  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-24">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
          {t("Select Plan", "प्लान चुनें")}
        </span>
        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
          {Math.round(
            ((activeTier.originalPrice - activeTier.price) / activeTier.originalPrice) * 100
          )}
          % OFF
        </span>
      </div>

      {/* Tier Switcher */}
      <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
        {PRICING_TIERS.map((tier) => {
          const active = tier.id === selectedTierId;
          return (
            <button
              key={tier.id}
              type="button"
              onClick={() => setSelectedTierId(tier.id)}
              className={`rounded-lg py-2 text-center text-xs font-bold transition cursor-pointer ${
                active
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              ₹{tier.price}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-3xl font-extrabold tracking-tight text-slate-900">
          ₹{activeTier.price}
        </span>
        <span className="text-xs text-slate-400 line-through">₹{activeTier.originalPrice}</span>
      </div>
      <p className="mt-1 text-xs font-semibold text-slate-700">{activeTier.name}</p>
      <p className="mt-0.5 text-xs text-slate-500 leading-relaxed">{activeTier.tagline}</p>

      <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-700">
        {activeTier.features.slice(0, 4).map((feat) => (
          <li key={feat} className="flex items-start gap-2">
            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <Check className="h-2.5 w-2.5 stroke-[3]" />
            </span>
            <span>{feat}</span>
          </li>
        ))}
      </ul>

      <Link
        href={`/register?domain=${domainSlug}&tier=${activeTier.id}`}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 transition"
      >
        {t("Apply for This Track", "इस ट्रैक के लिए आवेदन करें")}
        <ArrowRight className="h-4 w-4" />
      </Link>

      <Link
        href="/pricing"
        className="mt-2.5 block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-center text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
      >
        {t("Compare All Plans", "सभी प्लान की तुलना करें")}
      </Link>

      <div className="mt-4 flex items-center justify-center gap-1.5 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
        <span>
          {t("No login required • Cashfree secured", "लॉगिन ज़रूरी नहीं • Cashfree सुरक्षित")}
        </span>
      </div>
    </aside>
  );
}
