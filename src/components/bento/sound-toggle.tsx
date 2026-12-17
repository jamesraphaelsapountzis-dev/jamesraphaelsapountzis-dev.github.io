"use client";

import { Volume2, VolumeX } from "lucide-react";
import { cue, setSound, useSoundOn } from "@/lib/feedback";

/** Switches the interface sounds on and off; the choice is remembered. */
export function SoundToggle() {
  const on = useSoundOn();
  return (
    <button
      type="button"
      className="snd"
      aria-label="Sound"
      aria-pressed={on}
      title={on ? "Sound on" : "Sound off"}
      onClick={() => {
        if (on) {
          cue("off");
          setSound(false);
        } else {
          setSound(true);
          cue("on");
        }
      }}
    >
      {on ? <Volume2 strokeWidth={1.75} aria-hidden="true" /> : <VolumeX strokeWidth={1.75} aria-hidden="true" />}
    </button>
  );
}
