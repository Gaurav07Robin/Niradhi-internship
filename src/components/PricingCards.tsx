"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { PRICING_TIERS } from "@/lib/catalog";
import { TierId } from "@/lib/types";

export function PricingCards({ compact = false }: { compact?: boolean }) {
  const [selectedTier, setSelectedTier] = useState<TierId>("project");

  return (
    <div className="grid gap-6 lg:grid-cols-3 items-stretch">
      {PRICING_TIERS.map((tier) => {
        const isSelected = selectedTier === tier.id;
        const discount = Math.round(
          ((tier.originalPrice - tier.price) / tier.originalPrice) * 100
        );
        return (
          <div
            key={tier.id}
            role="button"
            tabIndex={0}
            aria-pressed={isSelected}
            onClick={() => setSelectedTier(tier.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setSelectedTier(tier.id);
              }
            }}
            className={`relative flex flex-col rounded-2xl p-5 transition cursor-pointer outline-none ${
              isSelected
                ? "border-2 border-indigo-600 bg-white shadow-xl shadow-indigo-100/80"
                : "border border-slate-200 bg-white shadow-sm hover:border-indigo-300 hover:shadow-md"
            }`}
          >
            {tier.badge && (
              <div
                className={`absolute -top-3.5 left-6 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold tracking-wide shadow-sm ${
                  isSelected
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-900 text-white"
                }`}
              >
                <Sparkles className="h-3 w-3" />
                {tier.badge}
              </div>
            )}

            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-slate-900">{tier.name}</h3>
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                    isSelected
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : "border-slate-300 bg-white"
                  }`}
                >
                  {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500 min-h-[32px] leading-relaxed">
                {tier.tagline}
              </p>

              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold tracking-tight text-slate-900">
                  ₹{tier.price}
                </span>
                <span className="text-xs font-medium text-slate-400 line-through">
                  ₹{tier.originalPrice}
                </span>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                  {discount}% OFF
                </span>
              </div>
            </div>

            <ul className="mt-4 flex-1 space-y-2 border-t border-slate-100 pt-4">
              {(compact ? tier.features.slice(0, 5) : tier.features).map((feat) => (
                <li
                  key={feat}
                  className="flex items-start gap-2 text-xs text-slate-700 leading-snug"
                >
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                      isSelected
                        ? "bg-indigo-100 text-indigo-700"
                        : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    <Check className="h-2.5 w-2.5 stroke-[3]" />
                  </span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <Link
              href={`/register?tier=${tier.id}`}
              onClick={(e) => e.stopPropagation()}
              className={`mt-5 block w-full rounded-xl py-2.5 text-center text-xs font-bold transition ${
                isSelected
                  ? "bg-indigo-600 text-white shadow-sm hover:bg-indigo-700"
                  : "bg-slate-900 text-white hover:bg-slate-800"
              }`}
            >
              {isSelected ? `Continue with ${tier.name}` : tier.ctaLabel}
            </Link>
          </div>
        );
      })}
    </div>
  );
}
