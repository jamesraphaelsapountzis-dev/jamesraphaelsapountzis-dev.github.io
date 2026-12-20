import { useSyncExternalStore } from "react";
import { WebHaptics, type HapticInput } from "web-haptics";
import { play, type SoundName } from "./bencho-sounds";

/* Android phones can't vary vibration strength, so web-haptics fakes softness by
   switching the motor on and off; on a tap that short the pulse is too short to feel.
   Short taps at full strength are felt. */
const TICK = [{ duration: 10, intensity: 1 }];
const TAP = [{ duration: 16, intensity: 1 }];

/**
 * Sound and touch feedback for the interface. Each cue names a moment; change a
 * sound here by name (hear them all at https://bencho.dev/sounds) and every place
 * that plays the cue follows. Haptics only fire on touch screens.
 */
const CUES = {
  turn: { sound: "glint", haptic: TICK }, // the roller lands on a project
  go: { sound: "glide", haptic: TAP }, // a link that changes page
  pick: { sound: "latch", haptic: TICK }, // a tab, day or time, or the Experience card opening
  copy: { sound: "plop", haptic: TAP },
  done: { sound: "landed", haptic: "success" }, // a form goes through
  error: { sound: "buzz", haptic: "error" }, // a form is missing something
  on: { sound: "glint", haptic: TAP }, // sound switched on
  off: { sound: "hush", haptic: TAP }, // the last sound before it goes quiet
} satisfies Record<string, { sound: SoundName; haptic: HapticInput }>;

export type Cue = keyof typeof CUES;

let haptics: WebHaptics | undefined;
let last = { name: "", at: 0 };

/** Plays a cue. Call it from a click, tap, key press or drag: browsers ignore sound before one. */
export function cue(name: Cue, o: { pitch?: number } = {}) {
  if (typeof window === "undefined") return;
  // One gesture can report twice (a tab fires on both press and focus): play it once.
  const at = performance.now();
  if (name === last.name && at - last.at < 50) return;
  last = { name, at };
  const c = CUES[name];
  if (soundOn()) play(c.sound, { pitch: o.pitch });
  // Phones refuse to vibrate before the first tap (Chrome logs an error each time), and a
  // drag on the roller is not a tap, so wait until the page has had one.
  const tapped = navigator.userActivation?.hasBeenActive ?? true;
  if (tapped && matchMedia("(pointer: coarse)").matches) {
    haptics ??= new WebHaptics();
    haptics.trigger(c.haptic).catch(() => {});
  }
}

/* The visitor's sound setting: on unless they switched it off, remembered in localStorage. */
const KEY = "sound";
let on: boolean | undefined;
const listeners = new Set<() => void>();

function soundOn() {
  if (on === undefined) {
    try {
      on = localStorage.getItem(KEY) !== "off";
    } catch {
      on = true;
    }
  }
  return on;
}

export function setSound(value: boolean) {
  on = value;
  try {
    localStorage.setItem(KEY, value ? "on" : "off");
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  // Another tab changed the setting.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    on = e.newValue !== "off";
    l();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export function useSoundOn() {
  return useSyncExternalStore(subscribe, soundOn, () => true);
}
