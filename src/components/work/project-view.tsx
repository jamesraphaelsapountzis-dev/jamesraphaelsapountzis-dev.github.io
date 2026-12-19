import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";

import { BentoLink } from "@/components/bento/bento-link";
import { Tile } from "@/components/bento/tile";
import { ViewLink } from "@/components/bento/view-link";
import { work } from "@/content/site";
import { ProjectDoc } from "./project-doc";

/**
 * One project's details, as the left-hand card of the split view (the work layout puts its display
 * beside it): title, results, the facts, the case study, and what the client said with a way to
 * get in touch. The way back, the live link and the next project stay in place while they scroll.
 */
export function ProjectView({ index }: { index: number }) {
  const p = work[index];
  const next = work[(index + 1) % work.length];
  const words = p.title.split(/\s+/);
  const details: [string, string][] = [
    ["Client", p.client],
    ["Role", p.role],
    ["Type", p.kind],
    ["Year", String(p.year)],
    ["Stack", p.stack.join(", ")],
  ];

  return (
    <ProjectDoc slug={p.slug} index={index}>
      <Tile id="p-details">
        <div className="head">
          <ViewLink href="/" move="home" className="back-link">
            <ArrowLeft strokeWidth={2} aria-hidden="true" />
            Portfolio
          </ViewLink>
          {p.live ? (
            <a className="pill" href={p.live} target="_blank" rel="noreferrer">
              View live
              <ArrowUpRight className="out" strokeWidth={2} aria-hidden="true" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : null}
        </div>

        <div className="pd-scroll">
          <div>
            {/* Each word sits in a mask so the intro animation can raise it into place. */}
            {/* Focusable, so keyboard and screen reader users land on the title when a project opens. */}
            <h1 aria-label={p.title} tabIndex={-1}>
              {words.map((w, i) => (
                <span key={i} aria-hidden="true">
                  <span className="wd">
                    <span>{w}</span>
                  </span>
                  {i < words.length - 1 ? " " : null}
                </span>
              ))}
            </h1>
            <p className="pd-sum">{p.summary}</p>
          </div>

          <dl className="stats">
            {p.results.map(([value, label]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          <section aria-labelledby={`${p.slug}-details`}>
            <h2 id={`${p.slug}-details`}>Details</h2>
            <dl className="facts">
              {details.map(([term, value]) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* The case study: what was wrong, your part, the decisions and what they cost, what changed. */}
          <section aria-labelledby={`${p.slug}-story`}>
            <h2 id={`${p.slug}-story`}>Case study</h2>
            <div className="story">
              <div>
                <h3>The problem</h3>
                <p>{p.story.problem}</p>
              </div>
              <div>
                <h3>My part</h3>
                <p>{p.story.part}</p>
              </div>
              <div className="story-wide">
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
              {p.code ? (
                <div>
                  <h3>Code</h3>
                  {"href" in p.code ? (
                    <p>
                      <a className="story-link" href={p.code.href} target="_blank" rel="noopener noreferrer">
                        {p.code.label}
                        <ArrowUpRight strokeWidth={2} aria-hidden="true" />
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </p>
                  ) : (
                    <p>{p.code.note}</p>
                  )}
                </div>
              ) : null}
            </div>
          </section>

          {/* What the client said, and the way to start something similar, before the next project. */}
          <section aria-labelledby={`${p.slug}-quote`}>
            <h2 id={`${p.slug}-quote`}>{p.quote ? "What the client said" : "Work together"}</h2>
            {p.quote ? (
              <figure className="m-0">
                <blockquote className="pq">{p.quote.text}</blockquote>
                <figcaption className="pq-by">
                  <b>{p.quote.name}</b>
                  <span>{p.quote.role}</span>
                </figcaption>
              </figure>
            ) : (
              <p className="pd-sum">Want something like this?</p>
            )}
            <BentoLink href="/contact/" className="pill mt-5">
              Start a project
              <ArrowRight strokeWidth={2} aria-hidden="true" />
            </BentoLink>
          </section>
        </div>

        <ViewLink
          href={`/work/${next.slug}/`}
          move="switch"
          className="pd-next"
          aria-label={`Next project: ${next.title}`}
        >
          <span className="cap-t">
            <span>Next project</span>
            <b>{next.title}</b>
          </span>
          <span className="cap-go">
            <ArrowRight strokeWidth={2.25} aria-hidden="true" />
          </span>
        </ViewLink>
      </Tile>
    </ProjectDoc>
  );
}
