"use client";

import { ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import { useMagnetic } from "@/hooks/use-magnetic";
import { BentoLink } from "./bento-link";
import { CtaShader } from "./cta-shader";
import { Tile } from "./tile";

/** Home contact card: one big bubble button that leads to /contact. Its arrow follows the mouse. */
export function ContactCard() {
  const cta = useRef<HTMLAnchorElement>(null);
  const mag = useRef<HTMLSpanElement>(null);
  useMagnetic(cta, mag);

  return (
    <Tile id="contact" className="justify-between" aria-labelledby="contact-title">
      <div className="head">
        <h2 id="contact-title">Contact</h2>
      </div>

      <div className="grid flex-1 place-items-center">
        <BentoLink ref={cta} href="/contact/" className="cta" aria-label="Let's talk: open the contact page">
          <CtaShader host={cta} />
          <span className="cta-label">Let&apos;s talk</span>
          <span ref={mag} className="cta-mag" aria-hidden="true">
            <ArrowUpRight className="cta-arrow" strokeWidth={1.75} />
          </span>
        </BentoLink>
      </div>
    </Tile>
  );
}
