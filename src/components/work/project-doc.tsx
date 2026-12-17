"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { arriveSwitch, dropScripted, enterDocFromHome } from "@/components/bento/bento-motion";
import { goTo } from "@/components/bento/view-link";
import { docArrived, nav, takeDocPending } from "@/lib/work-nav";

/**
 * The project column of the split view. On desktop it scrolls on its own beside the work card;
 * on phones it is the page. Escape goes back home.
 */
export function ProjectDoc({ slug, children }: { slug: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const router = useRouter();

  useLayoutEffect(() => {
    const doc = ref.current;
    if (!doc) return;
    // From home, the grid plays the entrance; if this column loaded after the grid did, it plays
    // its own part now. From another project, it rises in (dropping the fade it left with, if it
    // was shown before). On first load, the grid's intro covers it.
    const entering = takeDocPending();
    const switched = docArrived(slug);
    if (entering) enterDocFromHome(doc);
    else if (switched) {
      nav.busy = false;
      if ("animate" in Element.prototype) dropScripted(doc);
      arriveSwitch(doc);
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) goTo(router, "home", "/");
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [router, slug]);

  return (
    <article ref={ref} className="pdoc">
      {children}
    </article>
  );
}
