import { spring } from "@/lib/spring";
import { nav } from "@/lib/work-nav";

/*
 * Page transitions between the bento views.
 *
 * Home → project (desktop): every card but Selected work deflates, the work card slides from
 * the right column to the left, and the project's cards come in from the right. Back is the
 * same in reverse. Switching project in the split view fades the column out and the new one up.
 * Phones have no split: a project slides in from the right like a pushed page, and back slides
 * it away again. With reduced motion, every change is a short crossfade.
 *
 * Leaving functions play and resolve; the caller then navigates. Arriving functions run in the
 * new view's layout effect, before it paints.
 */

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const canAnimate = () => "animate" in Element.prototype;
/** Phones, tablets or narrow windows held upright, and short screens: the stacked, scrolling layout. Keep in step
 *  with the `compact` variant in globals.css. */
export const COMPACT = "(max-width: 900px), (max-width: 1200px) and (orientation: portrait), (max-width: 1200px) and (max-height: 500px)";
export const isPhone = () => matchMedia(COMPACT).matches;

const ease = "cubic-bezier(.55,0,.75,.4)"; // ease-in: leave quickly, out of the way

/** The grid on screen; Next keeps visited pages mounted but hidden for an instant back. */
const shownMain = () =>
  [...document.querySelectorAll<HTMLElement>("main[data-bento]")].find((m) => m.checkVisibility());
/** The project column on screen. Each project page has its own, kept hidden once visited. */
export const shownDoc = (scope: ParentNode = document) =>
  [...scope.querySelectorAll<HTMLElement>("article.pdoc")].find((a) => a.checkVisibility());

const tilesOf = (scope: ParentNode) => [...scope.querySelectorAll<HTMLElement>(".tile")];
const onScreen = (el: HTMLElement) => {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.bottom > 0 && r.top < innerHeight;
};

const fade = (el: Element | null | undefined) =>
  el?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });

/** Bubble geometry for a tile: a small circle at its centre, nudged toward the screen centre. */
export function bubble(t: HTMLElement) {
  const b = t.getBoundingClientRect();
  const { width: w, height: h } = b;
  const r = Math.min(14, w / 2, h / 2);
  return {
    clip: `inset(${h / 2 - r}px ${w / 2 - r}px round ${r}px)`,
    shift: `translate(${(innerWidth / 2 - (b.left + w / 2)) * 0.08}px,${(innerHeight / 2 - (b.top + h / 2)) * 0.08}px) scale(.8)`,
  };
}

/** Top-left first, the order the eye reads the grid. */
export function readingOrder(tiles: HTMLElement[]) {
  return [...tiles].sort((a, b) => {
    const A = a.getBoundingClientRect();
    const B = b.getBoundingClientRect();
    return A.top + A.left * 0.8 - (B.top + B.left * 0.8);
  });
}

/** Drops scripted animations a view left with (its exit). CSS animations, like the glow, keep running. */
export function dropScripted(scope: Element) {
  scope
    .getAnimations({ subtree: true })
    .forEach((a) => !(a instanceof CSSAnimation || a instanceof CSSTransition) && a.cancel());
}

/** If focus was left on a view that is now hidden, put it somewhere sensible on the new one. */
function refocus(el: HTMLElement | null | undefined) {
  const a = document.activeElement as HTMLElement | null;
  if (el && (!a || a === document.body || !a.checkVisibility())) el.focus({ preventScroll: true });
}

/**
 * Deflates every tile back into a bubble (the intro in reverse, faster), then resolves.
 * `last` leaves one tile until the end, so the card that was clicked goes out last;
 * `keep` leaves one tile where it is.
 */
export function playBentoExit(last?: HTMLElement | null, keep?: HTMLElement | null): Promise<void> {
  const main = last?.closest<HTMLElement>("main[data-bento]") ?? shownMain();
  if (!main || reduced() || !canAnimate()) return Promise.resolve();

  const sq = parseFloat(getComputedStyle(document.documentElement).fontSize) * 1.25;
  const tiles = readingOrder(tilesOf(main)).filter((t) => t !== last && t !== keep && onScreen(t));
  if (last) tiles.push(last);

  const runs = tiles.map((t, i) => {
    const delay = i * 45;
    const { clip, shift } = bubble(t);
    [...t.children].forEach((c) =>
      c.animate([{ opacity: 1, filter: "blur(0)" }, { opacity: 0, filter: "blur(4px)" }], {
        duration: 140,
        delay,
        easing: "ease-in",
        fill: "forwards",
      }),
    );
    return t.animate(
      [
        { clipPath: `inset(0px 0px round ${sq}px)`, transform: "none", opacity: 1 },
        { clipPath: clip, transform: shift, opacity: 0, offset: 1 },
      ],
      { duration: 340, delay: delay + 60, easing: ease, fill: "forwards" },
    ).finished;
  });
  return Promise.all(runs).then(() => undefined);
}

/** Slides elements out sideways and fades them. */
function slideOut(els: HTMLElement[], x: string, stagger = 0): Promise<void> {
  if (reduced() || !canAnimate()) return Promise.resolve();
  return Promise.all(
    els.map(
      (el, i) =>
        el.animate([{ transform: "none", opacity: 1 }, { transform: `translateX(${x})`, opacity: 0 }], {
          duration: 220,
          delay: i * stagger,
          easing: ease,
          fill: "forwards",
        }).finished,
    ),
  ).then(() => undefined);
}

/** Raises a headline's words into place, as on first load. */
function raiseWords(scope: ParentNode, delay: number) {
  scope.querySelectorAll<HTMLElement>("h1 .wd > span").forEach((s, i) =>
    s.animate([{ transform: "translateY(105%)" }, { transform: "none" }], {
      ...spring(0.5, 0),
      delay: delay + i * 60,
      fill: "backwards",
    }),
  );
}

/** How far the work card travels between its home column (right) and the split view's (left). */
function travel(main: HTMLElement, wt: HTMLElement) {
  const gap = parseFloat(getComputedStyle(main).columnGap) || 0;
  return 2 * (wt.offsetWidth + gap);
}

/* ─── Leaving ─────────────────────────────────────────────────────────────── */

/** Home → project. Desktop keeps the work card; phones slide the page away to the left. */
export function leaveHome(): Promise<void> {
  nav.homeScroll = scrollY;
  const main = shownMain();
  if (!main) return Promise.resolve();
  if (isPhone()) return slideOut(tilesOf(main).filter(onScreen), "-14%");
  return playBentoExit(null, main.querySelector<HTMLElement>("#wt"));
}

/** Project → home. The project's cards go back out to the right; the work card stays. */
export function leaveProject(): Promise<void> {
  const doc = shownDoc();
  if (!doc) return Promise.resolve();
  if (isPhone()) return slideOut([doc], "18%");
  return slideOut(tilesOf(doc).filter(onScreen), "3rem", 35);
}

/** Project → another project: the column fades out, the new one rises in. */
export function leaveForSwitch(): Promise<void> {
  const doc = shownDoc();
  if (!doc || reduced() || !canAnimate()) return Promise.resolve();
  return doc
    .animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-0.5rem)" }], {
      duration: 150,
      easing: "ease-in",
      fill: "forwards",
    })
    .finished.then(() => undefined);
}

/* ─── Arriving ────────────────────────────────────────────────────────────── */

/**
 * The split view arriving from home: the work card slides to the left, then the project
 * column enters. If the column hasn't loaded yet, it plays its part when it does.
 */
export function arriveProjectFromHome(main: HTMLElement) {
  scrollTo(0, 0);
  const wt = main.querySelector<HTMLElement>("#wt");
  if (wt && canAnimate() && !reduced() && !isPhone())
    wt.animate([{ transform: `translateX(${travel(main, wt)}px)` }, { transform: "none" }], spring(0.6, 0));
  const doc = shownDoc(main);
  if (doc) enterDocFromHome(doc, 160);
  else nav.docPending = performance.now();
}

/** The project column's part of arriving from home: in from the right (a pushed page on phones). */
export function enterDocFromHome(doc: HTMLElement, delay = 0) {
  doc.scrollTop = 0;
  refocus(doc.querySelector<HTMLElement>("h1"));
  if (!canAnimate()) return;
  if (reduced()) return void fade(doc);
  if (isPhone()) {
    doc.animate([{ transform: "translateX(24%)", opacity: 0 }, { transform: "none", opacity: 1 }], {
      ...spring(0.5, 0),
      fill: "backwards",
    });
    return;
  }
  tilesOf(doc)
    .filter(onScreen)
    .forEach((t, i) =>
      t.animate([{ transform: "translateX(4rem)", opacity: 0 }, { transform: "none", opacity: 1 }], {
        ...spring(0.55, 0),
        delay: delay + i * 60,
        fill: "backwards",
      }),
    );
  raiseWords(doc, delay + 100);
}

/** Home arriving back from a project. `pop` inflates a tile from a bubble, as on first load. */
export function arriveHomeFromProject(main: HTMLElement, pop: (t: HTMLElement, delay: number) => void) {
  const wt = main.querySelector<HTMLElement>("#wt");
  refocus(wt?.querySelector<HTMLElement>(".drum"));
  if (isPhone()) scrollTo(0, nav.homeScroll);
  if (!canAnimate()) return;
  if (reduced()) return void fade(main);
  if (isPhone()) {
    tilesOf(main)
      .filter(onScreen)
      .forEach((t) =>
        t.animate([{ transform: "translateX(-14%)", opacity: 0 }, { transform: "none", opacity: 1 }], {
          ...spring(0.5, 0),
          fill: "backwards",
        }),
      );
    return;
  }
  if (wt) wt.animate([{ transform: `translateX(${-travel(main, wt)}px)` }, { transform: "none" }], spring(0.6, 0));
  readingOrder(tilesOf(main).filter((t) => t !== wt)).forEach((t, i) => pop(t, 180 + i * 70));
}

/** Another project arriving in the split view (or on a phone, from Next project). */
export function arriveSwitch(doc: HTMLElement) {
  scrollTo(0, 0);
  doc.scrollTop = 0;
  refocus(doc.querySelector<HTMLElement>("h1"));
  if (!canAnimate()) return;
  if (reduced()) return void fade(doc);
  tilesOf(doc)
    .filter(onScreen)
    .forEach((t, i) =>
      t.animate([{ opacity: 0, transform: "translateY(1rem)" }, { opacity: 1, transform: "none" }], {
        ...spring(0.5, 0),
        delay: i * 50,
        fill: "backwards",
      }),
    );
  raiseWords(doc, 80);
}
