"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import {
  detectDevice,
  sanitizeOpinarClickId,
  shouldSendOpinarFallbackClick,
  storeOpinarAttribution,
} from "@/lib/opinarTracking";

export function OpinarTracker() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const utmSource = (searchParams.get("utm_source") || "").toLowerCase();
    const rawClickId = searchParams.get("ad_click_id");

    if (utmSource !== "opinar" && !rawClickId) return;

    const cleanClickId =
      sanitizeOpinarClickId(rawClickId) ||
      `op_fb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

    const campaign = (searchParams.get("utm_campaign") || "").trim().slice(0, 100);
    const rawVariant = (searchParams.get("ad_variant") || "").toLowerCase();
    const variant: "referral" | "certificate" =
      rawVariant === "certificate" || campaign.includes("certificate")
        ? "certificate"
        : "referral";

    const rawLang = (searchParams.get("ad_lang") || "").toLowerCase();
    const lang: "en" | "hi" =
      rawLang === "hi" || campaign.endsWith("_hi") ? "hi" : "en";

    const page = (searchParams.get("utm_content") || "home").trim().slice(0, 160) || "home";
    const adTs = searchParams.get("ad_ts");
    const parsedTs = adTs ? new Date(adTs) : null;
    const landedAt =
      parsedTs && !Number.isNaN(parsedTs.getTime())
        ? parsedTs.toISOString()
        : new Date().toISOString();

    const effectiveCampaign = campaign || `${variant}_${lang}`;

    storeOpinarAttribution({
      clickId: cleanClickId,
      campaign: effectiveCampaign,
      variant,
      lang,
      page,
      landedAt,
    });

    // Fallback beacon: if Opinar's click beacon was blocked, record it once here (server dedupes by clickId)
    if (shouldSendOpinarFallbackClick(cleanClickId)) {
      const payload = JSON.stringify({
        event: "click",
        clickId: cleanClickId,
        source: "opinar",
        medium: searchParams.get("utm_medium") || "display",
        campaign: effectiveCampaign,
        variant,
        lang,
        page,
        referrer: typeof document !== "undefined" ? document.referrer || "" : "",
        device: detectDevice(),
        timestamp: landedAt,
      });

      try {
        if (typeof navigator !== "undefined" && navigator.sendBeacon) {
          const blob = new Blob([payload], { type: "text/plain;charset=UTF-8" });
          const queued = navigator.sendBeacon("/api/track/opinar-ad", blob);
          if (queued) return;
        }
      } catch {
        // fall back to fetch
      }

      void fetch("/api/track/opinar-ad", {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  }, [searchParams]);

  return null;
}
