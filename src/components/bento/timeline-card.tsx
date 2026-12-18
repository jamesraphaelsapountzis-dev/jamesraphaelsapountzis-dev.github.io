import type { TimelineItem } from "@/content/site";
import { TileDiv } from "./tile";

export function TimelineCard({
  title,
  items,
  className,
}: {
  title: string;
  items: TimelineItem[];
  className?: string;
}) {
  return (
    <TileDiv className={className} role="region" aria-labelledby={`${title.toLowerCase()}-title`}>
      <div className="head">
        <h2 id={`${title.toLowerCase()}-title`}>{title}</h2>
      </div>
      {/* Centred in the space under the title, like the Let's talk button. */}
      <div className="flex flex-1 flex-col justify-center py-4">
        <ol className="list-none p-0">
          {/* Rows like an iPhone list: the role, one grey line under it, and the years
              on the right as the row's value. */}
          {items.map((it) => {
            const sub = [it.org, it.detail].filter(Boolean).join(" · ");
            return (
              <li
                key={`${it.from}-${it.title}-${it.org}`}
                className="flex items-baseline justify-between gap-4 border-t border-border/60 py-[0.85rem] first:border-t-0 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <div className="text-[1.3rem] font-medium leading-tight tracking-[-0.02em]">{it.title}</div>
                  {sub ? (
                    <div className="mt-1 text-[length:max(0.9375rem,12px)] leading-snug text-muted-foreground">{sub}</div>
                  ) : null}
                </div>
                <span className="shrink-0 text-[length:max(0.9375rem,12px)] text-muted-foreground tabular-nums">
                  {it.from}
                  {it.to ? `–${it.to}` : ""}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </TileDiv>
  );
}
