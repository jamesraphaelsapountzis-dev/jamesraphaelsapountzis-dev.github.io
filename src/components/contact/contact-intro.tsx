import { ArrowLeft } from "lucide-react";

import { BentoLink } from "@/components/bento/bento-link";
import { Tile } from "@/components/bento/tile";
import { contact, work } from "@/content/site";

const HEADLINE = ["Let's", "talk."];
/** One quote, and it stays still, so nothing moves beside the form: the first project that has one. */
const QUOTE = work.find((p) => p.quote)?.quote;

/**
 * Left card on /contact: a way back and how to get in touch at the top, what a client said at
 * the bottom.
 */
export function ContactIntro() {
  return (
    <Tile id="contact-intro" className="justify-between">
      <div className="ci-top">
        <div className="head">
          <BentoLink href="/" className="back-link">
            <ArrowLeft strokeWidth={2} aria-hidden="true" />
            Portfolio
          </BentoLink>
        </div>
        <div>
          <h1 className="say say-xl" aria-label={HEADLINE.join(" ")}>
            {HEADLINE.map((w, i) => (
              <span key={w} aria-hidden="true">
                <span className="wd">
                  <span>{w}</span>
                </span>
                {i < HEADLINE.length - 1 ? " " : null}
              </span>
            ))}
          </h1>
          {/* Set like the line under the home page's headline. */}
          <p className="mt-5 text-balance text-[1.3rem] font-medium leading-snug tracking-[-0.02em]">
            {contact.invite} <span className="block text-muted-foreground">{contact.reply}</span>
          </p>
          <a className="ci-mail" href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
        </div>
      </div>

      {QUOTE && (
        <figure className="q">
          <blockquote>“{QUOTE.text}”</blockquote>
          <figcaption>
            <b>{QUOTE.name}</b>
            <span>{QUOTE.role}</span>
          </figcaption>
        </figure>
      )}
    </Tile>
  );
}
