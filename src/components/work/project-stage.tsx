"use client";

import { MeshGradient } from "@paper-design/shaders-react";
import { useRef, useSyncExternalStore } from "react";
import { ProjectMock } from "@/components/bento/work-mocks";
import type { Project } from "@/content/site";
import { useSquircle } from "@/hooks/use-squircle";
import { cn } from "@/lib/utils";

/* Watches a media query, for the shader's palette and speed. */
function useMedia(query: string, server: boolean) {
  return useSyncExternalStore(
    (onChange) => {
      const m = matchMedia(query);
      m.addEventListener("change", onChange);
      return () => m.removeEventListener("change", onChange);
    },
    () => matchMedia(query).matches,
    () => server,
  );
}

/** Mixes a #rrggbb colour toward white or the lifted black of --mix; t is how much of the project colour stays. */
function mix(hex: string, t: number, toward: "white" | "black") {
  const n = parseInt(hex.slice(1), 16);
  const end = toward === "white" ? 255 : 24;
  const ch = (v: number) => Math.round(v * t + end * (1 - t));
  const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(ch);
  return `rgb(${rgb.join(",")})`;
}

/** The same four lights as the CSS backdrop under it (.stage in globals.css), so nothing jumps when it starts. */
function ArtLight({ color }: { color: string }) {
  const dark = useMedia("(prefers-color-scheme: dark)", false);
  const still = useMedia("(prefers-reduced-motion: reduce)", true);
  const toward = dark ? "black" : "white";
  return (
    <MeshGradient
      className="art-fx"
      aria-hidden="true"
      colors={[mix(color, 0.12, toward), mix(color, 0.46, toward), mix(color, 0.82, toward), mix(color, 0.32, toward)]}
      distortion={0.85}
      swirl={0.12}
      grainMixer={0}
      grainOverlay={0.04}
      speed={still ? 0 : 0.14}
    />
  );
}

/**
 * A project's drawn preview on its colour backdrop, with continuous corners. Decorative.
 * `fill` is the big preview on project pages: it covers its whole card, with the slow shader
 * light behind it (one per page).
 */
export function ProjectStage({
  project,
  fill,
  className,
}: {
  project: Project;
  fill?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useSquircle(ref, fill ? "tile-clip" : "clip");
  return (
    <div
      ref={ref}
      className={cn("stage", fill && "stage-fill", className)}
      style={{ "--c": project.color } as React.CSSProperties}
      aria-hidden="true"
    >
      {fill ? <ArtLight color={project.color} /> : null}
      <div className="mk">
        <ProjectMock project={project} />
      </div>
    </div>
  );
}
