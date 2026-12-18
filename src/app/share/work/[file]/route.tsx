import { work } from "@/content/site";
import { projectCard } from "@/lib/share-card";

// Each project's link preview, written to /share/work/<slug>.png at build time (lib/share-card.tsx).
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return work.map((p) => ({ file: `${p.slug}.png` }));
}

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const p = work.find((x) => `${x.slug}.png` === file);
  if (!p) return new Response(null, { status: 404 });
  return projectCard(p);
}
