import type { Metadata } from "next";

import { AboutCard } from "@/components/bento/about-card";
import { BentoGrid } from "@/components/bento/bento-grid";
import { ContactCard } from "@/components/bento/contact-card";
import { ExperienceCard } from "@/components/bento/experience-card";
import { IntroCard } from "@/components/bento/intro-card";
import { QuotesCard } from "@/components/bento/quotes-card";
import { ScrollCards } from "@/components/bento/scroll-cards";
import { WorkCard } from "@/components/bento/work-card";
import { JsonLd } from "@/components/json-ld";
import { homeData } from "@/lib/structured-data";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <BentoGrid view="home" className="home">
      <JsonLd data={homeData} />
      {/* One order everywhere, for the eye, the phone and the Tab key: who you are, what you make,
          where you did it, what clients say, then how to reach you. On laptops the first two stay
          on the left while the rest scroll beside them. */}
      <IntroCard />
      <AboutCard />
      <ScrollCards>
        <WorkCard />
        <ExperienceCard />
        <QuotesCard />
        <ContactCard />
      </ScrollCards>
    </BentoGrid>
  );
}
