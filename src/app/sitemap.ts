import type { MetadataRoute } from "next";
import { readSiteConfig } from "@/lib/affiliates";
import { COMPARISONS } from "@/lib/comparisons";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = readSiteConfig().baseUrl.replace(/\/+$/, "");
  const now = new Date();

  const staticRoutes = [
    "",
    "/calculators/stack-saver",
    "/calculators/email-pricing",
    "/calculators/ai-automation",
    "/pricing-table",
    "/quiz",
    "/compare",
    "/methodology",
    "/disclosure",
    "/privacy",
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1.0 : 0.8,
  }));

  const compareRoutes = COMPARISONS.map((cmp) => ({
    url: `${base}/compare/${cmp.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.85,
  }));

  return [...staticRoutes, ...compareRoutes];
}
