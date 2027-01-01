import type { MetadataRoute } from "next";
import { BRAND } from "@/config/brand";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/dashboard", "/login", "/api/", "/register/payment-status"],
      },
    ],
    sitemap: `${BRAND.websiteUrl}/sitemap.xml`,
    host: BRAND.websiteUrl,
  };
}
