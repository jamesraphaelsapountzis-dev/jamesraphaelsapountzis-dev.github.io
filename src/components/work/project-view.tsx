import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";

import { BentoLink } from "@/components/bento/bento-link";
import { Tile } from "@/components/bento/tile";
import { ViewLink } from "@/components/bento/view-link";
import { about, work } from "@/content/site";
import { ProjectDoc } from "./project-doc";
import { ProjectStage } from "./project-stage";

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
        <div className="flex grow flex-col justify-center py-4">
          <p className="role">{p.role}</p>
          <p className="role-part">{p.story.part}</p>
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
        <div className="flex grow flex-col justify-center py-4">
          <dl className="figs">
            {p.results.map(([value, label]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Tile>

      {/* The case study: what was wrong, the decisions and what they cost, what changed. */}
      <Tile id="p-story" aria-labelledby={`${p.slug}-story`}>
        <div className="head">
          <h2 id={`${p.slug}-story`}>Case study</h2>
        </div>
        <div className="story">
          <div>
            <h3>The problem</h3>
            <p>{p.story.problem}</p>
          </div>
          <div>
            <h3>Decisions</h3>
            <ul>
              {p.story.decisions.map(([choice, why]) => (
                <li key={choice}>
                  <b>{choice}</b>
                  <span>{why}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Result</h3>
            <p>{p.story.result}</p>
          </div>
        </div>
      </Tile>

      <Tile id="p-details" aria-labelledby={`${p.slug}-details`}>
        <div className="head">
          <h2 id={`${p.slug}-details`}>Details</h2>
        </div>
        <div className="flex grow flex-col justify-center py-4">
          <dl className="m-0">
            {details.map(([term, value]) => (
              <div
                key={term}
                className="grid grid-cols-[6.25rem_1fr] gap-4 border-t py-[0.65rem] first:border-t-0 first:pt-0 last:pb-0"
              >
                <dt className="text-[length:max(0.875rem,12px)] font-medium leading-7 text-muted-foreground">{term}</dt>
                <dd className="m-0 text-[1.3rem] font-medium leading-tight tracking-[-0.02em] text-pretty">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Tile>

      {/* What the client said, and the next step: get in touch, or take the CV. */}
      <Tile id="p-quote" aria-labelledby={`${p.slug}-quote`}>
        <div className="head">
          <h2 id={`${p.slug}-quote`}>{p.quote ? "What the client said" : "Work together"}</h2>
        </div>
        <div className="flex grow flex-col justify-center py-4">
          {p.quote ? (
            <figure className="m-0">
              <blockquote className="pq">{p.quote.text}</blockquote>
              <figcaption className="pq-by">
                <b>{p.quote.name}</b>
                <span>{p.quote.role}</span>
              </figcaption>
            </figure>
          ) : (
            <p className="about m-0">Want to know more about this one?</p>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
            <BentoLink href="/contact/" className="pill">
              Get in touch
              <ArrowRight strokeWidth={2} aria-hidden="true" />
            </BentoLink>
            <a className="quiet-link dl" href={about.cv} download={about.cvName}>
              CV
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
