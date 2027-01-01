import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  FolderGit2,
  Users,
  Video,
} from "lucide-react";
import { INTERNSHIP_DOMAINS, PRICING_TIERS, getDomainBySlug } from "@/lib/catalog";
import { DomainIcon } from "@/components/DomainIcon";
import { DomainEnrollCard } from "@/components/DomainEnrollCard";
import { BRAND } from "@/config/brand";

export function generateStaticParams() {
  return INTERNSHIP_DOMAINS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const domain = getDomainBySlug(slug);
  if (!domain) return {};

  const title = `${domain.title} Virtual Internship with Certificate`;
  const description = `${domain.summary} Build ${domain.projects.length} real-world projects, get an official offer letter & QR-verifiable certificate starting at ₹499.`;

  return {
    title,
    description,
    keywords: [
      `${domain.title.toLowerCase()} internship`,
      `${domain.shortTitle.toLowerCase()} virtual internship`,
      `${domain.shortTitle.toLowerCase()} internship with certificate`,
      ...domain.skills.map((s) => `${s.toLowerCase()} internship`),
      "online internship india",
    ],
    alternates: { canonical: `/internships/${domain.slug}` },
    openGraph: {
      title: `${title} | ${BRAND.name}`,
      description,
      url: `${BRAND.websiteUrl}/internships/${domain.slug}`,
      type: "website",
    },
  };
}

export default async function DomainDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const domain = getDomainBySlug(slug);
  if (!domain) notFound();

  const courseSchema = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: `${domain.title} Virtual Internship`,
    description: domain.description,
    provider: {
      "@type": "Organization",
      name: BRAND.name,
      sameAs: BRAND.websiteUrl,
    },
    offers: PRICING_TIERS.map((tier) => ({
      "@type": "Offer",
      category: tier.name,
      price: tier.price,
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: `${BRAND.websiteUrl}/register?domain=${domain.slug}&tier=${tier.id}`,
    })),
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "online",
      courseWorkload: "PT10H",
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: BRAND.websiteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Internships",
        item: `${BRAND.websiteUrl}/internships`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: domain.title,
        item: `${BRAND.websiteUrl}/internships/${domain.slug}`,
      },
    ],
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Clean Spacious Hero Band */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500"
            >
              <Link href="/" className="hover:text-indigo-600 transition">
                Home
              </Link>
              <span>/</span>
              <Link href="/internships" className="hover:text-indigo-600 transition">
                Internships
              </Link>
              <span>/</span>
              <span className="font-semibold text-slate-700">{domain.shortTitle}</span>
            </nav>

            <Link
              href="/internships"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Tracks
            </Link>
          </div>

          <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-start">
            <DomainIcon name={domain.iconName} accentColor={domain.accentColor} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-slate-100 px-3 py-0.5 text-[11px] font-semibold text-slate-600">
                  {domain.category}
                </span>
                <span className="rounded-full bg-emerald-50 px-3 py-0.5 text-[11px] font-semibold text-emerald-700">
                  {domain.level}
                </span>
                {domain.badge && (
                  <span className="rounded-full bg-indigo-50 px-3 py-0.5 text-[11px] font-bold text-indigo-700">
                    {domain.badge}
                  </span>
                )}
              </div>

              <h1 className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                {domain.title}
              </h1>
              <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-slate-600">
                {domain.description}
              </p>

              {/* Minimal inline stats */}
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-indigo-600" />
                  {domain.durations.join(" · ")}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Video className="h-4 w-4 text-indigo-600" />
                  {domain.liveSessionsCount} Live Sessions
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FolderGit2 className="h-4 w-4 text-indigo-600" />
                  {domain.projects.length} Guided Projects
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-indigo-600" />
                  {domain.enrolledCount}+ Enrolled
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Sticky Registration */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Left Column */}
          <div className="lg:col-span-8 space-y-10">
            {/* Projects Showcase */}
            <section>
              <div className="flex items-end justify-between gap-2 mb-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                    What You&apos;ll Build
                  </p>
                  <h2 className="mt-0.5 text-xl font-extrabold text-slate-900">
                    Hands-On Projects
                  </h2>
                </div>
                <span className="text-xs font-medium text-slate-500">
                  {domain.projects.length} portfolio-ready builds
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {domain.projects.map((proj, idx) => (
                  <article
                    key={proj.title}
                    className="group relative flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-slate-400 group-hover:text-indigo-600 transition">
                        0{idx + 1}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          proj.difficulty === "Capstone"
                            ? "bg-indigo-50 text-indigo-700"
                            : proj.difficulty === "Core"
                            ? "bg-blue-50 text-blue-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {proj.difficulty}
                      </span>
                    </div>
                    <h3 className="mt-3 text-sm font-bold text-slate-900 leading-snug">
                      {proj.title}
                    </h3>
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-600">
                      {proj.description}
                    </p>
                  </article>
                ))}
              </div>
            </section>

            {/* Learning Roadmap */}
            <section>
              <div className="mb-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                  Week by Week
                </p>
                <h2 className="mt-0.5 text-xl font-extrabold text-slate-900">
                  Learning Roadmap
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {domain.syllabus.map((mod) => (
                  <div
                    key={mod.week}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                        {mod.week}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 leading-snug">
                        {mod.title}
                      </h3>
                    </div>
                    <ul className="mt-3.5 space-y-2 border-t border-slate-100 pt-3">
                      {mod.topics.map((topic) => (
                        <li
                          key={topic}
                          className="flex items-start gap-2 text-xs text-slate-600"
                        >
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" />
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* Skills & Tools */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Skills Covered
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {domain.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Tools &amp; Stack
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {domain.tools.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-lg border border-indigo-100 bg-indigo-50/70 px-2.5 py-1 text-xs font-medium text-indigo-700"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Interactive Plan Card */}
          <div className="lg:col-span-4">
            <DomainEnrollCard domainSlug={domain.slug} />
          </div>
        </div>
      </div>
    </div>
  );
}
