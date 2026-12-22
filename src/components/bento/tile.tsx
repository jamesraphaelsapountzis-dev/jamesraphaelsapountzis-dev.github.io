"use client";

import { useRef } from "react";
import { useSquircle } from "@/hooks/use-squircle";
import { cn } from "@/lib/utils";

/** A bento card with Apple continuous corners. */
export function Tile({ className, ...props }: React.ComponentProps<"section">) {
  const ref = useRef<HTMLElement>(null);
  useSquircle(ref, "tile");
  return <section ref={ref} className={cn("tile", className)} {...props} />;
}

/** Same surface on a <div>, for cards that set their own role. */
export function TileDiv({ className, ...props }: React.ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);
  useSquircle(ref, "tile");
  return <div ref={ref} className={cn("tile", className)} {...props} />;
}
