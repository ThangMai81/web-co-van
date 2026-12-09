import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/siteUrl";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/sign-in", "/forgot-password", "/reset-password/"],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
