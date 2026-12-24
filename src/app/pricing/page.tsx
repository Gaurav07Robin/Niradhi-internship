import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { PricingCards } from "@/components/PricingCards";
import { FAQS } from "@/lib/catalog";

const MATRIX_ROWS: { label: string; values: [boolean | string, boolean | string, boolean | string] }[] = [
  { label: "Official Internship Offer Letter (PDF)", values: [true, true, true] },
  { label: "Curated Project Brief & Task Checklist", values: [true, true, true] },
  { label: "QR-Verifiable Completion Certificate", values: [true, true, true] },
  { label: "Public Verification Link for Colleges", values: [true, true, true] },
  { label: "WhatsApp / Discord Community Access", values: [true, true, true] },
  { label: "Live Weekly Teaching Classes", values: [false, true, true] },
  { label: "Recorded Session Library", values: [false, true, true] },
  { label: "1-on-1 Code & Project Review", values: [false, true, true] },
  { label: "Dual Certificate (Training + Internship)", values: [false, true, true] },
  { label: "Editable Project Report (Word/PDF)", values: [false, false, true] },
  { label: "College Viva Slide Deck Kit", values: [false, false, true] },
  { label: "Signed Letter of Recommendation (LOR)", values: [false, false, true] },
  { label: "Resume & GitHub Portfolio Review", values: [false, false, true] },
];

export default function PricingPage() {
  return (
    <div className="bg-slate-50 py-6 sm:py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Simple, Student-Friendly Pricing
          </h1>
        </div>

        <div className="mt-7">
          <PricingCards />
        </div>

        {/* Comparison Matrix */}
        <section className="mt-12">
          <h2 className="text-center text-2xl font-extrabold text-slate-900">
            Full Deliverable Comparison
          </h2>
          <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-6 py-4 font-bold text-slate-900">Included Deliverable</th>
                  <th className="px-4 py-4 text-center font-bold text-slate-900">Starter (₹249)</th>
                  <th className="px-4 py-4 text-center font-bold text-indigo-700 bg-indigo-50/70">
                    Project + Mentorship (₹499)
                  </th>
                  <th className="px-4 py-4 text-center font-bold text-slate-900">Complete Kit (₹799)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {MATRIX_ROWS.map((row) => (
                  <tr key={row.label} className="hover:bg-slate-50/60">
                    <td className="px-6 py-3.5 font-medium text-slate-700">{row.label}</td>
                    {row.values.map((val, i) => (
                      <td
                        key={i}
                        className={`px-4 py-3.5 text-center ${i === 1 ? "bg-indigo-50/30" : ""}`}
                      >
                        {val === true ? (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                          </span>
                        ) : val === false ? (
                          <Minus className="mx-auto h-4 w-4 text-slate-300" />
                        ) : (
                          <span className="text-xs font-semibold text-slate-700">{val}</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-8 text-center">
            <Link
              href="/register"
              className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-8 py-3.5 text-sm font-bold text-white hover:bg-indigo-700 transition"
            >
              Proceed to Internship Registration
            </Link>
          </div>
        </section>

        {/* Mini FAQ */}
        <section className="mx-auto mt-12 max-w-3xl">
          <h2 className="text-center text-2xl font-extrabold text-slate-900">
            Registration &amp; Pricing FAQs
          </h2>
          <div className="mt-8 space-y-3">
            {FAQS.slice(0, 4).map((faq) => (
              <details
                key={faq.question}
                className="rounded-xl border border-slate-200 bg-white px-5 py-4"
              >
                <summary className="cursor-pointer text-sm font-bold text-slate-900">
                  {faq.question}
                </summary>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
