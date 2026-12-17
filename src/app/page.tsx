import { AboutCard } from "@/components/bento/about-card";
import { BentoGrid } from "@/components/bento/bento-grid";
import { ContactCard } from "@/components/bento/contact-card";
import { IntroCard } from "@/components/bento/intro-card";
import { TimelineCard } from "@/components/bento/timeline-card";
import { WorkCard } from "@/components/bento/work-card";
import { experience } from "@/content/site";

export default function Home() {
  return (
    <BentoGrid view="home">
      <IntroCard />
      <section id="bg" className="row-span-2 flex flex-col gap-2 max-[900px]:row-span-1">
        <TimelineCard title="Experience" className="flex-[1_1_0%]" {...experience} />
        <AboutCard />
      </section>
      <WorkCard />
      <ContactCard />
    </BentoGrid>
  );
}
