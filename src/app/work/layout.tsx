import { Suspense } from "react";

import { BentoGrid } from "@/components/bento/bento-grid";
import { TileDiv } from "@/components/bento/tile";
import { SplitWorkCard } from "@/components/work/split-work-card";

/**
 * The split view: the Selected work card on the left, the open project scrolling on the right.
 * The layout stays mounted while the visitor moves between projects, so the card never reloads.
 * On phones there is no split: the card is hidden and the project is the page.
 */
export default function WorkLayout({ children }: { children: React.ReactNode }) {
  return (
    <BentoGrid view="project" className="split">
      {/* The wheel reads the project from the URL, so it waits behind Suspense in the shared App Shell. */}
      <Suspense fallback={<TileDiv className="row-span-2 max-[900px]:hidden" aria-hidden="true" />}>
        <SplitWorkCard />
      </Suspense>
      {children}
    </BentoGrid>
  );
}
