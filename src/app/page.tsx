import type { Metadata } from "next";

import { AboutCard } from "@/components/bento/about-card";
import { BentoGrid } from "@/components/bento/bento-grid";
import { ContactCard } from "@/components/bento/contact-card";
import { IntroCard } from "@/components/bento/intro-card";
import { TimelineCard } from "@/components/bento/timeline-card";
import { WorkCard } from "@/components/bento/work-card";
import { JsonLd } from "@/components/json-ld";
import { experience } from "@/content/site";
import { homeData } from "@/lib/structured-data";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <BentoGrid view="home">
      <JsonLd data={homeData} />
      {/* Source order is reading and tab order: who, the work, a way to get in touch, then
          Experience and About. The wide layout places the cards by grid position (globals.css). */}
      <IntroCard />
      <WorkCard />
      <ContactCard />
      <div id="bg" className="row-span-2 flex flex-col gap-2 compact:row-span-1">
        <TimelineCard title="Experience" className="flex-[1_1_0%]" {...experience} />
        <AboutCard />
      </div>
    </BentoGrid>
  );
}
