"use client";

import { useRef, useState } from "react";
import { work } from "@/content/site";
import { useSquircle } from "@/hooks/use-squircle";
import { cue } from "@/lib/feedback";
import { cn } from "@/lib/utils";
import { workPos } from "@/lib/work-nav";
import { Tile } from "./tile";
import { ViewLink } from "./view-link";
import { ProjectMock } from "./work-mocks";

/**
 * Selected work, like Apple's "Take a closer look": a list of names where the chosen one opens to
 * say what it is, beside its preview on the project's own light. One is always open, starting with
 * the one the visitor last picked or read, and every open item takes the same height, so the list
 * never changes size.
 */
export function WorkCard() {
  const [on, setOn] = useState(workPos.get);
  const light = useRef<HTMLDivElement>(null);
  useSquircle(light, "tile-clip");

  return (
    <Tile id="work" aria-labelledby="work-title" style={{ "--glow": work[on].color } as React.CSSProperties}>
      <div ref={light} className="work-light" aria-hidden="true">
        <div className="art-glow">
          <i />
          <i />
        </div>
      </div>
      <div className="work-in">
        <h2 id="work-title" className="h-title">
          Selected work.
        </h2>
        <ul role="list" className="work-list">
          {work.map((p, i) => (
            <li key={p.slug} className={cn(i === on && "on")}>
              <h3>
                <button
                  type="button"
                  aria-expanded={i === on}
                  aria-disabled={i === on}
                  aria-controls={`work-${p.slug}`}
                  onClick={() => {
                    if (i === on) return;
                    // A little higher for each one down the list
                    cue("turn", { pitch: 1 + i * 0.03 });
                    workPos.set(i);
                    setOn(i);
                  }}
                >
                  {p.title}
                </button>
              </h3>
              <div id={`work-${p.slug}`} className="work-open" inert={i !== on}>
                <div>
                  <p className="h-body">{p.summary}</p>
                  <ViewLink href={`/work/${p.slug}/`} move="open" className="pill" aria-label={`View project: ${p.title}`}>
                    View project
                  </ViewLink>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <div className="work-show">
          {work.map((p, i) => (
            <div
              key={p.slug}
              className={cn("work-panel", i === on && "on")}
              style={{ "--c": p.color } as React.CSSProperties}
              inert={i !== on}
            >
              {/* The button in the list goes to the same page, so this one is for the mouse only. */}
              <ViewLink href={`/work/${p.slug}/`} move="open" className="mk" tabIndex={-1} aria-hidden="true">
                <ProjectMock project={p} />
              </ViewLink>
            </div>
          ))}
        </div>
      </div>
    </Tile>
  );
}
