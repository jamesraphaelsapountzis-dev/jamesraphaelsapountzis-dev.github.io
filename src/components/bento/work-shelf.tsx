"use client";

import { useLayoutEffect, useRef } from "react";
import { work, type Project } from "@/content/site";
import { cue } from "@/lib/feedback";
import { wheelPos } from "@/lib/work-nav";
import { ViewLink } from "./view-link";
import { ProjectMock } from "./work-mocks";

/** The project whose card is nearest the start of the shelf. */
function nearest(track: HTMLElement) {
  const cards = [...track.children] as HTMLElement[];
  const gap = (i: number) => Math.abs(cards[i].offsetLeft - cards[0].offsetLeft - track.scrollLeft);
  return cards.reduce((best, _, i) => (gap(i) < gap(best) ? i : best), 0);
}

function scrollToCard(track: HTMLElement, i: number, behavior: ScrollBehavior) {
  const cards = track.children as HTMLCollectionOf<HTMLElement>;
  track.scrollTo({ left: cards[i].offsetLeft - cards[0].offsetLeft, behavior });
}

function ShelfCard({ project }: { project: Project }) {
  return (
    <li>
      <ViewLink href={`/work/${project.slug}/`} move="open">
        <div className="shelf-art" style={{ "--c": project.color } as React.CSSProperties} aria-hidden="true">
          <div className="mk">
            <ProjectMock project={project} />
          </div>
        </div>
        <b>{project.title}</b>
        <span>{project.summary}</span>
      </ViewLink>
    </li>
  );
}

/**
 * Selected work where the home page scrolls (phones, and short or zoomed windows): a row of cards
 * with the next one showing at the edge, so it's clear there are more to swipe to. A wheel there
 * would compete with the page for the same up and down swipe. It scrolls natively, one card per
 * swipe. In two columns the card is tall, so the projects sit in pairs, one above the other. CSS picks which of the two shows; both keep their place through `wheelPos`.
 */
export function WorkShelf({
  current,
  onCurrent,
  labelledBy,
}: {
  current: number;
  onCurrent: (i: number) => void;
  labelledBy: string;
}) {
  const ref = useRef<HTMLUListElement>(null);

  useLayoutEffect(() => {
    const track = ref.current!;
    let shown = wheelPos.get();
    let width = 0;
    // Start on the project the visitor left, when the shelf appears and when the window changes size.
    const place = () => {
      if (track.clientWidth === width) return;
      width = track.clientWidth;
      if (!width) return;
      shown = wheelPos.get();
      scrollToCard(track, shown, "instant");
      onCurrent(shown);
    };
    const onScroll = () => {
      // Hidden, or resized and about to be put back in place.
      if (!track.clientWidth || track.clientWidth !== width) return;
      const i = nearest(track);
      if (i === shown) return;
      shown = i;
      wheelPos.set(i);
      onCurrent(i);
      // The wheel's tick, a little higher for each project along the row.
      cue("turn", { pitch: 1 + i * 0.03 });
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(track);
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ro.disconnect();
      track.removeEventListener("scroll", onScroll);
    };
  }, [onCurrent]);

  return (
    <div className="shelf">
      <ul ref={ref} className="shelf-track" aria-labelledby={labelledBy}>
        {work.map((p) => (
          <ShelfCard key={p.slug} project={p} />
        ))}
      </ul>
      {/* For the mouse, and to show how many there are. Keyboards and screen readers have the links. */}
      <div className="q-dots" aria-hidden="true">
        {work.map((p, i) => (
          <button
            key={p.slug}
            type="button"
            tabIndex={-1}
            aria-current={i === current || undefined}
            // Lights this dot for the project under it, where the cards sit in pairs
            data-pair={i === current - 1 || undefined}
            onClick={() => {
              const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
              scrollToCard(ref.current!, i, still ? "instant" : "smooth");
            }}
          />
        ))}
      </div>
    </div>
  );
}
