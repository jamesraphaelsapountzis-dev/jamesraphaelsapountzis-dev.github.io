"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { arriveSwitch, dropScripted, enterTiles, refocus } from "@/components/bento/bento-motion";
import { goTo } from "@/components/bento/view-link";
import { scrollColumnByKey } from "@/lib/column-keys";
import { docArrived, nav, takeDocPending, workPos } from "@/lib/work-nav";

/**
 * The project column of the split view. On desktop it scrolls on its own beside the title card;
 * on phones it is the page. Escape goes back home, where Selected work is on the project that
 * was open.
 */
export function ProjectDoc({
  slug,
  index,
  children,
}: {
  slug: string;
  index: number;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const router = useRouter();

  useLayoutEffect(() => {
    const doc = ref.current;
    if (!doc) return;
    workPos.set(index);
    // Arriving from another page, the grid's entrance covers this column; if it loaded after
    // the grid did, it inflates its own cards now. From another project, it rises in (dropping
    // the fade it left with, if it was shown before).
    let entrance: (() => void) | undefined;
    const entering = takeDocPending();
    const switched = docArrived(slug);
    if (entering) {
      doc.scrollTop = 0;
      if ("animate" in Element.prototype) dropScripted(doc);
      refocus(doc.closest("main")?.querySelector<HTMLElement>("h1"));
      entrance = enterTiles(doc);
    } else if (switched) {
      nav.busy = false;
      if ("animate" in Element.prototype) dropScripted(doc);
      arriveSwitch(doc);
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (e.key === "Escape") return goTo(router, "home", "/");
      // The title card has the focus when a project opens, but it doesn't scroll.
      scrollColumnByKey(e, doc);
    };
    addEventListener("keydown", onKey);
    return () => {
      entrance?.();
      removeEventListener("keydown", onKey);
    };
  }, [router, slug, index]);

  return (
    <article ref={ref} className="pdoc">
      {children}
    </article>
  );
}
