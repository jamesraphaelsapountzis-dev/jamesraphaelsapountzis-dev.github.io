"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";

/* Four of the project colours. The button stays dark in both themes so the glow shows. */
const COLORS = ["#4f46e5", "#7c3aed", "#059669", "#c2410c"];
const CTA_BACK = "#171717"; // .cta's fill in globals.css, shown until the shader starts

// The shader's code (about 33 KB) loads on its own, after the page has shown.
const PulsingBorder = dynamic(() => import("@paper-design/shaders-react").then((m) => m.PulsingBorder), {
  ssr: false,
});

const REDUCE = "(prefers-reduced-motion: reduce)";
function subscribe(onChange: () => void) {
  const m = matchMedia(REDUCE);
  m.addEventListener("change", onChange);
  return () => m.removeEventListener("change", onChange);
}
const isStill = () => matchMedia(REDUCE).matches;

type Idle = Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };

/**
 * A slow glowing ring (Paper Shaders' Pulsing Border) around the "Let's talk" label. It starts
 * once the page has loaded and the browser is idle, fading in over the button's dark fill, and
 * stops drawing whenever the button is off screen or its page is hidden.
 */
export function CtaShader({ host }: { host: React.RefObject<HTMLElement | null> }) {
  // Reduced motion gets one still frame of the ring.
  const still = useSyncExternalStore(subscribe, isStill, () => true);
  const [ready, setReady] = useState(false);
  const [shown, setShown] = useState(true);

  useEffect(() => {
    const w = window as Idle;
    let stop = () => {};
    const start = () => {
      if (w.requestIdleCallback) {
        const id = w.requestIdleCallback(() => setReady(true), { timeout: 1500 });
        stop = () => window.cancelIdleCallback(id);
      } else {
        const id = window.setTimeout(() => setReady(true), 200);
        stop = () => clearTimeout(id);
      }
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      stop();
    };
  }, []);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShown(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [host]);

  if (!ready) return null;
  return (
    <PulsingBorder
      className="cta-fx"
      aria-hidden="true"
      colorBack={CTA_BACK}
      colors={COLORS}
      roundness={1}
      thickness={0.08}
      softness={0.8}
      intensity={0.25}
      bloom={0.3}
      spots={4}
      pulse={0.2}
      smoke={0.3}
      scale={0.95}
      speed={still || !shown ? 0 : 0.6}
    />
  );
}
