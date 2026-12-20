import { useSyncExternalStore } from "react";
import type { ExternalToast } from "sonner";

/* Toasts load Sonner (about 9 KB) when they are first needed, so a page that never shows one
   doesn't download it. The toaster (LazyToaster) appears at the same time; Sonner replays a toast
   that was made before the toaster was listening. */
let sonner: Promise<typeof import("sonner")> | undefined;
let wanted = false;
const listeners = new Set<() => void>();

/** Starts loading Sonner and the toaster, before a toast is likely, so the first one isn't late. */
export function loadToasts() {
  if (!wanted) {
    wanted = true;
    listeners.forEach((l) => l());
  }
  return (sonner ??= import("sonner"));
}

/** Shows a toast, loading Sonner first if this is the page's first one. */
export function toast(title: string, data?: ExternalToast) {
  void loadToasts().then((m) => m.toast(title, data));
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

/** Whether the page has asked for toasts yet. */
export function useToastsWanted() {
  return useSyncExternalStore(subscribe, () => wanted, () => false);
}
