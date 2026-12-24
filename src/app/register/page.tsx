"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  CreditCard,
  Download,
  ExternalLink,
  Loader2,
  ShieldCheck,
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
import { downloadOfferLetterPdf } from "@/lib/pdfGenerator";
import { useAuth } from "@/context/AuthContext";
import { DurationOption, Enrollment, TierId } from "@/lib/types";
import { BRAND } from "@/config/brand";
import { OfferLetterPreview } from "@/components/OfferLetterPreview";

const DEFAULT_DURATION: DurationOption = "1 Month";

function RegisterFormContent() {
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const initialDomain = searchParams.get("domain") || INTERNSHIP_DOMAINS[0].slug;
  const initialTier = (searchParams.get("tier") as TierId) || "project";

  const [studentName, setStudentName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [college, setCollege] = useState(user?.college || "");
  const [degree, setDegree] = useState(user?.degree || "B.Tech / B.E.");
  const [semester, setSemester] = useState("Semester 5 / 6");
  const [domainSlug, setDomainSlug] = useState(
    getDomainBySlug(initialDomain)?.slug ?? INTERNSHIP_DOMAINS[0].slug
  );
  const [tierId, setTierId] = useState<TierId>(
    PRICING_TIERS.some((t) => t.id === initialTier) ? initialTier : "project"
  );
  const duration: DurationOption = DEFAULT_DURATION;
  const [startDate, setStartDate] = useState("");

  useEffect(() => {
    const id = setTimeout(() => {
      setStartDate((prev) => prev || new Date().toISOString().slice(0, 10));
    }, 0);
    return () => clearTimeout(id);
  }, []);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [paymentNoteBanner, setPaymentNoteBanner] = useState("");
  const [confirmed, setConfirmed] = useState<Enrollment | null>(null);
  const [downloading, setDownloading] = useState(false);

  const selectedDomain = useMemo(
    () => getDomainBySlug(domainSlug) ?? INTERNSHIP_DOMAINS[0],
    [domainSlug]
  );
  const selectedTier = useMemo(() => getTierById(tierId), [tierId]);
  const endDate = useMemo(() => computeEndDate(startDate, duration), [startDate, duration]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!studentName.trim() || !email.trim() || !phone.trim() || !college.trim()) {
      setError("Please fill in your name, email, phone number, and college.");
      return;
    }

    setSubmitting(true);
    try {
      const now = new Date().toISOString();
      const capstone =
        selectedDomain.projects[selectedDomain.projects.length - 1]?.title ||
        `${selectedDomain.shortTitle} Capstone Project`;

      const enrollment: Enrollment = {
        id: `ENR-${Date.now().toString(36).toUpperCase()}`,
        ...(user?.uid ? { userId: user.uid } : {}),
        studentName: studentName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        college: college.trim(),
        degree: degree.trim(),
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
        createdAt: now,
        updatedAt: now,
      };

      await createEnrollment(enrollment);

      // Create Cashfree payment order server-side
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enrollmentId: enrollment.id,
          amount: selectedTier.price,
          customerName: enrollment.studentName,
          customerEmail: enrollment.email,
          customerPhone: enrollment.phone,
          domainTitle: enrollment.domainTitle,
          tierName: enrollment.tierName,
        }),
      });

      const orderData = await orderRes.json();

      if (orderRes.ok && orderData.payment_session_id) {
        const mode = orderData.env === "production" ? "production" : "sandbox";
        const cashfree = await load({ mode });
        if (!cashfree) {
          throw new Error("Could not load Cashfree checkout SDK.");
        }
        await cashfree.checkout({
          paymentSessionId: orderData.payment_session_id,
          redirectTarget: "_self",
        });
        return;
      }

      if (orderRes.status === 503 && orderData?.configured === false) {
        setPaymentNoteBanner(
          "Cashfree API keys aren't added to .env.local yet — your registration is saved and you can test the checkout once keys are added."
        );
        setConfirmed(enrollment);
        return;
      }

      throw new Error(orderData?.error || "Could not initiate Cashfree payment.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save registration.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadOfferLetter = async () => {
    if (!confirmed) return;
    setDownloading(true);
    try {
      await downloadOfferLetterPdf(confirmed);
    } finally {
      setDownloading(false);
    }
  };

  if (confirmed) {
    const waText = encodeURIComponent(
      `Hi ${BRAND.name}, I just registered for the ${confirmed.domainTitle} (${confirmed.duration} — ${confirmed.tierName}) internship. Registration ID: ${confirmed.id}, Name: ${confirmed.studentName}.`
    );

    return (
      <div className="bg-slate-50 py-8">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="mt-4 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Registration Submitted!
            </h1>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
              Your internship seat request has been saved with ID{" "}
              <span className="font-mono font-bold text-slate-900">{confirmed.id}</span>.
              {paymentNoteBanner ? ` ${paymentNoteBanner}` : " Our team will contact you to confirm onboarding."}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={handleDownloadOfferLetter}
                disabled={downloading}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700 transition disabled:opacity-60"
              >
                {downloading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                Download Offer Letter (PDF)
              </button>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 hover:bg-slate-50 transition"
              >
                Open Student Dashboard
              </Link>
              <a
                href={`https://wa.me/${BRAND.whatsappNumber}?text=${waText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700 transition"
              >
                Confirm on WhatsApp
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h2 className="mb-4 text-center text-sm font-bold uppercase tracking-wider text-slate-500">
              Offer Letter Preview
            </h2>
            <OfferLetterPreview enrollment={confirmed} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 py-6 sm:py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Register for Your {BRAND.name} Cohort
          </h1>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-12 items-start">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-8 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs"
          >
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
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
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Email Address *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@college.edu"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Phone / WhatsApp *
                </label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  College / University *
                </label>
                <input
                  required
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="e.g. ABC Institute of Technology"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Degree / Branch</label>
                <input
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  placeholder="B.Tech CSE / BCA / MCA"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Current Year / Semester</label>
                <input
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  placeholder="Semester 5 / 6"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
                2. Internship Track &amp; Duration
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Software Domain *</label>
                  <select
                    value={domainSlug}
                    onChange={(e) => setDomainSlug(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium outline-none focus:border-indigo-500 focus:bg-white"
                  >
                    {INTERNSHIP_DOMAINS.map((d) => (
                      <option key={d.slug} value={d.slug}>
                        {d.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Preferred Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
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
                      className={`rounded-xl border p-4 text-left transition ${
                        active
                          ? "border-2 border-indigo-600 bg-indigo-50/60"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900">{tier.name}</span>
                      </div>
                      <p className="mt-1 text-lg font-extrabold text-indigo-700">₹{tier.price}</p>
                      <p className="mt-1 text-[11px] text-slate-500">
                        {tier.includesLiveClasses ? "Includes live classes" : "Self-paced track"}
                        {tier.includesReportKit ? " + Report & LOR" : ""}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 transition disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CreditCard className="h-4 w-4" />
              )}
              Proceed to Pay ₹{selectedTier.price} via Cashfree
            </button>
          </form>

          {/* Summary Sidebar */}
          <aside className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5 sticky top-24">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Application Summary
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Domain</span>
                <span className="text-right font-bold text-slate-900">{selectedDomain.shortTitle}</span>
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

            <div className="border-t border-slate-100 pt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold text-slate-700">Package Fee</span>
                <div className="text-right">
                  <span className="mr-1.5 text-xs text-slate-400 line-through">
                    ₹{selectedTier.originalPrice}
                  </span>
                  <span className="text-2xl font-extrabold text-slate-900">
                    ₹{selectedTier.price}
                  </span>
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs font-bold text-emerald-700">
                <span>Secured by</span>
                <span>Cashfree Payments (UPI / Card / NetBanking)</span>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>Includes instant Offer Letter PDF and QR-verifiable Certificate on completion.</span>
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
