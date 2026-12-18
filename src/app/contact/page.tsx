import type { Metadata } from "next";

import { BentoGrid } from "@/components/bento/bento-grid";
import { Tile } from "@/components/bento/tile";
import { ContactForm } from "@/components/contact/contact-form";
import { ContactIntro } from "@/components/contact/contact-intro";
import { profile } from "@/content/site";
import { share } from "@/lib/share";

const title = `Contact — ${profile.name}`;
const description = `Send ${profile.name} a message or book a 30-minute intro call.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/contact" },
  ...share(title, description, "/contact/"),
};

export default function ContactPage() {
  return (
    <BentoGrid view="contact" className="grid-rows-1">
      <ContactIntro />
      <Tile id="contact-form" className="col-span-2 compact:col-span-1" aria-label="Write or book a call">
        <ContactForm />
      </Tile>
    </BentoGrid>
  );
}
