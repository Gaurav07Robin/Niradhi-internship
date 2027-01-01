"use client";

import React, { useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Link2,
  Loader2,
  Search,
  Share2,
  Users,
} from "lucide-react";
import {
  getReferrerByCode,
  incrementReferrerCounter,
  listEnrollments,
} from "@/lib/dataService";
import { buildReferralUrl, normalizeReferralCode } from "@/lib/referral";
import { Enrollment, Referrer } from "@/lib/types";
import { BRAND } from "@/config/brand";
import { useAuth } from "@/context/AuthContext";
import { usePreferences } from "@/context/PreferencesContext";
import { formatReadableDate } from "@/lib/catalog";

function isPaidReferral(e: Enrollment): boolean {
  return (
    e.paymentStatus === "paid" ||
    e.status === "approved" ||
    e.status === "in_progress" ||
    e.status === "submitted" ||
    e.status === "completed"
  );
}

export default function ReferPage() {
  const { isAdmin } = useAuth();
  const { t } = usePreferences();

  const [inputCode, setInputCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [referrer, setReferrer] = useState<Referrer | null>(null);
  const [referredCandidates, setReferredCandidates] = useState<Enrollment[]>([]);
  const [copiedTarget, setCopiedTarget] = useState<"register" | "home" | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = normalizeReferralCode(inputCode);
    if (!code) {
      setError(t("Please enter your referral code.", "कृपया अपना रेफरल कोड दर्ज करें।"));
      return;
    }
    setError("");
    setLoading(true);
    try {
      const found = await getReferrerByCode(code);
      if (!found) {
        setReferrer(null);
        setReferredCandidates([]);
        setError(
          t(
            `Referral code "${code}" was not found.`,
            `रेफरल कोड "${code}" नहीं मिला।`
          )
        );
        return;
      }
      setReferrer(found);

      // Admins can also view live referred candidate details directly here
      if (isAdmin) {
        const allEnr = await listEnrollments();
        setReferredCandidates(
          allEnr.filter((item) => normalizeReferralCode(item.referralCode) === code)
        );
      } else {
        setReferredCandidates([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load referral details.");
    } finally {
      setLoading(false);
    }
  };

  const trackShare = async () => {
    if (!referrer || !referrer.active) return;
    try {
      await incrementReferrerCounter(referrer.code, "shares");
    } catch {
      // ignore if offline
    }
  };

  const handleCopy = async (path: "/register" | "/") => {
    if (!referrer) return;
    const url = buildReferralUrl(referrer.code, path);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedTarget(path === "/register" ? "register" : "home");
      setTimeout(() => setCopiedTarget(null), 2000);
      await trackShare();
    } catch {
      // ignore clipboard errors
    }
  };

  const handleWhatsAppShare = async () => {
    if (!referrer) return;
    const url = buildReferralUrl(referrer.code, "/register");
    const msg = encodeURIComponent(
      `Join ${BRAND.name}'s practical software internship (starts at ₹499) with real projects, Offer Letter & QR-verified certificate!\nRegister here: ${url}`
    );
    await trackShare();
    window.open(`https://wa.me/?text=${msg}`, "_blank", "noopener,noreferrer");
  };

  const totalReferrals =
    isAdmin && referredCandidates.length > 0
      ? referredCandidates.length
      : referrer?.totalReferrals ?? 0;

  const successfulReferrals =
    isAdmin && referredCandidates.length > 0
      ? referredCandidates.filter(isPaidReferral).length
      : referrer?.successfulReferrals ?? 0;

  return (
    <div className="bg-slate-50 py-10 sm:py-14 px-4">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm">
            <Link2 className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {t("Referral Tracker", "रेफरल ट्रैकर")}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {t(
              "Enter your referral code to share your link and track total and successful referrals.",
              "अपना लिंक शेयर करने और कुल व सफल रेफरल देखने के लिए अपना रेफरल कोड दर्ज करें।"
            )}
          </p>
        </div>

        <form
          onSubmit={handleLookup}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col sm:flex-row gap-3"
        >
          <input
            value={inputCode}
            onChange={(e) => setInputCode(e.target.value.toUpperCase())}
            placeholder={t("Enter referral code (e.g. VIKASH)", "रेफरल कोड दर्ज करें (जैसे VIKASH)")}
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-mono uppercase outline-none focus:border-indigo-500 focus:bg-white"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 transition disabled:opacity-60 cursor-pointer"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            {t("View", "देखें")}
          </button>
        </form>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        {referrer && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <p className="text-lg font-extrabold text-slate-900">{referrer.name}</p>
                  <p className="text-xs text-slate-500">
                    {referrer.role} •{" "}
                    <span className="font-mono font-bold text-indigo-700">{referrer.code}</span>
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                    referrer.active
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {referrer.active
                    ? `₹${referrer.bonusPerReferral} / ${t("Successful Referral", "सफल रेफरल")}`
                    : t("Paused", "रोका गया")}
                </span>
              </div>

              {/* Strictly 2 KPI cards: Total Referrals & Successful Referrals */}
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-center">
                  <Users className="mx-auto h-5 w-5 text-indigo-600" />
                  <p className="mt-2 text-3xl font-extrabold text-slate-900">{totalReferrals}</p>
                  <p className="mt-1 text-xs font-semibold text-slate-500">
                    {t("Total Referrals", "कुल रेफरल")}
                  </p>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
                  <CheckCircle2 className="mx-auto h-5 w-5 text-emerald-600" />
                  <p className="mt-2 text-3xl font-extrabold text-emerald-700">
                    {successfulReferrals}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-emerald-700">
                    {t("Successful Referrals", "सफल रेफरल")}
                  </p>
                </div>
              </div>

              {/* Shareable Link Box */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {t("Your Referral Link", "आपका रेफरल लिंक")}
                </p>
                <p className="font-mono text-xs text-slate-800 break-all">
                  {buildReferralUrl(referrer.code, "/register")}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopy("/register")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 transition cursor-pointer"
                  >
                    {copiedTarget === "register" ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedTarget === "register"
                      ? t("Copied!", "कॉपी हो गया!")
                      : t("Copy Link", "लिंक कॉपी करें")}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleWhatsAppShare()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition cursor-pointer"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    {t("Share on WhatsApp", "व्हाट्सएप पर शेयर करें")}
                  </button>
                </div>
              </div>
            </div>

            {/* Referred Candidates Section */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">
                  {t("Referred Candidates", "रेफर किए गए उम्मीदवार")}
                </h2>
                <span className="text-xs font-medium text-slate-500">
                  {totalReferrals} {t("total", "कुल")}
                </span>
              </div>

              {isAdmin ? (
                referredCandidates.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-500">
                    {t("No candidates referred with this code yet.", "इस कोड से अभी कोई उम्मीदवार नहीं जुड़ा है।")}
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 overflow-hidden">
                    {referredCandidates.map((cand) => {
                      const paid = isPaidReferral(cand);
                      return (
                        <div
                          key={cand.id}
                          className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs"
                        >
                          <div>
                            <p className="font-bold text-slate-900">{cand.studentName}</p>
                            <p className="text-slate-500">
                              {cand.domainTitle} • ₹{cand.priceQuoted} •{" "}
                              {formatReadableDate(cand.createdAt)}
                            </p>
                          </div>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              paid
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {paid
                              ? t("Successful (Paid)", "सफल (भुगतान पूर्ण)")
                              : t("Pending", "लंबित")}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )
              ) : (
                <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 leading-relaxed">
                  {t(
                    "For student privacy, individual candidate names and contact details are visible only inside the Admin Dashboard. Your total and successful referral counts update automatically when synced by admin.",
                    "छात्रों की गोपनीयता के लिए उम्मीदवारों के नाम व संपर्क केवल एडमिन डैशबोर्ड में दिखाई देते हैं। आपके कुल और सफल रेफरल नंबर एडमिन द्वारा अपडेट होते हैं।"
                  )}
                </p>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
