import crypto from "crypto";
import { DEMO_TIER, INTERNSHIP_DOMAINS, PRICING_TIERS } from "./catalog";
import { BRAND } from "@/config/brand";

export const CASHFREE_API_VERSION = "2023-08-01";

export type CashfreeMode = "production" | "sandbox";

export interface CashfreeConfig {
  appId: string;
  secretKey: string;
  mode: CashfreeMode;
  baseUrl: string;
}

export function getCashfreeConfig(): CashfreeConfig | null {
  const appId = (process.env.CASHFREE_APP_ID || "").trim();
  const secretKey = (process.env.CASHFREE_SECRET_KEY || "").trim();
  if (!appId || !secretKey) return null;

  const mode: CashfreeMode =
    (process.env.CASHFREE_ENV || "").trim().toLowerCase() === "production"
      ? "production"
      : "sandbox";

  const baseUrl =
    mode === "production"
      ? "https://api.cashfree.com/pg"
      : "https://sandbox.cashfree.com/pg";

  return { appId, secretKey, mode, baseUrl };
}

export function sanitizeIndianPhone(raw: string): string | null {
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  if (!/^[6-9]\d{9}$/.test(digits)) {
    return null;
  }
  return digits;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function getAuthoritativeTier(tierId: string) {
  if (tierId === "demo") return DEMO_TIER;
  return PRICING_TIERS.find((t) => t.id === tierId) || null;
}

export function getAuthoritativeDomain(domainSlug: string) {
  return INTERNSHIP_DOMAINS.find((d) => d.slug === domainSlug) || null;
}

export function resolvePublicOrigin(reqOrigin: string | null, mode: CashfreeMode): string {
  const envSiteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/$/, "");
  const cleanReqOrigin = (reqOrigin || "").trim().replace(/\/$/, "");

  if (mode === "production") {
    if (cleanReqOrigin.startsWith("https://")) return cleanReqOrigin;
    if (envSiteUrl.startsWith("https://")) return envSiteUrl;
    return BRAND.websiteUrl.replace(/\/$/, "");
  }

  return cleanReqOrigin || envSiteUrl || "http://localhost:3000";
}

interface CashfreePaymentRecord {
  cf_payment_id?: string | number;
  order_id?: string;
  payment_status?: string;
  payment_amount?: number;
  payment_currency?: string;
  payment_message?: string;
  payment_time?: string;
  bank_reference?: string;
  payment_group?: string;
  payment_method?: Record<string, unknown>;
}

interface CashfreeOrderRecord {
  order_id?: string;
  cf_order_id?: string | number;
  order_status?: string;
  order_amount?: number;
  order_currency?: string;
  order_tags?: Record<string, string>;
  created_at?: string;
}

export type DoubleVerifiedStatus =
  | "PAID"
  | "PENDING"
  | "USER_DROPPED"
  | "FAILED"
  | "EXPIRED"
  | "TERMINATED"
  | "MISMATCH";

export interface DoubleVerificationResult {
  order_id: string;
  cf_order_id: string | null;
  cf_payment_id: string | null;
  bank_reference: string | null;
  verified_status: DoubleVerifiedStatus;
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

function formatPaymentMethod(record: CashfreePaymentRecord | null): string | null {
  if (!record) return null;
  if (record.payment_group) {
    const group = record.payment_group.replace(/_/g, " ").toUpperCase();
    return group;
  }
  if (record.payment_method && typeof record.payment_method === "object") {
    const key = Object.keys(record.payment_method)[0];
    if (key) return key.replace(/_/g, " ").toUpperCase();
  }
  return null;
}

export async function doubleVerifyCashfreeOrder(
  orderId: string,
  expectedEnrollmentId?: string | null
): Promise<{ ok: true; data: DoubleVerificationResult } | { ok: false; status: number; error: string }> {
  const config = getCashfreeConfig();
  if (!config) {
    return {
      ok: false,
      status: 503,
      error: "Cashfree API keys are not configured on the server.",
    };
  }

  const headers = {
    "x-api-version": CASHFREE_API_VERSION,
    "x-client-id": config.appId,
    "x-client-secret": config.secretKey,
  };

  // Fetch Order status AND Payments list in parallel (2-step independent verification)
  const [orderRes, paymentsRes] = await Promise.all([
    fetch(`${config.baseUrl}/orders/${encodeURIComponent(orderId)}`, {
      method: "GET",
      headers,
      cache: "no-store",
    }),
    fetch(`${config.baseUrl}/orders/${encodeURIComponent(orderId)}/payments`, {
      method: "GET",
      headers,
      cache: "no-store",
    }),
  ]);

  const orderData = (await orderRes.json().catch(() => null)) as
    | (CashfreeOrderRecord & { message?: string })
    | null;

  if (!orderRes.ok || !orderData) {
    return {
      ok: false,
      status: orderRes.status || 502,
      error: orderData?.message || "Failed to fetch Cashfree order details.",
    };
  }

  const paymentsRaw = await paymentsRes.json().catch(() => []);
  const paymentsList: CashfreePaymentRecord[] = Array.isArray(paymentsRaw)
    ? paymentsRaw
    : [];

  // Sort latest first by payment_time when present
  const sortedPayments = [...paymentsList].sort((a, b) =>
    String(b.payment_time || "").localeCompare(String(a.payment_time || ""))
  );

  const successPayment =
    sortedPayments.find((p) => String(p.payment_status || "").toUpperCase() === "SUCCESS") ||
    null;
  const latestPayment = successPayment || sortedPayments[0] || null;

  const rawOrderStatus = String(orderData.order_status || "").toUpperCase();
  const rawPaymentStatus = latestPayment
    ? String(latestPayment.payment_status || "").toUpperCase()
    : null;

  const orderAmount = Number(orderData.order_amount ?? 0);
  const paymentAmount =
    latestPayment && latestPayment.payment_amount !== undefined
      ? Number(latestPayment.payment_amount)
      : null;
  const orderCurrency = String(orderData.order_currency || "").toUpperCase();
  const paymentCurrency = String(latestPayment?.payment_currency || orderCurrency).toUpperCase();

  const tags = orderData.order_tags || {};
  const tagEnrollmentId = tags.enrollment_id || null;
  const tagTierId = tags.tier_id || null;
  const authoritativeTier = tagTierId ? getAuthoritativeTier(tagTierId) : null;

  const orderPaid = rawOrderStatus === "PAID";
  const paymentSucceeded = Boolean(successPayment);
  const currencyValid = orderCurrency === "INR" && paymentCurrency === "INR";
  const amountMatched =
    successPayment !== null &&
    Number.isFinite(orderAmount) &&
    Number.isFinite(Number(successPayment.payment_amount)) &&
    Math.abs(Number(successPayment.payment_amount) - orderAmount) < 0.01;
  const tierPriceMatched = authoritativeTier
    ? Math.abs(orderAmount - authoritativeTier.price) < 0.01
    : true;
  const enrollmentMatched =
    expectedEnrollmentId && tagEnrollmentId
      ? expectedEnrollmentId.trim() === tagEnrollmentId.trim()
      : true;

  const doubleVerified =
    orderPaid &&
    paymentSucceeded &&
    currencyValid &&
    amountMatched &&
    tierPriceMatched &&
    enrollmentMatched;

  let verifiedStatus: DoubleVerifiedStatus = "PENDING";
  let mismatchReason: string | null = null;

  if (!enrollmentMatched) {
    verifiedStatus = "MISMATCH";
    mismatchReason = "Order does not belong to this registration ID.";
  } else if (orderPaid || paymentSucceeded) {
    if (doubleVerified) {
      verifiedStatus = "PAID";
    } else if (!currencyValid) {
      verifiedStatus = "MISMATCH";
      mismatchReason = `Unexpected currency detected (${orderCurrency}/${paymentCurrency}).`;
    } else if (!tierPriceMatched) {
      verifiedStatus = "MISMATCH";
      mismatchReason = `Paid amount (₹${orderAmount}) does not match plan price (₹${authoritativeTier?.price}).`;
    } else if (orderPaid && !paymentSucceeded && paymentsRes.ok) {
      verifiedStatus = "PENDING";
      mismatchReason = "Order marked paid; awaiting final transaction settlement record.";
    } else if (orderPaid && !amountMatched) {
      verifiedStatus = "MISMATCH";
      mismatchReason = "Order amount and transaction amount do not match.";
    } else {
      verifiedStatus = "PENDING";
    }
  } else if (rawOrderStatus === "EXPIRED") {
    verifiedStatus = "EXPIRED";
  } else if (rawOrderStatus === "TERMINATED") {
    verifiedStatus = "TERMINATED";
  } else if (rawPaymentStatus === "USER_DROPPED" || rawPaymentStatus === "CANCELLED") {
    verifiedStatus = "USER_DROPPED";
  } else if (rawPaymentStatus === "FAILED") {
    verifiedStatus = "FAILED";
  } else {
    verifiedStatus = "PENDING";
  }

  return {
    ok: true,
    data: {
      order_id: orderData.order_id || orderId,
      cf_order_id: orderData.cf_order_id !== undefined ? String(orderData.cf_order_id) : null,
      cf_payment_id:
        latestPayment?.cf_payment_id !== undefined
          ? String(latestPayment.cf_payment_id)
          : null,
      bank_reference: latestPayment?.bank_reference || null,
      verified_status: verifiedStatus,
      double_verified: doubleVerified,
      raw_order_status: rawOrderStatus,
      raw_payment_status: rawPaymentStatus,
      order_amount: orderAmount,
      payment_amount: paymentAmount,
      order_currency: orderCurrency,
      payment_method: formatPaymentMethod(latestPayment),
      payment_message: latestPayment?.payment_message || null,
      payment_time: latestPayment?.payment_time || orderData.created_at || null,
      enrollment_id: tagEnrollmentId,
      tier_id: tagTierId,
      tier_name: tags.tier_name || authoritativeTier?.name || null,
      domain_title: tags.domain_title || null,
      referral_code: tags.referral_code || null,
      checks: {
        order_paid: orderPaid,
        payment_succeeded: paymentSucceeded,
        currency_valid: currencyValid,
        amount_matched: amountMatched,
        tier_price_matched: tierPriceMatched,
        enrollment_matched: enrollmentMatched,
      },
      mismatch_reason: mismatchReason,
    },
  };
}

export function verifyCashfreeWebhookSignature(
  rawBody: string,
  timestamp: string,
  signature: string,
  secretKey: string
): boolean {
  if (!timestamp || !signature || !secretKey) return false;
  try {
    const expected = crypto
      .createHmac("sha256", secretKey)
      .update(`${timestamp}${rawBody}`)
      .digest("base64");

    const sigBuf = Buffer.from(signature, "utf8");
    const expBuf = Buffer.from(expected, "utf8");
    if (sigBuf.length !== expBuf.length) return false;
    return crypto.timingSafeEqual(sigBuf, expBuf);
  } catch {
    return false;
  }
}
