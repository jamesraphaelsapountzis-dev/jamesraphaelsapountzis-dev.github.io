import type { MetadataRoute } from "next";

import { profile } from "@/content/site";

// Written to a file at build time: the site is a static export for GitHub Pages.
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${profile.url}/sitemap.xml`,
  };
}
