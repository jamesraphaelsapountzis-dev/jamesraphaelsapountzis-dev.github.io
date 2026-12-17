"use client";

import { useRef } from "react";
import { ProjectMock } from "@/components/bento/work-mocks";
import type { Project } from "@/content/site";
import { useSquircle } from "@/hooks/use-squircle";
import { cn } from "@/lib/utils";

/** A project's drawn preview on a muted stage with continuous corners. Decorative. */
export function ProjectStage({ project, className }: { project: Project; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useSquircle(ref, "clip");
  return (
    <div
      ref={ref}
      className={cn("stage", className)}
      style={{ "--c": project.color } as React.CSSProperties}
      aria-hidden="true"
    >
      <div className="mk">
        <ProjectMock project={project} />
      </div>
    </div>
  );
}
