import { profile } from "@/content/site";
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
            <div className="text-[length:max(0.95rem,12px)] text-muted-foreground">{profile.role}</div>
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
        {/* Each fact stays whole when the line wraps; the dot sits at the end of the one before. */}
        <p className="status">
          {profile.status.map((s, i) =>
            i < profile.status.length - 1 ? (
              <span key={s}>
                <span>{s} ·</span>{" "}
              </span>
            ) : (
              <span key={s}>{s}</span>
            ),
          )}
        </p>
      </div>
    </Tile>
  );
}
