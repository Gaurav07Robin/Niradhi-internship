import { NextRequest, NextResponse } from "next/server";
import { doubleVerifyCashfreeOrder } from "@/lib/cashfreeServer";

export async function GET(req: NextRequest) {
  const orderId = (req.nextUrl.searchParams.get("order_id") || "").trim();
  const enrollmentId = (req.nextUrl.searchParams.get("enrollment_id") || "").trim() || null;

  if (!orderId || !/^[a-zA-Z0-9_-]{3,50}$/.test(orderId)) {
    return NextResponse.json(
      { error: "Missing or invalid order_id query parameter." },
      { status: 400 }
    );
  }

  try {
    const result = await doubleVerifyCashfreeOrder(orderId, enrollmentId);

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json(result.data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not verify payment status." },
      { status: 500 }
    );
  }
}
