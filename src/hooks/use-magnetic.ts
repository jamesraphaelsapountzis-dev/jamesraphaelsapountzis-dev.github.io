"use client";

import { type RefObject, useEffect } from "react";

type Options = {
  /** How far `target` drifts toward the pointer, as a share of the pointer's offset from its centre. */
  pull?: number;
  /** How far `follower` moves, as a share of the same offset. */
  follow?: number;
  /** Share of the remaining distance covered every 60th of a second. Lower is floatier. */
  ease?: number;
};

/**
 * Magnetic hover. While a mouse is over `target`, it drifts a little toward the
 * pointer and `follower` (an element inside it) follows further, both easing
 * into place and settling back to the centre when the mouse leaves.
 *
 * Uses the CSS `translate` property, so it adds to any `transform` the element
 * already animates (like a hover scale). Off for touch and for visitors who ask
 * for less motion.
 */
export function useMagnetic(
  target: RefObject<HTMLElement | null>,
  follower: RefObject<HTMLElement | null>,
  { pull = 0.1, follow = 0.35, ease = 0.16 }: Options = {},
) {
  useEffect(() => {
    const el = target.current;
    const inner = follower.current;
    if (!el || !inner) return;
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    const still = matchMedia("(prefers-reduced-motion: reduce)");

    let cx = 0;
    let cy = 0;
    let tx = 0; // target offset from the centre
    let ty = 0;
    let x = 0; // current offset
    let y = 0;
    let raf = 0;
    let last = 0;

    const paint = () => {
      el.style.translate = `${x * pull}px ${y * pull}px`;
      inner.style.translate = `${x * follow}px ${y * follow}px`;
    };
    const tick = (now: number) => {
      const k = 1 - Math.pow(1 - ease, Math.min(now - last, 64) / (1000 / 60));
      last = now;
      x += (tx - x) * k;
      y += (ty - y) * k;
      if (Math.abs(tx - x) < 0.1 && Math.abs(ty - y) < 0.1) {
        x = tx;
        y = ty;
        raf = 0;
      } else {
        raf = requestAnimationFrame(tick);
      }
      paint();
    };
    const run = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const on = (e: PointerEvent) => e.pointerType === "mouse" && fine.matches && !still.matches;

    const enter = (e: PointerEvent) => {
      if (!on(e)) return;
      // The centre without the drift already applied (scale keeps the centre in place).
      const r = el.getBoundingClientRect();
      cx = r.left + r.width / 2 - x * pull;
      cy = r.top + r.height / 2 - y * pull;
    };
    const move = (e: PointerEvent) => {
      if (!on(e)) return;
      if (!cx && !cy) enter(e);
      tx = e.clientX - cx;
      ty = e.clientY - cy;
      run();
    };
    const leave = () => {
      tx = 0;
      ty = 0;
      cx = 0;
      cy = 0;
      run();
    };

    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
      el.style.translate = "";
      inner.style.translate = "";
    };
  }, [target, follower, pull, follow, ease]);
}
