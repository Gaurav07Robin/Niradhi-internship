"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, Loader2, LogIn } from "lucide-react";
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
import { useAuth } from "@/context/AuthContext";
import { DurationOption, Enrollment, TierId } from "@/lib/types";
import { BRAND } from "@/config/brand";

const DEFAULT_DURATION: DurationOption = "1 Month";

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();

  const initialDomain = searchParams.get("domain") || INTERNSHIP_DOMAINS[0].slug;
  const initialTier = (searchParams.get("tier") as TierId) || "project";

  const [studentName, setStudentName] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [phone, setPhone] = useState<string | null>(null);
  const [college, setCollege] = useState<string | null>(null);
  const [degree, setDegree] = useState<string | null>(null);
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

  const nameValue = studentName ?? user?.name ?? "";
  const emailValue = email ?? user?.email ?? "";
  const phoneValue = phone ?? user?.phone ?? "";
  const collegeValue = college ?? user?.college ?? "";
  const degreeValue = degree ?? user?.degree ?? "B.Tech / B.E.";

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const selectedDomain = useMemo(
    () => getDomainBySlug(domainSlug) ?? INTERNSHIP_DOMAINS[0],
    [domainSlug]
  );
  const selectedTier = useMemo(() => getTierById(tierId), [tierId]);
  const endDate = useMemo(() => computeEndDate(startDate, duration), [startDate, duration]);

  const redirectToLogin = () => {
    const nextPath = `/register?domain=${encodeURIComponent(domainSlug)}&tier=${encodeURIComponent(tierId)}`;
    router.push(`/login?next=${encodeURIComponent(nextPath)}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!user) {
      redirectToLogin();
      return;
    }

    if (!nameValue.trim() || !emailValue.trim() || !phoneValue.trim() || !collegeValue.trim()) {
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
        userId: user.uid,
        studentName: nameValue.trim(),
        email: emailValue.trim().toLowerCase(),
        phone: phoneValue.trim(),
        college: collegeValue.trim(),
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
        paymentNote: `Payment pending — team will share confirmation details (₹${selectedTier.price})`,
        offerLetterId: generateOfferLetterId(),
        assignedProjectTitle: capstone,
        createdAt: now,
        updatedAt: now,
      };

      await createEnrollment(enrollment);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save registration.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 py-6 sm:py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Register for Your {BRAND.name} Cohort
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Select your track and package. Once submitted, view your registration details and
            download your Offer Letter from your dashboard.
          </p>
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
                  value={nameValue}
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
                  value={emailValue}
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
                  value={phoneValue}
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
                  value={collegeValue}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="e.g. ABC Institute of Technology"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Degree / Branch</label>
                <input
                  value={degreeValue}
                  onChange={(e) => setDegree(e.target.value)}
                  placeholder="B.Tech CSE / BCA / MCA"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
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
                  <label className="block text-xs font-semibold text-slate-700">
                    Software Domain *
                  </label>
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
                  <label className="block text-xs font-semibold text-slate-700">
                    Preferred Start Date
                  </label>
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
            </div>

            {!authLoading && !user ? (
              <div className="space-y-2.5">
                <p className="text-xs text-slate-500">
                  Please log in or sign up to complete registration and view your registered
                  details.
                </p>
                <button
                  type="button"
                  onClick={redirectToLogin}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 transition"
                >
                  <LogIn className="h-4 w-4" />
                  Login to Complete Registration
                </button>
              </div>
            ) : (
              <button
                type="submit"
                disabled={submitting || authLoading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 transition disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                Submit &amp; View Registered Details
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </form>

          {/* Summary Sidebar */}
          <aside className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5 sticky top-24">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Application Summary
            </h3>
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
              <p className="mt-2 text-xs text-slate-500">
                No online payment required now. Our team will reach out via email or WhatsApp to
                confirm onboarding.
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
