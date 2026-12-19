"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { arriveSwitch, dropScripted, enterTiles, refocus, scrollerOf } from "@/components/bento/bento-motion";
import { goTo } from "@/components/bento/view-link";
import { docArrived, nav, takeDocPending, wheelPos } from "@/lib/work-nav";

/**
 * The details side of the split view. On desktop its text scrolls inside the card, beside the
 * display; on phones it scrolls with the page. Escape goes back home, where Selected work is on
 * the project that was open.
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
    // Arriving from another page, the grid's entrance covers this card; if it loaded after
    // the grid did, it inflates on its own now. From another project, its text rises in (dropping
    // the fade it left with, if it was shown before).
    let entrance: (() => void) | undefined;
    const entering = takeDocPending();
    const switched = docArrived(slug);
    if (entering) {
      scrollerOf(doc).scrollTop = 0;
      if ("animate" in Element.prototype) dropScripted(doc);
      refocus(doc.querySelector<HTMLElement>("h1"));
      entrance = enterTiles(doc);
    } else if (switched) {
      nav.busy = false;
      if ("animate" in Element.prototype) dropScripted(doc);
      arriveSwitch(doc);
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) goTo(router, "home", "/");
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
