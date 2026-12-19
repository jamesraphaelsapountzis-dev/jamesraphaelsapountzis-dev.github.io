"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { work } from "@/content/site";
import { useSquircle } from "@/hooks/use-squircle";
import { cue } from "@/lib/feedback";
import { wheelPos } from "@/lib/work-nav";
import { goTo } from "./view-link";
import { ProjectMock } from "./work-mocks";
import { WorkShelf } from "./work-shelf";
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
 * in a glass caption on it. Scroll, drag, arrow keys or click.
 * Clicking the centred title, the preview or the caption, or pressing Enter, opens the project.
 * Where the home page scrolls (phones, short windows), CSS swaps the roller for the cards in
 * `WorkShelf`, so nothing here competes with the page for a swipe.
 */
export function WorkCard() {
  const router = useRouter();
  const uid = useId();
  const drumRef = useRef<HTMLDivElement>(null);
  const cylRef = useRef<HTMLDivElement>(null);
  const reelRef = useRef<HTMLDivElement>(null);
  const rcylRef = useRef<HTMLDivElement>(null);
  const openRef = useRef<HTMLAnchorElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const wkRef = useRef<HTMLDivElement>(null);
  // Starts on the project the visitor last turned to or opened.
  const [current, setCurrent] = useState(wheelPos.get);
  useSquircle(reelRef, "clip");
  useSquircle(glowRef, "tile-clip");

  useEffect(() => {
    const drum = drumRef.current!;
    const reel = reelRef.current!;
    const cyl = cylRef.current!;
    const rcyl = rcylRef.current!;
    const faces = [...cyl.children] as HTMLElement[];
    const rfaces = [...rcyl.children] as HTMLElement[];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let r = wheelPos.get(), target = r, vel = 0, raf = 0;
    let rh = 60, R = 150, step = 0.4, RR = 200, shown = -1;
    let sy = 0, sr = 0, ly = 0, lt = 0, v = 0, moved = 0, down = false;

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
        f.style.transform = `rotateX(${-a}rad) translateZ(${RR}px)`;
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
    // The caption is the link that plays the exit and navigates; everything that opens a project
    // clicks it.
    const openShown = () => openRef.current?.click();

    let seen = true;
    const layout = () => {
      // Hidden while the shelf shows; when the roller comes back, it's on the shelf's project.
      if (!drum.clientHeight) {
        seen = false;
        return;
      }
      if (!seen) {
        seen = true;
        r = target = shown = wheelPos.get();
      }
      const fs = parseFloat(getComputedStyle(document.documentElement).fontSize);
      rh = fs * 4.4;
      drum.style.setProperty("--rh", `${rh}px`);
      R = (drum.clientHeight / 2) * 0.95;
      step = 2 * Math.atan(rh / 2 / R);
      RR = reel.clientHeight / 2 / Math.tan(Math.PI / 6);
      cyl.style.transform = `translateZ(${-R}px)`;
      rcyl.style.transform = `translateZ(${-RR}px)`;
      draw();
    };

    // Spring toward the target index.
    const spin = () => {
      vel = (vel + (target - r) * 0.11) * 0.74;
      r += vel;
      if (Math.abs(target - r) < 0.0005 && Math.abs(vel) < 0.0005) {
        r = target;
        raf = 0;
        draw();
        return;
      }
      draw();
      raf = requestAnimationFrame(spin);
    };
    const go = () => {
      if (still) {
        r = target;
        draw();
        return;
      }
      if (!raf) raf = requestAnimationFrame(spin);
    };
    const to = (i: number) => {
      target = Math.round(target) + wrap(i, Math.round(target));
      go();
    };

    let wheelTimer: ReturnType<typeof setTimeout> | undefined;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const k = e.deltaMode === 1 ? 33 : 1;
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
      down = true;
      sy = ly = e.clientY;
      lt = performance.now();
      sr = r;
      v = 0;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      cancelAnimationFrame(raf);
      raf = 0;
      vel = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const t = performance.now();
      v = (e.clientY - ly) / Math.max(1, t - lt);
      ly = e.clientY;
      lt = t;
      moved = Math.max(moved, Math.abs(e.clientY - sy));
      r = target = sr - (e.clientY - sy) / rh;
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
      target = Math.round(r - (v * 140) / rh);
      go();
    };
    // The browser took the touch over, to zoom: no tap, and the wheel settles where it was.
    const onCancel = () => {
      if (!down) return;
      down = false;
      target = Math.round(sr);
      go();
    };
    // A tap on the preview opens the project; a drag only turns the reel.
    const onReelClick = () => {
      if (moved < 5) openShown();
    };
    // The titles are real links (for new tabs and for search engines), but a plain click is the wheel's.
    const onDrumClick = (e: MouseEvent) => {
      if (!(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) e.preventDefault();
    };
    const onKey = (e: KeyboardEvent) => {
      const m = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[e.key];
      if (m) {
        e.preventDefault();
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

    for (const el of [drum, reel]) {
      el.addEventListener("wheel", onWheel, { passive: false });
      el.addEventListener("pointerdown", onDown);
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerup", onUp);
      el.addEventListener("pointercancel", onCancel);
    }
    drum.addEventListener("keydown", onKey);
    drum.addEventListener("click", onDrumClick);
    reel.addEventListener("click", onReelClick);
    const ro = new ResizeObserver(layout);
    ro.observe(drum);
    layout();

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(wheelTimer);
      ro.disconnect();
      for (const el of [drum, reel]) {
        el.removeEventListener("wheel", onWheel);
        el.removeEventListener("pointerdown", onDown);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerup", onUp);
        el.removeEventListener("pointercancel", onCancel);
      }
      drum.removeEventListener("keydown", onKey);
      drum.removeEventListener("click", onDrumClick);
      reel.removeEventListener("click", onReelClick);
    };
  }, []);

  // The glow fades out just above the preview: tell it where the preview starts.
  useEffect(() => {
    const glow = glowRef.current!;
    // The roller's preview, or the shelf where that shows instead.
    const previews = [wkRef.current!, ...glow.parentElement!.querySelectorAll<HTMLElement>(".shelf")];
    const place = () => {
      const top = previews.find((el) => el.offsetHeight)?.offsetTop;
      if (top) glow.style.setProperty("--wk-t", `${top}px`);
    };
    const ro = new ResizeObserver(place);
    for (const el of previews) ro.observe(el);
    ro.observe(glow);
    place();
    return () => ro.disconnect();
  }, []);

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
        aria-label="Selected work. Use the arrow keys, scroll or drag to browse, and Enter to open a project."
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

      {/* Preview with a glass caption. */}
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
        <Link
          ref={openRef}
          href={`/work/${work[current].slug}/`}
          className="cap glass"
          aria-label={`Open ${work[current].title}`}
          onClick={(e) => {
            if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            goTo(router, "open", `/work/${work[current].slug}/`, { from: e.currentTarget });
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

      <WorkShelf current={current} onCurrent={setCurrent} labelledBy={`${uid}-title`} />
    </Tile>
  );
}
