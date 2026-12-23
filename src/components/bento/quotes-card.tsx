"use client";

import { useState } from "react";
import { work } from "@/content/site";
import { Tile } from "./tile";

// The first three projects with a quote. TODO: these are placeholders; use real clients' words.
const QUOTES = work.flatMap((p) => (p.quote ? [p.quote] : [])).slice(0, 3);

/** One quote at a time, still until a dot is pressed. All share a grid cell, so nothing jumps. */
export function QuotesCard() {
  const [at, setAt] = useState(0);
  if (!QUOTES.length) return null;
  return (
    <Tile id="quotes" aria-label="What clients say">
      <div className="quotes" aria-live="polite">
        {QUOTES.map((q, i) => (
          <figure key={q.text} className={i === at ? "on" : undefined} aria-hidden={i !== at}>
            <blockquote>“{q.text}”</blockquote>
            <figcaption className="h-small">
              <b>{q.name}</b>
              <span>{q.role}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      {QUOTES.length > 1 && (
        <div className="dots" role="group" aria-label="Choose a quote">
          {QUOTES.map((q, i) => (
            <button
              key={q.text}
              type="button"
              aria-label={`Quote ${i + 1} of ${QUOTES.length}`}
              aria-pressed={i === at}
              onClick={() => setAt(i)}
            />
          ))}
        </div>
      )}
    </Tile>
  );
}
