const REFERRAL_STORAGE_KEY = "niradhi_referral_attribution";
const REFERRAL_SESSION_PREFIX = "niradhi_ref_clicked_";
const ATTRIBUTION_DAYS = 30;

interface StoredReferral {
  code: string;
  capturedAt: number;
}

export function normalizeReferralCode(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "")
    .slice(0, 24);
}

export function storeReferralCode(raw: string): string {
  const code = normalizeReferralCode(raw);
  if (!code || typeof window === "undefined") return code;
  try {
    const payload: StoredReferral = { code, capturedAt: Date.now() };
    window.localStorage.setItem(REFERRAL_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
  return code;
}

export function getStoredReferralCode(): string {
  if (typeof window === "undefined") return "";
  try {
    const raw = window.localStorage.getItem(REFERRAL_STORAGE_KEY);
    if (!raw) return "";
    const parsed = JSON.parse(raw) as StoredReferral;
    if (!parsed?.code || !parsed?.capturedAt) return "";
    const maxAgeMs = ATTRIBUTION_DAYS * 24 * 60 * 60 * 1000;
    if (Date.now() - parsed.capturedAt > maxAgeMs) {
      window.localStorage.removeItem(REFERRAL_STORAGE_KEY);
      return "";
    }
    return normalizeReferralCode(parsed.code);
  } catch {
    return "";
  }
}

export function shouldRecordReferralClick(code: string): boolean {
  const normalized = normalizeReferralCode(code);
  if (!normalized || typeof window === "undefined") return false;
  try {
    const key = `${REFERRAL_SESSION_PREFIX}${normalized}`;
    if (window.sessionStorage.getItem(key)) return false;
    window.sessionStorage.setItem(key, "1");
    return true;
  } catch {
    return false;
  }
}

export function buildStudentReferralCode(name: string, uid: string): string {
  const firstWord = (name || "USER")
    .trim()
    .split(/\s+/)[0]
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 8);
  const suffix = (uid || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(-4);
  return normalizeReferralCode(`${firstWord || "REF"}${suffix || "01"}`);
}

export function buildReferralUrl(
  code: string,
  path: "/" | "/register" = "/register",
  originOverride?: string
): string {
  const normalized = normalizeReferralCode(code);
  const origin =
    originOverride ||
    (typeof window !== "undefined" ? window.location.origin : "https://paidinternship.in");
  const cleanOrigin = origin.replace(/\/$/, "");
  if (!normalized) return `${cleanOrigin}${path}`;
  return `${cleanOrigin}${path}?ref=${encodeURIComponent(normalized)}`;
}
