"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Printer,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { load } from "@cashfreepayments/cashfree-js";
import { getEnrollmentById, updateEnrollment } from "@/lib/dataService";
import { downloadOfferLetterPdf } from "@/lib/pdfGenerator";
import { Enrollment } from "@/lib/types";
import { OfferLetterPreview } from "@/components/OfferLetterPreview";
import { BRAND } from "@/config/brand";
import { formatReadableDate } from "@/lib/catalog";

interface VerificationPayload {
  order_id: string;
  cf_order_id: string | null;
  cf_payment_id: string | null;
  bank_reference: string | null;
  verified_status:
    | "PAID"
    | "PENDING"
    | "USER_DROPPED"
    | "FAILED"
    | "EXPIRED"
    | "TERMINATED"
    | "MISMATCH";
  double_verified: boolean;
  raw_order_status: string;
  raw_payment_status: string | null;
  order_amount: number;
  payment_amount: number | null;
  order_currency: string;
  payment_method: string | null;
  payment_message: string | null;
  payment_time: string | null;
  enrollment_id: string | null;
  tier_id: string | null;
  tier_name: string | null;
  domain_title: string | null;
  referral_code: string | null;
  checks: {
    order_paid: boolean;
    payment_succeeded: boolean;
    currency_valid: boolean;
    amount_matched: boolean;
    tier_price_matched: boolean;
    enrollment_matched: boolean;
  };
  mismatch_reason: string | null;
}

type UiState = "loading" | "paid" | "pending" | "cancelled" | "failed" | "mismatch" | "error";

const MAX_AUTO_POLLS = 5;

function readEnrollmentBackup(enrollmentId: string): Enrollment | null {
  if (typeof window === "undefined") return null;
  try {
    const raw =
      (enrollmentId && window.localStorage.getItem(`niradhi_enrollment_${enrollmentId}`)) ||
      null;
    if (raw) return JSON.parse(raw) as Enrollment;
    const lastId = window.localStorage.getItem("niradhi_last_enrollment_id");
    if (lastId && (!enrollmentId || lastId === enrollmentId)) {
      const lastRaw = window.localStorage.getItem(`niradhi_enrollment_${lastId}`);
      if (lastRaw) return JSON.parse(lastRaw) as Enrollment;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function writeEnrollmentBackup(enrollment: Enrollment) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      `niradhi_enrollment_${enrollment.id}`,
      JSON.stringify(enrollment)
    );
  } catch {
    // ignore
  }
}

function PaymentStatusContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = (searchParams.get("order_id") || "").trim();
  const enrollmentIdParam = (searchParams.get("enrollment_id") || "").trim();

  const [state, setState] = useState<UiState>("loading");
  const [message, setMessage] = useState("");
  const [verification, setVerification] = useState<VerificationPayload | null>(null);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [retryError, setRetryError] = useState("");
  const [copiedId, setCopiedId] = useState(false);
  const [checkingManual, setCheckingManual] = useState(false);
  const pollCountRef = useRef(0);
  const pollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const runVerificationRef = useRef<(isManual?: boolean) => Promise<void>>(async () => {});

  const loadEnrollmentRecord = useCallback(
    async (enrId: string, verifiedData?: VerificationPayload) => {
      const localCopy = readEnrollmentBackup(enrId);
      let resolved: Enrollment | null = localCopy;

      if (enrId) {
        try {
          if (verifiedData?.double_verified && verifiedData.verified_status === "PAID") {
            await updateEnrollment(enrId, {
              paymentStatus: "paid",
              status: "approved",
              cashfreeOrderId: verifiedData.order_id,
              paidAt: verifiedData.payment_time || new Date().toISOString(),
              paymentNote: `Double-verified ₹${verifiedData.order_amount} via Cashfree (Order: ${verifiedData.order_id}${
                verifiedData.cf_payment_id ? `, Payment: ${verifiedData.cf_payment_id}` : ""
              })`,
            });
          } else if (
            verifiedData &&
            (verifiedData.verified_status === "FAILED" ||
              verifiedData.verified_status === "EXPIRED" ||
              verifiedData.verified_status === "TERMINATED")
          ) {
            await updateEnrollment(enrId, {
              paymentStatus: "failed",
              cashfreeOrderId: verifiedData.order_id,
              paymentNote: `Cashfree payment ${verifiedData.verified_status.toLowerCase()} (Order: ${verifiedData.order_id})`,
            });
          }
          const dbCopy = await getEnrollmentById(enrId);
          if (dbCopy) resolved = dbCopy;
        } catch {
          // Guest users don't have Firestore read/update access per security rules; keep verified local copy
        }
      }

      if (resolved && verifiedData?.double_verified && verifiedData.verified_status === "PAID") {
        resolved = {
          ...resolved,
          paymentStatus: "paid",
          status: "approved",
          cashfreeOrderId: verifiedData.order_id,
          paidAt: verifiedData.payment_time || new Date().toISOString(),
        };
        writeEnrollmentBackup(resolved);
      }

      if (resolved) setEnrollment(resolved);
      return resolved;
    },
    []
  );

  const runVerification = useCallback(
    async (isManual = false) => {
      if (!orderId) {
        setState("error");
        setMessage("Missing Cashfree Order ID. If you completed payment, please contact support.");
        return;
      }

      if (isManual) setCheckingManual(true);

      try {
        const qs = new URLSearchParams({ order_id: orderId });
        if (enrollmentIdParam) qs.set("enrollment_id", enrollmentIdParam);

        const res = await fetch(`/api/payments/verify-order?${qs.toString()}`, {
          cache: "no-store",
        });
        const data = (await res.json().catch(() => null)) as
          | (VerificationPayload & { error?: string })
          | null;

        if (!res.ok || !data) {
          setState("error");
          setMessage(data?.error || "Unable to verify payment status right now.");
          return;
        }

        setVerification(data);
        const resolvedEnrId = enrollmentIdParam || data.enrollment_id || "";
        await loadEnrollmentRecord(resolvedEnrId, data);

        switch (data.verified_status) {
          case "PAID":
            setState("paid");
            setMessage(
              `₹${data.order_amount} payment confirmed and double-verified via Cashfree.`
            );
            break;
          case "PENDING":
            setState("pending");
            setMessage(
              "Your payment is being processed by your bank/UPI app. We'll automatically re-check in a moment."
            );
            if (!isManual && pollCountRef.current < MAX_AUTO_POLLS) {
              pollCountRef.current += 1;
              pollTimerRef.current = setTimeout(() => {
                void runVerificationRef.current(false);
              }, 3000);
            }
            break;
          case "USER_DROPPED":
            setState("cancelled");
            setMessage("You exited the payment window before completing checkout. No amount was charged.");
            break;
          case "MISMATCH":
            setState("mismatch");
            setMessage(
              data.mismatch_reason ||
                "Payment verification flagged a mismatch. Please contact support before retrying."
            );
            break;
          case "EXPIRED":
            setState("failed");
            setMessage("This payment session expired before completion. You can safely retry below.");
            break;
          case "TERMINATED":
            setState("failed");
            setMessage("This payment session was terminated. Please try again.");
            break;
          default:
            setState("failed");
            setMessage(
              data.payment_message ||
                "Payment could not be completed. If any money was deducted, it is automatically refunded in 5–7 business days."
            );
            break;
        }
      } catch (err) {
        setState("error");
        setMessage(
          err instanceof Error ? err.message : "Network error while verifying payment."
        );
      } finally {
        if (isManual) setCheckingManual(false);
      }
    },
    [orderId, enrollmentIdParam, loadEnrollmentRecord]
  );

  useEffect(() => {
    runVerificationRef.current = runVerification;
  }, [runVerification]);

  useEffect(() => {
    const startTimer = setTimeout(() => {
      void runVerification(false);
    }, 0);
    return () => {
      clearTimeout(startTimer);
      if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
    };
  }, [runVerification]);

  const handleDownloadOfferLetter = async () => {
    if (!enrollment) return;
    setDownloading(true);
    try {
      await downloadOfferLetterPdf(enrollment);
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyOrderId = async () => {
    if (!orderId) return;
    try {
      await navigator.clipboard.writeText(orderId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleRetryPayment = async () => {
    if (!enrollment) {
      router.push("/register");
      return;
    }
    setRetrying(true);
    setRetryError("");
    try {
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enrollmentId: enrollment.id,
          tierId: enrollment.tierId,
          domainSlug: enrollment.domainSlug,
          customerName: enrollment.studentName,
          customerEmail: enrollment.email,
          customerPhone: enrollment.phone,
          ...(enrollment.referralCode ? { referralCode: enrollment.referralCode } : {}),
        }),
      });
      const orderData = await orderRes.json().catch(() => null);
      if (!orderRes.ok || !orderData?.payment_session_id) {
        throw new Error(orderData?.error || "Could not start a new payment session.");
      }

      const mode = orderData.env === "production" ? "production" : "sandbox";
      const cashfree = await load({ mode });
      if (!cashfree) {
        throw new Error("Could not load Cashfree checkout SDK.");
      }

      await cashfree.checkout({
        paymentSessionId: orderData.payment_session_id,
        redirectTarget: "_self",
      });
    } catch (err) {
      setRetryError(
        err instanceof Error ? err.message : "Could not retry payment. Please register again."
      );
      setRetrying(false);
    }
  };

  if (state === "loading") {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center gap-3 px-4 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        <p className="text-base font-bold text-slate-900">Verifying Your Payment...</p>
        <p className="max-w-sm text-xs text-slate-500">
          We are running double verification against both your Cashfree order and transaction
          record. Please do not close this tab.
        </p>
      </div>
    );
  }

  const effectiveEnrollmentId = enrollmentIdParam || verification?.enrollment_id || enrollment?.id || "";
  const waText = encodeURIComponent(
    `Hi ${BRAND.name}, regarding my internship payment.\nStatus: ${state.toUpperCase()}\nOrder ID: ${orderId}\nRegistration ID: ${effectiveEnrollmentId || "N/A"}${
      enrollment?.studentName ? `\nName: ${enrollment.studentName}` : ""
    }`
  );

  return (
    <div className="bg-slate-50 py-8 sm:py-10">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="text-center">
            {state === "paid" ? (
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-9 w-9" />
              </div>
            ) : state === "pending" ? (
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                <AlertTriangle className="h-9 w-9" />
              </div>
            ) : state === "mismatch" ? (
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                <ShieldAlert className="h-9 w-9" />
              </div>
            ) : (
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                <XCircle className="h-9 w-9" />
              </div>
            )}

            <h1 className="mt-4 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {state === "paid"
                ? "Payment Verified & Confirmed"
                : state === "pending"
                ? "Payment Processing"
                : state === "cancelled"
                ? "Payment Cancelled"
                : state === "mismatch"
                ? "Payment Under Manual Review"
                : "Payment Not Completed"}
            </h1>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">{message}</p>

            {state === "paid" && verification?.double_verified && (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] font-bold">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-emerald-700 border border-emerald-200">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Order Confirmed
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-emerald-700 border border-emerald-200">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Transaction Verified
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-emerald-700 border border-emerald-200">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Amount &amp; INR Matched
                </span>
              </div>
            )}
          </div>

          {/* Receipt Breakdown */}
          {(verification || orderId) && (
            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5 text-xs sm:text-sm">
              <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Transaction Summary
                </span>
                <span className="font-semibold text-slate-600">
                  {verification?.payment_time
                    ? formatReadableDate(verification.payment_time)
                    : "Just now"}
                </span>
              </div>

              <dl className="grid gap-2.5 sm:grid-cols-2">
                {orderId && (
                  <div>
                    <dt className="text-slate-500 text-xs">Order ID</dt>
                    <dd className="mt-0.5 flex items-center gap-1.5 font-mono font-bold text-slate-900 break-all">
                      {orderId}
                      <button
                        type="button"
                        onClick={handleCopyOrderId}
                        title="Copy Order ID"
                        className="no-print text-slate-400 hover:text-indigo-600"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      {copiedId && (
                        <span className="text-[10px] font-sans font-semibold text-emerald-600">
                          Copied
                        </span>
                      )}
                    </dd>
                  </div>
                )}

                {effectiveEnrollmentId && (
                  <div>
                    <dt className="text-slate-500 text-xs">Registration ID</dt>
                    <dd className="mt-0.5 font-mono font-bold text-slate-900">
                      {effectiveEnrollmentId}
                    </dd>
                  </div>
                )}

                {verification?.cf_payment_id && (
                  <div>
                    <dt className="text-slate-500 text-xs">Cashfree Payment ID</dt>
                    <dd className="mt-0.5 font-mono font-semibold text-slate-800">
                      {verification.cf_payment_id}
                    </dd>
                  </div>
                )}

                {verification?.bank_reference && (
                  <div>
                    <dt className="text-slate-500 text-xs">Bank Reference / UTR</dt>
                    <dd className="mt-0.5 font-mono font-semibold text-slate-800">
                      {verification.bank_reference}
                    </dd>
                  </div>
                )}

                {(verification?.domain_title || enrollment?.domainTitle) && (
                  <div>
                    <dt className="text-slate-500 text-xs">Internship Track</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900">
                      {verification?.domain_title || enrollment?.domainTitle}
                    </dd>
                  </div>
                )}

                {(verification?.tier_name || enrollment?.tierName) && (
                  <div>
                    <dt className="text-slate-500 text-xs">Package Tier</dt>
                    <dd className="mt-0.5 font-semibold text-indigo-700">
                      {verification?.tier_name || enrollment?.tierName}
                    </dd>
                  </div>
                )}

                {verification?.payment_method && (
                  <div>
                    <dt className="text-slate-500 text-xs">Payment Method</dt>
                    <dd className="mt-0.5 font-semibold text-slate-800">
                      {verification.payment_method}
                    </dd>
                  </div>
                )}

                {(verification?.referral_code || enrollment?.referralCode) && (
                  <div>
                    <dt className="text-slate-500 text-xs">Referral Code</dt>
                    <dd className="mt-0.5 font-mono font-bold text-indigo-700">
                      {verification?.referral_code || enrollment?.referralCode}
                    </dd>
                  </div>
                )}

                {verification?.order_amount ? (
                  <div>
                    <dt className="text-slate-500 text-xs">Amount</dt>
                    <dd className="mt-0.5 text-base font-extrabold text-slate-900">
                      ₹{verification.order_amount} {verification.order_currency}
                    </dd>
                  </div>
                ) : null}
              </dl>
            </div>
          )}

          {retryError && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
              {retryError}
            </div>
          )}

          {/* Action Buttons */}
          <div className="no-print mt-6 flex flex-wrap items-center justify-center gap-3">
            {state === "paid" && enrollment && (
              <button
                onClick={handleDownloadOfferLetter}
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

            {state === "paid" && (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50 transition"
              >
                <Printer className="h-4 w-4" />
                Print Receipt
              </button>
            )}

            {state === "pending" && (
              <button
                type="button"
                onClick={() => void runVerification(true)}
                disabled={checkingManual}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 transition disabled:opacity-60"
              >
                <RefreshCw className={`h-4 w-4 ${checkingManual ? "animate-spin" : ""}`} />
                Re-check Payment Status
              </button>
            )}

            {(state === "cancelled" || state === "failed") && (
              <button
                type="button"
                onClick={handleRetryPayment}
                disabled={retrying}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 transition disabled:opacity-60"
              >
                {retrying ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
                Retry Payment
              </button>
            )}

            <a
              href={`https://wa.me/${BRAND.whatsappNumber}?text=${waText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition"
            >
              WhatsApp Support
              <ExternalLink className="h-4 w-4" />
            </a>

            <Link
              href={state === "paid" ? "/dashboard" : "/register"}
              className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50 transition"
            >
              {state === "paid" ? "Open Dashboard" : "Back to Registration"}
            </Link>
          </div>
        </div>

        {state === "paid" && enrollment && (
          <div>
            <h2 className="no-print mb-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">
              Your Official Offer Letter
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
