import type { Metadata } from "next";

import { profile } from "@/content/site";

/**
 * The title, description, address and preview image a page shows when its link is shared.
 * The images are drawn at build time: /share/site.png, and /share/work/<slug>.png per project
 * (app/share, lib/share-card.tsx).
 */
export function share(
  title: string,
  description: string,
  path: string,
  image = { url: "/share/site.png", alt: `${profile.name}, ${profile.role.toLowerCase()}. ${profile.headline}` },
): Pick<Metadata, "openGraph" | "twitter"> {
  const images = [{ ...image, width: 1200, height: 630, type: "image/png" }];
  return {
    openGraph: {
      type: "website",
      siteName: profile.name,
      locale: "en_GB",
      title,
      description,
      url: path,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
