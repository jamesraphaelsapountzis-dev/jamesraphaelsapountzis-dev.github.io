import type { MetadataRoute } from "next";

import { profile, work } from "@/content/site";

// Every page a search engine should index. No `lastModified`: with Cache Components a date
// made at request time would stop the sitemap being prerendered.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: profile.url, changeFrequency: "monthly", priority: 1 },
    ...work.map((p) => ({
      url: `${profile.url}/work/${p.slug}`,
      changeFrequency: "yearly" as const,
      priority: 0.8,
    })),
    { url: `${profile.url}/contact`, changeFrequency: "yearly", priority: 0.6 },
  ];
}
