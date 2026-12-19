"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { shownScroller } from "@/components/bento/bento-motion";
import { Tile } from "@/components/bento/tile";
import { work } from "@/content/site";
import { nav } from "@/lib/work-nav";
import { ProjectStage } from "./project-stage";

/**
 * The open project, large, beside its details. It lives in the layout, so it stays in place while
 * the visitor moves between projects: the new one fades in over the last. Decorative, like every
 * preview; the details have the words and the links.
 */
export function ProjectDisplay() {
  const { slug } = useParams<{ slug: string }>();
  const project = work.find((p) => p.slug === slug) ?? work[0];
  // Bottom first: the project on its way out, then the open one. With reduced motion nothing fades,
  // so the last project just stays underneath, covered, until the next change.
  const [layers, setLayers] = useState([project]);
  const top = layers[layers.length - 1];
  // Arriving from another page, the card's own entrance covers the change.
  if (top !== project) setLayers(nav.switching ? [top, project] : [project]);

  return (
    <Tile
      id="p-display"
      // The details are the only thing that scrolls here, so scrolling over the display moves them.
      // Where the page scrolls instead, they have nothing to scroll and this does nothing.
      onWheel={(e) => {
        if (e.ctrlKey) return;
        shownScroller()?.scrollBy({ top: e.deltaY * (e.deltaMode === 1 ? 33 : 1), behavior: "instant" });
      }}
    >
      {layers.map((p, i) => (
        <div
          key={p.slug}
          className="layer"
          data-in={i > 0 || undefined}
          onAnimationEnd={(e) => e.target === e.currentTarget && i > 0 && setLayers([p])}
        >
          <ProjectStage project={p} light fill />
        </div>
      ))}
    </Tile>
  );
}
