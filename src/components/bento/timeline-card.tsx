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
    <TileDiv className={className}>
      <div className="head">
        <b>{title}</b>
      </div>
      {/* Centred in the space under the title, like the Let's talk button. */}
      <div className="flex flex-1 flex-col justify-center py-4">
        <ol className="list-none p-0">
          {items.map((it) => (
            <li
              key={`${it.from}-${it.title}-${it.org}`}
              className="grid grid-cols-[6.25rem_1fr] gap-4 border-t py-[0.65rem] first:border-t-0 first:pt-0 last:pb-0"
            >
              <span className="text-[0.875rem] font-medium leading-7 text-muted-foreground tabular-nums">
                {it.from}
                {it.to ? ` — ${it.to}` : ""}
              </span>
              <div>
                <div className="flex items-center gap-2 text-[1.3rem] font-medium leading-tight tracking-[-0.02em]">
                  {it.title}
                </div>
                {it.org ? (
                  <div className="text-[1.0625rem] leading-snug text-muted-foreground">{it.org}</div>
                ) : null}
                {it.detail ? (
                  <div className="mt-0.5 text-[0.875rem] leading-snug text-muted-foreground">{it.detail}</div>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </TileDiv>
  );
}
