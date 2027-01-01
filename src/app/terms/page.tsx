import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Read the Terms of Service for Niradhi virtual software internships, certificates, pricing, and student code of conduct.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="bg-slate-50 py-8">
      <article className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-xs space-y-6 text-sm leading-relaxed text-slate-600">
        <header className="border-b border-slate-100 pb-4">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Terms of Service</h1>
          <p className="mt-1 text-xs text-slate-400">
            {BRAND.fullLegalLine} • Last updated: December 2026
          </p>
        </header>

        <p>
          Welcome to <strong>{BRAND.name}</strong>. By accessing our website, registering for an
          internship track, attending live sessions, or submitting project deliverables, you agree
          to be bound by these Terms of Service. If you do not agree, please do not use the platform.
        </p>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">1. Eligibility &amp; Registration</h2>
          <p>
            Our programs are designed for students, recent graduates, and self-learners. You must
            provide accurate, complete details (name, email address, phone number, and college/degree)
            during registration because these details appear verbatim on your Offer Letter and
            Completion Certificate.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">2. Nature of the Internship Program</h2>
          <p>
            {BRAND.name} provides structured, virtual, project-based educational internships that
            combine hands-on software projects, recorded/live mentorship sessions, and project
            reviews. Enrollment in a program does not constitute a full-time employment offer,
            payroll relationship, or guaranteed job placement.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">3. Code of Conduct &amp; Academic Integrity</h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Submit original code and project work. Direct plagiarism of another intern&apos;s repository may result in rejection or revocation of certification.</li>
            <li>Communicate respectfully with mentors and peers across live classes, WhatsApp, Discord, and email.</li>
            <li>Do not record, redistribute, or resell paid session recordings, project reports, or proprietary course kits without written permission.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">4. Offer Letters, Certificates &amp; Verification</h2>
          <p>
            Official Offer Letters are generated upon registration. Completion Certificates are
            issued only after required project deliverables are submitted and reviewed. Each
            certificate includes a unique ID and QR code linked to our public verification portal.
            {BRAND.name} reserves the right to revoke any certificate obtained through fraud,
            identity misrepresentation, or forgery.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">5. Pricing &amp; Payments</h2>
          <p>
            All internship packages and services are priced in Indian Rupees (INR, ₹). After
            registering on the platform, our team shares onboarding and payment confirmation
            details via your registered email or WhatsApp. Applicable taxes, if any, are
            communicated clearly before payment confirmation.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">6. Intellectual Property</h2>
          <p>
            You retain ownership of the original code you write for your portfolio projects.
            {BRAND.name} retains all rights to its platform design, brand name, logos, curriculum
            materials, templates, and certificate designs.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">7. Limitation of Liability</h2>
          <p>
            {BRAND.name} provides educational resources on an &ldquo;as-is&rdquo; basis. To the
            maximum extent permitted by applicable law in India, {BRAND.legalName} shall not be
            liable for indirect, incidental, or consequential damages arising from your use of the
            platform or reliance on third-party tools and links.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">8. Changes &amp; Contact</h2>
          <p>
            We may update these Terms as our platform evolves. Continued use after updates
            constitutes acceptance. For questions, email{" "}
            <a href={`mailto:${BRAND.email}`} className="font-semibold text-indigo-600 hover:underline">
              {BRAND.email}
            </a>{" "}
            or visit our{" "}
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
