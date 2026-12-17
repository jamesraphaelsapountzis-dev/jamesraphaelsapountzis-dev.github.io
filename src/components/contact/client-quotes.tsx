"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";

import type { Project } from "@/content/site";
import { cue } from "@/lib/feedback";

export type QuotedProject = Project & { quote: NonNullable<Project["quote"]> };

/** How long each quote shows before the next one, in ms. */
const DWELL = 7000;

const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (onChange: () => void) => {
  const mq = matchMedia(REDUCE);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

/**
 * What clients said, one quote at a time, at the bottom of the contact page's first card.
 * Quotes move on by themselves; the current page dot fills as each one plays, as on apple.com,
 * and the button beside the dots pauses them. They also hold while the pointer rests on them,
 * while a dot has keyboard focus and while the tab is hidden. With reduced motion they wait for
 * play. Page dots, a sideways swipe or the arrow keys on the dots switch them by hand.
 */
export function ClientQuotes({
  projects,
  at,
  onAt,
}: {
  projects: QuotedProject[];
  at: number;
  onAt: (i: number) => void;
}) {
  const n = projects.length;
  const reduced = useSyncExternalStore(
    subscribeReduced,
    () => matchMedia(REDUCE).matches,
    () => false,
  );
  // "auto" plays unless the visitor prefers reduced motion; the button sets "play" or "pause".
  const [choice, setChoice] = useState<"auto" | "play" | "pause">("auto");
  const playing = n > 1 && (choice === "play" || (choice === "auto" && !reduced));

  const dots = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLElement>(null);
  const timer = useRef<Animation | null>(null);
  const holds = useRef({ hover: false, focus: false, hidden: false });
  const start = useRef<{ x: number; y: number } | null>(null);

  // Pause or resume the current quote's timer for whatever is holding it.
  const sync = () => {
    const a = timer.current;
    if (!a || a.playState === "finished") return;
    const h = holds.current;
    if (h.hover || h.focus || h.hidden) a.pause();
    else a.play();
  };

  // The timer is the fill in the current dot: when it is full, the next quote shows. Started
  // after the page's own entrance (an effect, not a layout effect), which clears scripted
  // animations as it plays.
  useEffect(() => {
    const el = fill.current;
    if (!playing || !el) return;
    const a = el.animate([{ transform: "translateX(-100%)" }, { transform: "none" }], {
      duration: DWELL,
      easing: "linear",
      fill: "forwards",
    });
    a.onfinish = () => onAt((at + 1) % n);
    timer.current = a;
    sync();
    return () => {
      a.cancel();
      timer.current = null;
    };
  }, [playing, at, n, onAt]);

  useEffect(() => {
    const onVisibility = () => {
      holds.current.hidden = document.hidden;
      sync();
    };
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const hold = (key: "hover" | "focus", on: boolean) => {
    holds.current[key] = on;
    sync();
  };

  const go = (i: number, focus = false) => {
    const next = (i + n) % n;
    if (next === at) return;
    cue("pick");
    onAt(next);
    if (focus) dots.current?.querySelectorAll("button")[next]?.focus();
  };

  return (
    <section
      className="quotes"
      aria-label="What clients said"
      onPointerEnter={(e) => e.pointerType === "mouse" && hold("hover", true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && hold("hover", false)}
      onFocus={(e) => hold("focus", e.target.matches(":focus-visible"))}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) hold("focus", false);
      }}
    >
      {/* Every quote shares one cell, so the card keeps the height of the longest. While they
          play by themselves, screen readers aren't interrupted by each change. */}
      <div
        className="q-stack"
        aria-live={playing ? "off" : "polite"}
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
        <div className="q-ctrl">
          <div
            ref={dots}
            className="q-dots"
            data-playing={playing || undefined}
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
              >
                {i === at && playing && (
                  <span className="q-bar" aria-hidden="true">
                    <i ref={fill} />
                  </span>
                )}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="q-play"
            aria-label={playing ? "Pause quotes" : "Play quotes"}
            onClick={() => {
              cue("pick");
              setChoice(playing ? "pause" : "play");
            }}
          >
            {playing ? (
              <Pause fill="currentColor" strokeWidth={0} aria-hidden="true" />
            ) : (
              <Play fill="currentColor" strokeWidth={0} aria-hidden="true" />
            )}
          </button>
        </div>
      )}
    </section>
  );
}
