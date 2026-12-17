"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { contact, enquiry } from "@/content/site";
import { nextWeekdays, zonedSlot } from "@/lib/time";
import { cue } from "@/lib/feedback";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Mode = "msg" | "book";
type View = Mode | "done";
type Done = { title: string; text: string; href: string; details: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const { email: EMAIL, timeZone: TZ, city } = contact;

/** Checks required fields; marks invalid ones (keyed by form scope) and focuses the first. */
function validate(form: HTMLFormElement, setInvalid: (s: Record<string, boolean>) => void) {
  const bad: Record<string, boolean> = {};
  const fields = [...form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("[required]")];
  const failed = fields.filter((el) => {
    const v = el.value.trim();
    return !v || (el.type === "email" && !EMAIL_RE.test(v));
  });
  for (const el of failed) bad[`${form.dataset.scope}.${el.name}`] = true;
  setInvalid(bad);
  failed[0]?.focus();
  if (failed.length) cue("error");
  return failed.length === 0;
}

/** A row of optional choices, drawn as pills. Radios pick one, checkboxes any. */
function Choices({
  label,
  hint,
  name,
  options,
  many,
  className,
}: {
  label: string;
  hint: string;
  name: string;
  options: string[];
  many?: boolean;
  className?: string;
}) {
  const id = `${name}-label`;
  return (
    <div role={many ? "group" : "radiogroup"} aria-labelledby={id} className={cn("choices", className)}>
      <div className="lbl">
        <span id={id}>{label}</span>
        <span>{hint}</span>
      </div>
      <div className="chips">
        {options.map((o) => (
          <label key={o} className="chip">
            <input type={many ? "checkbox" : "radio"} name={name} value={o} onChange={() => cue("pick")} />
            <span>{o}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

/**
 * Message / Book a call, as hairline forms under text tabs. Submitting prepares an
 * email in the visitor's mail app (the site has no backend yet).
 */
export function ContactForm() {
  const [view, setView] = useState<View>("msg");
  const [mode, setMode] = useState<Mode>("msg");
  const [days, setDays] = useState<Date[]>([]);
  const [pick, setPick] = useState<{ d: number; t: string | null }>({ d: 0, t: null });
  const [needSlot, setNeedSlot] = useState(false);
  const [invalid, setInvalid] = useState<Record<string, boolean>>({});
  const [done, setDone] = useState<Done | null>(null);
  const [ul, setUl] = useState({ w: 0, x: 0 });

  const msgForm = useRef<HTMLFormElement>(null);
  const bookForm = useRef<HTMLFormElement>(null);
  const trigMsg = useRef<HTMLButtonElement>(null);
  const trigBook = useRef<HTMLButtonElement>(null);
  const slotsRef = useRef<HTMLDivElement>(null);
  const mailRef = useRef<HTMLAnchorElement>(null);
  const cbarRef = useRef<HTMLDivElement>(null);

  const formOpen = view !== "done";

  // A slot in the visitor's own time, when it differs from the call's time zone. Days exist only in the browser.
  const yourTime = (t: string) => {
    const day = days[pick.d];
    if (!day) return null;
    const local = zonedSlot(day, t, TZ).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    return local === t ? null : local;
  };

  // Slide the tab underline under the active tab.
  const placeUnderline = useCallback(() => {
    const t = (mode === "msg" ? trigMsg : trigBook).current;
    if (t) setUl({ w: t.offsetWidth, x: t.offsetLeft });
  }, [mode]);
  useLayoutEffect(() => {
    if (formOpen) placeUnderline();
  }, [formOpen, placeUnderline]);
  useEffect(() => {
    const el = cbarRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => placeUnderline());
    ro.observe(el);
    return () => ro.disconnect();
  }, [placeUnderline]);

  // The tab triggers get focus from code on click, which browsers count as keyboard focus.
  // Note the last input on <html>, so the segmented control's ring shows for keyboard users only.
  useEffect(() => {
    const root = document.documentElement;
    const onKey = () => root.setAttribute("data-input", "keyboard");
    const onPointer = () => root.setAttribute("data-input", "pointer");
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("pointerdown", onPointer, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("pointerdown", onPointer, true);
      root.removeAttribute("data-input");
    };
  }, []);

  const open = (m: Mode) => {
    // Dates depend on "now", so they are computed in the browser, when booking opens.
    if (m === "book" && days.length === 0) setDays(nextWeekdays(5));
    cue("pick");
    setMode(m);
    setView(m);
  };

  const finish = (d: Omit<Done, "href"> & { subject: string }) => {
    setDone({
      title: d.title,
      text: d.text,
      details: d.details,
      href: `mailto:${EMAIL}?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(d.details)}`,
    });
    setView("done");
    cue("done");
    setTimeout(() => mailRef.current?.focus(), 350);
  };

  const sendMessage = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = e.currentTarget;
    if (!validate(f, setInvalid)) return;
    const data = new FormData(f);
    const name = String(data.get("name")).trim();
    const email = String(data.get("email")).trim();
    const msg = String(data.get("msg")).trim();
    const needs = data.getAll("needs").join(", ");
    const budget = data.get("budget");
    const timeline = data.get("timeline");
    const extra = [needs && `Needs: ${needs}`, budget && `Budget: ${budget}`, timeline && `Timeline: ${timeline}`]
      .filter(Boolean)
      .join("\n");
    finish({
      title: `Thanks, ${name.split(" ")[0]}.`,
      text: "Your message is ready. Send it from your email app to reach me.",
      subject: `Project enquiry from ${name}`,
      details: `${msg}\n\n${extra ? `${extra}\n\n` : ""}— ${name} (${email})`,
    });
  };

  const requestCall = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = e.currentTarget;
    if (!pick.t) {
      setNeedSlot(true);
      cue("error");
      slotsRef.current?.querySelector<HTMLElement>("button")?.focus();
      return;
    }
    if (!validate(f, setInvalid)) return;
    const day = days[pick.d];
    const when = zonedSlot(day, pick.t, TZ);
    const label = day.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
    const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const local = when.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    const yours = localZone === TZ ? "" : ` (${local} your time)`;
    const data = new FormData(f);
    const email = String(data.get("email")).trim();
    const topic = String(data.get("topic") ?? "").trim();
    const via = data.get("via");
    const extra = [via && `Call on: ${via}`, topic && `I'd like to talk about: ${topic}`].filter(Boolean).join("\n");
    finish({
      title: `${day.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}, ${pick.t}`,
      text: `${label}, ${city} time${yours}. Send the request from your email app and I'll reply with an invite.`,
      subject: `Intro call request: ${label}, ${pick.t} ${city}`,
      details: `Hi Dimitris,\n\nI'd like to book a 30-minute intro call on ${label} at ${pick.t} ${city} time${yours}.${extra ? `\n\n${extra}` : ""}\n\n— ${email}`,
    });
  };

  const reset = () => {
    msgForm.current?.reset();
    bookForm.current?.reset();
    setPick((p) => ({ ...p, t: null }));
    setInvalid({});
    setView(mode);
  };

  const copyDetails = async () => {
    try {
      await navigator.clipboard.writeText(`To: ${EMAIL}\n\n${done?.details ?? ""}`);
      cue("copy");
      toast("Details copied", { description: `Paste them into an email to ${EMAIL}.` });
    } catch {
      toast("Copy not allowed here", { description: `Write to ${EMAIL} directly.` });
    }
  };

  const clearInvalid = (e: React.FormEvent<HTMLFormElement>) => {
    const key = `${e.currentTarget.dataset.scope}.${(e.target as HTMLInputElement).name}`;
    if (!invalid[key]) return;
    setInvalid((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  return (
    <Tabs value={mode} onValueChange={(v) => open(v as Mode)} className="panes">
      <div ref={cbarRef} className={cn("cbar", formOpen && "on")} inert={!formOpen}>
        <TabsList className="ctabs" aria-label="Contact method">
          <TabsTrigger ref={trigMsg} value="msg" className="ctab">
            Message
          </TabsTrigger>
          <TabsTrigger ref={trigBook} value="book" className="ctab">
            Book a call
          </TabsTrigger>
          <i className="ul" aria-hidden="true" style={{ width: ul.w, transform: `translateX(${ul.x}px)` }} />
        </TabsList>
      </div>

      <TabsContent value="msg" forceMount asChild>
        <form
          ref={msgForm}
          data-scope="msg"
          className={cn("pane form", view === "msg" && "on")}
          inert={view !== "msg"}
          noValidate
          onSubmit={sendMessage}
          onInput={clearInvalid}
        >
          <Choices label="What do you need?" hint="Pick any" name="needs" options={enquiry.needs} many />
          <Choices label="Budget" hint="Optional" name="budget" options={enquiry.budgets} />
          <Choices label="Timeline" hint="Optional" name="timeline" options={enquiry.timelines} />
          <div className="grid gap-[0.9rem] min-[601px]:grid-cols-2">
            <label>
              <span className="sr-only">Name</span>
              <Input className="in" name="name" autoComplete="name" placeholder="Your name" required aria-invalid={invalid["msg.name"] || undefined} />
            </label>
            <label>
              <span className="sr-only">Email</span>
              <Input className="in" name="email" type="email" autoComplete="email" placeholder="Email address" required aria-invalid={invalid["msg.email"] || undefined} />
            </label>
          </div>
          <label className="flex flex-1 flex-col">
            <span className="sr-only">Message</span>
            <Textarea className="in" name="msg" placeholder="What are you building?" required aria-invalid={invalid["msg.msg"] || undefined} />
          </label>
          <div className="foot">
            <button type="submit" className="pill">
              Send message
              <ArrowRight strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </form>
      </TabsContent>

      <TabsContent value="book" forceMount asChild>
        <form
          ref={bookForm}
          data-scope="book"
          className={cn("pane form", view === "book" && "on")}
          inert={view !== "book"}
          noValidate
          onSubmit={requestCall}
          onInput={clearInvalid}
        >
          <div className="lbl">
            <span>Pick a day</span>
            <span>Times in {city}</span>
          </div>
          <div className="days" role="group" aria-label="Day">
            {days.map((d, i) => (
              <button
                key={d.toDateString()}
                type="button"
                aria-pressed={i === pick.d}
                onClick={(e) => {
                  setPick((p) => ({ ...p, d: i }));
                  cue("pick");
                  e.currentTarget.focus();
                }}
              >
                <small>{d.toLocaleDateString("en-GB", { weekday: "short" })}</small>
                <b>{d.getDate()}</b>
              </button>
            ))}
          </div>
          <div ref={slotsRef} className={cn("slots", needSlot && "need")} role="group" aria-label="Time">
            {contact.slots.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={t === pick.t}
                onClick={() => {
                  setPick((p) => ({ ...p, t }));
                  setNeedSlot(false);
                  cue("pick");
                }}
              >
                {t}
                {yourTime(t) && <small>{yourTime(t)} your time</small>}
              </button>
            ))}
          </div>
          {/* When at the top, the details at the bottom. */}
          <Choices label="Call on" hint="Optional" name="via" options={enquiry.callOn} className="mt-auto" />
          <label>
            <span className="sr-only">What should we cover? Optional</span>
            <Input className="in" name="topic" placeholder="What should we cover? (optional)" />
          </label>
          <div className="flex items-center gap-3">
            <label className="flex-1">
              <span className="sr-only">Your email</span>
              <Input className="in" name="email" type="email" autoComplete="email" placeholder="Email address" required aria-invalid={invalid["book.email"] || undefined} />
            </label>
            <button type="submit" className="pill">
              Request call
              <ArrowRight strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </form>
      </TabsContent>

      {/* Prepared: hand off to the visitor's email app */}
      <div className={cn("pane done", view === "done" && "on")} inert={view !== "done"} role="status" aria-live="polite">
        <p className="say">{done?.title}</p>
        <p className="m-0 max-w-[28rem] text-[0.95rem] leading-snug text-muted-foreground">{done?.text}</p>
        <a ref={mailRef} className="pill mt-2 mb-auto self-start" href={done?.href ?? "#"}>
          Open email app
          <ArrowUpRight className="out" strokeWidth={2} aria-hidden="true" />
        </a>
        <div className="flex items-center justify-between border-t pt-3 text-[0.8125rem] text-muted-foreground">
          <span>{EMAIL}</span>
          <span className="flex gap-4">
            <Button type="button" variant="plain" size="none" className="lnk" onClick={copyDetails}>
              Copy details
            </Button>
            <Button type="button" variant="plain" size="none" className="lnk" onClick={reset}>
              Write another
            </Button>
          </span>
        </div>
      </div>
    </Tabs>
  );
}
