import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Register for Your Software Internship Cohort",
  description:
    "Apply for your PaidInternship virtual software internship in minutes. Choose your domain and plan (₹499, ₹999, or ₹1999), pay securely via Cashfree, and download your Offer Letter.",
  alternates: { canonical: "/register" },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
