import type { Metadata } from "next";
import { INTERNSHIP_DOMAINS } from "@/lib/catalog";

export const metadata: Metadata = {
  title: `Explore ${INTERNSHIP_DOMAINS.length} Virtual Software Internship Domains`,
  description: `Browse ${INTERNSHIP_DOMAINS.length}+ online software internship tracks across Web Development, AI & Machine Learning, Python, Data Science, Cybersecurity, QA, Blockchain, and C++ DSA.`,
  alternates: { canonical: "/internships" },
};

export default function InternshipsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
