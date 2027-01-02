import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Refer & Earn — Student Referral Program",
  description:
    "Share your personal PaidInternship referral link with friends and track your total and successful referrals directly from your dashboard.",
  alternates: { canonical: "/refer" },
};

export default function ReferLayout({ children }: { children: React.ReactNode }) {
  return children;
}
