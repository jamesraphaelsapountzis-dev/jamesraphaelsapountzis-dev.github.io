"use client";

import { useEffect, type RefObject } from "react";
import { squirclePath, svgUrl } from "@/lib/squircle";

/* tile: painted card; avatar: ring and clipped photo; clip: small rounded clip;
   tile-clip: clips a layer inside a card to the card's own shape. */
type Kind = "tile" | "avatar" | "clip" | "tile-clip";

let canvasCtx: CanvasRenderingContext2D | null = null;
/** Normalise any CSS colour (hsl(), var values…) to something an SVG data URI accepts. */
function resolveColor(value: string) {
  canvasCtx ??= document.createElement("canvas").getContext("2d");
  if (!canvasCtx) return value;
  canvasCtx.fillStyle = "#000";
  canvasCtx.fillStyle = value;
  return String(canvasCtx.fillStyle);
}

const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
/** Corner radius of the bento cards. */
const tileRadius = () => rem() * 1.55;

function paint(el: HTMLElement, kind: Kind) {
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  if (!w || !h) return;
  const cs = getComputedStyle(document.documentElement);
  const bg = resolveColor(cs.getPropertyValue("--background").trim());
  const line = resolveColor(cs.getPropertyValue("--border").trim());

  if (kind === "tile") {
    const r = tileRadius();
    // Fill only: tiles have no outline.
    el.style.backgroundImage = svgUrl(w, h, `<path d='${squirclePath(w, h, r)}' fill='${bg}'/>`);
    // Clips content close to the painted shape.
    el.style.borderRadius = `${r * 1.3}px`;
  } else if (kind === "avatar") {
    const r = w * 0.3;
    el.style.backgroundImage = svgUrl(
      w,
      h,
      `<path d='${squirclePath(w, h, r, 0.5)}' fill='none' stroke='${line}' stroke-width='1'/>`,
    );
    const img = el.querySelector("img");
    if (img) img.style.clipPath = `path('${squirclePath(w - 10, h - 10, (w - 10) * 0.27)}')`;
  } else if (kind === "tile-clip") {
    el.style.clipPath = `path('${squirclePath(w, h, tileRadius())}')`;
  } else {
    el.style.clipPath = `path('${squirclePath(w, h, rem() * 1.1)}')`;
  }
}

/**
 * Gives an element Apple's continuous corners in every browser: tiles get an SVG
 * background (fill + hairline), the avatar a ring and clipped photo, others a clip-path.
 */
export function useSquircle(ref: RefObject<HTMLElement | null>, kind: Kind) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !CSS.supports("clip-path", "path('M0,0 L1,0 L1,1 Z')")) return;
    if (kind === "tile" || kind === "avatar") el.classList.add("sq");

    const repaint = () => paint(el, kind);
    repaint();

    const ro = new ResizeObserver(repaint);
    ro.observe(el);
    const mq = matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", repaint);
    const mo = new MutationObserver(repaint);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      ro.disconnect();
      mq.removeEventListener("change", repaint);
      mo.disconnect();
    };
  }, [ref, kind]);
}
