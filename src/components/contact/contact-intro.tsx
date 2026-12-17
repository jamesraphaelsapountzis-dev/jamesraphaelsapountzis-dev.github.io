"use client";

import { ArrowLeft } from "lucide-react";

import { BentoLink } from "@/components/bento/bento-link";
import { Tile } from "@/components/bento/tile";
import { contact, work } from "@/content/site";

import { ClientQuotes, type QuotedProject } from "./client-quotes";

const HEADLINE = ["Let's", "build", "something."];
const QUOTED = work.filter((p): p is QuotedProject => Boolean(p.quote));

/** Left card on /contact: a way back, then one block at the bottom: what clients said, the invitation and availability. */
export function ContactIntro() {
  return (
    <Tile id="contact-intro" className="justify-between">
      <div className="head">
        <BentoLink href="/" className="back-link">
          <ArrowLeft strokeWidth={2} aria-hidden="true" />
          Portfolio
        </BentoLink>
      </div>

      <div className="intro-foot">
        {QUOTED.length > 0 && <ClientQuotes projects={QUOTED} />}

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
          <p className="status">
            <i aria-hidden="true" />
            {contact.status}
          </p>
        </div>
      </div>
    </Tile>
  );
}
