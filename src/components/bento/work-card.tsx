"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { work } from "@/content/site";
import { useSquircle } from "@/hooks/use-squircle";
import { cue } from "@/lib/feedback";
import { nav, wheelPos } from "@/lib/work-nav";
import { shownDoc } from "./bento-motion";
import { goTo } from "./view-link";
import { ProjectMock } from "./work-mocks";
import { Tile } from "./tile";

const N = work.length;
const pad = (i: number) => String(i + 1).padStart(2, "0");
/** Shortest signed distance from `from` to item `i` on a ring of N items. */
const wrap = (i: number, from: number) => {
  const d = (((i - from) % N) + N) % N;
  return d > N / 2 ? d - N : d;
};

/**
 * Selected work as a 3D roller: titles sit on a drum seen from the front,
 * previews turn on a matching reel underneath, with the project's title and type
 * in a glass caption on it, like the Next project card. Scroll, drag, arrow keys or click.
 * Clicking the centred title, the preview or the caption, or pressing Enter, opens the project.
 *
 * On touch screens a sideways swipe on the titles or the preview moves one project at a time, and
 * swiping up or down scrolls the page. Only where the page doesn't scroll (the one-screen layouts)
 * does dragging the titles up and down turn the wheel.
 *
 * In the project view (`mode="project"`) the same card sits on the left of the split. There the
 * wheel turns only by drag, click or arrow keys, never by scrolling, so reading can't change
 * the project by accident; scrolling over it scrolls the project instead. Once the wheel has
 * rested on another project for a moment, that project replaces the open one.
 */
export function WorkCard({ mode = "home", open = 0 }: { mode?: "home" | "project"; open?: number }) {
  const router = useRouter();
  const uid = useId();
  const drumRef = useRef<HTMLDivElement>(null);
  const cylRef = useRef<HTMLDivElement>(null);
  const reelRef = useRef<HTMLDivElement>(null);
  const rcylRef = useRef<HTMLDivElement>(null);
  const openRef = useRef<HTMLAnchorElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const wkRef = useRef<HTMLDivElement>(null);
  // The project open beside the wheel, and one the wheel asked for that hasn't arrived yet.
  const openIdx = useRef(open);
  const asked = useRef(-1);
  const api = useRef<{ to: (i: number) => void; open: () => void } | null>(null);
  // Both wheels (home and project view) start where the visitor left the other one.
  const [current, setCurrent] = useState(() => (mode === "project" ? open : wheelPos.get()));
  useSquircle(reelRef, "clip");
  useSquircle(glowRef, "tile-clip");

  useEffect(() => {
    const drum = drumRef.current!;
    const reel = reelRef.current!;
    const wk = wkRef.current!;
    const cyl = cylRef.current!;
    const rcyl = rcylRef.current!;
    const faces = [...cyl.children] as HTMLElement[];
    const rfaces = [...rcyl.children] as HTMLElement[];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const project = mode === "project";
    let r = project ? open : wheelPos.get(), target = r, vel = 0, raf = 0;
    let rh = 60, R = 150, step = 0.4, RR = 200, RX = 300, shown = -1;
    let switchTimer: ReturnType<typeof setTimeout> | undefined;
    // Pointer state, read by the switch timer below.
    let sx = 0, sy = 0, sr = 0, st = 0, last = 0, lt = 0, v = 0, moved = 0, down = false;
    // What the pointer is doing: turning the wheel up and down, swiping it sideways, or nothing
    // ("": a touch that hasn't picked a direction yet; "page": the browser's to scroll).
    let axis: "" | "x" | "y" | "page" = "";
    // The preview reel turns sideways after a swipe, so it follows the finger; otherwise it turns
    // with the titles.
    let side = false;

    const switchTo = (i: number) => {
      asked.current = i;
      goTo(router, "switch", `/work/${work[i].slug}/`, { sound: false });
    };
    // In the split view: once the wheel rests on another project for a moment, open it.
    // Waiting keeps a fast spin past three projects from flashing three pages.
    const rested = () => {
      if (!project) return;
      clearTimeout(switchTimer);
      if (shown === openIdx.current) return;
      switchTimer = setTimeout(() => {
        if (raf || down || shown === openIdx.current || shown === asked.current) return;
        if (nav.busy) return rested();
        switchTo(shown);
      }, 220);
    };

    const draw = () => {
      faces.forEach((f, i) => {
        const d = wrap(i, r), a = d * step, vis = Math.abs(a) < Math.PI / 2;
        f.style.visibility = vis ? "visible" : "hidden";
        f.style.transform = `rotateX(${-a}rad) translateZ(${R}px)`;
        f.style.opacity = String(vis ? Math.max(0, Math.cos(a)) ** 1.5 : 0);
        f.classList.toggle("on", Math.abs(d) < 0.5);
      });
      rfaces.forEach((f, i) => {
        const d = wrap(i, r), a = (d * Math.PI) / 3;
        f.style.visibility = Math.abs(d) < 1.5 ? "visible" : "hidden";
        f.style.transform = side ? `rotateY(${a}rad) translateZ(${RX}px)` : `rotateX(${-a}rad) translateZ(${RR}px)`;
        f.style.setProperty("--sh", String(Math.min(0.55, Math.abs(d) * 0.6)));
      });
      const cur = ((Math.round(r) % N) + N) % N;
      if (cur !== shown) {
        // A tick each time a project lands in the middle, a little higher for each one down the list.
        if (shown !== -1) cue("turn", { pitch: 1 + cur * 0.03 });
        shown = cur;
        wheelPos.set(cur);
        setCurrent(cur);
      }
    };
    // Home: the caption is the link that plays the exit and navigates; everything that opens a
    // project clicks it. Split view: the open project scrolls back to its top, another one opens.
    const openShown = () => {
      if (!project) return openRef.current?.click();
      if (shown !== openIdx.current) return switchTo(shown);
      shownDoc()?.scrollTo({ top: 0, behavior: "smooth" });
    };

    // Change the way the reel turns. Only at rest, when both ways look the same.
    const turnSideways = (s: boolean) => {
      if (side === s || Math.abs(r - Math.round(r)) > 0.01) return;
      side = s;
      rcyl.style.transform = `translateZ(${side ? -RX : -RR}px)`;
      draw();
    };

    // Up and down belong to the page wherever it scrolls; CSS reads this for `touch-action`.
    const pageScrolls = () => {
      const page = document.documentElement;
      return page.scrollHeight > page.clientHeight + 1;
    };
    const claim = () => drum.toggleAttribute("data-grab", !pageScrolls());

    const layout = () => {
      const fs = parseFloat(getComputedStyle(document.documentElement).fontSize);
      rh = fs * 4.4;
      drum.style.setProperty("--rh", `${rh}px`);
      R = (drum.clientHeight / 2) * 0.95;
      step = 2 * Math.atan(rh / 2 / R);
      RR = reel.clientHeight / 2 / Math.tan(Math.PI / 6);
      RX = reel.clientWidth / 2 / Math.tan(Math.PI / 6);
      cyl.style.transform = `translateZ(${-R}px)`;
      rcyl.style.transform = `translateZ(${side ? -RX : -RR}px)`;
      draw();
      claim();
    };

    // Spring toward the target index.
    const spin = () => {
      vel = (vel + (target - r) * 0.11) * 0.74;
      r += vel;
      if (Math.abs(target - r) < 0.0005 && Math.abs(vel) < 0.0005) {
        r = target;
        raf = 0;
        draw();
        rested();
        return;
      }
      draw();
      raf = requestAnimationFrame(spin);
    };
    const go = () => {
      if (still) {
        r = target;
        draw();
        rested();
        return;
      }
      if (!raf) raf = requestAnimationFrame(spin);
    };
    const to = (i: number) => {
      turnSideways(false);
      target = Math.round(target) + wrap(i, Math.round(target));
      go();
    };

    let wheelTimer: ReturnType<typeof setTimeout> | undefined;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const k = e.deltaMode === 1 ? 33 : 1;
      if (project) return void shownDoc()?.scrollBy({ top: e.deltaY * k, behavior: "instant" });
      turnSideways(false);
      target += (e.deltaY * k) / 110;
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => {
        target = Math.round(target);
        go();
      }, 110);
      go();
    };

    const onDown = (e: PointerEvent) => {
      moved = 0;
      // Middle and right clicks, and modified clicks, are left to the titles' links (new tab, menu).
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const touch = e.pointerType === "touch";
      if (touch ? !e.isPrimary : (e.target as Element).closest(".cap")) return;
      down = true;
      axis = touch ? "" : "y";
      sx = e.clientX;
      sy = last = e.clientY;
      lt = performance.now();
      sr = r;
      st = target;
      v = 0;
      // Touches are captured already; capturing here would take the caption's tap from its link.
      if (!touch) {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        turnSideways(false);
      }
      cancelAnimationFrame(raf);
      raf = 0;
      vel = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (!down || axis === "page") return;
      if (!axis) {
        // A touch: wait until it clearly goes one way, so scrolling past never nudges the wheel.
        const dx = Math.abs(e.clientX - sx), dy = Math.abs(e.clientY - sy);
        if (Math.max(dx, dy) < 8) return;
        moved = Math.max(dx, dy);
        axis = dx > dy ? "x" : drum.hasAttribute("data-grab") && e.currentTarget === drum ? "y" : "page";
        if (axis === "page") return;
        turnSideways(axis === "x");
        // Track from here, so the wheel doesn't jump by the distance it took to decide.
        sx = e.clientX;
        sy = e.clientY;
        last = axis === "x" ? sx : sy;
        lt = performance.now();
        return;
      }
      const at = axis === "x" ? e.clientX : e.clientY;
      const t = performance.now();
      v = (at - last) / Math.max(1, t - lt);
      last = at;
      lt = t;
      if (axis === "x") {
        // The preview stays under the finger: its own width is one project, and one is the most a swipe moves.
        const from = Math.round(sr);
        r = target = Math.min(from + 1, Math.max(from - 1, sr - (at - sx) / reel.clientWidth));
      } else {
        moved = Math.max(moved, Math.abs(at - sy));
        r = target = sr - (at - sy) / rh;
      }
      draw();
    };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      down = false;
      if (moved < 5) {
        const f = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>(".face");
        if (f) {
          const i = Number(f.dataset.i);
          if (i === shown) openShown();
          else to(i);
          return;
        }
      }
      if (axis === "x") {
        // A quarter of the way, or a flick that would carry it there, moves on; less springs back.
        const from = Math.round(sr), w = reel.clientWidth;
        if (performance.now() - lt > 80) v = 0;
        const off = r - from - (v * 140) / w;
        target = from + (off > 0.25 ? 1 : off < -0.25 ? -1 : 0);
        vel = (-v * 16) / w;
      } else if (axis === "y") target = Math.round(r - (v * 140) / rh);
      else target = Math.round(st);
      go();
    };
    // The browser took the touch over to scroll the page: no tap, and the wheel carries on as it was.
    const onCancel = () => {
      if (!down) return;
      down = false;
      target = Math.round(st);
      go();
    };
    // A tap on the preview opens the project; a drag only turns the reel. The caption is a link
    // and opens it itself.
    const onPreviewClick = (e: MouseEvent) => {
      if (moved < 5 && !(e.target as Element).closest(".cap")) openShown();
    };
    // The titles are real links (for new tabs and for search engines), but a plain click is the wheel's.
    const onDrumClick = (e: MouseEvent) => {
      if (!(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) e.preventDefault();
    };
    const onKey = (e: KeyboardEvent) => {
      const m = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[e.key];
      if (m) {
        e.preventDefault();
        turnSideways(false);
        target = Math.round(target) + m;
        go();
      }
      if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        to(e.key === "Home" ? 0 : N - 1);
      }
      if (e.key === "Enter") {
        e.preventDefault();
        openShown();
      }
    };

    drum.addEventListener("wheel", onWheel, { passive: false });
    reel.addEventListener("wheel", onWheel, { passive: false });
    // The preview with its caption, so a swipe that starts on the caption works too.
    for (const el of [drum, wk]) {
      el.addEventListener("pointerdown", onDown);
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerup", onUp);
      el.addEventListener("pointercancel", onCancel);
    }
    drum.addEventListener("keydown", onKey);
    drum.addEventListener("click", onDrumClick);
    wk.addEventListener("click", onPreviewClick);
    api.current = { to, open: openShown };
    const ro = new ResizeObserver(layout);
    ro.observe(drum);
    layout();
    const pageSize = new ResizeObserver(claim);
    pageSize.observe(document.documentElement);
    pageSize.observe(document.body);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(wheelTimer);
      clearTimeout(switchTimer);
      ro.disconnect();
      pageSize.disconnect();
      drum.removeEventListener("wheel", onWheel);
      reel.removeEventListener("wheel", onWheel);
      for (const el of [drum, wk]) {
        el.removeEventListener("pointerdown", onDown);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerup", onUp);
        el.removeEventListener("pointercancel", onCancel);
      }
      drum.removeEventListener("keydown", onKey);
      drum.removeEventListener("click", onDrumClick);
      wk.removeEventListener("click", onPreviewClick);
    };
    // Set up once per showing; `open` is read through openIdx after that.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The glow fades out just above the preview: tell it where the preview starts.
  useEffect(() => {
    const glow = glowRef.current!;
    const wk = wkRef.current!;
    const place = () => glow.style.setProperty("--wk-t", `${wk.offsetTop}px`);
    const ro = new ResizeObserver(place);
    ro.observe(wk);
    ro.observe(glow);
    place();
    return () => ro.disconnect();
  }, []);

  // A project opened some other way (Next project, a link): turn the wheel to it.
  useEffect(() => {
    openIdx.current = open;
    if (mode !== "project") return;
    if (asked.current === open) {
      asked.current = -1;
      return;
    }
    api.current?.to(open);
  }, [open, mode]);

  return (
    <Tile id="wt" className="row-span-2 compact:row-span-1" aria-labelledby={`${uid}-title`}>
      {/* The current project's colour fills the bottom of the card and fades out above the preview. */}
      <div
        ref={glowRef}
        className="wt-glow"
        aria-hidden="true"
        style={{ "--glow": work[current].color } as React.CSSProperties}
      />
      <div className="head">
        <h2 id={`${uid}-title`}>Selected work</h2>
      </div>

      <div
        ref={drumRef}
        id="drum"
        className="drum mt-3"
        tabIndex={0}
        role="listbox"
        aria-label={
          mode === "project"
            ? "Selected work. Use the arrow keys or drag to switch project."
            : "Selected work. Use the arrow keys, scroll or drag to browse, and Enter to open a project."
        }
        aria-activedescendant={`${uid}-${current}`}
      >
        <div className="band" aria-hidden="true" />
        <div ref={cylRef} className="cyl">
          {/* Real links, so every project is a click (or a new tab) away and search engines find them all. */}
          {work.map((p, i) => (
            <a
              key={p.title}
              href={`/work/${p.slug}/`}
              className="face"
              role="option"
              id={`${uid}-${i}`}
              data-i={i}
              aria-selected={i === current}
              tabIndex={-1}
              draggable={false}
            >
              <span className="n">{pad(i)}</span>
              <span className="tt">
                <span className="t">{p.title}</span>
                <span className="k">{p.kind}</span>
              </span>
              <span className="y">{p.year}</span>
            </a>
          ))}
        </div>
      </div>

      {/* Preview with a glass caption, like the Next project card on project pages. */}
      <div ref={wkRef} className="wk">
        <div ref={reelRef} id="reel" className="reel" aria-hidden="true">
          <div ref={rcylRef} className="cyl">
            {work.map((p) => (
              <div key={p.title} className="rface" style={{ "--c": p.color } as React.CSSProperties}>
                <div className="mk">
                  <ProjectMock project={p} />
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* In the split view, the open project's caption points up: it scrolls back to the top. */}
        <Link
          ref={openRef}
          href={`/work/${work[current].slug}/`}
          className="cap glass"
          data-here={mode === "project" && current === open ? "" : undefined}
          aria-label={
            mode === "project" && current === open
              ? `${work[current].title}: back to the top`
              : `Open ${work[current].title}`
          }
          onClick={(e) => {
            if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            if (mode === "project") api.current?.open();
            else goTo(router, "open", `/work/${work[current].slug}/`, { from: e.currentTarget });
          }}
        >
          <span className="cap-t">
            <b>{work[current].title}</b>
            <span>{work[current].kind}</span>
          </span>
          <span className="cap-go">
            <ArrowRight strokeWidth={2.25} aria-hidden="true" />
          </span>
        </Link>
      </div>
    </Tile>
  );
}
