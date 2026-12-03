import type { MetadataRoute } from "next";
import { readSiteConfig } from "@/lib/affiliates";

export default function robots(): MetadataRoute.Robots {
  const base = readSiteConfig().baseUrl.replace(/\/+$/, "");
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/", "/go/"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
