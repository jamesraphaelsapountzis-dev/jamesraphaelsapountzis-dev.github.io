"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useParams } from "next/navigation";

import { shownDoc } from "@/components/bento/bento-motion";
import { EdgeGlow } from "@/components/bento/edge-glow";
import { Tile } from "@/components/bento/tile";
import { ViewLink } from "@/components/bento/view-link";
import { work } from "@/content/site";

/**
 * Left card of the split view, laid out like the one on /contact: a way back, the open project's
 * title and live link at the top, the next project at the bottom, and its edges glowing in the
 * project's colour. It stays put while the project scrolls beside it, and while the visitor moves
 * from one project to the next: only what's marked `data-swap` changes (bento-motion.ts).
 */
export function ProjectTitle() {
  const { slug } = useParams<{ slug: string }>();
  const index = Math.max(
    0,
    work.findIndex((p) => p.slug === slug),
  );
  const p = work[index];
  const next = work[(index + 1) % work.length];
  const words = p.title.split(/\s+/);

  return (
    <Tile
      id="p-title"
      className="justify-between"
      // Only the column beside it scrolls, so scrolling over this card moves that. On phones the
      // page scrolls instead, and this does nothing.
      onWheel={(e) => {
        if (e.ctrlKey) return;
        shownDoc()?.scrollBy({ top: e.deltaY * (e.deltaMode === 1 ? 33 : 1), behavior: "instant" });
      }}
    >
      <EdgeGlow color={p.color} />

      <div className="ci-top">
        <div className="head">
          <ViewLink href="/" move="home" className="back-link">
            <ArrowLeft strokeWidth={2} aria-hidden="true" />
            Portfolio
          </ViewLink>
        </div>
        <div className="ci-top items-start" data-swap="">
          {/* Each word sits in a mask so the intro animation can raise it into place. */}
          {/* Focusable, so keyboard and screen reader users land on the title when a project opens. */}
          <h1 className="say say-xl outline-none" aria-label={p.title} tabIndex={-1}>
            {words.map((w, i) => (
              <span key={i} aria-hidden="true">
                <span className="wd">
                  <span>{w}</span>
                </span>
                {i < words.length - 1 ? " " : null}
              </span>
            ))}
          </h1>
          <p className="ci-offer">{p.summary}</p>
          {p.live ? (
            <a className="pill" href={p.live} target="_blank" rel="noreferrer">
              View live
              <ArrowUpRight className="out" strokeWidth={2} aria-hidden="true" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : null}
        </div>
      </div>

      {/* Where the page scrolls, the Next project card at the end of it takes over. */}
      <ViewLink
        href={`/work/${next.slug}/`}
        move="switch"
        className="pt-next"
        aria-label={`Next project: ${next.title}`}
      >
        <span className="cap-t" data-swap="">
          <span>Next project</span>
          <b>{next.title}</b>
        </span>
        <span className="cap-go">
          <ArrowRight strokeWidth={2.25} aria-hidden="true" />
        </span>
      </ViewLink>
    </Tile>
  );
}
