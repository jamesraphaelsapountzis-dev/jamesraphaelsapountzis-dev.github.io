"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";

import type { Project } from "@/content/site";
import { cue } from "@/lib/feedback";

export type QuotedProject = Project & { quote: NonNullable<Project["quote"]> };

/** What clients said, one quote at a time, on the contact page's first card. */
export function ClientQuotes({ projects }: { projects: QuotedProject[] }) {
  const [at, setAt] = useState(0);
  const n = projects.length;

  const step = (d: number) => {
    cue("pick");
    setAt((i) => (i + d + n) % n);
  };

  return (
    <section className="quotes" aria-label="What clients said">
      {/* Every quote shares one cell, so the card keeps the height of the longest. */}
      <div className="q-stack" aria-live="polite">
        {projects.map((p, i) => (
          <figure key={p.slug} className="q" data-on={i === at} inert={i !== at}>
            <blockquote>“{p.quote.text}”</blockquote>
            <figcaption>
              <b>{p.quote.name}</b>
              <span>{p.quote.role}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      {n > 1 && (
        <div className="q-nav">
          <button type="button" aria-label="Previous quote" onClick={() => step(-1)}>
            <ArrowLeft strokeWidth={2} aria-hidden="true" />
          </button>
          <button type="button" aria-label="Next quote" onClick={() => step(1)}>
            <ArrowRight strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}
