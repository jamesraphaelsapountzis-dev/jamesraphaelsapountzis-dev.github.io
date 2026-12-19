"use client";

import { useState } from "react";
import { ArrowLeft } from "lucide-react";

import { BentoLink } from "@/components/bento/bento-link";
import { EdgeGlow } from "@/components/bento/edge-glow";
import { Tile } from "@/components/bento/tile";
import { contact, offer, work } from "@/content/site";

import { ClientQuotes, type QuotedProject } from "./client-quotes";

const HEADLINE = ["Let's", "build", "something."];
const QUOTED = work.filter((p): p is QuotedProject => Boolean(p.quote));

/**
 * Left card on /contact: a way back and the invitation at the top, what clients said at the
 * bottom. The card's edges glow in the colour of the project being quoted.
 */
export function ContactIntro() {
  const [at, setAt] = useState(0);

  return (
    <Tile id="contact-intro" className="justify-between">
      {QUOTED.length > 0 && <EdgeGlow color={QUOTED[at].color} />}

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
        {/* What clients can hire you for, the price, how fast you reply, and the address itself. */}
        <p className="ci-offer">
          {offer.services} {offer.price} {offer.reply}{" "}
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
        </p>
      </div>

      {QUOTED.length > 0 && <ClientQuotes projects={QUOTED} at={at} onAt={setAt} />}
    </Tile>
  );
}
