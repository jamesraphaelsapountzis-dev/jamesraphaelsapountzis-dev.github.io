"use client";

import { useRef, useState } from "react";

import type { Project } from "@/content/site";
import { cue } from "@/lib/feedback";

export type QuotedProject = Project & { quote: NonNullable<Project["quote"]> };

/**
 * What clients said, one quote at a time, above the contact page's headline.
 * Page dots switch quotes, as on iPhone; a sideways swipe on the quote does too.
 */
export function ClientQuotes({ projects }: { projects: QuotedProject[] }) {
  const [at, setAt] = useState(0);
  const dots = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const n = projects.length;

  const go = (i: number, focus = false) => {
    const next = (i + n) % n;
    if (next === at) return;
    cue("pick");
    setAt(next);
    if (focus) dots.current?.querySelectorAll("button")[next]?.focus();
  };

  return (
    <section className="quotes" aria-label="What clients said">
      {/* Every quote shares one cell, so the card keeps the height of the longest. */}
      <div
        className="q-stack"
        aria-live="polite"
        onPointerDown={(e) => {
          start.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          const s = start.current;
          start.current = null;
          if (!s || n < 2) return;
          const dx = e.clientX - s.x;
          // A deliberate sideways swipe, not a tap or a vertical scroll.
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(at + (dx < 0 ? 1 : -1));
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
      >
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
        <div
          ref={dots}
          className="q-dots"
          role="group"
          aria-label="Choose a quote"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
              e.preventDefault();
              go(at + (e.key === "ArrowRight" ? 1 : -1), true);
            }
          }}
        >
          {projects.map((p, i) => (
            <button
              key={p.slug}
              type="button"
              aria-label={`Quote ${i + 1} of ${n}`}
              aria-current={i === at || undefined}
              onClick={() => go(i)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
