/**
 * State shared by the bento views. Next keeps visited pages mounted but hidden; this keeps the
 * home page's wheel on the last open project, and tells each view where the visitor came from,
 * to pick the right transition.
 */
/** Which page a bento belongs to; "lost" is the 404 and error pages. */
export type View = "home" | "project" | "contact" | "lost";

export const nav = {
  /** Where the home page was scrolled (on scrolling layouts), restored when coming back to it. */
  homeScroll: 0,
  /** A leaving transition is playing; further clicks wait for it. */
  busy: false,
  /** The last move was from one project to another, inside the split view. */
  switching: false,
  /** When the split view arrived from home before its details had loaded (0 if not). */
  docPending: 0,
};

/** True once, if project details that load now should still play the entrance from home. */
export function takeDocPending(): boolean {
  const pending = nav.docPending > 0 && performance.now() - nav.docPending < 2000;
  nav.docPending = 0;
  return pending;
}

let last = { view: null as View | null, from: null as View | null, at: 0 };

let lastDoc: string | null = null;

/**
 * Records the project now showing in the split view, and says whether it replaced another
 * one there (a switch) rather than arriving with the view (from home, or on first load).
 * On first load the project hydrates after the grid, so the view alone can't tell.
 */
export function docArrived(slug: string): boolean {
  const switched = last.view === "project" && lastDoc !== null && lastDoc !== slug;
  lastDoc = slug;
  return switched;
}

/**
 * Records that `view` has arrived and returns the view the visitor came from.
 * React Strict Mode runs a new page's effects twice in a row in development;
 * the second call gets the same answer as the first.
 */
export function arrive(view: View): View | null {
  const now = performance.now();
  if (last.view === view && now - last.at < 100) return last.from;
  last = { view, from: last.view, at: now };
  nav.busy = false;
  nav.switching = false;
  return last.from;
}

/* The project centred on the home page's wheel: the last one turned to, or opened. */
let wheel = 0;
export const wheelPos = {
  get: () => wheel,
  set: (i: number) => {
    wheel = i;
  },
};
