import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Learn how PaidInternship collects, protects, and uses student data for internship registrations, offer letters, and certificate verification.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="bg-slate-50 py-8">
      <article className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-xs space-y-6 text-sm leading-relaxed text-slate-600">
        <header className="border-b border-slate-100 pb-4">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Privacy Policy</h1>
          <p className="mt-1 text-xs text-slate-400">
            {BRAND.fullLegalLine} • Last updated: December 2026
          </p>
        </header>

        <p>
          {BRAND.name} (operated by {BRAND.legalName}) respects your privacy. This policy explains
          what personal data we collect, why we collect it, how we protect it, and your rights.
        </p>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">1. Information We Collect</h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>Account Information:</strong> Name, email address, and sign-in provider details when using Email/Password or Google Sign-In.</li>
            <li><strong>Registration Details:</strong> Phone/WhatsApp number, college/university, degree, semester, selected domain, and cohort dates.</li>
            <li><strong>Project Deliverables:</strong> GitHub repository URLs, live demo URLs, and submission notes you share for mentor review.</li>
            <li><strong>Support Inquiries:</strong> Name, email, phone, and messages submitted via our Contact form.</li>
            <li><strong>Basic Analytics:</strong> Anonymous usage metrics (via Firebase Analytics) to help us improve website speed and user experience.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">2. How We Use Your Information</h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>To create your student account, manage enrollments, and track project submissions.</li>
            <li>To generate downloadable PDF Offer Letters and QR-verifiable Completion Certificates.</li>
            <li>To power the public Certificate Verification Portal when an employer or college looks up a Certificate ID.</li>
            <li>To share live class links, mentorship feedback, and onboarding updates.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">3. Public Certificate Verification</h2>
          <p>
            When a certificate is issued, only limited verification fields—recipient name,
            college, domain, project title, duration, grade, issue date, and status—are displayed
            to anyone who enters that exact Certificate ID or scans its QR code. Your email and
            phone number are <strong>never</strong> shown publicly on the verification page.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">4. Data Storage &amp; Security</h2>
          <p>
            Authentication and records are hosted on <strong>Google Firebase</strong> (Firebase
            Authentication and Cloud Firestore) protected by role-based security rules. Only
            authorized administrators can manage enrollments, inquiries, and certificates. We do
            <strong> not</strong> sell or rent student personal data to advertisers or third parties.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">5. Data Retention &amp; Your Rights</h2>
          <p>
            You may request correction of typos on your profile/certificate or ask us to delete
            your account and inquiry records by emailing{" "}
            <a href={`mailto:${BRAND.email}`} className="font-semibold text-indigo-600 hover:underline">
              {BRAND.email}
            </a>
            . Note that issued certificate IDs required for academic verification may be retained
            in archived form unless you request revocation.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">6. Contact Us</h2>
          <p>
            For any privacy-related requests, reach out to{" "}
            <a href={`mailto:${BRAND.email}`} className="font-semibold text-indigo-600 hover:underline">
              {BRAND.email}
            </a>{" "}
            or submit a message on our{" "}
            <Link href="/contact" className="font-semibold text-indigo-600 hover:underline">
              Contact page
            </Link>
            .
          </p>
        </section>
      </article>
    </div>
  );
}
