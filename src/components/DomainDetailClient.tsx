"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  FolderGit2,
  ShieldCheck,
} from "lucide-react";
import {
  INTERNSHIP_DOMAINS,
  PRICING_TIERS,
  computeEndDate,
  formatReadableDate,
} from "@/lib/catalog";
import { InternshipDomain, TierId } from "@/lib/types";
import { DomainIcon } from "@/components/DomainIcon";
import { usePreferences } from "@/context/PreferencesContext";

const TIER_ADDITIONS: Record<TierId, { label: string; extras: string[] }> = {
  certificate: {
    label: "Core Track",
    extras: [
      "This complete internship track & all 3 projects",
      "Official Offer Letter (PDF) & QR Certificate",
      "GitHub portfolio & README guidelines",
      "WhatsApp & Discord community support",
    ],
  },
  project: {
    label: "Everything in ₹499 +",
    extras: [
      "ATS-friendly Resume Review & Building",
      "1-on-1 Mock Technical & HR Interview",
      "Detailed interview feedback & action plan",
      "Project & GitHub profile review",
    ],
  },
  comprehensive: {
    label: "Everything in ₹999 +",
    extras: [
      "Video on Demand — Full Recorded Library",
      "Industry People Reach — Expert & Mentor Connect",
      "Signed Letter of Recommendation (LOR)",
      "Priority support & referral readiness",
    ],
  },
};

export function DomainDetailClient({ domain }: { domain: InternshipDomain }) {
  const router = useRouter();
  const { t } = usePreferences();
  const [selectedTierId, setSelectedTierId] = useState<TierId>("project");
  const [startDate, setStartDate] = useState("");

  useEffect(() => {
    const id = setTimeout(() => {
      setStartDate((prev) => prev || new Date().toISOString().slice(0, 10));
    }, 0);
    return () => clearTimeout(id);
  }, []);

  const activeTier = useMemo(
    () => PRICING_TIERS.find((tier) => tier.id === selectedTierId) ?? PRICING_TIERS[1],
    [selectedTierId]
  );

  const endDate = useMemo(
    () => (startDate ? computeEndDate(startDate, "1 Month") : ""),
    [startDate]
  );

  const discountPct = Math.round(
    ((activeTier.originalPrice - activeTier.price) / activeTier.originalPrice) * 100
  );

  const registerHref = `/register?domain=${encodeURIComponent(
    domain.slug
  )}&tier=${encodeURIComponent(activeTier.id)}${
    startDate ? `&start=${encodeURIComponent(startDate)}` : ""
  }`;

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Compact, Balanced Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500"
            >
              <Link href="/" className="hover:text-indigo-600 transition">
                {t("Home", "होम")}
              </Link>
              <span>/</span>
              <Link href="/internships" className="hover:text-indigo-600 transition">
                {t("Internships", "इंटर्नशिप")}
              </Link>
              <span>/</span>
              <select
                aria-label={t("Switch internship track", "इंटर्नशिप ट्रैक बदलें")}
                value={domain.slug}
                onChange={(e) => router.push(`/internships/${e.target.value}`)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-semibold text-slate-800 outline-none hover:border-indigo-300 focus:border-indigo-500 cursor-pointer"
              >
                {INTERNSHIP_DOMAINS.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.shortTitle}
                  </option>
                ))}
              </select>
            </nav>

            <Link
              href="/internships"
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-indigo-600 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t("All Tracks", "सभी ट्रैक")}
            </Link>
          </div>

          <div className="mt-4 flex flex-col gap-3.5 sm:flex-row sm:items-center">
            <DomainIcon name={domain.iconName} accentColor={domain.accentColor} size="md" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                  {domain.category}
                </span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  {domain.level}
                </span>
              </div>

              <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl leading-tight">
                {domain.title}
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
                {domain.description}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-semibold text-slate-700">
                <span className="inline-flex items-center gap-1.5">
                  <FolderGit2 className="h-3.5 w-3.5 text-indigo-600" />
                  {domain.projects.length} {t("Projects Included", "प्रोजेक्ट शामिल")}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  {t("QR-Verified Certificate", "QR वेरिफाइड सर्टिफिकेट")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Sticky Selector */}
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Left Column */}
          <div className="lg:col-span-8 space-y-8">
            {/* 1. Core Track Projects (3 Sub-Projects forming 1 Main Project) */}
            <section>
              <div className="flex flex-wrap items-end justify-between gap-2 mb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                    {t("1 Main Project · 3 Sub-Projects", "1 मुख्य प्रोजेक्ट · 3 सब-प्रोजेक्ट")}
                  </p>
                  <h2 className="mt-0.5 text-xl font-extrabold text-slate-900">
                    {t("Projects You Will Build", "आप जो प्रोजेक्ट बनाएंगे")}
                  </h2>
                </div>
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
                  {t("3 Projects Included", "3 प्रोजेक्ट शामिल")}
                </span>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
                <div className="grid gap-3.5 sm:grid-cols-3">
                  {domain.projects.map((proj, idx) => (
                    <article
                      key={proj.title}
                      className="relative flex flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-indigo-300 hover:bg-white"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-extrabold text-indigo-600">
                          {idx === 0 ? "Part 01" : idx === 1 ? "Part 02" : "Part 03"}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            proj.difficulty === "Capstone"
                              ? "bg-indigo-100 text-indigo-700"
                              : proj.difficulty === "Core"
                              ? "bg-blue-50 text-blue-700"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {proj.difficulty}
                        </span>
                      </div>
                      <h3 className="mt-2.5 text-sm font-bold text-slate-900 leading-snug">
                        {proj.title}
                      </h3>
                      <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-600">
                        {proj.description}
                      </p>
                    </article>
                  ))}
                </div>
                <p className="text-xs text-slate-500 border-t border-slate-100 pt-3">
                  {t(
                    "All 3 sub-projects build step-by-step into one complete, portfolio-ready capstone project.",
                    "ये तीनों सब-प्रोजेक्ट चरण-दर-चरण मिलकर एक पूरा पोर्टफोलियो प्रोजेक्ट बनाते हैं।"
                  )}
                </p>
              </div>
            </section>

            {/* 2. Clear, Legible Learning Roadmap */}
            <section>
              <div className="mb-5">
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  {t("Curriculum Roadmap", "कोर्स रोडमैप")}
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
                  {t("What You Will Learn", "आप क्या सीखेंगे")}
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {domain.syllabus.map((mod) => (
                  <div
                    key={mod.week}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span className="shrink-0 rounded-lg bg-slate-900 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
                        {mod.week}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 leading-snug">
                        {mod.title}
                      </h3>
                    </div>
                    <ul className="mt-4 space-y-2.5 border-t border-slate-100 pt-4">
                      {mod.topics.map((topic) => (
                        <li
                          key={topic}
                          className="flex items-start gap-2.5 text-sm text-slate-700 leading-snug"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* 3. Skills & Tools */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                    {t("Skills Covered", "मुख्य स्किल्स")}
                  </h3>
                  <div className="mt-3.5 flex flex-wrap gap-2">
                    {domain.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-800"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                    {t("Tools & Stack", "टूल्स और टेक स्टैक")}
                  </h3>
                  <div className="mt-3.5 flex flex-wrap gap-2">
                    {domain.tools.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-700"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Sticky Right Registration Card */}
          <aside className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-md lg:sticky lg:top-24 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                {t("Summer Enrollment", "समर रजिस्ट्रेशन")}
              </span>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                {discountPct}% OFF
              </span>
            </div>

            {/* Plan Toggle */}
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-2">
                {t("1. Select Package", "1. प्लान चुनें")}
              </p>
              <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
                {PRICING_TIERS.map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setSelectedTierId(tier.id)}
                    className={`rounded-lg py-2 text-center text-sm font-bold transition cursor-pointer ${
                      tier.id === selectedTierId
                        ? "bg-white text-indigo-700 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    ₹{tier.price}
                  </button>
                ))}
              </div>
            </div>

            {/* Start Date */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-indigo-600" />
                  {t("Preferred Start Date", "शुरू होने की तारीख")}
                </span>
              </div>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-900 outline-none focus:border-indigo-500"
              />
              {startDate && endDate && (
                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/80">
                  <span className="text-slate-500">{t("Est. End Date:", "समाप्ति तारीख:")}</span>
                  <span className="font-bold text-slate-900">{formatReadableDate(endDate)}</span>
                </div>
              )}
            </div>

            {/* Price & Perks */}
            <div className="border-t border-slate-100 pt-4">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-900">
                  ₹{activeTier.price}
                </span>
                <span className="text-sm text-slate-400 line-through">
                  ₹{activeTier.originalPrice}
                </span>
              </div>
              <p className="mt-1 text-sm font-bold text-slate-800">{activeTier.name}</p>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                {TIER_ADDITIONS[activeTier.id].label}
              </p>
              <ul className="mt-2.5 space-y-2 text-sm text-slate-700">
                {TIER_ADDITIONS[activeTier.id].extras.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={registerHref}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-md hover:bg-indigo-700 transition"
            >
              {t(`Enroll for ₹${activeTier.price}`, `₹${activeTier.price} में आवेदन करें`)}
              <ArrowRight className="h-4 w-4" />
            </Link>

            <p className="text-center text-xs text-slate-500">
              {t("No login required · Secured by Cashfree", "लॉगिन ज़रूरी नहीं · Cashfree सुरक्षित")}
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
