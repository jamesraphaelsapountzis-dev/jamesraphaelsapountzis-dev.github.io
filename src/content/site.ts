// Everything a visitor reads lives here, so content edits never touch components.

export const profile = {
  name: "Dimitris Sapountzis",
  role: "Front-end web developer",
  headline: "Developer with a finance edge.",
  // The line under the headline, above where you are (`place`): when you can start, what you want,
  // and that you work remotely.
  // TODO: keep "Available now" true.
  status: "Available now for remote front-end roles",
  // After where you are, in grey: your time zone, which remote hiring checks early. Greece is UTC+2
  // in winter and UTC+3 from late March to late October.
  zone: "UTC+2",
  avatar: "/avatar.jpg",
  // The site's own address, with no slash at the end. The sitemap, canonical links and structured
  // data are built from it. Change it here if you move the site to a domain of your own.
  url: "https://jamesraphaelsapountzis-dev.github.io",
};

export const contact = {
  email: "contact@sapountzis.com",
  timeZone: "Europe/Athens",
  city: "Thessaloniki",
  country: { name: "Greece", code: "GR" },
  // Under the contact page's headline: how to get in touch, then in grey how fast you reply.
  invite: "Message me or book a 30-minute call.",
  // TODO: only promise a reply time you can keep.
  reply: "I reply within one working day.",
  // Times offered for intro calls, in `timeZone`.
  slots: ["09:30", "11:00", "12:30", "14:00", "15:30", "17:00"],
};

// Where you are, as the intro card, the search description and the link preview say it.
export const place = `${contact.city}, ${contact.country.name}`;

// Optional choices on the contact form. They are added to the email.
export const enquiry = {
  roles: ["Full-time role", "Contract role"],
  other: "Something else",
  // On the Book a call tab.
  callOn: ["Google Meet", "Zoom", "Microsoft Teams"],
};

export type Job = {
  from: string;
  to: string;
  title: string;
  org: string;
  /** What you built there, in one short sentence. */
  did: string;
};

// The Experience card: `total` as one big number running into `field`, then the `jobs`. `focus` says the
// same in a sentence, for search engines (structured-data.ts).
export const experience: { total: string; field: string; focus: string; jobs: Job[] } = {
  total: "6 years",
  field: "in fintech and SaaS",
  focus: "Building landing pages and dashboards in fintech and SaaS.",
  jobs: [
    { from: "2024", to: "Now", title: "Front-end Developer", org: "Freelance", did: "I build dashboards and web apps, and automate work with Python, Zapier and Make." },
    { from: "2023", to: "2024", title: "Front-end Developer", org: "AI Media Group", did: "As a long-term contractor, I built a business AI image generator and internal tools." },
    { from: "2020", to: "2023", title: "Web Developer", org: "Freelance", did: "I built landing pages for app projects and established startups." },
  ],
};

// The About card: `statement` in black running into `fact` in grey. Keep both to what the other cards don't say.
export const about = {
  statement: "I can read a balance sheet.",
  fact: "My degree is in Accounting & Information Systems, so I understand the numbers behind the dashboards I build.",
  // The line at the foot of the card. Keep it to about eight, the tools you'd want to be hired for.
  stack: ["React", "Next.js", "TypeScript", "Astro", "Python", "Zapier", "Make", "Figma"],
  // TODO: add your resume as public/resume.pdf. The link downloads it under `resumeName`.
  resume: "/resume.pdf",
  resumeName: "Dimitris Sapountzis Resume.pdf",
};

// Text links on the home contact card; they open in a new tab.
// TODO: point these at your own profiles.
export const elsewhere = [
  { label: "GitHub", href: "https://github.com" },
  { label: "LinkedIn", href: "https://www.linkedin.com" },
];

export type MockKind = "dash" | "board" | "notes" | "landing" | "web" | "phone" | "brand";

export type Project = {
  /** URL of the project page: /work/[slug]. */
  slug: string;
  title: string;
  kind: string;
  year: number;
  color: string;
  mock: MockKind;
  /**
   * A screenshot of the live site under /public, such as "/work/northwind.jpg", shown in a browser
   * window in place of the drawn preview. Take it 1440 wide and about 2000 tall, from the top of
   * the page: the window fits it to its width and cuts it off at the bottom, like a real browser.
   */
  image?: string;
  summary: string;
  /** Figures shown in the dashboard preview. */
  stats?: [string, string, string];
  // Project page
  client: string;
  role: string;
  stack: string[];
  /**
   * The case study on the project page, in four parts of a sentence or two each, about 150–250
   * words in all: what was wrong, what you did yourself, two or three decisions with what each
   * cost, and what changed.
   */
  story: {
    problem: string;
    part: string;
    /** [what you chose, why, and what it cost] */
    decisions: [string, string][];
    result: string;
  };
  /** Where to see the code: a link, or a note such as "Private; I can walk you through it on a call." */
  code?: { href: string; label: string } | { note: string };
  /**
   * The one result that matters most, on the Result card: a figure of about seven characters, so it
   * fits the card in large type, and a short sentence that says what it means.
   */
  result: { figure: string; line: string };
  /** The live site or store page. The project page shows a View live button when it's set. */
  live?: string;
  /** What the client said. The project page shows it, and the contact page shows the first one. */
  quote?: { text: string; name: string; role: string };
};

// Sample projects: replace with real work. Each `live` link is a placeholder too, and so is each
// `story`: write the real problem, your part, the decisions you made and what changed.
export const work: Project[] = [
  {
    slug: "northwind",
    title: "Northwind",
    kind: "Dashboard",
    year: 2025,
    color: "#4f46e5",
    mock: "dash",
    summary: "A dense analytics workspace rebuilt on a token-based design system.",
    stats: ["41.7k", "71.7k", "85.9k"],
    client: "Northwind Analytics",
    role: "Front-end lead",
    stack: ["React", "TypeScript", "Design tokens", "Storybook"],
    story: {
      problem:
        "Forty screens had drifted apart over three years: four table styles, three date pickers, and charts that loaded one at a time.",
      part: "I led the front end with one other developer: the tokens, the shared components, and moving every screen onto them.",
      decisions: [
        [
          "Tokens before components",
          "Two weeks on colour, type and spacing with nothing new to show, so every component after that came out consistent.",
        ],
        [
          "One table instead of four",
          "A single virtualised table replaced the rest. Two screens lost custom filters and had them rebuilt on the shared ones.",
        ],
        [
          "One request per view",
          "Charts now load together. Small views got a little slower to their first chart; full dashboards got much faster.",
        ],
      ],
      result: "All 40 screens run on one system, 38% less CSS ships, and a new view takes days instead of weeks.",
    },
    code: { note: "Private. I can walk you through it on a call." },
    result: { figure: "38%", line: "Less CSS shipped, with all 40 screens on one design system." },
    live: "https://example.com",
    // TODO: placeholder quote, like the ones below. Replace each with a real one, with the client's
    // permission, or delete it to take it off the contact page.
    quote: {
      text: "Our analysts stopped exporting to spreadsheets. The dashboard answers what they used to ask us.",
      name: "Client name",
      role: "Head of Data, Northwind Analytics",
    },
  },
  {
    slug: "fieldnote",
    title: "Fieldnote 3.0",
    kind: "Web app",
    year: 2025,
    color: "#059669",
    mock: "notes",
    summary: "Note-taking for researchers, with offline sync and voice capture.",
    client: "Fieldnote",
    role: "Front-end developer",
    stack: ["React", "TypeScript", "IndexedDB", "Service workers"],
    story: {
      problem: "Researchers record interviews where the signal is poor, and the old app lost notes whenever a sync failed.",
      part: "I rebuilt the note editor and the sync layer in React, with the product lead and one back-end developer.",
      decisions: [
        [
          "Save in the browser first",
          "Every note is written to IndexedDB and synced later. That meant handling notes edited on two devices at once.",
        ],
        [
          "Voice memos inside the note",
          "Memos live in the note they belong to rather than a separate list: bigger files, but the context stays together.",
        ],
      ],
      result: "The app works fully offline, holds a 4.7 rating from its users, and syncs about 12k notes a week.",
    },
    code: { note: "Private. I can walk you through it on a call." },
    result: { figure: "100%", line: "Usable offline, so a failed sync no longer loses notes." },
    live: "https://example.com",
    quote: {
      text: "Every screen got simpler, and our users noticed the week it shipped.",
      name: "Client name",
      role: "Product Lead, Fieldnote",
    },
  },
  {
    slug: "halcyon-bank",
    title: "Halcyon Bank",
    kind: "Landing page",
    year: 2024,
    color: "#0284c7",
    mock: "landing",
    summary: "Launch site and type system for a calm, fee-free challenger bank.",
    client: "Halcyon",
    role: "Type system and web build",
    stack: ["Figma", "Variable fonts", "Next.js"],
    story: {
      problem: "A bank that charges no fees needed to look calm rather than cheap, six weeks before launch.",
      part: "I set the type scale and colour tokens with the founder, then built the launch site on top of them.",
      decisions: [
        [
          "One variable typeface",
          "A single family covers body text to headlines: a little less character, but one small font file.",
        ],
        [
          "24 colour tokens, no more",
          "A short palette keeps every page calm. Pages added since launch have needed no new colours.",
        ],
      ],
      result: "The identity and the site launched six weeks after the brief.",
    },
    code: { note: "Private. I can walk you through it on a call." },
    result: { figure: "6 weeks", line: "From the first brief to a live launch site." },
    live: "https://example.com",
    quote: {
      text: "Quick to get the brief, and the identity still fits everything we make.",
      name: "Client name",
      role: "Founder, Halcyon",
    },
  },
  {
    slug: "kiln-studio",
    title: "Kiln Studio",
    kind: "Website",
    year: 2024,
    color: "#c2410c",
    mock: "web",
    summary: "Portfolio site for a ceramics studio, built and shipped in Framer.",
    client: "Kiln Studio",
    role: "Design and build",
    stack: ["Framer", "Framer CMS", "Shopify Buy Button"],
    story: {
      problem: "A ceramics studio wanted to sell small batches online without running a full shop.",
      part: "I designed and built the site in Framer, and set up checkout with the studio.",
      decisions: [
        [
          "Shopify's Buy Button, not a full store",
          "Each piece links straight to checkout. Buyers lose a basket for several pieces; the studio keeps one simple stock list.",
        ],
        [
          "Each firing is a collection",
          "New work goes up as a dated collection, so the studio adds a firing in minutes without touching the layout.",
        ],
      ],
      result: "The site launched three weeks after the brief, monthly enquiries doubled, and it scores 98 on Lighthouse.",
    },
    result: { figure: "2×", line: "The monthly enquiries, since the new site launched." },
    live: "https://example.com",
    quote: {
      text: "The site finally looks like the work we make, and enquiries are easier to handle.",
      name: "Client name",
      role: "Studio Manager, Kiln Studio",
    },
  },
  {
    slug: "orbit-ui-kit",
    title: "Orbit UI Kit",
    kind: "Figma library",
    year: 2023,
    color: "#7c3aed",
    mock: "board",
    summary: "420 components with light and dark modes, used by 3k designers.",
    stats: ["36.2k", "39.9k", "22.3k"],
    client: "Self-published",
    role: "Author",
    stack: ["Figma", "Variables", "Tokens Studio"],
    story: {
      problem: "Product teams kept rebuilding the same components for light, dark and dense views.",
      part: "I designed, published and maintain the library on my own.",
      decisions: [
        [
          "Figma variables for every mode",
          "Light and dark modes and four densities come from variables, which leaves out files on older Figma plans.",
        ],
        [
          "Fewer, deeper components",
          "420 components with every state they need, instead of thousands of one-off variants.",
        ],
      ],
      result: "About 3k designers use it, across light and dark modes and four densities.",
    },
    result: { figure: "3k", line: "Designers use the library in their own products." },
    live: "https://example.com",
    quote: {
      text: "The cleanest Figma library I have used. Every component has the states I need.",
      name: "Designer name",
      role: "Product Designer",
    },
  },
];
