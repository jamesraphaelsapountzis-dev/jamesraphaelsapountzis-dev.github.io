import { ArrowLeft, ArrowRight } from "lucide-react";

import { work } from "@/content/site";
import { BentoGrid } from "./bento-grid";
import { BentoLink } from "./bento-link";
import { Tile } from "./tile";
import { ViewLink } from "./view-link";

/**
 * The 404 and error pages, laid out like /contact: what happened and the way back on the left,
 * every project on the right, so a broken link still leads somewhere.
 */
export function LostPage({
  code,
  title,
  text,
  action,
}: {
  /** A status code shown large over the headline, such as "404". */
  code?: string;
  title: string;
  text: string;
  /** A main action under the text, such as Try again. */
  action?: React.ReactNode;
}) {
  const words = title.split(/\s+/);
  return (
    <BentoGrid view="lost" className="grid-rows-1">
      <Tile id="lost-intro">
        <div className="head">
          <BentoLink href="/" className="back-link">
            <ArrowLeft strokeWidth={2} aria-hidden="true" />
            Portfolio
          </BentoLink>
        </div>
        {/* Centred in the space under the way back, level with the list beside it. */}
        <div className="flex flex-1 flex-col items-start justify-center py-4">
          {/* The headline says it in words; the number is for the eye. */}
          {code ? (
            <p className="lost-code" aria-hidden="true">
              {code}
            </p>
          ) : null}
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
          <p className="mt-4 max-w-[22rem] text-[1.0625rem] leading-snug text-muted-foreground">{text}</p>
          {action}
          <p className="lost-help">
            Looking for something specific?{" "}
            <BentoLink href="/contact/">
              Get in touch
              <ArrowRight strokeWidth={2} aria-hidden="true" />
            </BentoLink>
          </p>
        </div>
      </Tile>

      <Tile id="lost-work" className="col-span-2 compact:col-span-1" aria-labelledby="lost-work-title">
        <div className="head">
          <h2 id="lost-work-title">Selected work</h2>
        </div>
        {/* Centred in the space under the title, like the Experience list. */}
        <div className="flex flex-1 flex-col justify-center py-4">
          <ul className="lost-list">
            {work.map((p) => (
              <li key={p.slug}>
                <ViewLink href={`/work/${p.slug}/`} move="open" style={{ "--c": p.color } as React.CSSProperties}>
                  <span className="lost-art" aria-hidden="true" />
                  <span className="lost-name">
                    <b>{p.title}</b>
                    <span>
                      {p.kind} · {p.year}
                    </span>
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
