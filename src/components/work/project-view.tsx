import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";

import { BentoLink } from "@/components/bento/bento-link";
import { Tile } from "@/components/bento/tile";
import { ViewLink } from "@/components/bento/view-link";
import { about, work } from "@/content/site";
import { cn } from "@/lib/utils";
import { ProjectDoc } from "./project-doc";
import { ProjectStage } from "./project-stage";

// Text is set like the home page's cards: one big line, and one size for everything under it. Short
// cards keep it at the bottom; the case study, two cells tall, starts at the top.
const BIG = "text-[2.9rem] font-semibold leading-[1] tracking-[-0.045em]";
const LINE = "text-[1.3rem] font-medium leading-snug tracking-[-0.02em]";

/** A paragraph of the case study: its point in black, then the rest in grey on the same line. */
function Point({ lead, children }: { lead: string; children: string }) {
  return (
    <div className={cn(LINE, "text-pretty text-muted-foreground")}>
      <h3 className="inline text-foreground">{lead}.</h3> <p className="inline">{children}</p>
    </div>
  );
}

/**
 * One project, as the right-hand side of the split view (the work layout puts its title card
 * beside it), in the order a recruiter reads it: your role with the stack beside the results, then
 * the preview, two by two, whose top half shows when the page opens. Under it come the case study,
 * the details, and what the client said with the ways to get in touch. Where the page scrolls
 * instead, the next project comes last; beside the title card, that card has it.
 */
export function ProjectView({ index }: { index: number }) {
  const p = work[index];
  const next = work[(index + 1) % work.length];
  const details: [string, React.ReactNode][] = [
    ["Client", p.client],
    ["Type", p.kind],
    ["Year", p.year],
  ];
  if (p.code) {
    details.push([
      "Code",
      "href" in p.code ? (
        <a className="text-link" href={p.code.href} target="_blank" rel="noopener noreferrer">
          {p.code.label}
          <ArrowUpRight strokeWidth={2} aria-hidden="true" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ) : (
        p.code.note
      ),
    ]);
  }

  return (
    <ProjectDoc slug={p.slug} index={index}>
      {/* The art fills the card, so its heading is for screen readers only. */}
      <Tile id="p-preview" aria-labelledby={`${p.slug}-preview`}>
        <h2 id={`${p.slug}-preview`} className="sr-only">
          Preview
        </h2>
        <ProjectStage project={p} fill />
      </Tile>

      <Tile id="p-role" aria-labelledby={`${p.slug}-role`}>
        <div className="head">
          <h2 id={`${p.slug}-role`}>My role</h2>
        </div>
        <div className="mt-auto pt-6">
          <p className={cn(BIG, "text-balance")}>{p.role}</p>
          <p className={cn(LINE, "mt-4 text-pretty")}>{p.story.part}</p>
          <ul className="spec" role="list" aria-label="Stack">
            {p.stack.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </Tile>

      <Tile id="p-results" aria-labelledby={`${p.slug}-results`}>
        <div className="head">
          <h2 id={`${p.slug}-results`}>Results</h2>
        </div>
        {/* The label comes first for screen readers, and shows under its figure. */}
        <dl className="mt-auto grid gap-4 pt-6">
          {p.results.map(([value, label]) => (
            <div key={label} className="flex flex-col-reverse gap-1">
              <dt className={cn(LINE, "text-muted-foreground")}>{label}</dt>
              <dd className={cn(BIG, "whitespace-nowrap")}>{value}</dd>
            </div>
          ))}
        </dl>
      </Tile>

      {/* The case study: what was wrong, the decisions and what they cost, what changed. */}
      <Tile id="p-story" aria-labelledby={`${p.slug}-story`}>
        <div className="head">
          <h2 id={`${p.slug}-story`}>Case study</h2>
        </div>
        <div className="grid gap-6 pt-8">
          <Point lead="The problem">{p.story.problem}</Point>
          {p.story.decisions.map(([choice, why]) => (
            <Point key={choice} lead={choice}>
              {why}
            </Point>
          ))}
          <Point lead="The result">{p.story.result}</Point>
        </div>
      </Tile>

      <Tile id="p-details" aria-labelledby={`${p.slug}-details`}>
        <div className="head">
          <h2 id={`${p.slug}-details`}>Details</h2>
        </div>
        <dl className={cn(LINE, "mt-auto grid gap-2 pt-6")}>
          {details.map(([term, value]) => (
            <div key={term} className="grid grid-cols-[4.75rem_1fr]">
              <dt className="text-muted-foreground">{term}</dt>
              <dd className="text-pretty">{value}</dd>
            </div>
          ))}
        </dl>
      </Tile>

      {/* What the client said, and the next step: get in touch, or take the resume. */}
      <Tile id="p-quote" aria-labelledby={`${p.slug}-quote`}>
        <div className="head">
          <h2 id={`${p.slug}-quote`}>{p.quote ? "What the client said" : "Work together"}</h2>
        </div>
        <div className="mt-auto pt-6">
          {p.quote ? (
            <figure className={LINE}>
              {/* The opening quote mark hangs in the margin, as on the contact page. */}
              <blockquote className="text-pretty [text-indent:-0.42em]">“{p.quote.text}”</blockquote>
              <figcaption className="mt-3 text-pretty text-muted-foreground">
                {p.quote.name}, {p.quote.role}
              </figcaption>
            </figure>
          ) : (
            <p className={LINE}>Want to know more about this one?</p>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
            <BentoLink href="/contact/" className="pill">
              Get in touch
              <ArrowRight strokeWidth={2} aria-hidden="true" />
            </BentoLink>
            <a className="quiet-link dl" href={about.resume} download={about.resumeName}>
              Resume
              <ArrowDown strokeWidth={2} aria-hidden="true" />
              <span className="sr-only"> (PDF download)</span>
            </a>
          </div>
        </div>
      </Tile>

      <Tile id="p-next" aria-labelledby={`${p.slug}-next`}>
        <div className="head">
          <h2 id={`${p.slug}-next`}>Next project</h2>
        </div>
        <ViewLink
          href={`/work/${next.slug}/`}
          move="switch"
          className="nx"
          aria-label={`Next project: ${next.title}`}
        >
          <ProjectStage project={next} />
          <span className="cap">
            <span className="cap-t">
              <b>{next.title}</b>
              <span>{next.kind}</span>
            </span>
            <span className="cap-go">
              <ArrowRight strokeWidth={2.25} aria-hidden="true" />
            </span>
          </span>
        </ViewLink>
      </Tile>
    </ProjectDoc>
  );
}
