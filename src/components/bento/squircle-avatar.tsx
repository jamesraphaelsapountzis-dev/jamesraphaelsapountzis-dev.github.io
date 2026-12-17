"use client";

import Image from "next/image";
import { useRef } from "react";
import { useSquircle } from "@/hooks/use-squircle";

export function SquircleAvatar({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useSquircle(ref, "avatar");
  return (
    <div
      ref={ref}
      className="av relative grid h-[4.75rem] w-[4.75rem] shrink-0 place-items-center overflow-hidden bg-muted"
    >
      <Image src={src} alt={alt} width={320} height={320} priority sizes="104px" />
    </div>
  );
}
