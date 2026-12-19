import { Suspense } from "react";

import { BentoGrid } from "@/components/bento/bento-grid";
import { TileDiv } from "@/components/bento/tile";
import { ProjectDisplay } from "@/components/work/project-display";

/**
 * The split view: the open project's details on the left, its display on the right. The layout
 * stays mounted while the visitor moves between projects, so the display never reloads.
 * Where there's no room for both side by side, the display sits above the details.
 */
export default function WorkLayout({ children }: { children: React.ReactNode }) {
  return (
    <BentoGrid view="project" className="split">
      {children}
      {/* The display reads the project from the URL, so it waits behind Suspense in the shared App Shell. */}
      <Suspense fallback={<TileDiv id="p-display" aria-hidden="true" />}>
        <ProjectDisplay />
      </Suspense>
    </BentoGrid>
  );
}
