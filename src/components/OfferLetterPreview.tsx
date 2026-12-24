import { BRAND } from "@/config/brand";
import { Enrollment } from "@/lib/types";
import { formatReadableDate } from "@/lib/catalog";

export function OfferLetterPreview({ enrollment }: { enrollment: Enrollment }) {
  return (
    <div className="mx-auto w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg print:shadow-none">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 px-6 py-5 text-white border-b-4 border-indigo-600">
        <div>
          <p className="text-xl font-bold tracking-tight">{BRAND.name}</p>
          <p className="text-xs text-slate-300">{BRAND.tagline}</p>
        </div>
        <div className="text-right text-[11px] text-slate-300">
          <p className="font-semibold text-white">{BRAND.legalName}</p>
          <p>{BRAND.cin ? `CIN: ${BRAND.cin}` : BRAND.legalStatus}</p>
          <p>{BRAND.email}</p>
        </div>
      </div>

      <div className="p-6 sm:p-8 text-sm text-slate-700 space-y-5">
        <div className="flex flex-wrap justify-between gap-2 text-xs font-medium text-slate-500">
          <span>Ref: {enrollment.offerLetterId}</span>
          <span>Date: {formatReadableDate(enrollment.createdAt)}</span>
        </div>

        <div className="text-center">
          <h3 className="text-lg font-bold tracking-wide text-slate-900 uppercase">
            Internship Offer Letter
          </h3>
          <div className="mx-auto mt-1.5 h-0.5 w-20 bg-indigo-600" />
        </div>

        <p>Dear <strong className="text-slate-900">{enrollment.studentName}</strong>,</p>
        <p className="leading-relaxed">
          We are pleased to offer you a Virtual Software Internship in{" "}
          <strong className="text-slate-900">{enrollment.domainTitle}</strong> at{" "}
          <strong className="text-slate-900">{BRAND.name}</strong> (an initiative of{" "}
          {BRAND.legalName}). Based on your registration, you have been selected to join our{" "}
          <strong className="text-slate-900">{enrollment.tierName}</strong> cohort.
        </p>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 grid gap-2 text-xs sm:grid-cols-2">
          <div>
            <span className="text-slate-500">Intern Name:</span>{" "}
            <strong className="text-slate-900">{enrollment.studentName}</strong>
          </div>
          <div>
            <span className="text-slate-500">College:</span>{" "}
            <strong className="text-slate-900">{enrollment.college || "—"}</strong>
          </div>
          <div>
            <span className="text-slate-500">Domain:</span>{" "}
            <strong className="text-slate-900">{enrollment.domainTitle}</strong>
          </div>
          <div>
            <span className="text-slate-500">Duration:</span>{" "}
            <strong className="text-slate-900">{enrollment.duration} (Remote)</strong>
          </div>
          <div>
            <span className="text-slate-500">Cohort Window:</span>{" "}
            <strong className="text-slate-900">
              {formatReadableDate(enrollment.startDate)} – {formatReadableDate(enrollment.endDate)}
            </strong>
          </div>
          <div className="sm:col-span-2">
            <span className="text-slate-500">Assigned Project:</span>{" "}
            <strong className="text-indigo-700">{enrollment.assignedProjectTitle}</strong>
          </div>
        </div>

        <ul className="list-disc pl-5 space-y-1.5 text-xs leading-relaxed text-slate-600">
          <li>Complete assigned milestones and submit your GitHub repo / demo link through the Student Dashboard.</li>
          <li>Participate in mentor reviews and live teaching sessions included with your track.</li>
          <li>Upon completion and review, receive a QR-verifiable Completion Certificate.</li>
        </ul>

        <div className="pt-4 border-t border-slate-100 flex items-end justify-between">
          <div>
            <p className="text-xs text-slate-500">Sincerely,</p>
            <p className="mt-1 font-serif text-xl italic text-slate-900">{BRAND.name}</p>
            <p className="text-xs font-bold text-slate-900">{BRAND.signatoryName}</p>
            <p className="text-[11px] text-slate-500">{BRAND.signatoryTitle}</p>
          </div>
          <p className="text-[10px] text-slate-400 text-right">{BRAND.location}</p>
        </div>
      </div>
    </div>
  );
}
