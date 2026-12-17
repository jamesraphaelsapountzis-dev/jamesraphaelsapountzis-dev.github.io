"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { cue } from "@/lib/feedback";
import { nav } from "@/lib/work-nav";
import { leaveForSwitch, playBentoExit } from "./bento-motion";

type Router = ReturnType<typeof useRouter>;

/** Where a link goes: into a project from home, back home, or to another project. */
export type Move = "open" | "home" | "switch";

/**
 * Plays the leaving half of a transition, then navigates: the cards deflate, `from` (the clicked
 * element's card) last, as on the way to contact. Switching project only fades the project
 * column, and replaces the address instead of adding to history, so Back always goes home.
 */
export function goTo(
  router: Router,
  move: Move,
  href: string,
  { sound = true, from }: { sound?: boolean; from?: Element | null } = {},
) {
  if (nav.busy) return;
  nav.busy = true;
  // Never stay stuck if the new view doesn't report in (arrive() clears it).
  setTimeout(() => (nav.busy = false), 1500);
  if (sound) cue("go");
  const leave = move === "switch" ? leaveForSwitch() : playBentoExit(from?.closest<HTMLElement>(".tile"));
  leave.then(() => {
    if (move === "switch") router.replace(href, { scroll: false });
    else router.push(href, { scroll: false });
  });
}

/** A <Link> between home and the project view. Modified clicks (new tab, etc.) behave like any link. */
export function ViewLink({
  href,
  move,
  onClick,
  ...props
}: React.ComponentProps<typeof Link> & { href: string; move: Move }) {
  const router = useRouter();
  return (
    <Link
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        goTo(router, move, href, { from: e.currentTarget });
      }}
      {...props}
    />
  );
}
