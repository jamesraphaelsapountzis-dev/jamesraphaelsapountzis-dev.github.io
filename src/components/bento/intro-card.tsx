import { contact, profile } from "@/content/site";
import { SoundToggle } from "./sound-toggle";
import { SquircleAvatar } from "./squircle-avatar";
import { Tile } from "./tile";

export function IntroCard() {
  const words = profile.headline.split(/\s+/);
  return (
    <Tile id="intro" className="justify-between">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <SquircleAvatar src={profile.avatar} alt={`Portrait of ${profile.name}`} />
          <div className="leading-tight">
            <div className="text-[1.25rem] font-medium tracking-[-0.02em]">{profile.name}</div>
            <div className="text-[0.95rem] text-muted-foreground">{profile.role}</div>
          </div>
        </div>
        <SoundToggle />
      </div>
      <div>
        {/* Each word sits in a mask so the intro animation can raise it into place. */}
        <h1
          className="max-w-[34rem] text-[3.35rem] font-semibold leading-[0.98] tracking-[-0.045em]"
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
        <p className="status">
          <i aria-hidden="true" />
          {contact.status}
        </p>
      </div>
    </Tile>
  );
}
