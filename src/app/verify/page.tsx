"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { QrCode, Search, ShieldCheck } from "lucide-react";
import { SAMPLE_CERTIFICATES } from "@/lib/catalog";
import { BRAND } from "@/config/brand";

export default function VerifyIndexPage() {
  const router = useRouter();
  const [certId, setCertId] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = certId.trim().toUpperCase();
    if (!trimmed) return;
    router.push(`/verify/${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="bg-slate-50 py-8 sm:py-10">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Certificate Verification Portal
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Verify any {BRAND.name} internship certificate using its unique Certificate ID or QR code.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3"
        >
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
            Enter Certificate ID
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={certId}
                onChange={(e) => setCertId(e.target.value)}
                placeholder="e.g. NRD-2026-DEMO01"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-3 pl-10 pr-4 font-mono text-sm uppercase tracking-wider text-slate-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-emerald-600 px-7 py-3 text-sm font-bold text-white hover:bg-emerald-700 transition"
            >
              Verify Now
            </button>
          </div>
          <p className="flex items-center gap-1.5 text-xs text-slate-500">
            <QrCode className="h-4 w-4 text-slate-400" />
            Every issued PDF certificate also embeds a scannable QR code that opens this page directly.
          </p>
        </form>

        {/* Demo IDs */}
        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Try Sample Verification IDs
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {SAMPLE_CERTIFICATES.map((cert) => (
              <Link
                key={cert.id}
                href={`/verify/${cert.id}`}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 hover:border-emerald-300 hover:bg-emerald-50/40 transition"
              >
                <p className="font-mono text-xs font-bold text-emerald-700">{cert.id}</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{cert.studentName}</p>
                <p className="text-xs text-slate-500">{cert.domainTitle}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
