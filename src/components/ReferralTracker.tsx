"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import {
  normalizeReferralCode,
  shouldRecordReferralClick,
  storeReferralCode,
} from "@/lib/referral";
import { incrementReferrerCounter } from "@/lib/dataService";

export function ReferralTracker() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const rawRef = searchParams.get("ref");
    if (!rawRef) return;

    const code = normalizeReferralCode(rawRef);
    if (!code) return;

    storeReferralCode(code);

    if (shouldRecordReferralClick(code)) {
      void incrementReferrerCounter(code, "clicks").catch(() => {
        // Silently ignore unknown or inactive codes
      });
    }
  }, [searchParams]);

  return null;
}
