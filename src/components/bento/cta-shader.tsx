"use client";

import { PulsingBorder } from "@paper-design/shaders-react";
import { useSyncExternalStore } from "react";

/* Four of the project colours. The button stays dark in both themes so the glow shows. */
const COLORS = ["#4f46e5", "#7c3aed", "#059669", "#c2410c"];
const CTA_BACK = "#171717"; // .cta's fill in globals.css, shown until the shader starts

const REDUCE = "(prefers-reduced-motion: reduce)";
function subscribe(onChange: () => void) {
  const m = matchMedia(REDUCE);
  m.addEventListener("change", onChange);
  return () => m.removeEventListener("change", onChange);
}
const isStill = () => matchMedia(REDUCE).matches;

/** A slow glowing ring (Paper Shaders' Pulsing Border) around the "Let's talk" label. */
export function CtaShader() {
  // Reduced motion gets one still frame of the ring.
  const still = useSyncExternalStore(subscribe, isStill, () => true);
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
      speed={still ? 0 : 0.6}
    />
  );
}
