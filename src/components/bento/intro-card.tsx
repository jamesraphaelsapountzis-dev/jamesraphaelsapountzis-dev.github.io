import { ArrowDown, ChevronRight } from "lucide-react";
import { about, place, profile } from "@/content/site";
import { BentoLink } from "./bento-link";
import { SoundToggle } from "./sound-toggle";
import { Tile } from "./tile";

/** Who you are and what you want, with the two things a recruiter needs next: the resume and contact. */
export function IntroCard() {
  const words = profile.headline.split(/\s+/);
  return (
    <Tile id="intro">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          {/* A plain <img>: the static export serves images as they are, so next/image would only
              add script. */}
          <img
            src={profile.avatar}
            alt={`Portrait of ${profile.name}`}
            width={320}
            height={320}
            fetchPriority="high"
            decoding="async"
            className="size-[3.4rem] shrink-0 rounded-full bg-muted object-cover"
          />
          <p className="h-small">
            <b>{profile.name}</b>
            <br />
            {profile.role}
          </p>
        </div>
        <SoundToggle />
      </div>
      <div className="pitch">
        {/* Each word sits in a mask so the intro animation can raise it into place. */}
        <h1 aria-label={profile.headline}>
          {words.map((w, i) => (
            <span key={i} aria-hidden="true">
              <span className="wd">
                <span>{w}</span>
              </span>
              {i < words.length - 1 ? " " : null}
            </span>
          ))}
        </h1>
        {/* A no-break space keeps the dot off a line start. */}
        <p>
          {profile.status}.{" "}
          <span>
            {place}&nbsp;· {profile.zone}.
          </span>
        </p>
        <div className="actions">
          <a className="pill dl" href={about.resume} download={about.resumeName}>
            Resume
            <ArrowDown strokeWidth={2} aria-hidden="true" />
            <span className="sr-only"> (PDF download)</span>
          </a>
          <BentoLink href="/contact/" className="more">
            Let&apos;s talk
            <ChevronRight strokeWidth={2.25} aria-hidden="true" />
          </BentoLink>
        </div>
      </div>
    </Tile>
  );
}
