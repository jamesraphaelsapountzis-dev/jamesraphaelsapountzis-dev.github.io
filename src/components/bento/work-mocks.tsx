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

/** The project's colour mixed into the page colour: `k` percent of it. */
function tint(k: number) {
  return `color-mix(in oklab, var(--c) ${k}%, var(--background))`;
}
/** Wireframe text in the page's ink: strong for headings, mid for titles. */
const INK = "color-mix(in oklab, var(--foreground) 78%, transparent)";
const MID = "color-mix(in oklab, var(--foreground) 32%, transparent)";

/** A wireframe block (a bar, pill, square or dot), sized in CSS lengths. */
function Blk({
  w,
  h = ".38rem",
  bg = "var(--muted)",
  r = "2px",
  style,
}: {
  w: string;
  h?: string;
  bg?: string;
  r?: string;
  style?: React.CSSProperties;
}) {
  return <i style={{ display: "block", flex: "none", width: w, height: h, borderRadius: r, background: bg, ...style }} />;
}

/** A small line chart in the project's colour, with a faint fill under it. Values are 0 to 100. */
function Spark({ pts }: { pts: number[] }) {
  const step = 100 / (pts.length - 1);
  const line = pts.map((v, i) => `${(i * step).toFixed(1)},${(40 - v * 0.38).toFixed(1)}`).join(" ");
  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" style={{ display: "block", width: "100%", height: "100%" }}>
      <polygon points={`0,40 ${line} 100,40`} style={{ fill: "var(--c)", fillOpacity: 0.14 }} />
      <polyline
        points={line}
        strokeWidth={1.6}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        style={{ fill: "none", stroke: "var(--c)" }}
      />
    </svg>
  );
}

function DashMock({ p }: { p: Project }) {
  const stats = p.stats ?? ["12.4k", "48.0k", "30.1k"];
  const sparks = [
    [20, 35, 30, 48, 42, 60, 72],
    [55, 40, 52, 46, 60, 58, 70],
    [30, 42, 38, 36, 50, 62, 58],
  ];
  return (
    <div className="win">
      <WindowBar />
      <div style={{ display: "grid", gridTemplateColumns: "20% 1fr", flex: 1, minHeight: 0 }}>
        {/* The sidebar: the logo, then the pages, with the open one in the project's colour */}
        <div
          style={{
            borderRight: "1px solid var(--border)",
            padding: ".6rem .45rem",
            display: "flex",
            flexDirection: "column",
            gap: ".25rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: ".3rem", marginBottom: ".35rem" }}>
            <Blk w=".6rem" h=".6rem" r=".18rem" bg="var(--c)" />
            <Blk w="55%" bg={INK} />
          </div>
          {[70, 55, 80, 50, 65, 45].map((w, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: ".3rem",
                padding: ".22rem .25rem",
                borderRadius: ".25rem",
                background: i ? undefined : tint(14),
              }}
            >
              <Blk w=".38rem" h=".38rem" r=".1rem" bg={i ? "var(--muted)" : "var(--c)"} />
              <Blk w={`${w}%`} bg={i ? "var(--muted)" : tint(55)} />
            </div>
          ))}
        </div>
        <div
          style={{
            padding: ".55rem .6rem",
            display: "grid",
            gridTemplateColumns: "repeat(3,1fr)",
            gridTemplateRows: "auto auto 1fr",
            gap: ".4rem",
            minHeight: 0,
          }}
        >
          {/* The top bar: the page's title, search and the user */}
          <div style={{ gridColumn: "1 / -1", display: "flex", alignItems: "center", gap: ".4rem" }}>
            <Blk w="22%" h=".45rem" bg={INK} />
            <span style={{ flex: 1 }} />
            <Blk w="28%" h=".85rem" r=".3rem" bg="transparent" style={{ border: "1px solid var(--border)" }} />
            <Blk w=".85rem" h=".85rem" r="50%" bg={tint(40)} />
          </div>
          {stats.map((s, i) => (
            <div key={i} className="bx" style={{ gap: ".25rem" }}>
              <Blk w="45%" />
              <div style={{ display: "flex", alignItems: "center", gap: ".25rem" }}>
                <span style={{ fontSize: ".8rem", fontWeight: 500, lineHeight: 1 }}>{s}</span>
                <Blk w="1.1rem" h=".5rem" r="99px" bg={tint(20)} />
              </div>
              <div style={{ height: "1rem" }}>
                <Spark pts={sparks[i]} />
              </div>
            </div>
          ))}
          {/* The main chart, with a breakdown beside it */}
          <div className="bx" style={{ gridColumn: "span 2", minHeight: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: ".3rem" }}>
              <Blk w="30%" bg={INK} />
              <span style={{ flex: 1 }} />
              <Blk w="1.4rem" h=".55rem" r="99px" bg={tint(18)} />
              <Blk w="1.4rem" h=".55rem" r="99px" />
            </div>
            <div style={{ flex: 1, minHeight: "2rem" }}>
              <Spark pts={[18, 30, 26, 40, 36, 52, 47, 62, 58, 74, 70, 88]} />
            </div>
          </div>
          <div className="bx" style={{ alignItems: "center", justifyContent: "center", gap: ".45rem" }}>
            <i
              style={{
                display: "block",
                width: "58%",
                aspectRatio: "1",
                borderRadius: "50%",
                background: `conic-gradient(var(--c) 0 58%, ${tint(45)} 58% 82%, var(--muted) 82%)`,
                mask: "radial-gradient(circle, transparent 52%, #000 53%)",
              }}
            />
            <div style={{ alignSelf: "stretch", display: "flex", flexDirection: "column", gap: ".25rem" }}>
              {["var(--c)", tint(45), "var(--muted)"].map((c, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: ".25rem" }}>
                  <Blk w=".38rem" h=".38rem" r="50%" bg={c} />
                  <Blk w={`${60 - i * 12}%`} />
                </div>
              ))}
            </div>
          </div>
          {/* A table under the charts, in the big preview */}
          <div className="bx mk-more" style={{ gridColumn: "1 / -1", gap: 0, padding: "0 .5rem" }}>
            {[70, 55, 80, 60, 75, 50, 65, 85, 60, 70].map((w, i) => (
              <div
                key={i}
                style={{
                  display: "grid",
                  gridTemplateColumns: "2fr 1fr 1fr auto",
                  alignItems: "center",
                  gap: ".8rem",
                  padding: ".55rem 0",
                  borderTop: i ? "1px solid var(--border)" : undefined,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: ".35rem" }}>
                  <Blk w=".7rem" h=".7rem" r="50%" bg={tint(25 + (i % 3) * 15)} />
                  <Blk w={`${w}%`} bg={i ? "var(--muted)" : MID} />
                </div>
                <Blk w="60%" />
                <Blk w={`${w / 1.5}%`} />
                <Blk w="2.2rem" h=".65rem" r="99px" bg={i % 3 === 0 ? tint(22) : "var(--muted)"} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** A task board: the app's header with its tabs, then three columns of cards with coloured tags. */
function BoardMock() {
  const shown = [3, 2, 3];
  return (
    <div className="win">
      <WindowBar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: ".5rem",
            padding: ".5rem .65rem 0",
            borderBottom: "1px solid var(--border)",
          }}
        >
          <Blk w=".6rem" h=".6rem" r=".18rem" bg="var(--c)" style={{ marginBottom: ".4rem" }} />
          {[2.2, 1.6, 1.9].map((w, i) => (
            <div
              key={i}
              style={{ paddingBottom: ".4rem", borderBottom: `2px solid ${i ? "transparent" : "var(--c)"}` }}
            >
              <Blk w={`${w}rem`} bg={i ? "var(--muted)" : INK} />
            </div>
          ))}
          <span style={{ flex: 1 }} />
          <div style={{ display: "flex", marginBottom: ".35rem" }}>
            {[30, 50, 70].map((k, i) => (
              <Blk
                key={i}
                w=".75rem"
                h=".75rem"
                r="50%"
                bg={tint(k)}
                style={{ marginLeft: i ? "-.2rem" : 0, boxShadow: "0 0 0 1.5px var(--background)" }}
              />
            ))}
          </div>
          <Blk w="2.4rem" h=".8rem" r="99px" bg="var(--c)" style={{ marginBottom: ".35rem" }} />
        </div>
        <div
          style={{
            flex: 1,
            display: "grid",
            gridTemplateColumns: "repeat(3,1fr)",
            gap: ".45rem",
            padding: ".55rem .6rem",
            minHeight: 0,
          }}
        >
          {shown.map((n, c) => (
            <div key={c} style={{ display: "flex", flexDirection: "column", gap: ".35rem", minHeight: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: ".3rem" }}>
                <Blk w=".38rem" h=".38rem" r="50%" bg={[tint(35), "var(--c)", tint(65)][c]} />
                <Blk w="40%" bg={INK} />
                <Blk w=".8rem" h=".5rem" r="99px" />
              </div>
              {Array.from({ length: 11 }, (_, i) => (
                <div
                  key={i}
                  className={i < n ? "bx" : "bx mk-more"}
                  style={{ gap: ".28rem", boxShadow: c === 1 && i === 0 ? "inset 2px 0 0 var(--c)" : undefined }}
                >
                  <Blk w="1.6rem" h=".5rem" r="99px" bg={tint([16, 26, 36][(c + i) % 3])} />
                  <Blk w={`${[85, 70, 90, 60][(c + i) % 4]}%`} bg={MID} />
                  <Blk w={`${[60, 45, 70, 50][(c * 2 + i) % 4]}%`} />
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: ".1rem" }}>
                    <Blk w="1.2rem" h=".3rem" />
                    <Blk w=".55rem" h=".55rem" r="50%" bg={tint(30 + ((c + i) % 3) * 15)} />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** A notes web app: folders, the notes in one, and the open note with a checklist and a voice memo. */
function NotesMock() {
  const folders: [string, number][] = [
    ["var(--c)", 70],
    [tint(55), 55],
    [tint(35), 75],
    ["var(--muted)", 50],
    ["var(--muted)", 60],
  ];
  const note = (i: number) => (
    <div
      key={i}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: ".22rem",
        padding: ".35rem",
        borderRadius: ".3rem",
        background: i === 1 ? tint(12) : undefined,
        boxShadow: i === 1 ? "inset 2px 0 0 var(--c)" : undefined,
      }}
    >
      <Blk w={`${[75, 65, 85, 60, 70][i % 5]}%`} bg={MID} />
      <Blk w={`${[90, 80, 70, 85, 60][i % 5]}%`} />
      <Blk w="40%" />
    </div>
  );
  return (
    <div className="win">
      <WindowBar />
      <div style={{ flex: 1, display: "grid", gridTemplateColumns: "17% 31% 1fr", minHeight: 0 }}>
        <div
          style={{
            borderRight: "1px solid var(--border)",
            padding: ".6rem .45rem",
            display: "flex",
            flexDirection: "column",
            gap: ".35rem",
          }}
        >
          <Blk w=".6rem" h=".6rem" r=".18rem" bg="var(--c)" style={{ marginBottom: ".3rem" }} />
          {folders.map(([c, w], i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: ".3rem" }}>
              <Blk w=".38rem" h=".38rem" r="50%" bg={c} />
              <Blk w={`${w}%`} />
            </div>
          ))}
        </div>
        <div
          style={{
            borderRight: "1px solid var(--border)",
            padding: ".5rem .45rem",
            display: "flex",
            flexDirection: "column",
            gap: ".2rem",
            minHeight: 0,
          }}
        >
          <Blk w="100%" h=".8rem" r=".3rem" bg="transparent" style={{ border: "1px solid var(--border)", marginBottom: ".15rem" }} />
          {[0, 1, 2, 3].map(note)}
          {/* More notes in the big preview */}
          <div className="mk-more" style={{ flexDirection: "column", gap: ".2rem" }}>
            {[4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map(note)}
          </div>
        </div>
        <div style={{ padding: ".7rem .75rem", display: "flex", flexDirection: "column", gap: ".35rem", minHeight: 0 }}>
          <Blk w="62%" h=".6rem" bg={INK} />
          <div style={{ display: "flex", gap: ".3rem", marginBottom: ".2rem" }}>
            <Blk w="2rem" h=".6rem" r="99px" bg={tint(20)} />
            <Blk w="1.5rem" h=".6rem" r="99px" />
          </div>
          {[95, 88, 92, 60].map((w, i) => (
            <Blk key={i} w={`${w}%`} />
          ))}
          {[true, true, false].map((done, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: ".35rem" }}>
              <Blk
                w=".55rem"
                h=".55rem"
                r=".15rem"
                bg={done ? "var(--c)" : "transparent"}
                style={done ? undefined : { border: "1px solid var(--border)" }}
              />
              <Blk w={`${[55, 70, 45][i]}%`} />
            </div>
          ))}
          <div className="bx" style={{ flexDirection: "row", alignItems: "center", gap: ".35rem", marginTop: ".2rem" }}>
            <Blk w=".8rem" h=".8rem" r="50%" bg="var(--c)" />
            <div style={{ flex: 1, display: "flex", alignItems: "center", gap: "2px", height: ".9rem" }}>
              {[40, 70, 55, 90, 60, 80, 45, 65, 95, 50, 75, 40, 60, 85, 55, 70].map((h, i) => (
                <i key={i} style={{ flex: 1, height: `${h}%`, borderRadius: 1, background: i < 7 ? "var(--c)" : tint(30) }} />
              ))}
            </div>
          </div>
          {/* The rest of the note in the big preview */}
          <div className="mk-more" style={{ flexDirection: "column", gap: ".35rem", marginTop: ".3rem" }}>
            {[90, 85, 95, 70, 88, 40].map((w, i) => (
              <Blk key={i} w={`${w}%`} />
            ))}
            {/* A chart pasted into the note, then the text goes on */}
            <div className="bx" style={{ height: "7rem", margin: ".35rem 0", padding: ".6rem .6rem 0" }}>
              <Spark pts={[22, 34, 28, 46, 40, 58, 52, 74, 88]} />
            </div>
            <Blk w="45%" h=".5rem" bg={INK} style={{ marginBottom: ".1rem" }} />
            {[92, 80, 95, 87, 55, 0, 90, 94, 78, 85, 35].map((w, i) => (
              <Blk key={i} w={`${w}%`} />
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

/** The bank's card in the project's colour, over a balance panel with a chart. */
function CardArt() {
  return (
    <div style={{ position: "relative", aspectRatio: "1.15", borderRadius: ".5rem", background: tint(12) }}>
      <div
        className="bx"
        style={{ position: "absolute", left: "8%", right: "24%", top: "10%", background: "var(--background)", gap: ".25rem" }}
      >
        <Blk w="40%" />
        <Blk w="60%" h=".55rem" bg={INK} />
        <div style={{ height: "1.2rem" }}>
          <Spark pts={[30, 38, 34, 50, 46, 62, 70]} />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          right: "8%",
          bottom: "10%",
          width: "62%",
          aspectRatio: "1.586",
          borderRadius: ".4rem",
          background: `linear-gradient(135deg, var(--c), ${tint(55)})`,
          boxShadow: "0 .5rem 1rem -.4rem rgb(0 0 0 / .35)",
          padding: "8%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <Blk w="22%" h=".5rem" r=".12rem" bg="rgb(255 255 255 / .55)" />
        <div style={{ display: "flex", flexDirection: "column", gap: ".2rem" }}>
          <Blk w="70%" h=".3rem" bg="rgb(255 255 255 / .7)" />
          <Blk w="35%" h=".3rem" bg="rgb(255 255 255 / .45)" />
        </div>
      </div>
    </div>
  );
}

/** The studio's work as image tiles in tints of the project's colour. */
function TileArt() {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1.2fr 1fr",
        gridTemplateRows: "1fr 1fr",
        gap: ".3rem",
        aspectRatio: "1.15",
      }}
    >
      <i style={{ gridRow: "span 2", borderRadius: ".4rem", background: `linear-gradient(160deg, ${tint(70)}, var(--c))` }} />
      <i style={{ borderRadius: ".4rem", background: tint(30) }} />
      <i style={{ borderRadius: ".4rem", background: tint(50) }} />
    </div>
  );
}

/**
 * A landing page: the nav with a sign-up button, then the headline and buttons beside the product
 * (`art`). The big preview adds the page further down: logos, three features, a band of figures,
 * a second feature and a row of cards.
 */
function LandingMock({ art }: { art: "card" | "tiles" }) {
  return (
    <div className="win">
      <WindowBar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: ".45rem", padding: ".55rem .75rem" }}>
          <Blk w=".6rem" h=".6rem" r={art === "card" ? "50%" : ".15rem"} bg="var(--c)" />
          <Blk w="2rem" bg={INK} />
          <span style={{ flex: 1 }} />
          {[1.3, 1.6, 1.1].map((w, i) => (
            <Blk key={i} w={`${w}rem`} />
          ))}
          <Blk w="2.3rem" h=".85rem" r="99px" bg="var(--c)" style={{ marginLeft: ".2rem" }} />
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: ".7rem",
            alignItems: "center",
            padding: ".55rem .75rem .75rem",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: ".35rem" }}>
            <Blk w="3rem" h=".6rem" r="99px" bg={tint(16)} />
            <Blk w="95%" h=".62rem" bg={INK} />
            <Blk w="72%" h=".62rem" bg={INK} />
            <Blk w="88%" style={{ marginTop: ".15rem" }} />
            <Blk w="64%" />
            <div style={{ display: "flex", gap: ".3rem", marginTop: ".3rem" }}>
              <Blk w="2.8rem" h=".95rem" r="99px" bg="var(--c)" />
              <Blk w="2.4rem" h=".95rem" r="99px" bg="transparent" style={{ border: "1px solid var(--border)" }} />
            </div>
          </div>
          {art === "card" ? <CardArt /> : <TileArt />}
        </div>
        <div className="mk-more" style={{ flexDirection: "column", gap: ".9rem", padding: ".4rem .75rem 1rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: ".6rem" }}>
            {[2.2, 1.8, 2.4, 1.6, 2].map((w, i) => (
              <Blk key={i} w={`${w}rem`} h=".5rem" r="99px" />
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: ".5rem" }}>
            {[22, 38, 55].map((k, i) => (
              <div key={i} className="bx" style={{ gap: ".35rem" }}>
                <Blk w=".9rem" h=".9rem" r=".25rem" bg={tint(k)} />
                <Blk w="70%" bg={MID} />
                <Blk w="90%" />
                <Blk w="60%" />
              </div>
            ))}
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3,1fr)",
              gap: ".5rem",
              padding: ".8rem",
              borderRadius: ".45rem",
              background: tint(14),
            }}
          >
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ display: "flex", flexDirection: "column", gap: ".3rem" }}>
                <Blk w="55%" h=".7rem" bg="var(--c)" />
                <Blk w="80%" bg={tint(35)} />
              </div>
            ))}
          </div>
          {/* A second feature, the other way round, then a row of cards that runs off the page */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: ".9rem", alignItems: "center" }}>
            {art === "card" ? (
              <div className="bx" style={{ height: "8.5rem", padding: ".6rem .6rem 0" }}>
                <Blk w="35%" bg={MID} />
                <div style={{ flex: 1, minHeight: 0 }}>
                  <Spark pts={[18, 30, 26, 44, 40, 60, 56, 78]} />
                </div>
              </div>
            ) : (
              <i style={{ height: "8.5rem", borderRadius: ".4rem", background: `linear-gradient(200deg, ${tint(24)}, ${tint(60)})` }} />
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: ".35rem" }}>
              <Blk w="85%" h=".55rem" bg={INK} />
              <Blk w="60%" h=".55rem" bg={INK} />
              <Blk w="92%" style={{ marginTop: ".15rem" }} />
              <Blk w="80%" />
              <Blk w="50%" />
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: ".5rem" }}>
            {[45, 18, 32].map((k, i) => (
              <div key={i} style={{ display: "flex", flexDirection: "column", gap: ".35rem" }}>
                <i style={{ height: "9rem", borderRadius: ".4rem", background: tint(k) }} />
                <Blk w="65%" bg={MID} />
                <Blk w="85%" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** A real screenshot in the same browser window, cropped from the top. */
function ShotMock({ src }: { src: string }) {
  return (
    <div className="win">
      <WindowBar />
      <div className="shot">
        <img src={src} alt="" decoding="async" className="absolute inset-0 size-full" />
      </div>
    </div>
  );
}

export function ProjectMock({ project }: { project: Project }) {
  if (project.image) return <ShotMock src={project.image} />;
  switch (project.mock) {
    case "dash":
      return <DashMock p={project} />;
    case "board":
      return <BoardMock />;
    case "notes":
      return <NotesMock />;
    case "landing":
      return <LandingMock art="card" />;
    case "web":
      return <LandingMock art="tiles" />;
    case "phone":
      return <PhoneMock />;
    case "brand":
      return <BrandMock p={project} />;
  }
}
