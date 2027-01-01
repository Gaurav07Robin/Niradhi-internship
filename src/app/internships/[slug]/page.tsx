import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  FolderGit2,
  Users,
  Video,
} from "lucide-react";
import { INTERNSHIP_DOMAINS, PRICING_TIERS, getDomainBySlug } from "@/lib/catalog";
import { DomainIcon } from "@/components/DomainIcon";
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
      { "@type": "ListItem", position: 2, name: "Internships", item: `${BRAND.websiteUrl}/internships` },
      { "@type": "ListItem", position: 3, name: domain.title, item: `${BRAND.websiteUrl}/internships/${domain.slug}` },
    ],
  };

  return (
    <div className="bg-slate-50 py-5 sm:py-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
          <Link href="/" className="hover:text-indigo-600">Home</Link>
          <span>/</span>
          <Link href="/internships" className="hover:text-indigo-600">Internships</Link>
          <span>/</span>
          <span className="font-semibold text-slate-700">{domain.shortTitle}</span>
        </nav>
        <Link
          href="/internships"
          className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to all domains
        </Link>

        {/* Compact 2-Column Layout */}
        <div className="mt-4 grid gap-6 lg:grid-cols-12 items-start">
          {/* Main Content */}
          <div className="lg:col-span-8 space-y-5">
            {/* Compact Header Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-start gap-3">
                <DomainIcon name={domain.iconName} accentColor={domain.accentColor} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600">
                      {domain.category}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                      {domain.level}
                    </span>
                    {domain.badge && (
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">
                        {domain.badge}
                      </span>
                    )}
                  </div>
                  <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                    {domain.title}
                  </h1>
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {domain.description}
              </p>

              <div className="mt-3.5 flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-medium text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-indigo-600" />
                  {domain.durations.join(" / ")}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Video className="h-3.5 w-3.5 text-indigo-600" />
                  {domain.liveSessionsCount} live sessions
                </span>
                <span className="inline-flex items-center gap-1">
                  <FolderGit2 className="h-3.5 w-3.5 text-indigo-600" />
                  {domain.projects.length} projects
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-indigo-600" />
                  {domain.enrolledCount}+ enrolled
                </span>
              </div>

              {/* Inline compact skills strip (replaces bulky sidebar cards) */}
              <div className="mt-3.5 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
                {domain.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Projects */}
            <section>
              <h2 className="text-base font-extrabold text-slate-900">
                Hands-On Projects
              </h2>
              <div className="mt-2.5 grid gap-3 sm:grid-cols-3">
                {domain.projects.map((proj, idx) => (
                  <div
                    key={proj.title}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
                        Project 0{idx + 1}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          proj.difficulty === "Capstone"
                            ? "bg-indigo-100 text-indigo-800"
                            : proj.difficulty === "Core"
                            ? "bg-blue-50 text-blue-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {proj.difficulty}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-sm font-bold text-slate-900 leading-snug">
                      {proj.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {proj.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Syllabus */}
            <section>
              <h2 className="text-base font-extrabold text-slate-900">
                Learning Roadmap
              </h2>
              <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                {domain.syllabus.map((mod) => (
                  <div
                    key={mod.week}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-white">
                        {mod.week}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 leading-snug">
                        {mod.title}
                      </h3>
                    </div>
                    <ul className="mt-2.5 space-y-1">
                      {mod.topics.map((topic) => (
                        <li key={topic} className="flex items-start gap-1.5 text-xs text-slate-600">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" />
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Slim Sticky Registration Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-20 rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
              Quick Registration
            </p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">
              From ₹{PRICING_TIERS[0].price}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Choose your tier &amp; cohort dates on the next step.
            </p>

            <ul className="mt-4 space-y-2 text-xs text-slate-700 border-t border-slate-100 pt-3.5">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                Official Offer Letter PDF
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                Live classes &amp; mentor doubt support
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                QR-verifiable Completion Certificate
              </li>
              <li className="flex items-center gap-2">
                <Award className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                Optional Report Kit &amp; LOR
              </li>
            </ul>

            <Link
              href={`/register?domain=${domain.slug}`}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 transition"
            >
              Apply for This Track
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/pricing"
              className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 py-2 text-center text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
            >
              Compare Package Tiers
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
