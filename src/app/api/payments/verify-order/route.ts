import { NextRequest, NextResponse } from "next/server";

const CASHFREE_API_VERSION = "2023-08-01";

function getCashfreeBaseUrl() {
  return process.env.CASHFREE_ENV === "production"
    ? "https://api.cashfree.com/pg"
    : "https://sandbox.cashfree.com/pg";
}

export async function GET(req: NextRequest) {
  const appId = process.env.CASHFREE_APP_ID;
  const secretKey = process.env.CASHFREE_SECRET_KEY;

  if (!appId || !secretKey) {
    return NextResponse.json(
      { error: "Cashfree API keys are not configured." },
      { status: 503 }
    );
  }

  const orderId = (req.nextUrl.searchParams.get("order_id") || "").trim();
  if (!orderId) {
    return NextResponse.json({ error: "Missing order_id query parameter." }, { status: 400 });
  }

  try {
    const cfRes = await fetch(
      `${getCashfreeBaseUrl()}/orders/${encodeURIComponent(orderId)}`,
      {
        method: "GET",
        headers: {
          "x-api-version": CASHFREE_API_VERSION,
          "x-client-id": appId,
          "x-client-secret": secretKey,
        },
        cache: "no-store",
      }
    );

    const data = await cfRes.json();

    if (!cfRes.ok) {
      return NextResponse.json(
        { error: data?.message || "Failed to verify Cashfree order." },
        { status: cfRes.status }
      );
    }

    return NextResponse.json({
      order_id: data.order_id,
      cf_order_id: data.cf_order_id,
      order_status: data.order_status, // PAID | ACTIVE | EXPIRED | TERMINATED
      order_amount: data.order_amount,
      order_currency: data.order_currency,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not verify payment status." },
      { status: 500 }
    );
  }
}
