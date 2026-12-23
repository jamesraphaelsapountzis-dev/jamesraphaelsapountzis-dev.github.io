"use client";

import { useLayoutEffect, useRef } from "react";
import { scrollColumnByKey } from "@/lib/column-keys";
import { nav } from "@/lib/work-nav";

/**
 * The home cards that scroll beside the two that stay, like the project column on a project page.
 * The wheel and the scrolling keys move them from anywhere on the page. On phones and tablets this
 * is no box of its own (`display: contents`) and the page scrolls.
 */
export function ScrollCards({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const main = el?.closest("main");
    if (!el || !main) return;
    // Back from another page: where the visitor left it, set before the cards inflate.
    el.scrollTop = nav.homeColumn;
    const onScroll = () => {
      nav.homeColumn = el.scrollTop;
    };
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || el.contains(e.target as Node)) return;
      el.scrollBy({ top: e.deltaY * (e.deltaMode === 1 ? 33 : 1), behavior: "instant" });
    };
    const onKey = (e: KeyboardEvent) => scrollColumnByKey(e, el);
    el.addEventListener("scroll", onScroll, { passive: true });
    main.addEventListener("wheel", onWheel, { passive: true });
    addEventListener("keydown", onKey);
    return () => {
      el.removeEventListener("scroll", onScroll);
      main.removeEventListener("wheel", onWheel);
      removeEventListener("keydown", onKey);
    };
  }, []);
  return (
    <div ref={ref} className="home-cards">
      {children}
    </div>
  );
}
