import { siteCard } from "@/lib/share-card";

// The link preview for the site, written to /share/site.png at build time (lib/share-card.tsx).
// A route with a file name, rather than an opengraph-image file, so the export keeps the .png
// and GitHub Pages serves it as an image.
export const dynamic = "force-static";

export function GET() {
  return siteCard();
}
