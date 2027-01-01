"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Check,
  CreditCard,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { load } from "@cashfreepayments/cashfree-js";
import {
  INTERNSHIP_DOMAINS,
  PRICING_TIERS,
  computeEndDate,
  formatReadableDate,
  generateOfferLetterId,
  getDomainBySlug,
  getTierById,
} from "@/lib/catalog";
import { createEnrollment } from "@/lib/dataService";
import { getStoredReferralCode, normalizeReferralCode } from "@/lib/referral";
import { useAuth } from "@/context/AuthContext";
import { DurationOption, Enrollment, TierId } from "@/lib/types";
import { BRAND } from "@/config/brand";

const DEFAULT_DURATION: DurationOption = "1 Month";

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

function normalizeIndianPhone(raw: string): string | null {
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

function saveEnrollmentBackup(enrollment: Enrollment) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      `niradhi_enrollment_${enrollment.id}`,
      JSON.stringify(enrollment)
    );
    window.localStorage.setItem("niradhi_last_enrollment_id", enrollment.id);
  } catch {
    // ignore storage errors
  }
}

function RegisterFormContent() {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const processingRef = useRef(false);

  const initialDomain = searchParams.get("domain") || INTERNSHIP_DOMAINS[0].slug;
  const rawTier = searchParams.get("tier") as TierId | null;
  const isDemoQuery = searchParams.get("demo") === "1" || rawTier === "demo";
  const initialTier: TierId = isDemoQuery ? "demo" : rawTier || "project";

  const [studentName, setStudentName] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [phone, setPhone] = useState<string | null>(null);
  const [college, setCollege] = useState<string | null>(null);
  const [degree, setDegree] = useState<string | null>(null);
  const [semester, setSemester] = useState("Semester 5 / 6");
  const [referralCode, setReferralCode] = useState<string>("");
  const [referralAutoApplied, setReferralAutoApplied] = useState(false);
  const [domainSlug, setDomainSlug] = useState(
    getDomainBySlug(initialDomain)?.slug ?? INTERNSHIP_DOMAINS[0].slug
  );
  const [tierId, setTierId] = useState<TierId>(
    initialTier === "demo" || PRICING_TIERS.some((t) => t.id === initialTier)
      ? initialTier
      : "project"
  );
  const duration: DurationOption = DEFAULT_DURATION;
  const [startDate, setStartDate] = useState("");

  useEffect(() => {
    const id = setTimeout(() => {
      setStartDate((prev) => prev || new Date().toISOString().slice(0, 10));
      const fromUrl = normalizeReferralCode(searchParams.get("ref"));
      const detected = fromUrl || getStoredReferralCode();
      if (detected) {
        setReferralCode((prev) => prev || detected);
        setReferralAutoApplied(true);
      }
    }, 0);
    return () => clearTimeout(id);
  }, [searchParams]);

  const nameValue = studentName ?? user?.name ?? "";
  const emailValue = email ?? user?.email ?? "";
  const phoneValue = phone ?? user?.phone ?? "";
  const collegeValue = college ?? user?.college ?? "";
  const degreeValue = degree ?? user?.degree ?? "B.Tech / B.E.";

  const [submitting, setSubmitting] = useState(false);
  const [statusNote, setStatusNote] = useState("");
  const [error, setError] = useState("");
  const [lastEnrollment, setLastEnrollment] = useState<Enrollment | null>(null);

  const selectedDomain = useMemo(
    () => getDomainBySlug(domainSlug) ?? INTERNSHIP_DOMAINS[0],
    [domainSlug]
  );
  const selectedTier = useMemo(() => getTierById(tierId), [tierId]);
  const endDate = useMemo(() => computeEndDate(startDate, duration), [startDate, duration]);
  const discountPercent =
    selectedTier.originalPrice > selectedTier.price
      ? Math.round(
          ((selectedTier.originalPrice - selectedTier.price) / selectedTier.originalPrice) * 100
        )
      : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (processingRef.current) return;

    setError("");
    setStatusNote("");

    const cleanName = nameValue.trim();
    const cleanEmail = emailValue.trim().toLowerCase();
    const cleanCollege = collegeValue.trim();
    const validPhone = normalizeIndianPhone(phoneValue);

    if (cleanName.length < 2) {
      setError("Please enter your full name as it should appear on your Offer Letter & Certificate.");
      return;
    }
    if (!isValidEmail(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!validPhone) {
      setError("Please enter a valid 10-digit Indian mobile number (starting with 6–9).");
      return;
    }
    if (cleanCollege.length < 2) {
      setError("Please enter your college or university name.");
      return;
    }

    processingRef.current = true;
    setSubmitting(true);

    try {
      setStatusNote("Saving your registration details...");
      const now = new Date().toISOString();
      const capstone =
        selectedDomain.projects[selectedDomain.projects.length - 1]?.title ||
        `${selectedDomain.shortTitle} Capstone Project`;

      const cleanRef = normalizeReferralCode(referralCode);

      // Reuse enrollment record if retrying same details to avoid duplicate rows
      const canReuse =
        lastEnrollment &&
        lastEnrollment.email === cleanEmail &&
        lastEnrollment.domainSlug === selectedDomain.slug &&
        lastEnrollment.tierId === selectedTier.id &&
        lastEnrollment.studentName === cleanName &&
        (lastEnrollment.referralCode || "") === cleanRef;

      const enrollment: Enrollment = canReuse
        ? { ...lastEnrollment, phone: `+91 ${validPhone}`, updatedAt: now }
        : {
            id: `ENR-${Date.now().toString(36).toUpperCase()}`,
            ...(user?.uid ? { userId: user.uid } : {}),
            studentName: cleanName,
            email: cleanEmail,
            phone: `+91 ${validPhone}`,
            college: cleanCollege,
            degree: degreeValue.trim(),
            semester: semester.trim(),
            domainSlug: selectedDomain.slug,
            domainTitle: selectedDomain.title,
            tierId: selectedTier.id,
            tierName: selectedTier.name,
            duration,
            priceQuoted: selectedTier.price,
            startDate,
            endDate,
            status: "pending",
            paymentStatus: "pending",
            paymentNote: `Awaiting Cashfree payment of ₹${selectedTier.price}`,
            offerLetterId: generateOfferLetterId(),
            assignedProjectTitle: capstone,
            ...(cleanRef ? { referralCode: cleanRef } : {}),
            createdAt: now,
            updatedAt: now,
          };

      if (!canReuse) {
        await createEnrollment(enrollment);
        setLastEnrollment(enrollment);
      }
      saveEnrollmentBackup(enrollment);

      setStatusNote("Creating secure Cashfree checkout session...");
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enrollmentId: enrollment.id,
          tierId: selectedTier.id,
          domainSlug: selectedDomain.slug,
          customerName: enrollment.studentName,
          customerEmail: enrollment.email,
          customerPhone: validPhone,
          ...(cleanRef ? { referralCode: cleanRef } : {}),
        }),
      });

      const orderData = await orderRes.json().catch(() => null);

      if (!orderRes.ok || !orderData?.payment_session_id) {
        throw new Error(
          orderData?.error || "Could not initiate Cashfree payment. Please try again."
        );
      }

      // Update local backup with the latest Cashfree order ID before redirecting
      saveEnrollmentBackup({
        ...enrollment,
        cashfreeOrderId: orderData.order_id,
      });

      setStatusNote("Opening secure Cashfree payment gateway...");
      const mode = orderData.env === "production" ? "production" : "sandbox";
      const cashfree = await load({ mode });

      if (!cashfree) {
        throw new Error(
          "Could not load Cashfree checkout. Please disable ad-blockers or try another browser."
        );
      }

      await cashfree.checkout({
        paymentSessionId: orderData.payment_session_id,
        redirectTarget: "_self",
      });
    } catch (err) {
      setStatusNote("");
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while starting payment. Please try again."
      );
      processingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 py-6 sm:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Instant Registration • No Account Required
          </div>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Register for Your {BRAND.name} Internship
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Complete your details, pay securely via Cashfree (UPI, Cards, NetBanking), and
            instantly receive your verified payment receipt &amp; Offer Letter.
          </p>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12 items-start">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-8 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs"
          >
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
              >
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
                  1. Student Details
                </h2>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Full Name *</label>
                <input
                  required
                  autoComplete="name"
                  value={nameValue}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Email Address *</label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={emailValue}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@college.edu"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Mobile / WhatsApp Number *
                </label>
                <input
                  type="tel"
                  required
                  autoComplete="tel"
                  value={phoneValue}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  College / University *
                </label>
                <input
                  required
                  value={collegeValue}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="e.g. ABC Institute of Technology"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Degree / Branch</label>
                <input
                  value={degreeValue}
                  onChange={(e) => setDegree(e.target.value)}
                  placeholder="B.Tech CSE / BCA / MCA"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Current Year / Semester
                </label>
                <input
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  placeholder="Semester 5 / 6"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:bg-white"
                />
              </div>
              <div className="sm:col-span-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Referral Code <span className="font-normal text-slate-400">(Optional)</span>
                  </label>
                  {referralAutoApplied && referralCode && (
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                      Referral applied: {normalizeReferralCode(referralCode)}
                    </span>
                  )}
                </div>
                <input
                  value={referralCode}
                  onChange={(e) => {
                    setReferralCode(e.target.value.toUpperCase());
                    setReferralAutoApplied(false);
                  }}
                  placeholder="Enter employee or ambassador code (e.g. VIKASH)"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono uppercase outline-none transition focus:border-indigo-500 focus:bg-white"
                />
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
                2. Internship Track &amp; Start Date
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Software Domain *
                  </label>
                  <select
                    value={domainSlug}
                    onChange={(e) => setDomainSlug(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium outline-none transition focus:border-indigo-500 focus:bg-white"
                  >
                    {INTERNSHIP_DOMAINS.map((d) => (
                      <option key={d.slug} value={d.slug}>
                        {d.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Preferred Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
                3. Select Package Tier
              </h2>
              <div className="grid gap-3 sm:grid-cols-3">
                {PRICING_TIERS.map((tier) => {
                  const active = tierId === tier.id;
                  return (
                    <button
                      type="button"
                      key={tier.id}
                      onClick={() => setTierId(tier.id)}
                      className={`relative rounded-xl border p-4 text-left transition ${
                        active
                          ? "border-2 border-indigo-600 bg-indigo-50/60 shadow-sm"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      {tier.badge && (
                        <span className="absolute -top-2.5 right-3 inline-flex items-center gap-0.5 rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white">
                          <Sparkles className="h-2.5 w-2.5" />
                          {tier.badge}
                        </span>
                      )}
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900">{tier.name}</span>
                      </div>
                      <div className="mt-1.5 flex items-baseline gap-1.5">
                        <span className="text-lg font-extrabold text-indigo-700">₹{tier.price}</span>
                        <span className="text-[11px] text-slate-400 line-through">
                          ₹{tier.originalPrice}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-500 leading-snug">
                        {tier.id === "certificate"
                          ? "Certificate + Project"
                          : tier.id === "project"
                          ? "₹499 + Resume + Mock Interview"
                          : "₹999 + VOD + Industry Reach"}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-amber-300 bg-amber-50 px-4 py-2.5 text-xs">
                <span className="font-medium text-amber-800">
                  {tierId === "demo"
                    ? "₹1 Demo Test Order active — tests live Cashfree checkout & double verification."
                    : "Testing the payment gateway? Try a real ₹1 demo order."}
                </span>
                <button
                  type="button"
                  onClick={() => setTierId(tierId === "demo" ? "project" : "demo")}
                  className={`rounded-lg px-3 py-1 text-[11px] font-bold transition cursor-pointer ${
                    tierId === "demo"
                      ? "bg-amber-600 text-white hover:bg-amber-700"
                      : "border border-amber-400 bg-white text-amber-800 hover:bg-amber-100"
                  }`}
                >
                  {tierId === "demo" ? "Switch back to ₹999" : "Use ₹1 Demo Order"}
                </button>
              </div>
            </div>

            <div className="space-y-3 pt-1">
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-md shadow-indigo-200/70 hover:bg-indigo-700 transition disabled:opacity-60 cursor-pointer"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Lock className="h-4 w-4" />
                )}
                {submitting
                  ? statusNote || "Processing..."
                  : `Pay ₹${selectedTier.price} Securely`}
              </button>

              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <CreditCard className="h-3.5 w-3.5 text-slate-400" />
                  UPI, Cards, NetBanking &amp; Wallets
                </span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  Powered by Cashfree Payments
                </span>
              </div>
            </div>
          </form>

          {/* Summary Sidebar */}
          <aside className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Order Summary
              </h3>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                {discountPercent}% OFF
              </span>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Domain</span>
                <span className="text-right font-bold text-slate-900">
                  {selectedDomain.shortTitle}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Package</span>
                <span className="text-right font-bold text-indigo-700">{selectedTier.name}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Duration</span>
                <span className="font-semibold text-slate-800">{duration}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Start Date</span>
                <span className="font-medium text-slate-800">{formatReadableDate(startDate)}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Est. End Date</span>
                <span className="font-medium text-slate-800">{formatReadableDate(endDate)}</span>
              </div>
            </div>

            <ul className="space-y-2 border-t border-slate-100 pt-4">
              {selectedTier.features.slice(0, 4).map((feat) => (
                <li key={feat} className="flex items-start gap-2 text-xs text-slate-600">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <div className="border-t border-slate-100 pt-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Standard Fee</span>
                <span className="line-through">₹{selectedTier.originalPrice}</span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-bold text-slate-900">Total Payable</span>
                <span className="text-2xl font-extrabold text-slate-900">
                  ₹{selectedTier.price}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                One-time fee in INR • No hidden charges
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-[11px] text-slate-600 space-y-1">
              <p className="font-bold text-slate-800 flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Double-Verified Checkout
              </p>
              <p className="leading-relaxed">
                Every payment is independently verified against both your Cashfree order and bank
                transaction record before confirming your seat.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
        </div>
      }
    >
      <RegisterFormContent />
    </Suspense>
  );
}
