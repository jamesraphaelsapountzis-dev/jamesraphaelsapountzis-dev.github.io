"use client";

import { useLayoutEffect, useRef } from "react";
import { spring } from "@/lib/spring";
import { cn } from "@/lib/utils";

/**
 * Runs before first paint (in <head>): hides the tiles so the bubble intro can play.
 * If anything goes wrong, the page shows itself after 4s regardless.
 */
export const preIntroScript = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('pre');setTimeout(function(){document.documentElement.classList.remove('pre')},4000)}}catch(e){}`;

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Bubble geometry for a tile: a small circle at its centre, nudged toward the screen centre. */
function bubble(t: HTMLElement) {
  const b = t.getBoundingClientRect();
  const { width: w, height: h } = b;
  const r = Math.min(14, w / 2, h / 2);
  return {
    clip: `inset(${h / 2 - r}px ${w / 2 - r}px round ${r}px)`,
    shift: `translate(${(innerWidth / 2 - (b.left + w / 2)) * 0.08}px,${(innerHeight / 2 - (b.top + h / 2)) * 0.08}px) scale(.8)`,
  };
}

/** Top-left first, the order the eye reads the grid. */
function readingOrder(tiles: HTMLElement[]) {
  return [...tiles].sort((a, b) => {
    const A = a.getBoundingClientRect();
    const B = b.getBoundingClientRect();
    return A.top + A.left * 0.8 - (B.top + B.left * 0.8);
  });
}

/**
 * Deflates every tile back into a bubble (the intro in reverse, faster), then resolves.
 * `last` leaves one tile until the end, so the card that was clicked goes out last.
 */
export function playBentoExit(last?: HTMLElement | null): Promise<void> {
  // The grid that was clicked; Next keeps the previous page mounted (hidden) for instant back.
  const main =
    last?.closest<HTMLElement>("main[data-bento]") ??
    [...document.querySelectorAll<HTMLElement>("main[data-bento]")].find((m) => m.checkVisibility());
  if (!main || reducedMotion() || !("animate" in Element.prototype)) return Promise.resolve();

  const sq = parseFloat(getComputedStyle(document.documentElement).fontSize) * 1.25;
  const tiles = readingOrder([...main.querySelectorAll<HTMLElement>(".tile")]).filter((t) => t !== last);
  if (last) tiles.push(last);

  const ease = "cubic-bezier(.55,0,.75,.4)"; // ease-in: leave quickly, out of the way
  const runs = tiles.map((t, i) => {
    const delay = i * 45;
    const { clip, shift } = bubble(t);
    [...t.children].forEach((c) =>
      c.animate([{ opacity: 1, filter: "blur(0)" }, { opacity: 0, filter: "blur(4px)" }], {
        duration: 140,
        delay,
        easing: "ease-in",
        fill: "forwards",
      }),
    );
    const shape = t.animate(
      [
        { clipPath: `inset(0px 0px round ${sq}px)`, transform: "none", opacity: 1 },
        { clipPath: clip, transform: shift, opacity: 0, offset: 1 },
      ],
      { duration: 340, delay: delay + 60, easing: ease, fill: "forwards" },
    );
    return shape.finished;
  });
  return Promise.all(runs).then(() => undefined);
}

/**
 * A bento grid. On arrival each tile inflates from a small bubble into place
 * (Apple-style spring, 0.6s response, 0.3 bounce), rippling from the top left;
 * content then fades up and the headline rises word by word. On phones each
 * tile plays as it scrolls into view. Plays on full loads and client navigations.
 */
export function BentoGrid({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);

  // Layout effect: hide tiles before the browser paints the new route.
  useLayoutEffect(() => {
    const root = document.documentElement;
    const main = ref.current;
    if (!main || !("animate" in Element.prototype)) return;

    if (reducedMotion()) {
      root.classList.remove("pre");
      main.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: "ease-out" });
      return;
    }

    // Coming back to a page that was kept alive: drop the exit animation it left with.
    main.getAnimations({ subtree: true }).forEach((a) => a.cancel());

    const pop = spring(0.6, 0.3);
    const soft = spring(0.5, 0);
    const tiles = [...main.querySelectorAll<HTMLElement>(".tile")];
    const h1 = main.querySelector("h1");
    tiles.forEach((t) => t.classList.add("hid"));
    root.classList.remove("pre");
    const sq = parseFloat(getComputedStyle(root).fontSize) * 1.25;

    const play = (t: HTMLElement, delay: number) => {
      const { clip, shift } = bubble(t);
      t.classList.remove("hid");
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
      if (h1 && t.contains(h1))
        h1.querySelectorAll(".wd>span").forEach((s, i) =>
          s.animate([{ transform: "translateY(105%)" }, { transform: "none" }], {
            ...soft,
            delay: delay + pop.duration * 0.26 + i * 60,
            fill: "backwards",
          }),
        );
    };

    // Tiles already on screen play now (in reading order); the rest play as they scroll in.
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
    };
  }, []);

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
