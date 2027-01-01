import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
  description:
    "Understand PaidInternship's transparent refund, cancellation, and free batch transfer policy for software internship programs.",
  alternates: { canonical: "/refund" },
};

export default function RefundPage() {
  return (
    <div className="bg-slate-50 py-8">
      <article className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-xs space-y-6 text-sm leading-relaxed text-slate-600">
        <header className="border-b border-slate-100 pb-4">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Refund &amp; Cancellation Policy
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            {BRAND.fullLegalLine} • Last updated: December 2026
          </p>
        </header>

        <p>
          We want every student to have a transparent and fair experience with{" "}
          <strong>{BRAND.name}</strong>. All internship packages are priced in Indian Rupees (INR, ₹)
          and processed securely via Cashfree Payments.
        </p>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">1. Eligibility for Refunds &amp; Cancellations</h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>Full Refund (100%):</strong> Eligible if you cancel before your Offer Letter is issued or before the cohort start date (whichever is earlier).</li>
            <li><strong>Duplicate / Accidental Payment:</strong> 100% refunded to the original payment method upon verification.</li>
            <li><strong>Batch Transfer / Domain Switch:</strong> Free one-time switch to another software track or upcoming batch within 7 days of enrollment.</li>
            <li><strong>After Delivery of Digital Assets:</strong> Once Offer Letters, project reports, live class access, or Completion Certificates have been delivered, fees are generally non-refundable, except in verified technical failure cases.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">2. How to Request a Refund</h2>
          <p>
            Email{" "}
            <a href={`mailto:${BRAND.email}`} className="font-semibold text-indigo-600 hover:underline">
              {BRAND.email}
            </a>{" "}
            with your <strong>Registration ID</strong>, registered email address, and reason for
            cancellation. Approved refunds are processed back to the original payment source
            within <strong>5–7 business days</strong>.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">3. Need Help?</h2>
          <p>
            If you have any questions about cancellations or batch transfers, reach out anytime via
            our{" "}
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
