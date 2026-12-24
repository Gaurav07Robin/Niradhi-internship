"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
  Loader2,
  Printer,
  ShieldX,
} from "lucide-react";
import { getCertificateById } from "@/lib/dataService";
import { downloadCertificatePdf } from "@/lib/pdfGenerator";
import { CertificateRecord } from "@/lib/types";
import { formatReadableDate } from "@/lib/catalog";
import { CertificatePreview } from "@/components/CertificatePreview";

function VerifyResultContent() {
  const params = useParams<{ id: string }>();
  const rawId = decodeURIComponent(params.id || "").toUpperCase();

  const [cert, setCert] = useState<CertificateRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    let active = true;
    getCertificateById(rawId)
      .then((res) => {
        if (active) setCert(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [rawId]);

  const handleDownload = async () => {
    if (!cert) return;
    setDownloading(true);
    try {
      await downloadCertificatePdf(cert);
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="bg-slate-50 py-7">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-6">
        <Link
          href="/verify"
          className="no-print inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Check another Certificate ID
        </Link>

        {!cert ? (
          <div className="rounded-2xl border border-rose-200 bg-white p-10 text-center shadow-sm">
            <ShieldX className="mx-auto h-12 w-12 text-rose-500" />
            <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
              Certificate Not Found
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              No issued credential matches ID{" "}
              <span className="font-mono font-bold text-slate-900">{rawId}</span>. Please double-check
              the code or contact support if you believe this is an error.
            </p>
            <Link
              href="/verify"
              className="mt-6 inline-flex rounded-xl bg-slate-900 px-6 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
            >
              Try Again
            </Link>
          </div>
        ) : (
          <>
            <div
              className={`no-print rounded-2xl border p-6 shadow-sm flex flex-wrap items-center justify-between gap-4 ${
                cert.status === "valid"
                  ? "border-emerald-200 bg-emerald-50"
                  : "border-amber-200 bg-amber-50"
              }`}
            >
              <div className="flex items-start gap-3">
                {cert.status === "valid" ? (
                  <CheckCircle2 className="h-7 w-7 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="h-7 w-7 text-amber-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <h1 className="text-lg font-extrabold text-slate-900">
                    {cert.status === "valid"
                      ? "Authentic & Verified Credential"
                      : "Credential Revoked"}
                  </h1>
                  <p className="text-xs text-slate-700 mt-0.5">
                    ID: <span className="font-mono font-bold">{cert.id}</span> • Issued on{" "}
                    {formatReadableDate(cert.issueDate)} by {cert.issuedBy}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleDownload}
                  disabled={downloading}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 transition"
                >
                  {downloading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  Download PDF
                </button>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print
                </button>
              </div>
            </div>

            <CertificatePreview certificate={cert} />

            <div className="no-print rounded-2xl border border-slate-200 bg-white p-6 grid gap-4 sm:grid-cols-3 text-xs">
              <div>
                <p className="text-slate-500">Recipient</p>
                <p className="mt-0.5 font-bold text-slate-900">{cert.studentName}</p>
                <p className="text-slate-500">{cert.college}</p>
              </div>
              <div>
                <p className="text-slate-500">Track &amp; Duration</p>
                <p className="mt-0.5 font-bold text-slate-900">{cert.domainTitle}</p>
                <p className="text-slate-500">
                  {cert.duration} ({formatReadableDate(cert.startDate)} –{" "}
                  {formatReadableDate(cert.endDate)})
                </p>
              </div>
              <div>
                <p className="text-slate-500">Project &amp; Evaluation</p>
                <p className="mt-0.5 font-bold text-slate-900">{cert.projectTitle}</p>
                <p className="text-emerald-700 font-semibold">Grade: {cert.grade}</p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function VerifyResultPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
        </div>
      }
    >
      <VerifyResultContent />
    </Suspense>
  );
}
