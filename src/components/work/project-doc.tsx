"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { arriveSwitch, dropScripted, enterTiles, refocus } from "@/components/bento/bento-motion";
import { goTo } from "@/components/bento/view-link";
import { docArrived, nav, takeDocPending, wheelPos } from "@/lib/work-nav";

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
    wheelPos.set(index);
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
      // The title card has the focus when a project opens, but it doesn't scroll: the keys that
      // scroll a page move the column from there too. (Inside the column, the browser does it.)
      if (e.metaKey || e.ctrlKey || e.altKey || doc.contains(document.activeElement)) return;
      if (doc.scrollHeight <= doc.clientHeight) return;
      const space = e.key === " " && !document.activeElement?.matches("a, button");
      const by = {
        ArrowDown: 60,
        ArrowUp: -60,
        PageDown: doc.clientHeight * 0.85,
        PageUp: doc.clientHeight * -0.85,
        Home: -doc.scrollHeight,
        End: doc.scrollHeight,
        " ": space ? doc.clientHeight * (e.shiftKey ? -0.85 : 0.85) : 0,
      }[e.key];
      if (!by) return;
      e.preventDefault();
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      doc.scrollBy({ top: by, behavior: still ? "instant" : "smooth" });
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
