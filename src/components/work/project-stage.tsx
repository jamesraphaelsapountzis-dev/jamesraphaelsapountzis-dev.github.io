"use client";

import { useRef } from "react";
import { ProjectMock } from "@/components/bento/work-mocks";
import type { Project } from "@/content/site";
import { useSquircle } from "@/hooks/use-squircle";
import { cn } from "@/lib/utils";

/**
 * A project's drawn preview on its colour backdrop, with continuous corners. Decorative.
 * `fill` is the big preview on project pages: it covers its whole card, with the light of the home
 * page's Selected work card turning slowly behind it (`.art-glow` in globals.css). A project with a
 * screenshot (`image`) shows it there flat and large, without the browser window (`.screen`).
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
      {fill ? (
        <div className="art-glow" style={{ "--glow": project.color } as React.CSSProperties}>
          <i />
          <i />
        </div>
      ) : null}
      {fill && project.image ? (
        <div className="screen">
          <img src={project.image} alt="" decoding="async" />
        </div>
      ) : (
        <div className="mk">
          <ProjectMock project={project} />
        </div>
      )}
    </div>
  );
}
