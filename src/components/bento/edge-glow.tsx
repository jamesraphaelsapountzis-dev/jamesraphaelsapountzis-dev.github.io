"use client";

import { useRef } from "react";
import { useSquircle } from "@/hooks/use-squircle";

/**
 * A glow around a card's edges in a project's colour, fading in toward the middle. The colour
 * fades over when it changes. The card needs `isolation: isolate` (globals.css) to keep it behind
 * its content.
 */
export function EdgeGlow({ color }: { color: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useSquircle(ref, "tile-clip");
  return (
    <div ref={ref} className="edge-glow" aria-hidden="true" style={{ "--glow": color } as React.CSSProperties} />
  );
}
