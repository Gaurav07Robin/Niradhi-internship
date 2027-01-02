import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

const ALLOWED_ORIGINS = new Set([
  "https://www.opinar.in",
  "https://opinar.in",
  "https://votersmood-six.vercel.app",
  "http://localhost:3000",
  "http://localhost:3001",
]);

const BOT_UA_REGEX =
  /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|lighthouse|headless|phantom|puppeteer|playwright|pingdom|uptimerobot|bingpreview|bytespider|gptbot|claudebot/i;

function getCorsHeaders(req: NextRequest): HeadersInit {
  const origin = (req.headers.get("origin") || "").trim();
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
  if (ALLOWED_ORIGINS.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

function toSafeIso(raw: unknown): string {
  if (typeof raw === "string") {
    const d = new Date(raw);
    if (!Number.isNaN(d.getTime())) return d.toISOString();
  }
  return new Date().toISOString();
}

function hashIp(rawIp: string | null): string | null {
  if (!rawIp) return null;
  const first = rawIp.split(",")[0]?.trim();
  if (!first) return null;
  return crypto
    .createHash("sha256")
    .update(`opinar_ad_v1:${first}`)
    .digest("hex")
    .slice(0, 32);
}

interface FirestoreField {
  stringValue: string;
}

async function writeEventToFirestoreRest(
  docId: string,
  fields: Record<string, string>
): Promise<"created" | "duplicate" | "skipped" | "error"> {
  const projectId = (process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "").trim();
  const apiKey = (process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "").trim();
  if (!projectId || !apiKey) return "skipped";

  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/databases/(default)/documents/opinarAdEvents?documentId=${encodeURIComponent(
    docId
  )}&key=${encodeURIComponent(apiKey)}`;

  const restFields: Record<string, FirestoreField> = {};
  for (const [k, v] of Object.entries(fields)) {
    restFields[k] = { stringValue: v };
  }

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fields: restFields }),
  });

  if (res.ok) return "created";
  if (res.status === 409) return "duplicate";
  return "error";
}

export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(req),
  });
}

export async function POST(req: NextRequest) {
  const cors = getCorsHeaders(req);

  try {
    const ua = req.headers.get("user-agent") || "";
    if (!ua || BOT_UA_REGEX.test(ua)) {
      return new NextResponse(null, { status: 204, headers: cors });
    }

    const rawText = await req.text();
    if (!rawText || rawText.length > 8192) {
      return new NextResponse(null, { status: 204, headers: cors });
    }

    const body = JSON.parse(rawText) as Record<string, unknown>;

    const event =
      body.event === "click"
        ? "click"
        : body.event === "impression"
        ? "impression"
        : null;

    const clickId = String(body.clickId || "")
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, "")
      .slice(0, 80);

    if (!event || clickId.length < 4) {
      return new NextResponse(null, { status: 204, headers: cors });
    }

    const variant =
      body.variant === "certificate"
        ? "certificate"
        : body.variant === "referral"
        ? "referral"
        : String(body.campaign || "").includes("certificate")
        ? "certificate"
        : "referral";

    const lang =
      body.lang === "hi"
        ? "hi"
        : body.lang === "en"
        ? "en"
        : String(body.campaign || "").endsWith("_hi")
        ? "hi"
        : "en";

    const device =
      body.device === "mobile" || body.device === "tablet" || body.device === "desktop"
        ? body.device
        : "desktop";

    const source = String(body.source || "opinar").trim().slice(0, 40) || "opinar";
    const medium = String(body.medium || "display").trim().slice(0, 40) || "display";
    const campaign =
      String(body.campaign || `${variant}_${lang}`).trim().slice(0, 100) ||
      `${variant}_${lang}`;
    const page = String(body.page || "home").trim().slice(0, 160) || "home";
    const referrer = String(body.referrer || "").trim().slice(0, 500);
    const timestamp = toSafeIso(body.timestamp);
    const createdAt = new Date().toISOString();
    const docId = `${event}_${clickId}`;
    const ipHash = hashIp(req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip"));

    const fields: Record<string, string> = {
      id: docId,
      event,
      clickId,
      source,
      medium,
      campaign,
      variant,
      lang,
      page,
      device,
      timestamp,
      createdAt,
    };
    if (referrer) fields.referrer = referrer;
    if (ipHash) fields.ipHash = ipHash;

    await writeEventToFirestoreRest(docId, fields);

    return new NextResponse(null, { status: 204, headers: cors });
  } catch {
    // Always fail quietly so tracking beacons never disrupt UX or spam retries
    return new NextResponse(null, { status: 204, headers: cors });
  }
}
