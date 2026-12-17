"use client";

import { useLayoutEffect, useRef } from "react";
import { spring } from "@/lib/spring";
import { cn } from "@/lib/utils";
import { arrive, type View } from "@/lib/work-nav";
import {
  arriveHomeFromProject,
  arriveProjectFromHome,
  bubble,
  dropScripted,
  readingOrder,
} from "./bento-motion";

/**
 * Runs before first paint (in <head>): hides the tiles so the bubble intro can play.
 * If anything goes wrong, the page shows itself after 4s regardless.
 */
export const preIntroScript = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('pre');setTimeout(function(){document.documentElement.classList.remove('pre')},4000)}}catch(e){}`;

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A bento grid. On arrival each tile inflates from a small bubble into place
 * (Apple-style spring, 0.6s response, 0.3 bounce), rippling from the top left;
 * content then fades up and the headline rises word by word. On phones each
 * tile plays as it scrolls into view. Between home and a project the work card
 * stays on screen instead, and slides between its two columns (see bento-motion).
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
    const root = document.documentElement;
    const main = ref.current;
    root.classList.remove("pre");
    if (!main || !("animate" in Element.prototype)) return;
    const from = arrive(view);

    // Coming back to a view that was kept alive: drop the exit animation it left with.
    dropScripted(main);

    const pop = spring(0.6, 0.3);
    const soft = spring(0.5, 0);
    const sq = parseFloat(getComputedStyle(root).fontSize) * 1.25;
    // Tiles wait hidden by a held animation, not a class: parts of the grid behind Suspense
    // hydrate after this runs, and React expects their markup untouched.
    const holds = new Map<HTMLElement, Animation>();
    const play = (t: HTMLElement, delay: number) => {
      const { clip, shift } = bubble(t);
      const h1 = t.querySelector("h1");
      holds.get(t)?.cancel();
      holds.delete(t);
      t.animate(
        [
          { clipPath: clip, transform: shift },
          { clipPath: `inset(0px 0px round ${sq}px)`, transform: "none" },
        ],
        { ...pop, delay, fill: "backwards" },
      );
      t.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 180,
        delay,
        easing: "cubic-bezier(.23,1,.32,1)",
        fill: "backwards",
      });
      [...t.children].forEach((c, i) =>
        c.animate(
          [
            { opacity: 0, transform: "translateY(10px)", filter: "blur(4px)" },
            { opacity: 1, transform: "none", filter: "blur(0)" },
          ],
          { ...soft, delay: delay + pop.duration * 0.22 + i * 45, fill: "backwards" },
        ),
      );
      h1?.querySelectorAll(".wd>span").forEach((s, i) =>
        s.animate([{ transform: "translateY(105%)" }, { transform: "none" }], {
          ...soft,
          delay: delay + pop.duration * 0.26 + i * 60,
          fill: "backwards",
        }),
      );
    };

    if (view === "project" && from === "home") return arriveProjectFromHome(main);
    if (view === "home" && from === "project") return arriveHomeFromProject(main, play);

    if (reducedMotion()) {
      main.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: "ease-out" });
      return;
    }

    // Tiles already on screen play now (in reading order); the rest play as they scroll in.
    const tiles = [...main.querySelectorAll<HTMLElement>(".tile")];
    tiles.forEach((t) => holds.set(t, t.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1, fill: "forwards" })));
    const io = new IntersectionObserver(
      (entries) => {
        readingOrder(entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement)).forEach(
          (t, i) => {
            io.unobserve(t);
            play(t, 80 + i * 70);
          },
        );
      },
      { threshold: 0.12 },
    );
    const raf = requestAnimationFrame(() => {
      const onScreen = (t: HTMLElement) => {
        const r = t.getBoundingClientRect();
        return r.width > 0 && r.top < innerHeight && r.bottom > 0;
      };
      readingOrder(tiles.filter(onScreen)).forEach((t, i) => play(t, 80 + i * 70));
      tiles.filter((t) => !onScreen(t)).forEach((t) => io.observe(t));
    });
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      // Left before they scrolled in: show them, or they stay hidden on return.
      holds.forEach((a) => a.cancel());
    };
  }, [view]);

  return (
    <main
      ref={ref}
      data-bento=""
      className={cn(
        "grid h-full grid-cols-3 grid-rows-2 gap-2.5 p-2.5 max-[900px]:h-auto max-[900px]:grid-cols-1 max-[900px]:grid-rows-none",
        className,
      )}
    >
      {children}
    </main>
  );
}
