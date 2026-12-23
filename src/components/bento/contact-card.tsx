import { ArrowUpRight, ChevronRight } from "lucide-react";
import { contact, elsewhere } from "@/content/site";
import { BentoLink } from "./bento-link";
import { CopyEmail } from "./copy-email";
import { Tile } from "./tile";

/** Every way to reach you: the address, your profiles, and the silver-ringed button to /contact. */
export function ContactCard() {
  return (
    <Tile id="contact" aria-labelledby="contact-title">
      <div>
        <h2 id="contact-title" className="h-big">
          Let&apos;s talk.
        </h2>
        <p className="h-body mt-2 text-muted-foreground">{contact.reply}</p>
      </div>
      <div className="reach">
        <div>
          <CopyEmail />
          <p className="flex gap-[1.35rem]">
            {elsewhere.map((l) => (
              <a key={l.label} className="more" href={l.href} target="_blank" rel="noopener noreferrer">
                {l.label}
                <ChevronRight strokeWidth={2.25} aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ))}
          </p>
        </div>
        <BentoLink href="/contact/" className="orb" aria-label="Send a message or book a call">
          <ArrowUpRight strokeWidth={1.75} aria-hidden="true" />
        </BentoLink>
      </div>
    </Tile>
  );
}
