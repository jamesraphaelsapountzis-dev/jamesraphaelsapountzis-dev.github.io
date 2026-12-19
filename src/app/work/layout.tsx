import { Suspense } from "react";

import { BentoGrid } from "@/components/bento/bento-grid";
import { TileDiv } from "@/components/bento/tile";
import { ProjectTitle } from "@/components/work/project-title";

/**
 * The split view: the open project's title card on the left, its cards scrolling on the right.
 * The layout stays mounted while the visitor moves between projects, so the title card never
 * reloads. On phones there is no split: the title card is the first card on the page.
 */
export default function WorkLayout({ children }: { children: React.ReactNode }) {
  return (
    <BentoGrid view="project" className="split">
      {/* The title reads the project from the URL, so it waits behind Suspense in the shared App Shell. */}
      <Suspense fallback={<TileDiv id="p-title" aria-hidden="true" />}>
        <ProjectTitle />
      </Suspense>
      {children}
    </BentoGrid>
  );
}
