export interface OpinarAttribution {
  clickId: string;
  campaign: string;
  variant: "referral" | "certificate";
  lang: "en" | "hi";
  page: string;
  landedAt: string;
}

const OPINAR_STORAGE_KEY = "pi_opinar_attribution";
const OPINAR_SESSION_PREFIX = "pi_opinar_sent_";
const ATTRIBUTION_DAYS = 30;

export function sanitizeOpinarClickId(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .slice(0, 80);
}

export function detectDevice(): "mobile" | "tablet" | "desktop" {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent.toLowerCase();
  if (/ipad|tablet|(android(?!.*mobile))/.test(ua)) return "tablet";
  if (/mobi|iphone|ipod|android|blackberry|iemobile|opera mini/.test(ua)) return "mobile";
  return "desktop";
}

export function storeOpinarAttribution(data: OpinarAttribution): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(OPINAR_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

export function getOpinarAttribution(): OpinarAttribution | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(OPINAR_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as OpinarAttribution;
    if (!parsed?.clickId || !parsed?.landedAt) return null;
    const ageMs = Date.now() - new Date(parsed.landedAt).getTime();
    const maxAgeMs = ATTRIBUTION_DAYS * 24 * 60 * 60 * 1000;
    if (!Number.isFinite(ageMs) || ageMs > maxAgeMs) {
      window.localStorage.removeItem(OPINAR_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function shouldSendOpinarFallbackClick(clickId: string): boolean {
  const clean = sanitizeOpinarClickId(clickId);
  if (!clean || typeof window === "undefined") return false;
  try {
    const key = `${OPINAR_SESSION_PREFIX}${clean}`;
    if (window.sessionStorage.getItem(key)) return false;
    window.sessionStorage.setItem(key, "1");
    return true;
  } catch {
    return false;
  }
}
