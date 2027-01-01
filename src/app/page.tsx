import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Code2,
  FileText,
  MessageSquareCode,
  QrCode,
  ShieldCheck,
  Users,
  Video,
} from "lucide-react";
import {
  FAQS,
  INTERNSHIP_DOMAINS,
  PRICING_TIERS,
  SAMPLE_CERTIFICATES,
  TESTIMONIALS,
} from "@/lib/catalog";
import { BRAND } from "@/config/brand";
import { DomainIcon } from "@/components/DomainIcon";
import { PricingCards } from "@/components/PricingCards";
import { CertificatePreview } from "@/components/CertificatePreview";

export const metadata: Metadata = {
  title: `${BRAND.name} — Virtual Software Internships in India with Verified Certificates`,
  description:
    "Affordable virtual software internships starting at ₹499. Build real-world projects, get official offer letters, QR-verified certificates, resume reviews, mock interviews, video on demand, and industry expert access.",
  alternates: {
    canonical: "/",
  },
};

const STEPS = [
  {
    num: "01",
    title: "Pick Your Software Track",
    desc: `Choose from ${INTERNSHIP_DOMAINS.length}+ software engineering, AI, data, cloud, and QA domains with 15-day to 3-month durations.`,
    icon: BookOpen,
  },
  {
    num: "02",
    title: "Receive Your Offer Letter",
    desc: "Get registered instantly and download your official PaidInternship PDF Offer Letter from your student dashboard.",
    icon: FileText,
  },
  {
    num: "03",
    title: "Learn, Build & Get Reviewed",
    desc: "Attend live classes, ask doubts in WhatsApp/Discord, ship real GitHub projects, and receive mentor feedback.",
    icon: Code2,
  },
  {
    num: "04",
    title: "Earn QR-Verified Certificate",
    desc: "Submit your completed project to receive a tamper-proof certificate with a public verification URL & QR code.",
    icon: QrCode,
  },
];

const MENTORSHIP_FEATURES = [
  {
    icon: Video,
    title: "Live Weekly Classes",
    desc: "Interactive architecture walkthroughs, coding sessions, and project kickoff workshops.",
  },
  {
    icon: BookOpen,
    title: "Recorded Session Library",
    desc: "Revisit concepts anytime around college lectures, exams, or lab schedules.",
  },
  {
    icon: MessageSquareCode,
    title: "WhatsApp & Discord Support",
    desc: "Direct mentor doubt-clearing channels so you never stay stuck on a bug for days.",
  },
  {
    icon: Users,
    title: "1-on-1 Project Reviews",
    desc: "Practical code quality, README, GitHub portfolio, and deployment feedback before grading.",
  },
];

export default function HomePage() {
  const featuredDomains = INTERNSHIP_DOMAINS.slice(0, 6);
  const sampleCert = SAMPLE_CERTIFICATES[0];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  const courseListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${BRAND.name} Software Internship Programs`,
    itemListElement: INTERNSHIP_DOMAINS.map((domain, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      url: `${BRAND.websiteUrl}/internships/${domain.slug}`,
      name: domain.title,
    })),
  };

  const offerSchema = {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: `${BRAND.name} Internship Pricing`,
    itemListElement: PRICING_TIERS.map((tier) => ({
      "@type": "Offer",
      name: tier.name,
      price: tier.price,
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: `${BRAND.websiteUrl}/register?tier=${tier.id}`,
    })),
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseListSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(offerSchema) }}
      />
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white bg-grid-pattern">
        <div className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-indigo-100/70 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-80 w-80 rounded-full bg-emerald-100/50 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-12 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl leading-[1.1]">
              Real Software Internships.{" "}
              <span className="bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
                Guided by Live Mentors.
              </span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm text-slate-600 sm:text-base leading-relaxed">
              Project-based virtual software internships for students across India — with real
              projects, official offer letters, QR-verifiable certificates, resume reviews, mock
              interviews, and industry expert reach starting at <strong>₹499</strong>.
            </p>

            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/register"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-indigo-200 hover:bg-indigo-700 transition sm:w-auto"
              >
                Apply for Internship
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/internships"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-800 hover:bg-slate-50 transition sm:w-auto"
              >
                Explore {INTERNSHIP_DOMAINS.length} Software Tracks
              </Link>
            </div>
          </div>

          {/* Highlight Stats Bar */}
          <div className="mx-auto mt-8 grid max-w-4xl grid-cols-2 gap-4 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm sm:grid-cols-4">
            <div className="text-center">
              <p className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {INTERNSHIP_DOMAINS.length}+
              </p>
              <p className="mt-1 text-xs font-medium text-slate-500">Software Domains</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {INTERNSHIP_DOMAINS.length * 3}+
              </p>
              <p className="mt-1 text-xs font-medium text-slate-500">Guided Real Projects</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-extrabold text-slate-900 sm:text-3xl">4</p>
              <p className="mt-1 text-xs font-medium text-slate-500">Flexible Durations</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-extrabold text-indigo-600 sm:text-3xl">100%</p>
              <p className="mt-1 text-xs font-medium text-slate-500">Online Verification</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            How {BRAND.name} Internships Work
          </h2>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-indigo-200 hover:shadow-md transition"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-2xl font-extrabold text-slate-200">
                    {step.num}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-bold text-slate-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Software Domains */}
      <section className="border-y border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Featured Internship Domains
              </h2>
            </div>
            <Link
              href="/internships"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 hover:text-indigo-700"
            >
              View all {INTERNSHIP_DOMAINS.length} domains
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredDomains.map((domain) => (
              <Link
                key={domain.slug}
                href={`/internships/${domain.slug}`}
                className="group flex flex-col rounded-2xl border border-slate-200 bg-slate-50/50 p-6 hover:border-indigo-300 hover:bg-white hover:shadow-lg transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <DomainIcon name={domain.iconName} accentColor={domain.accentColor} />
                  {domain.badge && (
                    <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700">
                      {domain.badge}
                    </span>
                  )}
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition">
                  {domain.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                  {domain.summary}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {domain.skills.slice(0, 4).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-slate-200/70 pt-4 text-xs font-semibold text-slate-500">
                  <span>{domain.level}</span>
                  <span className="inline-flex items-center gap-1 text-indigo-600">
                    Syllabus &amp; Projects <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Mentorship & Teaching */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-slate-900 px-6 py-14 sm:px-12 lg:grid lg:grid-cols-12 lg:gap-12 items-center text-white">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-300 border border-indigo-400/30">
              <Award className="h-3.5 w-3.5" />
              What Makes Us Different
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              We Actually Teach &amp; Review Your Code
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
              Most low-cost portals send a task PDF and vanish. {BRAND.name} combines live
              weekly teaching, recorded replays, active doubt support, and real project
              reviews so you genuinely learn how software gets built.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/register?tier=project"
                className="rounded-xl bg-indigo-500 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-400 transition"
              >
                Join Mentorship Track
              </Link>
              <Link
                href="/about"
                className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-200 hover:bg-slate-800 transition"
              >
                Our Teaching Approach
              </Link>
            </div>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:col-span-7 lg:mt-0">
            {MENTORSHIP_FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-800 bg-slate-800/60 p-5"
                >
                  <Icon className="h-6 w-6 text-indigo-400" />
                  <h3 className="mt-3 text-base font-bold text-white">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing Tiers Preview */}
      <section className="border-t border-slate-200 bg-slate-50 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Choose Your Internship Package
            </h2>
          </div>
          <div className="mt-8">
            <PricingCards />
          </div>
        </div>
      </section>

      {/* Live Certificate Preview & Verification */}
      <section className="border-t border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-8">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Tamper-Proof QR Certificates
            </h2>
          </div>

          <CertificatePreview certificate={sampleCert} />

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href={`/verify/${sampleCert.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700 transition"
            >
              <ShieldCheck className="h-4 w-4" />
              Test Live Verification ({sampleCert.id})
            </Link>
            <Link
              href="/verify"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              Open Verification Portal
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-slate-200 bg-slate-50 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Built for Learners &amp; Future Engineers
            </h2>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <p className="flex-1 text-sm leading-relaxed text-slate-700">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="mt-6 border-t border-slate-100 pt-4">
                  <p className="text-sm font-bold text-slate-900">{t.name}</p>
                  <p className="text-xs text-slate-500">
                    {t.college} • <span className="text-indigo-600 font-medium">{t.domain}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="mt-7 space-y-3">
            {FAQS.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-xl border border-slate-200 bg-slate-50/70 px-5 py-4 open:bg-white open:shadow-sm transition"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-slate-900">
                  <span>{faq.question}</span>
                  <span className="text-indigo-600 text-lg font-normal group-open:rotate-45 transition-transform">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-indigo-600 py-12 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Ready to Ship Your Next Portfolio Project?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-indigo-100">
            Register in under 2 minutes. Pick your software track, lock your cohort dates, and get your Offer Letter ready for college submission.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-bold text-indigo-700 shadow-sm hover:bg-indigo-50 transition sm:w-auto"
            >
              Register Now — Zero Online Charge
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex w-full items-center justify-center rounded-xl border border-indigo-400 px-7 py-3.5 text-sm font-semibold text-white hover:bg-indigo-500 transition sm:w-auto"
            >
              Talk to Our Team
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
