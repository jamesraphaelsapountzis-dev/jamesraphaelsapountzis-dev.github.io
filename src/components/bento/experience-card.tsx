"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { experience } from "@/content/site";
import { cue } from "@/lib/feedback";
import { cn } from "@/lib/utils";
import { TileDiv } from "./tile";

// The number and the list share one grid cell, so one fades into the other in place.
const LAYER =
  "col-start-1 row-start-1 flex flex-col justify-end transition-[opacity,transform,filter] duration-500 ease-(--ease)";
const AWAY = "pointer-events-none opacity-0 blur-[6px]";

/**
 * One big number and what it was spent on, like a highlight card on apple.com. The plus button
 * swaps it for the jobs; they are in the page's HTML either way, so search engines read them.
 */
export function ExperienceCard() {
  const [open, setOpen] = useState(false);
  return (
    <TileDiv id="experience" className="relative" role="region" aria-labelledby="experience-title">
      <div className="head">
        <h2 id="experience-title">Experience</h2>
      </div>
      {/* The number is sized from the card's width (cqi), so it fits in every layout. */}
      <div className="@container grid flex-1">
        <div className={cn(LAYER, open && `${AWAY} -translate-y-3`)} inert={open}>
          <p className="whitespace-nowrap text-[29cqi] font-semibold leading-[0.9] tracking-[-0.05em]">
            {experience.total}
          </p>
          <p className="mt-5 max-w-[20em] text-balance pr-14 text-[1.3rem] font-medium leading-snug tracking-[-0.02em]">
            {experience.focus}
          </p>
        </div>
        <ol
          id="experience-jobs"
          role="list"
          className={cn(LAYER, "list-none p-0", !open && `${AWAY} translate-y-3`)}
          inert={!open}
        >
          {experience.jobs.map((job) => (
            <li
              key={`${job.from}-${job.title}-${job.org}`}
              className="py-1.5 text-[1.1rem] font-medium leading-snug tracking-[-0.015em] first:pt-0 last:pb-0 last:pr-14 [@media(max-height:42em)_and_(min-width:901px)]:py-0.5 [@media(max-height:42em)_and_(min-width:901px)]:text-[1rem] [@media(max-height:42em)_and_(min-width:901px)]:leading-tight"
            >
              {job.title}, {job.org}
              <div className="text-[max(1rem,12px)] text-muted-foreground">
                <span className="whitespace-nowrap">
                  {job.from}–{job.to}.
                </span>{" "}
                {job.did}
              </div>
            </li>
          ))}
        </ol>
      </div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="experience-jobs"
        aria-label={open ? "Hide the jobs" : "Show the jobs"}
        onClick={() => {
          cue("pick");
          setOpen(!open);
        }}
        className="absolute bottom-6 right-6 grid size-11 cursor-pointer place-items-center rounded-full bg-foreground text-background transition-transform duration-150 after:absolute after:-inset-1.5 active:scale-95"
      >
        <Plus
          strokeWidth={2}
          aria-hidden="true"
          className={cn("size-5 transition-transform duration-500 ease-(--ease)", open && "rotate-45")}
        />
      </button>
    </TileDiv>
  );
}
