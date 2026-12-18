import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { JsonLd } from "@/components/json-ld";
import { ProjectView } from "@/components/work/project-view";
import { profile, work } from "@/content/site";
import { share } from "@/lib/share";
import { projectData } from "@/lib/structured-data";

export function generateStaticParams() {
  return work.map((p) => ({ slug: p.slug }));
}

// Only the projects in `work` get a page. Any other /work/... address has no file, so GitHub
// Pages answers it with the 404 page and a real 404 status.
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = work.find((x) => x.slug === slug);
  if (!p) return {};
  const title = `${p.title} — ${profile.name}`;
  const description = `${p.title}, ${p.kind.toLowerCase()} (${p.year}). ${p.summary}`;
  return {
    title,
    description,
    alternates: { canonical: `/work/${p.slug}` },
    ...share(title, description, `/work/${p.slug}/`, {
      url: `/share/work/${p.slug}.png`,
      alt: `${p.title}: ${p.kind.toLowerCase()}, ${p.year}. ${p.summary}`,
    }),
  };
}

// The whole bento depends on the slug, so it renders behind Suspense. Links to it keep the
// default prefetch: in a static export, `prefetch={true}` asks for the HTML page instead of its
// page-data file, and the click then never finishes.
export default function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  return (
    <Suspense>
      <Project params={params} />
    </Suspense>
  );
}

async function Project({ params }: Pick<PageProps<"/work/[slug]">, "params">) {
  const { slug } = await params;
  const index = work.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  return (
    <>
      <JsonLd data={projectData(work[index])} />
      <ProjectView index={index} />
    </>
  );
}
