import { ArrowLeft } from "lucide-react";

import { BentoLink } from "@/components/bento/bento-link";
import { Tile } from "@/components/bento/tile";
import { contact, work } from "@/content/site";

import { ClientQuotes } from "./client-quotes";

const HEADLINE = ["Let's", "build", "something."];
const QUOTED = work.flatMap(({ slug, quote }) => (quote ? [{ slug, quote }] : []));

/**
 * Left card on /contact: a way back and the invitation at the top, what clients said at the
 * bottom.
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
        {/* How to get in touch, how fast you reply, and the address itself. */}
        <p className="ci-offer">
          {contact.invite} <a href={`mailto:${contact.email}`}>{contact.email}</a>
        </p>
      </div>

      {QUOTED.length > 0 && <ClientQuotes projects={QUOTED} />}
    </Tile>
  );
}
