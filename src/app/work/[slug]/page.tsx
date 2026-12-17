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

// The whole bento depends on the slug, so it renders behind Suspense: the route's shared
// App Shell stays URL-free, and links to it use `prefetch` to load each project ahead of the click.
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
