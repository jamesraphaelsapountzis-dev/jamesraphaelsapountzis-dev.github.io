import Image from "next/image";
import type { Project } from "@/content/site";

/** Placeholder bar used throughout the previews. */
function Ln({ w, accent }: { w: number; accent?: boolean }) {
  return <span className={accent ? "ln ac" : "ln"} style={{ width: `${w}%` }} />;
}

function WindowBar() {
  return (
    <div className="bar">
      <i />
      <i />
      <i />
    </div>
  );
}

function DashMock({ p }: { p: Project }) {
  const stats = p.stats ?? ["12.4k", "48.0k", "30.1k"];
  return (
    <div className="win">
      <WindowBar />
      <div style={{ display: "grid", gridTemplateColumns: "22% 1fr", flex: 1 }}>
        <div
          style={{
            borderRight: "1px solid var(--border)",
            padding: ".7rem",
            display: "flex",
            flexDirection: "column",
            gap: ".45rem",
          }}
        >
          <Ln w={70} accent />
          {[60, 80, 50, 70, 40, 65].map((w, i) => (
            <Ln key={i} w={w} />
          ))}
        </div>
        <div
          style={{
            padding: ".7rem",
            display: "grid",
            gridTemplateColumns: "repeat(3,1fr)",
            gridTemplateRows: "auto 1fr",
            gap: ".45rem",
          }}
        >
          {stats.map((s, i) => (
            <div key={i} className="bx">
              <Ln w={50} />
              <span style={{ fontSize: ".8rem", fontWeight: 500, lineHeight: 1 }}>{s}</span>
            </div>
          ))}
          <div className="bx" style={{ gridColumn: "span 2", justifyContent: "flex-end" }}>
            <div style={{ display: "flex", alignItems: "flex-end", gap: ".2rem", height: "100%" }}>
              {[30, 45, 38, 60, 52, 68, 58, 80, 72, 95].map((h, i) => (
                <i
                  key={i}
                  style={{
                    flex: 1,
                    height: `${h}%`,
                    borderRadius: 2,
                    background: i === 9 ? "var(--c)" : "var(--muted)",
                  }}
                />
              ))}
            </div>
          </div>
          <div className="bx" style={{ justifyContent: "space-between" }}>
            {[80, 60, 70, 50, 65, 40].map((w, i) => (
              <Ln key={i} w={w} />
            ))}
          </div>
          {/* A table under the charts, in the tall preview */}
          <div className="bx mk-more" style={{ gridColumn: "1 / -1", gap: 0, padding: "0 .5rem" }}>
            {[70, 55, 80, 60, 75, 50, 65, 85, 60, 70, 45, 75].map((w, i) => (
              <div
                key={i}
                style={{
                  display: "grid",
                  gridTemplateColumns: "2fr 1fr 1fr",
                  gap: ".8rem",
                  padding: ".6rem 0",
                  borderTop: i ? "1px solid var(--border)" : undefined,
                }}
              >
                <Ln w={w} accent={i === 0} />
                <Ln w={60} />
                <Ln w={w / 1.5} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function PhoneMock() {
  return (
    <div className="phone">
      <Ln w={40} />
      <span style={{ fontSize: ".85rem", fontWeight: 600, letterSpacing: "-.02em" }}>Today</span>
      {Array.from({ length: 12 }, (_, i) => (
        <div key={i} className="bx" style={{ flexDirection: "row", alignItems: "center", gap: ".5rem" }}>
          <i
            style={{
              width: "1.2rem",
              height: "1.2rem",
              borderRadius: ".3rem",
              flex: "none",
              background: i ? "var(--muted)" : "var(--c)",
            }}
          />
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: ".25rem" }}>
            <Ln w={80} />
            <Ln w={50} />
          </div>
        </div>
      ))}
    </div>
  );
}

function BrandMock({ p }: { p: Project }) {
  return (
    <div className="win">
      <WindowBar />
      <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1.4fr 1fr" }}>
        <div
          className="mk-logo"
          style={{
            display: "grid",
            placeItems: "center",
            background: "var(--c)",
            color: "#fff",
            fontSize: "5.5rem",
            fontWeight: 600,
            letterSpacing: "-.06em",
          }}
        >
          {p.title[0]}
          <span style={{ fontSize: ".7rem", fontWeight: 500, letterSpacing: 0, marginTop: "-2rem" }}>
            {p.title}
          </span>
        </div>
        <div style={{ display: "grid", gridTemplateRows: "repeat(3,1fr)" }}>
          <i style={{ background: "var(--muted)" }} />
          <i style={{ background: "color-mix(in srgb,var(--c) 30%,#fff)" }} />
          <div
            style={{
              padding: ".7rem",
              display: "flex",
              flexDirection: "column",
              gap: ".3rem",
              justifyContent: "center",
            }}
          >
            <span style={{ fontSize: "1.4rem", fontWeight: 500, letterSpacing: "-.04em", lineHeight: 1 }}>
              Aa
            </span>
            <Ln w={60} />
          </div>
        </div>
      </div>
    </div>
  );
}

function WebMock({ p }: { p: Project }) {
  return (
    <div className="win">
      <WindowBar />
      <div
        style={{
          flex: 1,
          padding: "1rem 1.1rem",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: ".9rem",
          alignContent: "start",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: ".5rem" }}>
          <span style={{ fontSize: "1.25rem", fontWeight: 500, letterSpacing: "-.04em", lineHeight: 1.05 }}>
            {p.title}
          </span>
          <Ln w={90} />
          <Ln w={70} />
          <span
            className="ac"
            style={{ width: "4rem", height: "1.2rem", borderRadius: ".3rem", marginTop: ".3rem" }}
          />
        </div>
        <div className="ac" style={{ borderRadius: ".4rem", aspectRatio: "4/5", opacity: 0.85 }} />
        {/* The shop further down the page, in the tall preview */}
        {[34, 20, 16, 40, 26, 12].map((k, i) => (
          <div key={i} className="mk-more" style={{ flexDirection: "column", gap: ".45rem" }}>
            <i
              style={{
                aspectRatio: "1",
                borderRadius: ".4rem",
                background: `color-mix(in srgb, var(--c) ${k}%, var(--muted))`,
              }}
            />
            <Ln w={70} />
            <Ln w={35} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Stand-in preview for a project until real screenshots are added. */
/** A real screenshot in the same browser window, cropped from the top. */
function ShotMock({ src }: { src: string }) {
  return (
    <div className="win">
      <WindowBar />
      <div className="shot">
        <Image src={src} alt="" fill sizes="(max-width: 900px) 100vw, 60vw" loading="eager" />
      </div>
    </div>
  );
}

export function ProjectMock({ project }: { project: Project }) {
  if (project.image) return <ShotMock src={project.image} />;
  switch (project.mock) {
    case "dash":
      return <DashMock p={project} />;
    case "phone":
      return <PhoneMock />;
    case "brand":
      return <BrandMock p={project} />;
    case "web":
      return <WebMock p={project} />;
  }
}
