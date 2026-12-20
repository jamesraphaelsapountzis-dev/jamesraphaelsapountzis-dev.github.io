import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

import { experience, place, profile } from "@/content/site";

/*
 * The preview card shown when a page's link is shared (LinkedIn, Slack, iMessage, X): 1200×630,
 * drawn at build time by next/og in the site's own type and colours. The routes in app/share
 * call these, and lib/share.ts points each page at its card.
 */

export const cardSize = { width: 1200, height: 630 };

// Read once per build: the type and the portrait the cards are drawn with.
const fonts = Promise.all(
  (["Medium", "SemiBold"] as const).map(async (w) => ({
    name: "Geist",
    data: await readFile(join(process.cwd(), `node_modules/geist/dist/fonts/geist-sans/Geist-${w}.ttf`)),
    weight: (w === "Medium" ? 500 : 600) as 500 | 600,
    style: "normal" as const,
  })),
);
const portrait = readFile(join(process.cwd(), "public", profile.avatar)).then(
  (b) => `data:image/jpeg;base64,${b.toString("base64")}`,
);

const INK = "#0a0a0a";
const GREY = "#6b6b6b";
const PAGE = "#f5f5f5";

/** Name and role with the portrait: the top of every card. */
function Byline({ src }: { src: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- drawn by next/og, not the page */}
      <img src={src} width={84} height={84} style={{ borderRadius: 42 }} alt="" />
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span style={{ fontSize: 34, fontWeight: 600, letterSpacing: -0.6, color: INK }}>{profile.name}</span>
        <span style={{ fontSize: 26, fontWeight: 500, color: GREY }}>{profile.role}</span>
      </div>
    </div>
  );
}

/** The card for the site, the contact page and the 404: who, the headline, what they're after. */
export async function siteCard() {
  const src = await portrait;
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", padding: 28, background: PAGE }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            padding: 64,
            borderRadius: 44,
            background: "#ffffff",
          }}
        >
          <Byline src={src} />
          <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
            <span
              style={{
                fontSize: 92,
                fontWeight: 600,
                lineHeight: 0.98,
                letterSpacing: -4,
                color: INK,
                textWrap: "balance",
              }}
            >
              {profile.headline}
            </span>
            <span style={{ fontSize: 28, fontWeight: 500, color: GREY }}>
              {[profile.status, place, experience.total].join("  ·  ")}
            </span>
          </div>
        </div>
      </div>
    ),
    { ...cardSize, fonts: await fonts },
  );
}

/** A project's card: its name and type over a glow in its colour, with the byline above. */
export async function projectCard(p: { title: string; kind: string; year: number; summary: string; color: string }) {
  const src = await portrait;
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", padding: 28, background: PAGE }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            padding: 64,
            borderRadius: 44,
            background: `radial-gradient(90% 75% at 100% 110%, ${p.color}59 0%, #ffffff 70%)`,
          }}
        >
          <Byline src={src} />
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <span style={{ fontSize: 26, fontWeight: 500, color: GREY }}>
              {p.kind} · {p.year}
            </span>
            <span style={{ fontSize: 104, fontWeight: 600, lineHeight: 0.98, letterSpacing: -4.5, color: INK }}>
              {p.title}
            </span>
            <span style={{ maxWidth: 820, fontSize: 30, fontWeight: 500, lineHeight: 1.3, color: GREY }}>
              {p.summary}
            </span>
          </div>
        </div>
      </div>
    ),
    { ...cardSize, fonts: await fonts },
  );
}
