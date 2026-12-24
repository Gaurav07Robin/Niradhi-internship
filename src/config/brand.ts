export const BRAND = {
  name: "Niradhi",
  tagline: "Industry-Ready Software Internships with Live Mentorship",
  legalName: "Zybpyt Pvt. Ltd.",
  legalStatus: "Incorporation in progress",
  fullLegalLine: "Niradhi — An initiative of Zybpyt Pvt. Ltd. (Registration in progress)",
  cin: "", // Add CIN once incorporation completes
  email: "royshilwant@gmail.com",
  phone: "+91 90000 00000",
  whatsappNumber: "919000000000", // digits only for wa.me link
  location: "India (100% Remote / Virtual Programs)",
  websiteUrl: "https://niradhi.in",
  signatoryName: "Director of Internships",
  signatoryTitle: "Zybpyt Pvt. Ltd. (Niradhi)",
  certificatePrefix: "NRD",
  offerLetterPrefix: "NRD-OL",
  social: {
    linkedin: "#",
    github: "#",
    instagram: "#",
    discord: "#",
  },
} as const;

export const ADMIN_EMAILS: string[] = (
  process.env.NEXT_PUBLIC_ADMIN_EMAILS || "admin@niradhi.in"
)
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);
