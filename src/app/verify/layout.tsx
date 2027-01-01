import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Verify Internship Certificate Online",
  description:
    "Instantly verify any PaidInternship software internship certificate online using its unique Certificate ID or QR code.",
  alternates: { canonical: "/verify" },
};

export default function VerifyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
