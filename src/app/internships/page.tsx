"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Users, Video } from "lucide-react";
import { INTERNSHIP_DOMAINS } from "@/lib/catalog";
import { DomainIcon } from "@/components/DomainIcon";

const CATEGORIES = [
  "All",
  "Web Development",
  "Data & AI",
  "Backend & Cloud",
  "Mobile & App",
  "Security & QA",
  "Design",
] as const;

export default function InternshipsPage() {
  const [category, setCategory] = useState<string>("All");

  const filtered = useMemo(() => {
    return INTERNSHIP_DOMAINS.filter(
      (d) => category === "All" || d.category === category
    );
  }, [category]);

  return (
    <div className="bg-slate-50 py-6 sm:py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Explore {INTERNSHIP_DOMAINS.length} Software Internship Domains
          </h1>
        </div>

        {/* Category Filters */}
        <div className="mt-4 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                category === cat
                  ? "bg-slate-900 text-white shadow-xs"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}

        {filtered.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-sm font-semibold text-slate-700">
              No internship tracks found in this category.
            </p>
            <button
              onClick={() => setCategory("All")}
              className="mt-3 text-sm font-bold text-indigo-600 hover:underline"
            >
              Show all domains
            </button>
          </div>
        ) : (
          <div className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((domain) => (
              <div
                key={domain.slug}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-indigo-300 hover:shadow-md transition"
              >
                <div className="flex items-start justify-between gap-2">
                  <DomainIcon name={domain.iconName} accentColor={domain.accentColor} />
                  <div className="flex flex-col items-end gap-1">
                    {domain.badge && (
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">
                        {domain.badge}
                      </span>
                    )}
                    <span className="text-[11px] font-medium text-slate-400">
                      {domain.category}
                    </span>
                  </div>
                </div>

                <h2 className="mt-4 text-lg font-bold text-slate-900">{domain.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                  {domain.summary}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {domain.skills.slice(0, 5).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2 border-y border-slate-100 py-3 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    {domain.durations.length} options
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Video className="h-3.5 w-3.5 text-slate-400" />
                    {domain.liveSessionsCount} live
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-slate-400" />
                    {domain.enrolledCount}+
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-2.5">
                  <Link
                    href={`/internships/${domain.slug}`}
                    className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-center text-xs font-bold text-slate-800 hover:bg-slate-50 transition"
                  >
                    View Syllabus
                  </Link>
                  <Link
                    href={`/register?domain=${domain.slug}`}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 transition"
                  >
                    Apply <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
