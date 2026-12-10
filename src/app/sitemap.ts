import type { MetadataRoute } from "next";
import { resources } from "@/lib/data";
import { absUrl, LAST_UPDATED_ISO } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absUrl("/"), lastModified: LAST_UPDATED_ISO, changeFrequency: "weekly", priority: 1 },
    { url: absUrl("/browse"), lastModified: LAST_UPDATED_ISO, changeFrequency: "weekly", priority: 0.8 },
    { url: absUrl("/about"), lastModified: LAST_UPDATED_ISO, changeFrequency: "monthly", priority: 0.5 },
    ...resources.map((r) => ({
      url: absUrl(`/r/${r.id}`),
      lastModified: LAST_UPDATED_ISO,
      changeFrequency: "monthly" as const,
      priority: r.featured ? 0.9 : 0.7,
    })),
  ];
}
