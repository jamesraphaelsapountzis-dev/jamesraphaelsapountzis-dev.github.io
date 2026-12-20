import { place, profile } from "@/content/site";
import { SoundToggle } from "./sound-toggle";
import { Tile } from "./tile";

export function IntroCard() {
  const words = profile.headline.split(/\s+/);
  return (
    <Tile id="intro" className="justify-between">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* A plain <img>: the static export serves images as they are, so next/image would only
              add script. */}
          <img
            src={profile.avatar}
            alt={`Portrait of ${profile.name}`}
            width={320}
            height={320}
            fetchPriority="high"
            decoding="async"
            className="size-[4.75rem] shrink-0 rounded-full bg-muted object-cover"
          />
          <div className="leading-tight">
            <div className="text-[1.3rem] font-medium tracking-[-0.02em]">{profile.name}</div>
            <div className="text-[length:max(1rem,12px)] text-muted-foreground">{profile.role}</div>
          </div>
        </div>
        <SoundToggle />
      </div>
      <div className="@container">
        {/* Each word sits in a mask so the intro animation can raise it into place. In a short
            window the headline is sized to stay on two lines, so the card doesn't have to scroll. */}
        <h1
          className="max-w-[34rem] text-[3.35rem] font-semibold leading-[0.98] tracking-[-0.045em] [@media(max-height:49em)_and_(min-width:901px)]:text-[min(3.35rem,14.6cqi)]"
          aria-label={profile.headline}
        >
          {words.map((w, i) => (
            <span key={i} aria-hidden="true">
              <span className="wd">
                <span>{w}</span>
              </span>
              {i < words.length - 1 ? " " : null}
            </span>
          ))}
        </h1>
        {/* Set like the line on the Experience card: what matters in black, then in grey where you
            are, your time zone and your right to work. No-break spaces keep each dot off a line start.
            In a short window the grey part runs on after the black, like the contact page's headings,
            so the card doesn't have to scroll. */}
        <p className="mt-5 text-balance text-[1.3rem] font-medium leading-snug tracking-[-0.02em] [@media(max-height:36em)_and_(min-width:901px)]:mt-2 [@media(max-height:49em)_and_(min-width:901px)]:text-[min(1.3rem,6cqi)]">
          {profile.status}.{" "}
          <span className="block text-muted-foreground [@media(max-height:40em)_and_(min-width:901px)]:inline">
            {place}&nbsp;· {profile.zone}&nbsp;· {profile.workRights}.
          </span>
        </p>
      </div>
    </Tile>
  );
}
