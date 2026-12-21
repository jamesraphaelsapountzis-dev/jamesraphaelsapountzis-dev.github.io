import { ArrowDown, ArrowUpRight } from "lucide-react";
import { about, elsewhere } from "@/content/site";
import { TileDiv } from "./tile";

export function AboutCard() {
  return (
    <TileDiv id="about" className="flex-[1_1_0%]" role="region" aria-labelledby="about-title">
      <div className="head">
        <h2 id="about-title">About</h2>
      </div>
      {/* At the bottom of the card, like the Experience card above it. */}
      <div className="@container mt-auto">
        {/* In a short window the statement is sized to fit one line, so the card doesn't have to scroll. */}
        <p className="text-balance text-[2.9rem] font-semibold leading-[1] tracking-[-0.045em] [@media(max-height:42em)_and_(min-width:901px)]:text-[min(2.9rem,9.4cqi)]">
          {about.statement}
        </p>
        <p className="mt-4 max-w-[20em] text-pretty text-[1.3rem] font-medium leading-snug tracking-[-0.02em] text-muted-foreground">
          {about.fact}
        </p>
        {/* A spec line, like the tech specs under a product on apple.com. */}
        <ul className="spec" role="list" aria-label="Tools">
          {about.stack.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p className="elsewhere">
          {elsewhere.map((l) => (
            <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer">
              {l.label}
              <ArrowUpRight strokeWidth={2} aria-hidden="true" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ))}
          <a className="dl" href={about.resume} download={about.resumeName}>
            Resume
            <ArrowDown strokeWidth={2} aria-hidden="true" />
            <span className="sr-only"> (PDF download)</span>
          </a>
        </p>
      </div>
    </TileDiv>
  );
}
