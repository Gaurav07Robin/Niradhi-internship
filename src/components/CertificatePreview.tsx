"use client";

import React, { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { BRAND } from "@/config/brand";
import { CertificateRecord } from "@/lib/types";
import { formatReadableDate } from "@/lib/catalog";
import { generateQrDataUrl, getVerificationUrl } from "@/lib/pdfGenerator";

export function CertificatePreview({ certificate }: { certificate: CertificateRecord }) {
  const [qrUrl, setQrUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    generateQrDataUrl(getVerificationUrl(certificate.id))
      .then((url) => {
        if (active) setQrUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [certificate.id]);

  return (
    <div className="print-light relative mx-auto w-full max-w-3xl overflow-hidden rounded-xl border-4 border-slate-900 bg-[#f9fafd] shadow-2xl print:shadow-none">
      <div className="m-2 border border-indigo-600/70 bg-white/70">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 px-6 py-3.5 text-white border-b-4 border-indigo-600">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500 text-sm font-bold text-white">
              N
            </span>
            <span className="text-lg font-bold tracking-wider uppercase">{BRAND.name}</span>
          </div>
          <span className="text-[11px] text-slate-300">
            {BRAND.cin ? `${BRAND.legalName} (CIN: ${BRAND.cin})` : BRAND.legalName}
          </span>
        </div>

        {/* Body */}
        <div className="px-6 py-8 sm:px-12 sm:py-10 text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-indigo-600">
            Verified Virtual Software Internship
          </p>
          <h3 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-slate-900">
            Certificate of Completion
          </h3>
          <div className="mx-auto mt-3 h-0.5 w-24 bg-indigo-600" />

          <p className="mt-6 text-sm text-slate-500">This is to certify that</p>
          <p className="mt-2 font-serif text-2xl sm:text-3xl font-bold italic text-slate-900 border-b border-slate-200 inline-block px-8 pb-1.5">
            {certificate.studentName}
          </p>
          <p className="mt-2 text-xs text-slate-500">{certificate.college}</p>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-slate-600">
            has successfully completed the{" "}
            <strong className="text-slate-900">{certificate.duration}</strong> internship program in{" "}
            <strong className="text-slate-900">{certificate.domainTitle}</strong> under the{" "}
            <span className="font-medium text-slate-800">{certificate.tierName}</span> from{" "}
            <strong className="text-slate-900">{formatReadableDate(certificate.startDate)}</strong> to{" "}
            <strong className="text-slate-900">{formatReadableDate(certificate.endDate)}</strong>,
            delivering the project:
          </p>

          <div className="mx-auto mt-4 inline-flex flex-wrap items-center justify-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-5 py-2 text-sm font-semibold text-indigo-900">
            <span>&ldquo;{certificate.projectTitle}&rdquo;</span>
            <span className="text-indigo-300">•</span>
            <span>Grade: {certificate.grade}</span>
          </div>

          {/* Bottom Row */}
          <div className="mt-9 flex flex-col items-center justify-between gap-6 border-t border-slate-100 pt-6 sm:flex-row">
            <div className="flex items-center gap-3 text-left">
              {qrUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrUrl}
                  alt={`QR Code for ${certificate.id}`}
                  className="h-16 w-16 rounded-md border border-slate-200 bg-white p-1"
                />
              ) : (
                <div className="h-16 w-16 rounded-md border border-slate-200 bg-slate-100" />
              )}
              <div className="text-[11px] leading-relaxed text-slate-500">
                <p className="font-bold uppercase tracking-wide text-slate-900">Scan to Verify</p>
                <p className="font-mono font-medium text-indigo-700">{certificate.id}</p>
                <p>Issued: {formatReadableDate(certificate.issueDate)}</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-[11px] font-semibold text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
              {certificate.status === "valid" ? "Verified Credential" : "Revoked"}
            </div>

            <div className="text-center">
              <p className="font-serif text-xl italic text-slate-800">{BRAND.name}</p>
              <div className="mx-auto my-1 h-px w-36 bg-slate-900" />
              <p className="text-xs font-bold text-slate-900">{BRAND.signatoryName}</p>
              <p className="text-[10px] text-slate-500">{BRAND.signatoryTitle}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
