import type { Metadata } from "next";
import { Suspense } from "react";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { PreferencesProvider } from "@/context/PreferencesContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PreviewModeBanner } from "@/components/PreviewModeBanner";
import { ReferralTracker } from "@/components/ReferralTracker";
import { OpinarTracker } from "@/components/OpinarTracker";
import { BRAND } from "@/config/brand";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.websiteUrl),
  title: {
    default: `${BRAND.name} — Virtual Software Internships, Projects & Verified Certificates`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    "Join project-based virtual software internships in India with real-world projects, resume building, mock interviews, video on demand, industry expert reach, offer letters, and QR-verifiable certificates starting at ₹499.",
  keywords: [
    "software internship india",
    "virtual software internship",
    "online internship with certificate",
    "summer internship for engineering students",
    "web development internship",
    "python internship with certificate",
    "ai machine learning internship",
    "data science internship india",
    "btech internship certificate",
    "qr verified internship certificate",
    "internship with offer letter",
    "mock interview and resume review",
    "paidinternship",
    "paid internship india",
  ],
  authors: [{ name: BRAND.name, url: BRAND.websiteUrl }],
  creator: BRAND.legalName,
  publisher: BRAND.legalName,
  category: "Education",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: BRAND.websiteUrl,
    siteName: BRAND.name,
    title: `${BRAND.name} — Virtual Software Internships, Projects & Verified Certificates`,
    description:
      "Real-world software internships for Indian students starting at ₹499. Get offer letters, QR-verifiable certificates, resume review, mock interviews, and industry mentor access.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} — Virtual Software Internships & Verified Certificates`,
    description:
      "Build real projects and earn QR-verifiable internship certificates starting at ₹499. Plans at ₹499, ₹999, and ₹1999.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: BRAND.name,
    alternateName: BRAND.legalName,
    url: BRAND.websiteUrl,
    email: BRAND.email,
    telephone: BRAND.phone,
    description:
      "Practical virtual software internships with real-world projects, official offer letters, QR-verifiable certificates, resume building, mock interviews, and industry expert mentorship.",
    areaServed: "IN",
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: BRAND.email,
      telephone: BRAND.phone,
      areaServed: "IN",
      availableLanguage: ["English", "Hindi"],
    },
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: BRAND.name,
    url: BRAND.websiteUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: `${BRAND.websiteUrl}/verify/{search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(localStorage.getItem("niradhi_theme")==="dark"){document.documentElement.classList.add("dark")}}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <PreferencesProvider>
          <AuthProvider>
            <Suspense fallback={null}>
              <ReferralTracker />
              <OpinarTracker />
            </Suspense>
            <PreviewModeBanner />
            <Suspense fallback={<div className="h-16 border-b border-slate-200 bg-white" />}>
              <Navbar />
            </Suspense>
            <main className="flex-1">{children}</main>
            <Footer />
          </AuthProvider>
        </PreferencesProvider>
      </body>
    </html>
  );
}
