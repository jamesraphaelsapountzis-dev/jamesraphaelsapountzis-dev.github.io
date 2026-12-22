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
      {/* Source order is the phone's order, and the tab order, in the order a recruiter checks:
          who, the experience, the work, the background with the resume, then a way to get in
          touch. Wider layouts place the cards by grid position (globals.css). */}
      <IntroCard />
      <ExperienceCard />
      <WorkCard />
      <AboutCard />
      <ContactCard />
    </BentoGrid>
  );
}
