import type { Metadata } from "next";

import { BentoGrid } from "@/components/bento/bento-grid";
import { Tile } from "@/components/bento/tile";
import { ContactForm } from "@/components/contact/contact-form";
import { ContactIntro } from "@/components/contact/contact-intro";
import { profile } from "@/content/site";

export const metadata: Metadata = {
  title: `Contact — ${profile.name}`,
  description: `Send ${profile.name} a message or book a 30-minute intro call.`,
};

export default function ContactPage() {
  return (
    <BentoGrid className="grid-rows-1">
      <ContactIntro />
      <Tile id="contact-form" className="col-span-2 max-[900px]:col-span-1">
        <div className="head">
          <b>Write or book</b>
        </div>
        <ContactForm />
      </Tile>
    </BentoGrid>
  );
}
