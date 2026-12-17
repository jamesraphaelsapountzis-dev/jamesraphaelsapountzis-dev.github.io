"use client";

import { useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { arrive, nav, type View } from "@/lib/work-nav";
import { dropScripted, enterTiles, refocus, shownDoc } from "./bento-motion";

/**
 * Runs before first paint (in <head>): hides the tiles so the bubble intro can play.
 * If anything goes wrong, the page shows itself after 4s regardless.
 */
export const preIntroScript = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('pre');setTimeout(function(){document.documentElement.classList.remove('pre')},4000)}}catch(e){}`;

/**
 * A bento grid. Every time it is shown, on first load or arriving from another page, its
 * tiles inflate from small bubbles into place (see enterTiles in bento-motion).
 */
export function BentoGrid({
  children,
  className,
  view,
}: {
  children: React.ReactNode;
  className?: string;
  view: View;
}) {
  const ref = useRef<HTMLElement>(null);

  // Layout effect: set the tiles up before the browser paints the new view.
  useLayoutEffect(() => {
    document.documentElement.classList.remove("pre");
    const main = ref.current;
    if (!main || !("animate" in Element.prototype)) return;
    const from = arrive(view);

    // Coming back to a view that was kept alive: drop the exit animation it left with.
    dropScripted(main);

    if (from && from !== view) {
      // A new page starts at the top; home returns to where the visitor left it.
      scrollTo(0, view === "home" ? nav.homeScroll : 0);
      if (view === "project") {
        const doc = shownDoc(main);
        if (doc) {
          doc.scrollTop = 0;
          refocus(doc.querySelector<HTMLElement>("h1"));
        } else {
          // The project column loads after the grid this time: it plays its own entrance.
          nav.docPending = performance.now();
        }
      } else if (from === "project") {
        refocus(main.querySelector<HTMLElement>(".drum"));
      }
    }
    return enterTiles(main);
  }, [view]);

  return (
    <main
      ref={ref}
      data-bento=""
      className={cn(
        "grid h-full grid-cols-3 grid-rows-2 gap-2.5 p-2.5 compact:h-auto compact:grid-cols-1 compact:grid-rows-none",
        className,
      )}
    >
      {children}
    </main>
  );
}
