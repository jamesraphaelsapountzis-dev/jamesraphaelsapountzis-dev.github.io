import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { JsonLd } from "@/components/json-ld";
import { ProjectView } from "@/components/work/project-view";
import { profile, work } from "@/content/site";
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
  return {
    title: `${p.title} — ${profile.name}`,
    description: `${p.title}, ${p.kind.toLowerCase()} (${p.year}). ${p.summary}`,
    alternates: { canonical: `/work/${p.slug}` },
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
