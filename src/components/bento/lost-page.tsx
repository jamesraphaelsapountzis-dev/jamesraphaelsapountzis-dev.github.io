import { ArrowLeft, ArrowRight } from "lucide-react";

import { ProjectStage } from "@/components/work/project-stage";
import { work } from "@/content/site";
import { BentoGrid } from "./bento-grid";
import { BentoLink } from "./bento-link";
import { Tile } from "./tile";
import { ViewLink } from "./view-link";

/**
 * The 404 and error pages, laid out like /contact: what happened and the way back at the top of
 * the left card, a way to get in touch at the bottom. Every project is on the right, so a broken
 * link still leads somewhere. Each row shows the project's preview on its colour, like the Next project
 * card, and is set like the home page's Selected work: the name, with the project's type under it.
 */
export function LostPage({
  title,
  text,
  next,
  help,
  action,
}: {
  title: string;
  /** What happened, in black under the headline. */
  text: string;
  /** What to do about it, in grey. */
  next: string;
  /** The question that leads to Get in touch. */
  help: string;
  /** A main action under the text, such as Try again. */
  action?: React.ReactNode;
}) {
  const words = title.split(/\s+/);
  return (
    <BentoGrid view="lost" className="grid-rows-1">
      <Tile id="lost-intro" className="justify-between">
        <div className="ci-top">
          <div className="head">
            <BentoLink href="/" className="back-link">
              <ArrowLeft strokeWidth={2} aria-hidden="true" />
              Portfolio
            </BentoLink>
          </div>
          <div>
            {/* Each word sits in a mask so the entrance can raise it into place. */}
            <h1 className="say say-xl" aria-label={title}>
              {words.map((w, i) => (
                <span key={i} aria-hidden="true">
                  <span className="wd">
                    <span>{w}</span>
                  </span>
                  {i < words.length - 1 ? " " : null}
                </span>
              ))}
            </h1>
            {/* Set like the line under the contact page's headline. */}
            <p className="mt-5 text-balance text-[1.3rem] font-medium leading-snug tracking-[-0.02em]">
              {text} <span className="block text-muted-foreground">{next}</span>
            </p>
            {action}
          </div>
        </div>
        <p className="lost-help">
          {help}{" "}
          <BentoLink href="/contact/">
            Get in touch
            <ArrowRight strokeWidth={2} aria-hidden="true" />
          </BentoLink>
        </p>
      </Tile>

      <Tile id="lost-work" className="col-span-2 compact:col-span-1" aria-labelledby="lost-work-title">
        <div className="head">
          <h2 id="lost-work-title">Selected work</h2>
        </div>
        {/* Starts level with the headline. */}
        <div className="pt-5 compact:pt-2">
          <ul className="lost-list">
            {work.map((p) => (
              <li key={p.slug}>
                <ViewLink href={`/work/${p.slug}/`} move="open" style={{ "--c": p.color } as React.CSSProperties}>
                  <span className="lost-thumb">
                    <ProjectStage project={p} />
                  </span>
                  <span className="lost-name">
                    <b>{p.title}</b>
                    <span>{p.kind}</span>
                  </span>
                  <ArrowRight className="lost-go" strokeWidth={2} aria-hidden="true" />
                </ViewLink>
              </li>
            ))}
          </ul>
        </div>
      </Tile>
    </BentoGrid>
  );
}
