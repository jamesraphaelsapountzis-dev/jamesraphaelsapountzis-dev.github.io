"use client";

import { ArrowRight, ArrowUpRight, Check, ChevronLeft, Pencil } from "lucide-react";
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

/** The questions, one per step. The last step of each holds the fields and the send button. */
const STEPS = {
  msg: ["needs", "budget", "timeline", "you"],
  book: ["day", "time", "you"],
} as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const { email: EMAIL, timeZone: TZ, city } = contact;
/** How long a picked answer shows before the next question slides in. */
const SHOW_PICK_MS = 260;

const EMPTY = {
  needs: [] as string[],
  budget: null as string | null,
  timeline: null as string | null,
  via: null as string | null,
  name: "",
  email: "",
  msg: "",
  topic: "",
};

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

/** The progress segments and "2 of 4", above each step. */
function StepBar({ at, count }: { at: number; count: number }) {
  return (
    <div className="sbar">
      <div className="prog" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <i key={i} className={i <= at ? "on" : undefined} />
        ))}
      </div>
      <span className="scount" aria-hidden="true">
        {at + 1} of {count}
      </span>
    </div>
  );
}

/** Back to the previous step, at the left of the footer. */
function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="sback" onClick={onClick}>
      <ChevronLeft strokeWidth={2} aria-hidden="true" />
      Back
    </button>
  );
}

/** A step's question. Focus moves here when the step changes, so screen readers read it out. */
function Question({ id, at, count, title, hint }: { id: string; at: number; count: number; title: string; hint?: string }) {
  return (
    <div>
      <h2 id={id} className="step-q" tabIndex={-1}>
        <span className="sr-only">
          Step {at + 1} of {count}:{" "}
        </span>
        {title}
      </h2>
      {hint ? <p className="sh">{hint}</p> : null}
    </div>
  );
}

/** A question's answers as large tiles that fill in when picked. */
function Options({
  labelledBy,
  options,
  isOn,
  onPick,
}: {
  labelledBy: string;
  options: readonly string[];
  isOn: (o: string) => boolean;
  onPick: (o: string) => void;
}) {
  return (
    <div className="opts" role="group" aria-labelledby={labelledBy}>
      {options.map((o) => (
        <button key={o} type="button" className="opt" aria-pressed={isOn(o)} onClick={() => onPick(o)}>
          <span>{o}</span>
          <Check className="tick" strokeWidth={2.25} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

/** A small optional choice, drawn as pills. Tapping the picked one again clears it. */
function Choices({
  label,
  hint,
  options,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  options: readonly string[];
  value: string | null;
  onChange: (v: string | null) => void;
}) {
  return (
    <div role="group" aria-label={`${label}, ${hint.toLowerCase()}`} className="choices">
      <div className="lbl" aria-hidden="true">
        <span>{label}</span>
        <span>{hint}</span>
      </div>
      <div className="chips">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            className="chip"
            aria-pressed={value === o}
            onClick={() => {
              cue("pick");
              onChange(value === o ? null : o);
            }}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Message / Book a call, one question at a time. Picking an answer moves on by itself; the
 * last step holds the fields. Submitting prepares an email in the visitor's mail app (the
 * site has no backend yet).
 */
export function ContactForm() {
  const [view, setView] = useState<View>("msg");
  const [mode, setMode] = useState<Mode>("msg");
  const [at, setAt] = useState<Record<Mode, number>>({ msg: 0, book: 0 });
  // Which way the last step change went (1 forward, -1 back), for the slide; 0 before the first.
  const [dir, setDir] = useState<-1 | 0 | 1>(0);
  const [ans, setAns] = useState(EMPTY);
  const [days, setDays] = useState<Date[]>([]);
  const [pick, setPick] = useState<{ d: number | null; t: string | null }>({ d: null, t: null });
  const [invalid, setInvalid] = useState<Record<string, boolean>>({});
  const [done, setDone] = useState<Done | null>(null);
  const [ul, setUl] = useState({ w: 0, x: 0 });

  const msgForm = useRef<HTMLFormElement>(null);
  const bookForm = useRef<HTMLFormElement>(null);
  const trigMsg = useRef<HTMLButtonElement>(null);
  const trigBook = useRef<HTMLButtonElement>(null);
  const mailRef = useRef<HTMLAnchorElement>(null);
  const cbarRef = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const moved = useRef(false);

  const formOpen = view !== "done";
  const set = (patch: Partial<typeof EMPTY>) => setAns((a) => ({ ...a, ...patch }));

  // A slot in the visitor's own time, when it differs from the call's time zone. Days exist only in the browser.
  const yourTime = (t: string) => {
    const day = days[pick.d ?? 0];
    if (!day) return null;
    const local = zonedSlot(day, t, TZ).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    return local === t ? null : local;
  };

  /** Moves a flow to another step; `delay` lets a picked answer show first. */
  const go = (m: Mode, to: number, delay = 0) => {
    clearTimeout(timer.current);
    const move = () => {
      setDir(to > at[m] ? 1 : -1);
      moved.current = true;
      setAt((s) => ({ ...s, [m]: to }));
    };
    if (delay) timer.current = window.setTimeout(move, delay);
    else move();
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  // After a step change, focus the new question: the clicked answer is gone, and screen
  // readers should hear where they are. Scroll it into view if a phone has it off screen.
  useLayoutEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    const q = (mode === "msg" ? msgForm : bookForm).current?.querySelector<HTMLElement>(".step-q");
    if (!q) return;
    q.focus({ preventScroll: true });
    const r = q.getBoundingClientRect();
    if (r.top < 0 || r.bottom > innerHeight) q.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [at, mode]);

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
    clearTimeout(timer.current);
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
    if (!validate(e.currentTarget, setInvalid)) return;
    const name = ans.name.trim();
    const extra = [
      ans.needs.length && `Needs: ${ans.needs.join(", ")}`,
      ans.budget && `Budget: ${ans.budget}`,
      ans.timeline && `Timeline: ${ans.timeline}`,
    ]
      .filter(Boolean)
      .join("\n");
    finish({
      title: `Thanks, ${name.split(" ")[0]}.`,
      text: "Your message is ready. Send it from your email app to reach me.",
      subject: `Project enquiry from ${name}`,
      details: `${ans.msg.trim()}\n\n${extra ? `${extra}\n\n` : ""}— ${name} (${ans.email.trim()})`,
    });
  };

  const requestCall = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pick.d === null || !pick.t) {
      go("book", pick.d === null ? 0 : 1);
      return;
    }
    if (!validate(e.currentTarget, setInvalid)) return;
    const day = days[pick.d];
    const when = zonedSlot(day, pick.t, TZ);
    const label = day.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
    const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const local = when.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    const yours = localZone === TZ ? "" : ` (${local} your time)`;
    const topic = ans.topic.trim();
    const extra = [ans.via && `Call on: ${ans.via}`, topic && `I'd like to talk about: ${topic}`].filter(Boolean).join("\n");
    finish({
      title: `${day.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}, ${pick.t}`,
      text: `${label}, ${city} time${yours}. Send the request from your email app and I'll reply with an invite.`,
      subject: `Intro call request: ${label}, ${pick.t} ${city}`,
      details: `Hi Dimitris,\n\nI'd like to book a 30-minute intro call on ${label} at ${pick.t} ${city} time${yours}.${extra ? `\n\n${extra}` : ""}\n\n— ${ans.email.trim()}`,
    });
  };

  const reset = () => {
    clearTimeout(timer.current);
    setAns(EMPTY);
    setPick({ d: null, t: null });
    setAt({ msg: 0, book: 0 });
    setDir(0);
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

  /* ─── Message ─── */
  const m = at.msg;
  const msgStep = STEPS.msg[m];
  const msgCount = STEPS.msg.length;
  const pickOne = (key: "budget" | "timeline", o: string, to: number) => {
    cue("pick");
    set({ [key]: o });
    go("msg", to, SHOW_PICK_MS);
  };
  const msgRecap: [string, number][] = [
    [ans.needs.join(", "), 0],
    [ans.budget ?? "", 1],
    [ans.timeline ?? "", 2],
  ];

  /* ─── Booking ─── */
  const b = at.book;
  const bookStep = STEPS.book[b];
  const bookCount = STEPS.book.length;
  const day = pick.d === null ? null : days[pick.d];
  const showsYourTime = contact.slots.some((t) => yourTime(t));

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
          <StepBar at={m} count={msgCount} />

          <div key={msgStep} className={cn("step", msgStep === "you" && "fill")} data-dir={dir || undefined}>
            {msgStep === "needs" && (
              <>
                <Question id="q-needs" at={m} count={msgCount} title="What do you need?" hint="Pick any that fit." />
                <Options
                  labelledBy="q-needs"
                  options={enquiry.needs}
                  isOn={(o) => ans.needs.includes(o)}
                  onPick={(o) => {
                    cue("pick");
                    set({ needs: ans.needs.includes(o) ? ans.needs.filter((x) => x !== o) : [...ans.needs, o] });
                  }}
                />
              </>
            )}
            {msgStep === "budget" && (
              <>
                <Question id="q-budget" at={m} count={msgCount} title="What's your budget?" hint="A rough range is fine." />
                <Options labelledBy="q-budget" options={enquiry.budgets} isOn={(o) => ans.budget === o} onPick={(o) => pickOne("budget", o, 2)} />
              </>
            )}
            {msgStep === "timeline" && (
              <>
                <Question id="q-timeline" at={m} count={msgCount} title="When would you like to start?" hint="Pick the closest." />
                <Options labelledBy="q-timeline" options={enquiry.timelines} isOn={(o) => ans.timeline === o} onPick={(o) => pickOne("timeline", o, 3)} />
              </>
            )}
            {msgStep === "you" && (
              <>
                <Question id="q-you" at={m} count={msgCount} title="How can I reach you?" />
                {msgRecap.some(([v]) => v) && (
                  <div className="recap">
                    {msgRecap.map(([v, step]) =>
                      v ? (
                        <button key={step} type="button" onClick={() => go("msg", step)} aria-label={`Change: ${v}`}>
                          {v}
                          <Pencil strokeWidth={2} aria-hidden="true" />
                        </button>
                      ) : null,
                    )}
                  </div>
                )}
                <div className="grid gap-[0.9rem] min-[601px]:grid-cols-2">
                  <label>
                    <span className="sr-only">Name</span>
                    <Input className="in" name="name" autoComplete="name" placeholder="Your name" required value={ans.name} onChange={(e) => set({ name: e.target.value })} aria-invalid={invalid["msg.name"] || undefined} />
                  </label>
                  <label>
                    <span className="sr-only">Email</span>
                    <Input className="in" name="email" type="email" autoComplete="email" placeholder="Email address" required value={ans.email} onChange={(e) => set({ email: e.target.value })} aria-invalid={invalid["msg.email"] || undefined} />
                  </label>
                </div>
                <label className="flex flex-1 flex-col">
                  <span className="sr-only">Message</span>
                  <Textarea className="in" name="msg" placeholder="What are you building?" required value={ans.msg} onChange={(e) => set({ msg: e.target.value })} aria-invalid={invalid["msg.msg"] || undefined} />
                </label>
              </>
            )}
          </div>

          <div className="sfoot">
            {m > 0 && <BackButton onClick={() => go("msg", m - 1)} />}
            {/* Keyed, so React never turns a clicked Continue into the submit button mid-click. */}
            {msgStep === "you" ? (
              <button key="send" type="submit" className="pill">
                Send message
                <ArrowRight strokeWidth={2} aria-hidden="true" />
              </button>
            ) : (msgStep === "needs" ? ans.needs.length : ans[msgStep]) ? (
              <button key="next" type="button" className="pill" onClick={() => go("msg", m + 1)}>
                Continue
                <ArrowRight strokeWidth={2} aria-hidden="true" />
              </button>
            ) : (
              // Nothing picked: the questions are optional. From the first, skip straight to the message.
              <button key="skip" type="button" className="pill ghost" onClick={() => go("msg", msgStep === "needs" ? 3 : m + 1)}>
                {msgStep === "needs" ? "Skip to message" : "Skip"}
              </button>
            )}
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
          <StepBar at={b} count={bookCount} />

          <div key={bookStep} className={cn("step", bookStep === "you" && "fill")} data-dir={dir || undefined}>
            {bookStep === "day" && (
              <>
                <Question id="q-day" at={b} count={bookCount} title="Which day suits you?" hint="The next five weekdays." />
                <div className="days" role="group" aria-labelledby="q-day">
                  {days.map((d, i) => (
                    <button
                      key={d.toDateString()}
                      type="button"
                      aria-pressed={i === pick.d}
                      aria-label={d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
                      onClick={() => {
                        cue("pick");
                        setPick((p) => ({ d: i, t: p.d === i ? p.t : null }));
                        go("book", 1, SHOW_PICK_MS);
                      }}
                    >
                      <small>{d.toLocaleDateString("en-GB", { weekday: "short" })}</small>
                      <b>{d.getDate()}</b>
                    </button>
                  ))}
                </div>
              </>
            )}
            {bookStep === "time" && (
              <>
                <Question
                  id="q-time"
                  at={b}
                  count={bookCount}
                  title={`What time on ${day?.toLocaleDateString("en-GB", { weekday: "long" }) ?? "that day"}?`}
                  hint={`Times are in ${city}${showsYourTime ? ", with yours underneath" : ""}.`}
                />
                <div className="slots" role="group" aria-labelledby="q-time">
                  {contact.slots.map((t) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={t === pick.t}
                      onClick={() => {
                        cue("pick");
                        setPick((p) => ({ ...p, t }));
                        go("book", 2, SHOW_PICK_MS);
                      }}
                    >
                      {t}
                      {yourTime(t) && <small>{yourTime(t)} your time</small>}
                    </button>
                  ))}
                </div>
              </>
            )}
            {bookStep === "you" && (
              <>
                <Question id="q-book-you" at={b} count={bookCount} title="Where should I send the invite?" />
                {day && pick.t && (
                  <div className="recap">
                    <button type="button" onClick={() => go("book", 0)} aria-label={`Change the time: ${day.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}, ${pick.t}`}>
                      {day.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}, {pick.t} {city}
                      <Pencil strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>
                )}
                <label>
                  <span className="sr-only">Your email</span>
                  <Input className="in" name="email" type="email" autoComplete="email" placeholder="Email address" required value={ans.email} onChange={(e) => set({ email: e.target.value })} aria-invalid={invalid["book.email"] || undefined} />
                </label>
                <label>
                  <span className="sr-only">What should we cover? Optional</span>
                  <Input className="in" name="topic" placeholder="What should we cover? (optional)" value={ans.topic} onChange={(e) => set({ topic: e.target.value })} />
                </label>
                <Choices label="Call on" hint="Optional" options={enquiry.callOn} value={ans.via} onChange={(via) => set({ via })} />
              </>
            )}
          </div>

          <div className="sfoot">
            {b > 0 && <BackButton onClick={() => go("book", b - 1)} />}
            {bookStep === "you" ? (
              <button key="send" type="submit" className="pill">
                Request call
                <ArrowRight strokeWidth={2} aria-hidden="true" />
              </button>
            ) : (bookStep === "day" ? pick.d !== null : pick.t) ? (
              <button key="next" type="button" className="pill" onClick={() => go("book", b + 1)}>
                Continue
                <ArrowRight strokeWidth={2} aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </form>
      </TabsContent>

      {/* Prepared: hand off to the visitor's email app */}
      <div className={cn("pane done", view === "done" && "on")} inert={view !== "done"} role="status" aria-live="polite">
        <p className="say">{done?.title}</p>
        <p className="m-0 max-w-[28rem] text-[length:max(0.95rem,12px)] leading-snug text-muted-foreground">{done?.text}</p>
        <a ref={mailRef} className="pill mt-2 mb-auto self-start" href={done?.href ?? "#"}>
          Open email app
          <ArrowUpRight className="out" strokeWidth={2} aria-hidden="true" />
        </a>
        <div className="flex items-center justify-between border-t pt-3 text-[length:max(0.8125rem,12px)] text-muted-foreground">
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
