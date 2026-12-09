import type { MetadataRoute } from "next";
import { AUDIENCES } from "@/lib/audiences";
import { LEGAL_UPDATED, SITE_URL } from "@/lib/site";

/**
 * A fixed date, not `new Date()`: a lastmod that is always "now" tells Google
 * nothing, and it learns to ignore it. Bump this when the public pages change.
 */
export const CONTENT_UPDATED = new Date("2026-11-25T00:00:00Z");

function legalDate() {
  const parsed = new Date(LEGAL_UPDATED);
  return Number.isNaN(parsed.getTime()) ? CONTENT_UPDATED : parsed;
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified: CONTENT_UPDATED,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/pricing`,
      lastModified: CONTENT_UPDATED,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...AUDIENCES.map((audience) => ({
      url: `${SITE_URL}/for/${audience.slug}`,
      lastModified: CONTENT_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...["compare", "how-anonymity-works", "security", "claude", "sample-record"].map((slug) => ({
      url: `${SITE_URL}/${slug}`,
      lastModified: CONTENT_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...["terms", "privacy", "refunds"].map((slug) => ({
      url: `${SITE_URL}/${slug}`,
      lastModified: legalDate(),
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
  ];
}
