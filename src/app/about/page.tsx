import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Award, Code2, ShieldCheck, Users } from "lucide-react";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: "About PaidInternship — Practical Virtual Software Internships",
  description:
    "Learn how PaidInternship (an initiative of Zypbyte Pvt. Ltd.) helps college students build real software projects with mentorship, mock interviews, and QR-verified certificates.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="bg-slate-50 py-8 sm:py-10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-3xl">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Bridging College Learning &amp; Real Software Engineering
          </h1>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600">
            {BRAND.name} is owned and operated by <strong>{BRAND.ownerName}</strong> ({BRAND.legalName}).
            We started {BRAND.name} because too many virtual internships hand students a PDF
            problem statement with zero teaching, zero code reviews, and unverifiable certificates.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Code2,
              title: "Project-First Curriculum",
              desc: "Every cohort centers on shipping practical, GitHub-hosted software projects you can actually demo in interviews and viva exams.",
            },
            {
              icon: Users,
              title: "Accessible Live Mentorship",
              desc: "Weekly live classes, recorded replays, WhatsApp/Discord doubt-clearing, and real engineering feedback on your code.",
            },
            {
              icon: ShieldCheck,
              title: "Verifiable Credentials",
              desc: "Every Offer Letter and Completion Certificate carries a unique reference ID and scannable QR code backed by our public verification portal.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-base font-bold text-slate-900">{item.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="rounded-3xl bg-slate-900 p-8 sm:p-10 text-white flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <Award className="h-4 w-4" />
              Company Transparency
            </div>
            <h2 className="mt-2 text-2xl font-extrabold">{BRAND.legalName}</h2>
            <p className="mt-2 max-w-xl text-sm text-slate-300">
              {BRAND.name} is operated by {BRAND.legalName} with a focus on hands-on project
              mentorship, transparent pricing, and verifiable digital credentials for students
              across India.
            </p>
          </div>
          <Link
            href="/register"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-500 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-400 transition"
          >
            Join Next Cohort <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
