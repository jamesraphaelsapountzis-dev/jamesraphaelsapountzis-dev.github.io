"use client";

import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { work } from "@/content/site";
import { useSquircle } from "@/hooks/use-squircle";
import { cue } from "@/lib/feedback";
import { BentoLink } from "./bento-link";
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
 * Clicking the centred title, the preview or the caption, or pressing Enter, opens the project page.
 */
export function WorkCard() {
  const drumRef = useRef<HTMLDivElement>(null);
  const cylRef = useRef<HTMLDivElement>(null);
  const reelRef = useRef<HTMLDivElement>(null);
  const rcylRef = useRef<HTMLDivElement>(null);
  const openRef = useRef<HTMLAnchorElement>(null);
  // Survives the page being hidden and shown again, so coming back from a project keeps it centred.
  const posRef = useRef(0);
  const [current, setCurrent] = useState(0);
  useSquircle(reelRef, "clip");

  useEffect(() => {
    const drum = drumRef.current!;
    const reel = reelRef.current!;
    const cyl = cylRef.current!;
    const rcyl = rcylRef.current!;
    const faces = [...cyl.children] as HTMLElement[];
    const rfaces = [...rcyl.children] as HTMLElement[];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let r = posRef.current, target = r, vel = 0, raf = 0;
    let rh = 60, R = 150, step = 0.4, RR = 200, shown = -1;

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
        posRef.current = cur;
        setCurrent(cur);
      }
    };
    // The caption is the link: it plays the exit and navigates. Everything that opens a project clicks it.
    const open = () => openRef.current?.click();

    const layout = () => {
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

    let sy = 0, sr = 0, ly = 0, lt = 0, v = 0, moved = 0, down = false;
    const onDown = (e: PointerEvent) => {
      moved = 0;
      // On touch, the preview reel scrolls the page; only the title drum spins.
      if (e.pointerType === "touch" && e.currentTarget === reel) return;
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
          if (i === shown) open();
          else to(i);
          return;
        }
      }
      target = Math.round(r - (v * 140) / rh);
      go();
    };
    // A tap on the preview opens the project; a drag only turns the reel.
    const onReelClick = () => {
      if (moved < 5) open();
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
        open();
      }
    };

    for (const el of [drum, reel]) {
      el.addEventListener("wheel", onWheel, { passive: false });
      el.addEventListener("pointerdown", onDown);
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerup", onUp);
      el.addEventListener("pointercancel", onUp);
    }
    drum.addEventListener("keydown", onKey);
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
        el.removeEventListener("pointercancel", onUp);
      }
      drum.removeEventListener("keydown", onKey);
      reel.removeEventListener("click", onReelClick);
    };
  }, []);

  return (
    <Tile id="wt" className="row-span-2 max-[900px]:row-span-1">
      <div className="head">
        <b>Selected work</b>
      </div>

      <div
        ref={drumRef}
        id="drum"
        className="drum mt-3"
        tabIndex={0}
        role="listbox"
        aria-label="Selected work. Use the arrow keys, scroll or drag to browse, and Enter to open a project."
        aria-activedescendant={`wf${current}`}
      >
        <div className="band" aria-hidden="true" />
        <div ref={cylRef} className="cyl">
          {work.map((p, i) => (
            <div key={p.title} className="face" role="option" id={`wf${i}`} data-i={i} aria-selected={i === current}>
              <span className="n">{pad(i)}</span>
              <span className="tt">
                <span className="t">{p.title}</span>
                <span className="k">{p.kind}</span>
              </span>
              <span className="y">{p.year}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Preview with a glass caption, like the Next project card on project pages. */}
      <div className="wk">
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
        <BentoLink
          ref={openRef}
          href={`/work/${work[current].slug}`}
          prefetch
          className="cap glass"
          aria-label={`Open ${work[current].title}`}
        >
          <span className="cap-t">
            <b>{work[current].title}</b>
            <span>{work[current].kind}</span>
          </span>
          <span className="cap-go">
            <ArrowRight strokeWidth={2.25} aria-hidden="true" />
          </span>
        </BentoLink>
      </div>
    </Tile>
  );
}
