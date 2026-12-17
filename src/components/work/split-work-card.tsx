"use client";

import { useParams } from "next/navigation";
import { WorkCard } from "@/components/bento/work-card";
import { work } from "@/content/site";

/** The Selected work card on the left of the split view, with its wheel on the open project. */
export function SplitWorkCard() {
  const { slug } = useParams<{ slug: string }>();
  const i = work.findIndex((p) => p.slug === slug);
  return <WorkCard mode="project" open={Math.max(0, i)} />;
}
