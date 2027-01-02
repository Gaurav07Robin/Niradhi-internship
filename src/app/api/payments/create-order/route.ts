import { NextRequest, NextResponse } from "next/server";
import {
  CASHFREE_API_VERSION,
  getAuthoritativeDomain,
  getAuthoritativeTier,
  getCashfreeConfig,
  isValidEmail,
  resolvePublicOrigin,
  sanitizeIndianPhone,
} from "@/lib/cashfreeServer";

export async function POST(req: NextRequest) {
  const config = getCashfreeConfig();

  if (!config) {
    return NextResponse.json(
      {
        configured: false,
        error:
          "Cashfree API keys are not configured yet. Add CASHFREE_APP_ID and CASHFREE_SECRET_KEY to your environment variables.",
      },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as {
      enrollmentId?: string;
      tierId?: string;
      domainSlug?: string;
      customerName?: string;
      customerEmail?: string;
      customerPhone?: string;
      referralCode?: string;
      opinar_click_id?: string;
      opinar_campaign?: string;
    };

    const enrollmentId = (body.enrollmentId || "").trim().replace(/[^a-zA-Z0-9_-]/g, "");
    const tierId = (body.tierId || "").trim();
    const domainSlug = (body.domainSlug || "").trim();
    const customerName = (body.customerName || "").trim().slice(0, 100);
    const customerEmail = (body.customerEmail || "").trim().toLowerCase();
    const customerPhone = sanitizeIndianPhone(body.customerPhone || "");
    const referralCode = (body.referralCode || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, "")
      .slice(0, 24);
    const opinarClickId = (body.opinar_click_id || "")
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, "")
      .slice(0, 80);
    const opinarCampaign = (body.opinar_campaign || "").trim().slice(0, 100);

    if (!enrollmentId) {
      return NextResponse.json({ error: "Missing valid enrollment ID." }, { status: 400 });
    }

    // Server-side pricing authority: never trust a client-supplied amount
    const tier = getAuthoritativeTier(tierId);
    if (!tier) {
      return NextResponse.json(
        { error: "Invalid internship package selected. Please refresh and try again." },
        { status: 400 }
      );
    }

    const domain = getAuthoritativeDomain(domainSlug);
    if (!domain) {
      return NextResponse.json(
        { error: "Invalid internship domain selected. Please refresh and try again." },
        { status: 400 }
      );
    }

    if (customerName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name as it should appear on your Offer Letter." },
        { status: 400 }
      );
    }

    if (!isValidEmail(customerEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!customerPhone) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian mobile number (starting with 6–9)." },
        { status: 400 }
      );
    }

    const origin = resolvePublicOrigin(req.headers.get("origin"), config.mode);
    const attemptSuffix = Date.now().toString(36).toUpperCase();
    const orderId = `CF_${enrollmentId}_${attemptSuffix}`.slice(0, 45);
    const customerId = `CUST_${enrollmentId}`.slice(0, 45);

    const orderMeta: Record<string, string> = {
      return_url: `${origin}/register/payment-status?order_id={order_id}&enrollment_id=${encodeURIComponent(
        enrollmentId
      )}`,
    };

    if (origin.startsWith("https://")) {
      orderMeta.notify_url = `${origin}/api/payments/webhook`;
    }

    const payload = {
      order_id: orderId,
      order_amount: Number(tier.price.toFixed(2)),
      order_currency: "INR",
      customer_details: {
        customer_id: customerId,
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
      },
      order_meta: orderMeta,
      order_note: `PaidInternship: ${domain.shortTitle} - ${tier.name} (INR ${tier.price})`.slice(0, 200),
      order_tags: {
        enrollment_id: enrollmentId,
        tier_id: tier.id,
        tier_name: tier.name.slice(0, 64),
        domain_slug: domain.slug.slice(0, 64),
        domain_title: domain.title.slice(0, 120),
        ...(referralCode ? { referral_code: referralCode } : {}),
        ...(opinarClickId ? { opinar_click_id: opinarClickId } : {}),
        ...(opinarCampaign ? { opinar_campaign: opinarCampaign } : {}),
      },
    };

    const cfRes = await fetch(`${config.baseUrl}/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-version": CASHFREE_API_VERSION,
        "x-client-id": config.appId,
        "x-client-secret": config.secretKey,
      },
      body: JSON.stringify(payload),
    });

    const data = await cfRes.json().catch(() => null);

    if (!cfRes.ok || !data?.payment_session_id) {
      return NextResponse.json(
        {
          error: data?.message || "Failed to create Cashfree payment order. Please try again.",
          code: data?.code || undefined,
        },
        { status: cfRes.status >= 400 ? cfRes.status : 502 }
      );
    }

    return NextResponse.json(
      {
        configured: true,
        order_id: data.order_id,
        cf_order_id: data.cf_order_id ? String(data.cf_order_id) : null,
        payment_session_id: data.payment_session_id,
        amount: tier.price,
        currency: "INR",
        tier_name: tier.name,
        domain_title: domain.title,
        env: config.mode,
      },
      {
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create payment order." },
      { status: 500 }
    );
  }
}
