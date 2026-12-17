import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";

import { BentoGrid } from "@/components/bento/bento-grid";
import { BentoLink } from "@/components/bento/bento-link";
import { Tile } from "@/components/bento/tile";
import { work } from "@/content/site";
import { ProjectStage } from "./project-stage";

/** The bento for one project: title and live link, preview with results, overview, details and the next project. */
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
    // A new key per project replays the entrance when moving from one project to the next.
    <BentoGrid key={p.slug}>
      <Tile id="p-intro" className="justify-between">
        <div className="head">
          <BentoLink href="/" className="back-link">
            <ArrowLeft strokeWidth={2} aria-hidden="true" />
            Portfolio
          </BentoLink>
        </div>
        <div>
          {/* Each word sits in a mask so the intro animation can raise it into place. */}
          <h1
            className="text-[3.5rem] font-semibold leading-[0.98] tracking-[-0.045em]"
            aria-label={p.title}
          >
            {words.map((w, i) => (
              <span key={i} aria-hidden="true">
                <span className="wd">
                  <span>{w}</span>
                </span>
                {i < words.length - 1 ? " " : null}
              </span>
            ))}
          </h1>
          <p className="mt-4 max-w-[24rem] text-[1.0625rem] leading-snug text-muted-foreground">{p.summary}</p>
          {p.live ? (
            <a className="pill mt-6" href={p.live} target="_blank" rel="noreferrer">
              View live
              <ArrowUpRight className="out" strokeWidth={2} aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </Tile>

      <Tile id="p-preview" className="col-span-2 max-[900px]:col-span-1">
        <div className="head">
          <b>Preview</b>
        </div>
        <div className="pv">
          <ProjectStage project={p} light />
          <dl className="stats">
            {p.results.map(([value, label]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Tile>

      <Tile id="p-overview">
        <div className="head">
          <b>Overview</b>
        </div>
        {/* Centred in the space under the title, like the home page cards. */}
        <div className="flex flex-1 flex-col justify-center py-4">
          <p className="about m-0">{p.overview}</p>
        </div>
      </Tile>

      <Tile id="p-details">
        <div className="head">
          <b>Details</b>
        </div>
        <div className="flex flex-1 flex-col justify-center py-4">
          <dl className="m-0">
            {details.map(([term, value]) => (
              <div
                key={term}
                className="grid grid-cols-[6.25rem_1fr] gap-4 border-t py-[0.65rem] first:border-t-0 first:pt-0 last:pb-0"
              >
                <dt className="text-[0.875rem] font-medium leading-7 text-muted-foreground">{term}</dt>
                <dd className="m-0 text-[1.3rem] font-medium leading-tight tracking-[-0.02em]">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Tile>

      <Tile id="p-next">
        <div className="head">
          <b>Next project</b>
        </div>
        <BentoLink href={`/work/${next.slug}`} prefetch className="nx" aria-label={`Next project: ${next.title}`}>
          <ProjectStage project={next} />
          <span className="cap glass">
            <span className="cap-t">
              <b>{next.title}</b>
              <span>{next.kind}</span>
            </span>
            <span className="cap-go">
              <ArrowRight strokeWidth={2.25} aria-hidden="true" />
            </span>
          </span>
        </BentoLink>
      </Tile>
    </BentoGrid>
  );
}
