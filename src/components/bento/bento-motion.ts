import { spring } from "@/lib/spring";
import { nav } from "@/lib/work-nav";

/*
 * Page transitions between the bento views.
 *
 * Moving between pages (home, a project, contact): every card on screen deflates into a bubble,
 * the clicked card last, then the new page's cards inflate from bubbles in reading order, as on
 * first load. Cards further down a scrolling page inflate as they come into view. Switching
 * project in the split view leaves the title card in place: its text and the project column fade
 * out, and the new ones rise in.
 * With reduced motion, every change is a short crossfade.
 *
 * Leaving functions play and resolve; the caller then navigates. Arriving functions run in the
 * new view's layout effect, before it paints.
 */

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const canAnimate = () => "animate" in Element.prototype;

const ease = "cubic-bezier(.55,0,.75,.4)"; // ease-in: leave quickly, out of the way

/** The grid on screen; Next keeps visited pages mounted but hidden for an instant back. */
const shownMain = () =>
  [...document.querySelectorAll<HTMLElement>("main[data-bento]")].find((m) => m.checkVisibility());
/** The project column on screen. Each project page has its own, kept hidden once visited. */
export const shownDoc = (scope: ParentNode = document) =>
  [...scope.querySelectorAll<HTMLElement>("article.pdoc")].find((a) => a.checkVisibility());
/** The title card beside a project column. It stays from project to project. */
const titleOf = (doc: HTMLElement) => doc.closest("main")?.querySelector<HTMLElement>("#p-title");
const swapsOf = (card: HTMLElement | null | undefined) => [
  ...(card?.querySelectorAll<HTMLElement>("[data-swap]") ?? []),
];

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
export function refocus(el: HTMLElement | null | undefined) {
  const a = document.activeElement as HTMLElement | null;
  if (el && (!a || a === document.body || !a.checkVisibility())) el.focus({ preventScroll: true });
}

/* ─── Leaving ─────────────────────────────────────────────────────────────── */

/**
 * Deflates every tile on screen back into a bubble (the entrance in reverse, faster), then
 * resolves. `last` (the clicked card) goes out last. Leaving home remembers where it was
 * scrolled, so coming back returns there.
 */
export function playBentoExit(last?: HTMLElement | null): Promise<void> {
  const main = last?.closest<HTMLElement>("main[data-bento]") ?? shownMain();
  if (main?.querySelector("#intro")) nav.homeScroll = scrollY;
  if (!main || reduced() || !canAnimate()) return Promise.resolve();

  const sq = parseFloat(getComputedStyle(document.documentElement).fontSize) * 1.25;
  const tiles = readingOrder(tilesOf(main)).filter((t) => t !== last && onScreen(t));
  if (last && onScreen(last)) tiles.push(last);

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

/** Project → another project: the column and the title card's text fade out, the new ones rise in. */
export function leaveForSwitch(): Promise<void> {
  const doc = shownDoc();
  if (!doc || reduced() || !canAnimate()) return Promise.resolve();
  const runs = [doc, ...swapsOf(titleOf(doc))].map(
    (el) =>
      el.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-0.5rem)" }], {
        duration: 150,
        easing: "ease-in",
        fill: "forwards",
      }).finished,
  );
  return Promise.all(runs).then(() => undefined);
}

/* ─── Arriving ────────────────────────────────────────────────────────────── */

/**
 * Inflates each visible tile in `scope` from a small bubble into place (Apple-style spring,
 * 0.6s response, 0.3 bounce), rippling from the top left; content then fades up and the
 * headline rises word by word. Tiles on screen play now; the rest wait hidden and play as
 * they scroll into view. Returns the cleanup for the view's effect.
 */
export function enterTiles(scope: HTMLElement, { offScreenOnly = false } = {}): () => void {
  if (!canAnimate()) return () => {};
  if (reduced()) {
    if (!offScreenOnly) fade(scope);
    return () => {};
  }
  const pop = spring(0.6, 0.3);
  const soft = spring(0.5, 0);
  const sq = parseFloat(getComputedStyle(document.documentElement).fontSize) * 1.25;
  // Tiles wait hidden by a held animation, not a class: parts of the grid behind Suspense
  // hydrate after this runs, and React expects their markup untouched.
  const holds = new Map<HTMLElement, Animation>();
  const play = (t: HTMLElement, delay: number) => {
    const { clip, shift } = bubble(t);
    holds.get(t)?.cancel();
    holds.delete(t);
    t.animate(
      [
        { clipPath: clip, transform: shift },
        { clipPath: `inset(0px 0px round ${sq}px)`, transform: "none" },
      ],
      { ...pop, delay, fill: "backwards" },
    );
    t.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 180,
      delay,
      easing: "cubic-bezier(.23,1,.32,1)",
      fill: "backwards",
    });
    [...t.children].forEach((c, i) =>
      c.animate(
        [
          { opacity: 0, transform: "translateY(10px)", filter: "blur(4px)" },
          { opacity: 1, transform: "none", filter: "blur(0)" },
        ],
        { ...soft, delay: delay + pop.duration * 0.22 + i * 45, fill: "backwards" },
      ),
    );
    t.querySelectorAll("h1 .wd > span").forEach((s, i) =>
      s.animate([{ transform: "translateY(105%)" }, { transform: "none" }], {
        ...soft,
        delay: delay + pop.duration * 0.26 + i * 60,
        fill: "backwards",
      }),
    );
  };

  // Only tiles that are shown: kept-alive project columns stay out of it while hidden. On first
  // load the ones on screen are already playing the CSS intro; only the rest are handled here.
  const tiles = tilesOf(scope).filter((t) => t.checkVisibility() && !(offScreenOnly && onScreen(t)));
  tiles.forEach((t) => holds.set(t, t.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1, fill: "forwards" })));
  const io = new IntersectionObserver(
    (entries) => {
      readingOrder(entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement)).forEach((t, i) => {
        io.unobserve(t);
        play(t, 80 + i * 70);
      });
    },
    // A strip, not a share of the card: a tall card that only peeks in would stay blank.
    { rootMargin: "0px 0px -32px" },
  );
  const raf = requestAnimationFrame(() => {
    if (!offScreenOnly) readingOrder(tiles.filter(onScreen)).forEach((t, i) => play(t, 80 + i * 70));
    // Whatever hasn't played, including a card that a late layout shift has just brought on screen.
    tiles.filter((t) => holds.has(t)).forEach((t) => io.observe(t));
  });
  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    // Left before they scrolled in: show them, or they stay hidden on return.
    holds.forEach((a) => a.cancel());
  };
}

/** Another project arriving in the split view (or on a phone, from Next project). */
export function arriveSwitch(doc: HTMLElement) {
  scrollTo(0, 0);
  doc.scrollTop = 0;
  const card = titleOf(doc);
  const swaps = swapsOf(card);
  refocus(card?.querySelector<HTMLElement>("h1"));
  if (!canAnimate()) return;
  if (card) dropScripted(card);
  if (reduced()) return [doc, ...swaps].forEach(fade);
  swaps.forEach((el) =>
    el.animate([{ opacity: 0, transform: "translateY(0.5rem)" }, { opacity: 1, transform: "none" }], spring(0.5, 0)),
  );
  tilesOf(doc)
    .filter(onScreen)
    .forEach((t, i) =>
      t.animate([{ opacity: 0, transform: "translateY(1rem)" }, { opacity: 1, transform: "none" }], {
        ...spring(0.5, 0),
        delay: i * 50,
        fill: "backwards",
      }),
    );
  card?.querySelectorAll<HTMLElement>("h1 .wd > span").forEach((s, i) =>
    s.animate([{ transform: "translateY(105%)" }, { transform: "none" }], {
      ...spring(0.5, 0),
      delay: 80 + i * 60,
      fill: "backwards",
    }),
  );
}
