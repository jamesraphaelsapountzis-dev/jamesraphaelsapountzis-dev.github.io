"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { cue } from "@/lib/feedback";
import { playBentoExit } from "./bento-motion";

/**
 * A <Link> that first plays the bento exit (tiles deflate into bubbles), then
 * navigates with the App Router. The route is prefetched as usual, so the new
 * page is ready the moment the exit finishes. Modified clicks (new tab, etc.)
 * behave like any link.
 */
export function BentoLink({
  href,
  onClick,
  ...props
}: React.ComponentProps<typeof Link> & { href: string }) {
  const router = useRouter();
  const busy = useRef(false);

  return (
    <Link
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        if (busy.current) return;
        busy.current = true;
        cue("go");
        const tile = (e.currentTarget as HTMLElement).closest<HTMLElement>(".tile");
        playBentoExit(tile).then(() => {
          router.push(href, { scroll: false });
          busy.current = false;
        });
      }}
      {...props}
    />
  );
}
