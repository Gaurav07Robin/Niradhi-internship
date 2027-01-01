import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Niradhi Support",
  description:
    "Get in touch with Niradhi support for internship registrations, batch dates, certificate verification, college partnerships, or mentorship queries.",
  alternates: { canonical: "/contact" },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
