"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Loader2,
  XCircle,
} from "lucide-react";
import { getEnrollmentById, updateEnrollment } from "@/lib/dataService";
import { downloadOfferLetterPdf } from "@/lib/pdfGenerator";
import { Enrollment } from "@/lib/types";
import { OfferLetterPreview } from "@/components/OfferLetterPreview";

type PaymentState = "loading" | "paid" | "pending" | "failed" | "error";

function PaymentStatusContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id") || "";
  const enrollmentId = searchParams.get("enrollment_id") || "";

  const [state, setState] = useState<PaymentState>("loading");
  const [message, setMessage] = useState("");
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    let active = true;

    async function verify() {
      if (!orderId) {
        if (active) {
          setState("error");
          setMessage("Missing Cashfree order ID.");
        }
        return;
      }

      try {
        const res = await fetch(
          `/api/payments/verify-order?order_id=${encodeURIComponent(orderId)}`
        );
        const data = await res.json();

        if (!res.ok) {
          if (active) {
            setState("error");
            setMessage(data?.error || "Could not verify payment status.");
          }
          return;
        }

        const status = String(data.order_status || "").toUpperCase();
        if (enrollmentId) {
          try {
            if (status === "PAID") {
              await updateEnrollment(enrollmentId, {
                paymentStatus: "paid",
                status: "approved",
                cashfreeOrderId: orderId,
                paidAt: new Date().toISOString(),
                paymentNote: `Paid ₹${data.order_amount} via Cashfree (Order: ${orderId})`,
              });
            } else if (status === "EXPIRED" || status === "TERMINATED") {
              await updateEnrollment(enrollmentId, {
                paymentStatus: "failed",
                cashfreeOrderId: orderId,
                paymentNote: `Cashfree order ${status.toLowerCase()} (Order: ${orderId})`,
              });
            }
            const enr = await getEnrollmentById(enrollmentId);
            if (active && enr) setEnrollment(enr);
          } catch {
            // Firestore rules may restrict anonymous update; display verified payment status regardless
          }
        }

        if (!active) return;
        if (status === "PAID") {
          setState("paid");
          setMessage(`Payment of ₹${data.order_amount} confirmed!`);
        } else if (status === "ACTIVE") {
          setState("pending");
          setMessage("Payment is still processing. Please wait a moment and refresh.");
        } else {
          setState("failed");
          setMessage(`Payment status: ${status || "Not completed"}.`);
        }
      } catch (err) {
        if (active) {
          setState("error");
          setMessage(err instanceof Error ? err.message : "Network error while verifying payment.");
        }
      }
    }

    void verify();
    return () => {
      active = false;
    };
  }, [orderId, enrollmentId]);

  const handleDownload = async () => {
    if (!enrollment) return;
    setDownloading(true);
    try {
      await downloadOfferLetterPdf(enrollment);
    } finally {
      setDownloading(false);
    }
  };

  if (state === "loading") {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
        <p className="text-sm font-medium text-slate-600">Verifying your Cashfree payment...</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 py-10">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          {state === "paid" ? (
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
          ) : state === "pending" ? (
            <AlertTriangle className="mx-auto h-14 w-14 text-amber-500" />
          ) : (
            <XCircle className="mx-auto h-14 w-14 text-rose-500" />
          )}

          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
            {state === "paid"
              ? "Payment Successful!"
              : state === "pending"
              ? "Payment Processing"
              : "Payment Not Completed"}
          </h1>
          <p className="mt-2 text-sm text-slate-600">{message}</p>
          {orderId && (
            <p className="mt-1 font-mono text-xs text-slate-400">Order ID: {orderId}</p>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {state === "paid" && enrollment && (
              <button
                onClick={handleDownload}
                disabled={downloading}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 transition disabled:opacity-60"
              >
                {downloading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                Download Offer Letter (PDF)
              </button>
            )}
            <Link
              href="/dashboard"
              className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50 transition"
            >
              Open Student Dashboard
            </Link>
            {state !== "paid" && (
              <Link
                href="/register"
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 transition"
              >
                Try Again
              </Link>
            )}
          </div>
        </div>

        {state === "paid" && enrollment && (
          <div>
            <h2 className="mb-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">
              Your Offer Letter
            </h2>
            <OfferLetterPreview enrollment={enrollment} />
          </div>
        )}
      </div>
    </div>
  );
}

export default function PaymentStatusPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[55vh] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
        </div>
      }
    >
      <PaymentStatusContent />
    </Suspense>
  );
}
