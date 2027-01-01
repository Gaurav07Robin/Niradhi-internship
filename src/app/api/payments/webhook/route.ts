import { NextRequest, NextResponse } from "next/server";
import {
  doubleVerifyCashfreeOrder,
  getCashfreeConfig,
  verifyCashfreeWebhookSignature,
} from "@/lib/cashfreeServer";

export async function POST(req: NextRequest) {
  const config = getCashfreeConfig();
  if (!config) {
    return NextResponse.json(
      { error: "Cashfree is not configured." },
      { status: 503 }
    );
  }

  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-webhook-signature") || "";
    const timestamp = req.headers.get("x-webhook-timestamp") || "";

    const isValidSig = verifyCashfreeWebhookSignature(
      rawBody,
      timestamp,
      signature,
      config.secretKey
    );

    if (!isValidSig) {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        { status: 401 }
      );
    }

    const payload = JSON.parse(rawBody) as {
      type?: string;
      data?: { order?: { order_id?: string } };
    };

    const orderId = (payload?.data?.order?.order_id || "").trim();
    if (!orderId) {
      return NextResponse.json({ received: true, verified: false });
    }

    // Re-verify directly with Cashfree API (double verification on server webhook too)
    const verification = await doubleVerifyCashfreeOrder(orderId);
    if (!verification.ok) {
      return NextResponse.json(
        { received: true, verified: false, error: verification.error },
        { status: 500 }
      );
    }

    console.info("[Cashfree Webhook Verified]", {
      type: payload.type,
      order_id: verification.data.order_id,
      enrollment_id: verification.data.enrollment_id,
      verified_status: verification.data.verified_status,
      double_verified: verification.data.double_verified,
      amount: verification.data.order_amount,
    });

    return NextResponse.json({
      received: true,
      order_id: verification.data.order_id,
      verified_status: verification.data.verified_status,
      double_verified: verification.data.double_verified,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Webhook processing failed." },
      { status: 400 }
    );
  }
}
