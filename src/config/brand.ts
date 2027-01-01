export const BRAND = {
  name: "PaidInternship",
  tagline: "Industry-Ready Software Internships with Live Mentorship",
  legalName: "Zypbyte Pvt. Ltd.",
  ownerName: "Vikash Singh",
  legalStatus: "",
  fullLegalLine: "PaidInternship — Owned & Operated by Vikash Singh (Zypbyte Pvt. Ltd.)",
  cin: "",
  email: "gauravrobin2000415@gmail.com",
  secondaryEmail: "vikashsingh8852@gmail.com",
  phone: "+91 81071 19179",
  secondaryPhone: "+91 96803 38852",
  whatsappNumber: "918107119179", // digits only for wa.me link
  secondaryWhatsappNumber: "919680338852", // digits only for wa.me link
  location: "India (100% Remote / Virtual Programs)",
  websiteUrl: "https://paidinternship.in",
  signatoryName: "Director of Internships",
  signatoryTitle: "Zypbyte Pvt. Ltd. (PaidInternship)",
  certificatePrefix: "NRD",
  offerLetterPrefix: "NRD-OL",
  social: {
    linkedin: "#",
    github: "#",
    instagram: "#",
    discord: "#",
  },
} as const;

const DEFAULT_ADMIN_EMAILS = [
  "admin@niradhi.in",
  "royshilwant@gmail.com",
  "gauravrobin2000415@gmail.com",
];

export const ADMIN_EMAILS: string[] = Array.from(
  new Set([
    ...DEFAULT_ADMIN_EMAILS,
    ...(process.env.NEXT_PUBLIC_ADMIN_EMAILS || "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  ])
);
