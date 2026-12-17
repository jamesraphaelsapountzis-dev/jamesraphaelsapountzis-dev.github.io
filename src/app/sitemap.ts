import type { MetadataRoute } from "next";

import { profile, work } from "@/content/site";

// Every page a search engine should index. No `lastModified`, so the file only changes when a
// page is added or removed.
// Written to a file at build time: the site is a static export for GitHub Pages.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${profile.url}/`, changeFrequency: "monthly", priority: 1 },
    ...work.map((p) => ({
      url: `${profile.url}/work/${p.slug}/`,
      changeFrequency: "yearly" as const,
      priority: 0.8,
    })),
    { url: `${profile.url}/contact/`, changeFrequency: "yearly", priority: 0.6 },
  ];
}
