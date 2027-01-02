"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Gift,
  Loader2,
  Share2,
  Users,
} from "lucide-react";
import {
  getReferrerByCode,
  incrementReferrerCounter,
  saveReferrer,
} from "@/lib/dataService";
import {
  buildReferralUrl,
  buildStudentReferralCode,
  normalizeReferralCode,
} from "@/lib/referral";
import { Referrer } from "@/lib/types";
import { BRAND } from "@/config/brand";
import { useAuth } from "@/context/AuthContext";
import { usePreferences } from "@/context/PreferencesContext";

export default function ReferPage() {
  const { user, loading: authLoading } = useAuth();
  const { t } = usePreferences();

  const [referrer, setReferrer] = useState<Referrer | null>(null);
  const [loadingRef, setLoadingRef] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  // Subtle optional lookup for custom admin-assigned codes
  const [showCustom, setShowCustom] = useState(false);
  const [customCode, setCustomCode] = useState("");
  const [customBusy, setCustomBusy] = useState(false);

  const ensurePersonalReferrer = useCallback(async () => {
    if (!user) return;
    setLoadingRef(true);
    setError("");
    const code = buildStudentReferralCode(user.name, user.uid);
    try {
      const existing = await getReferrerByCode(code);
      if (existing) {
        setReferrer(existing);
        return;
      }

      const fresh: Referrer = {
        id: code,
        code,
        name: user.name || "Student",
        role: "Student",
        ownerUid: user.uid,
        bonusPerReferral: 100,
        clicks: 0,
        shares: 0,
        totalReferrals: 0,
        successfulReferrals: 0,
        active: true,
        createdAt: new Date().toISOString(),
      };
      await saveReferrer(fresh);
      setReferrer(fresh);
    } catch {
      // Even if Firestore rules aren't published yet, still display their personal shareable link
      setReferrer({
        id: code,
        code,
        name: user.name || "Student",
        role: "Student",
        ownerUid: user.uid,
        bonusPerReferral: 100,
        clicks: 0,
        shares: 0,
        totalReferrals: 0,
        successfulReferrals: 0,
        active: true,
        createdAt: new Date().toISOString(),
      });
    } finally {
      setLoadingRef(false);
    }
  }, [user]);

  useEffect(() => {
    if (authLoading || !user) return;
    const id = setTimeout(() => {
      void ensurePersonalReferrer();
    }, 0);
    return () => clearTimeout(id);
  }, [authLoading, user, ensurePersonalReferrer]);

  const handleCopy = async () => {
    if (!referrer) return;
    const url = buildReferralUrl(referrer.code, "/register");
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      await incrementReferrerCounter(referrer.code, "shares").catch(() => {});
    } catch {
      // ignore clipboard errors
    }
  };

  const handleWhatsAppShare = async () => {
    if (!referrer) return;
    const url = buildReferralUrl(referrer.code, "/register");
    const msg = encodeURIComponent(
      `Join ${BRAND.name}'s practical software internship (starts at ₹499) with real projects, Offer Letter & verified certificate!\nRegister here: ${url}`
    );
    await incrementReferrerCounter(referrer.code, "shares").catch(() => {});
    window.open(`https://wa.me/?text=${msg}`, "_blank", "noopener,noreferrer");
  };

  const handleCustomLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = normalizeReferralCode(customCode);
    if (!code) return;
    setCustomBusy(true);
    setError("");
    try {
      const found = await getReferrerByCode(code);
      if (!found) {
        setError(t(`Code "${code}" not found.`, `कोड "${code}" नहीं मिला।`));
        return;
      }
      setReferrer(found);
      setShowCustom(false);
      setCustomCode("");
    } catch {
      setError(t("Could not load referral code.", "रेफरल कोड लोड नहीं हो सका।"));
    } finally {
      setCustomBusy(false);
    }
  };

  if (authLoading || (user && loadingRef)) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="bg-slate-50 py-12 sm:py-16 px-4">
      <div className="mx-auto max-w-lg space-y-6">
        {/* Clean Minimal Header */}
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm">
            <Gift className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {t("Refer & Earn", "रेफर करें और कमाएं")}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {t(
              "Share your personal link with friends and earn on every successful paid signup.",
              "अपना लिंक दोस्तों के साथ शेयर करें और हर सफल भुगतान पर बोनस कमाएं।"
            )}
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-center text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        {/* Logged-out view: ultra clean */}
        {!user && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm text-center space-y-6">
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="font-mono text-indigo-600 font-bold">01</span>
                <p className="mt-1 font-semibold text-slate-800">
                  {t("Get Link", "लिंक पाएं")}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="font-mono text-indigo-600 font-bold">02</span>
                <p className="mt-1 font-semibold text-slate-800">
                  {t("Share", "शेयर करें")}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="font-mono text-emerald-600 font-bold">03</span>
                <p className="mt-1 font-semibold text-slate-800">
                  {t("Earn", "कमाएं")}
                </p>
              </div>
            </div>

            <Link
              href="/login?next=/refer"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 transition"
            >
              {t("Get My Referral Link", "मेरा रेफरल लिंक पाएं")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* Logged-in view: only what matters most */}
        {user && referrer && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            {/* Code Badge */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-500">
                {t("Your Referral Code", "आपका रेफरल कोड")}
              </span>
              <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 font-mono text-xs font-extrabold text-indigo-700">
                {referrer.code}
              </span>
            </div>

            {/* 2 Clean KPI Cards: Total & Successful Referrals */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
                <Users className="mx-auto h-4 w-4 text-indigo-600" />
                <p className="mt-1.5 text-3xl font-extrabold text-slate-900">
                  {referrer.totalReferrals ?? 0}
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
                  {t("Total Referrals", "कुल रेफरल")}
                </p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center">
                <CheckCircle2 className="mx-auto h-4 w-4 text-emerald-600" />
                <p className="mt-1.5 text-3xl font-extrabold text-emerald-700">
                  {referrer.successfulReferrals ?? 0}
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-emerald-700">
                  {t("Successful Referrals", "सफल रेफरल")}
                </p>
              </div>
            </div>

            {/* Shareable Link Box */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <p className="font-mono text-xs text-slate-700 break-all">
                {buildReferralUrl(referrer.code, "/register")}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition cursor-pointer"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copied ? t("Copied!", "कॉपी हो गया!") : t("Copy Link", "लिंक कॉपी करें")}
                </button>
                <button
                  type="button"
                  onClick={() => void handleWhatsAppShare()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition cursor-pointer"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  {t("WhatsApp", "व्हाट्सएप")}
                </button>
              </div>
            </div>

            {/* Single concise reward summary */}
            <p className="text-center text-xs text-slate-500">
              {t(
                `Earn ₹${referrer.bonusPerReferral} for each successful paid referral`,
                `हर सफल भुगतान पर ₹${referrer.bonusPerReferral} बोनस पाएं`
              )}
              {(referrer.successfulReferrals ?? 0) > 0 && (
                <span className="font-bold text-emerald-700">
                  {" "}
                  · {t("Earned", "कमाई")}: ₹
                  {(referrer.successfulReferrals ?? 0) * referrer.bonusPerReferral}
                </span>
              )}
            </p>
          </div>
        )}

        {/* Subtle optional custom code lookup */}
        <div className="text-center">
          {!showCustom ? (
            <button
              type="button"
              onClick={() => setShowCustom(true)}
              className="text-xs font-medium text-slate-500 hover:text-indigo-600 hover:underline cursor-pointer"
            >
              {t("Have a custom referral code?", "क्या आपके पास कस्टम रेफरल कोड है?")}
            </button>
          ) : (
            <form
              onSubmit={handleCustomLookup}
              className="mx-auto mt-2 flex max-w-sm gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-xs"
            >
              <input
                value={customCode}
                onChange={(e) => setCustomCode(e.target.value.toUpperCase())}
                placeholder="CODE"
                className="flex-1 rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-mono uppercase outline-none"
              />
              <button
                type="submit"
                disabled={customBusy}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
              >
                {t("Load", "लोड")}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
