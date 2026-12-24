import { NextRequest, NextResponse } from "next/server";

const CASHFREE_API_VERSION = "2023-08-01";

function getCashfreeBaseUrl() {
  return process.env.CASHFREE_ENV === "production"
    ? "https://api.cashfree.com/pg"
    : "https://sandbox.cashfree.com/pg";
}

function sanitizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length >= 10) return digits.slice(-10);
  return "9999999999";
}

export async function POST(req: NextRequest) {
  const appId = process.env.CASHFREE_APP_ID;
  const secretKey = process.env.CASHFREE_SECRET_KEY;
  const mode = process.env.CASHFREE_ENV === "production" ? "production" : "sandbox";

  if (!appId || !secretKey) {
    return NextResponse.json(
      {
        configured: false,
        error:
          "Cashfree API keys are not configured yet. Add CASHFREE_APP_ID and CASHFREE_SECRET_KEY to .env.local.",
      },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as {
      enrollmentId?: string;
      amount?: number;
      customerName?: string;
      customerEmail?: string;
      customerPhone?: string;
      domainTitle?: string;
      tierName?: string;
    };

    const enrollmentId = (body.enrollmentId || "").trim();
    const amount = Number(body.amount);
    const customerName = (body.customerName || "Student").trim();
    const customerEmail = (body.customerEmail || "student@niradhi.in").trim().toLowerCase();
    const customerPhone = sanitizePhone(body.customerPhone || "");

    if (!enrollmentId || !Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "Invalid enrollment ID or payment amount." },
        { status: 400 }
      );
    }

    const origin =
      req.headers.get("origin") ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "http://localhost:3001";

    const orderId = `CF_${enrollmentId}_${Date.now().toString(36).toUpperCase()}`.slice(0, 45);
    const customerId = `CUST_${enrollmentId}`.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 45);

    const payload = {
      order_id: orderId,
      order_amount: Number(amount.toFixed(2)),
      order_currency: "INR",
      customer_details: {
        customer_id: customerId,
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
      },
      order_meta: {
        return_url: `${origin.replace(/\/$/, "")}/register/payment-status?order_id={order_id}&enrollment_id=${encodeURIComponent(
          enrollmentId
        )}`,
      },
      order_note: `Niradhi Internship: ${body.domainTitle || "Software Track"} (${
        body.tierName || "Standard"
      })`,
    };

    const cfRes = await fetch(`${getCashfreeBaseUrl()}/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-version": CASHFREE_API_VERSION,
        "x-client-id": appId,
        "x-client-secret": secretKey,
      },
      body: JSON.stringify(payload),
    });

    const data = await cfRes.json();

    if (!cfRes.ok) {
      return NextResponse.json(
        { error: data?.message || "Failed to create Cashfree order.", details: data },
        { status: cfRes.status }
      );
    }

    return NextResponse.json({
      configured: true,
      order_id: data.order_id,
      payment_session_id: data.payment_session_id,
      env: mode,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create payment order." },
      { status: 500 }
    );
  }
}
