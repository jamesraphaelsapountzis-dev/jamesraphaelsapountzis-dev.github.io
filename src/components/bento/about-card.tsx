import { ArrowDown, ArrowUpRight } from "lucide-react";
import { about, elsewhere, offer } from "@/content/site";
import { TileDiv } from "./tile";

export function AboutCard() {
  return (
    <TileDiv id="about" className="flex-[1_1_0%]" role="region" aria-labelledby="about-title">
      <div className="head">
        <h2 id="about-title">About</h2>
      </div>
      {/* Centred in the space under the title, like the Let's talk button. */}
      <div className="flex flex-1 flex-col justify-center py-4">
        <p className="about m-0">
          {about.lead} <span className="text-muted-foreground">{about.rest}</span>
        </p>
        {/* For clients: what they can hire you for, and roughly what it costs. */}
        <p className="offer">
          {offer.services} {offer.price}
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
          <a className="dl" href={about.cv} download={about.cvName}>
            CV
            <ArrowDown strokeWidth={2} aria-hidden="true" />
            <span className="sr-only"> (PDF download)</span>
          </a>
        </p>
      </div>
    </TileDiv>
  );
}
