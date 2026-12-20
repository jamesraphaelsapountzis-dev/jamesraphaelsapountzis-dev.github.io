import type { Metadata } from "next";

import { AboutCard } from "@/components/bento/about-card";
import { BentoGrid } from "@/components/bento/bento-grid";
import { ContactCard } from "@/components/bento/contact-card";
import { ExperienceCard } from "@/components/bento/experience-card";
import { IntroCard } from "@/components/bento/intro-card";
import { WorkCard } from "@/components/bento/work-card";
import { JsonLd } from "@/components/json-ld";
import { homeData } from "@/lib/structured-data";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <BentoGrid view="home">
      <JsonLd data={homeData} />
      {/* Source order is the phone's reading and tab order: who, the work, a way to get in touch,
          then Experience and About. Wider layouts place the cards by grid position, and in Chrome
          and Edge `reading-flow` moves focus through them as placed (globals.css). */}
      <IntroCard />
      <WorkCard />
      <ContactCard />
      <div id="bg" className="row-span-2 flex flex-col gap-2 compact:row-span-1">
        <ExperienceCard className="flex-[1_1_0%]" />
        <AboutCard />
      </div>
    </BentoGrid>
  );
}
