import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { INTERNSHIP_DOMAINS, PRICING_TIERS, getDomainBySlug } from "@/lib/catalog";
import { DomainDetailClient } from "@/components/DomainDetailClient";
import { BRAND } from "@/config/brand";

export function generateStaticParams() {
  return INTERNSHIP_DOMAINS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const domain = getDomainBySlug(slug);
  if (!domain) return {};

  const title = `${domain.title} Virtual Internship with Certificate`;
  const description = `${domain.summary} Build 1 main project across ${domain.projects.length} guided sub-projects, get an official offer letter & QR-verifiable certificate starting at ₹499.`;

  return {
    title,
    description,
    keywords: [
      `${domain.title.toLowerCase()} internship`,
      `${domain.shortTitle.toLowerCase()} virtual internship`,
      `${domain.shortTitle.toLowerCase()} internship with certificate`,
      ...domain.skills.map((s) => `${s.toLowerCase()} internship`),
      "online internship india",
      "paid internship certificate",
    ],
    alternates: { canonical: `/internships/${domain.slug}` },
    openGraph: {
      title: `${title} | ${BRAND.name}`,
      description,
      url: `${BRAND.websiteUrl}/internships/${domain.slug}`,
      type: "website",
    },
  };
}

export default async function DomainDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const domain = getDomainBySlug(slug);
  if (!domain) notFound();

  const courseSchema = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: `${domain.title} Virtual Internship`,
    description: domain.description,
    provider: {
      "@type": "Organization",
      name: BRAND.name,
      sameAs: BRAND.websiteUrl,
    },
    offers: PRICING_TIERS.map((tier) => ({
      "@type": "Offer",
      category: tier.name,
      price: tier.price,
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: `${BRAND.websiteUrl}/register?domain=${domain.slug}&tier=${tier.id}`,
    })),
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "online",
      courseWorkload: "P45D",
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: BRAND.websiteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Internships",
        item: `${BRAND.websiteUrl}/internships`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: domain.title,
        item: `${BRAND.websiteUrl}/internships/${domain.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <DomainDetailClient domain={domain} />
    </>
  );
}
