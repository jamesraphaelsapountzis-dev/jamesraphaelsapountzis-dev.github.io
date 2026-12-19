"use client";

import { useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { arrive, nav, wheelPos, type View } from "@/lib/work-nav";
import { dropScripted, enterTiles, refocus, scrollerOf, shownDoc } from "./bento-motion";

/**
 * Runs before first paint (in <head>): turns on the CSS version of the bubble intro (globals.css,
 * "First load"), so the cards inflate from the first frame instead of after the scripts load.
 * Browsers without `linear()` easing, and reduced motion, just show the page. The grid removes
 * the class when the intro has played; 6s is the fallback.
 */
export const preIntroScript = `try{var d=document.documentElement;if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&CSS.supports('animation-timing-function','linear(0,1)')){d.classList.add('intro');setTimeout(function(){d.classList.remove('intro')},6000)}}catch(e){}`;

/** Removes `intro` once its CSS animations have played, so later views don't replay them. */
function endCssIntro() {
  const root = document.documentElement;
  if (!root.classList.contains("intro")) return;
  const playing = document
    .getAnimations()
    .filter((a) => a instanceof CSSAnimation && a.animationName.startsWith("intro-"));
  Promise.allSettled(playing.map((a) => a.finished)).then(() => root.classList.remove("intro"));
}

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
          scrollerOf(doc).scrollTop = 0;
          refocus(doc.querySelector<HTMLElement>("h1"));
        } else {
          // The details load after the grid this time: it plays its own entrance.
          nav.docPending = performance.now();
        }
      } else if (from === "project") {
        // The wheel, or the project's card where the shelf shows instead.
        const drum = main.querySelector<HTMLElement>(".drum");
        refocus(drum?.checkVisibility() ? drum : main.querySelectorAll<HTMLElement>(".shelf a")[wheelPos.get()]);
      }
    }
    // First load: the cards on screen are already inflating from the HTML (or shown as they are,
    // with reduced motion). Only cards further down wait to play as they scroll in.
    if (!from) {
      endCssIntro();
      return enterTiles(main, { offScreenOnly: true });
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
