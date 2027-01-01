import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact PaidInternship Support",
  description:
    "Get in touch with PaidInternship support for internship registrations, batch dates, certificate verification, college partnerships, or mentorship queries.",
  alternates: { canonical: "/contact" },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
