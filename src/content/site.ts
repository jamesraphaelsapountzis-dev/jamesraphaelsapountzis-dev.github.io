// Everything a visitor reads lives here, so content edits never touch components.

export const profile = {
  name: "Dimitris Sapountzis",
  role: "Front-end web developer",
  headline: "Developer with a finance edge.",
  // One grey line under the headline: what you're looking for, and the facts recruiters screen on.
  // TODO: drafts. Add a start date ("Available from March 2027") and "UK right to work" if they apply.
  status: ["Open to front-end roles and freelance work", "London", "6 years"],
  avatar: "/avatar.jpg",
  // The site's own address, with no slash at the end. The sitemap, canonical links and structured
  // data are built from it. Change it here if you move the site to a domain of your own.
  url: "https://jamesraphaelsapountzis-dev.github.io",
};

export const contact = {
  email: "hello@sapountzis.dev",
  timeZone: "Europe/London",
  city: "London",
  // Times offered for intro calls, in `timeZone`.
  slots: ["09:30", "11:00", "12:30", "14:00", "15:30", "17:00"],
};

// What clients can hire you for: on /contact under the headline, and in the About card.
// TODO: drafts. Match the price to the budgets you take on, and only promise a reply time you can keep.
export const offer = {
  services: "Websites, web apps and dashboards for startups and small teams.",
  price: "Most projects run £5–40k.",
  reply: "I reply within one working day.",
};

// Optional choices on the contact form. They are added to the email.
export const enquiry = {
  needs: ["Website", "Web app", "Dashboard", "Design system", "Something else"],
  budgets: ["Under £5k", "£5–15k", "£15–40k", "£40k+", "Not sure yet"],
  timelines: ["As soon as possible", "In 1–3 months", "Later this year", "Just exploring"],
  // On the Book a call tab.
  callOn: ["Google Meet", "Zoom", "Microsoft Teams"],
};

export type TimelineItem = {
  from: string;
  to?: string;
  title: string;
  org?: string;
  /** What the work was. Shares one grey line with the organisation: "Freelance · Web apps and dashboards". */
  detail?: string;
};

// TODO: the `detail` lines are drafts. Say what you did in each role in about 25 characters, so it shares one line with the organisation.
export const experience: { items: TimelineItem[] } = {
  items: [
    {
      from: "2024",
      to: "Now",
      title: "Front-end Developer",
      org: "Freelance",
      detail: "Web apps and dashboards",
    },
    {
      from: "2023",
      to: "2024",
      title: "Front-end Developer",
      org: "AI Media Group",
      detail: "Web products",
    },
    {
      from: "2020",
      to: "2023",
      title: "Web Developer",
      org: "Freelance",
      detail: "Small-business sites",
    },
  ],
};

// The About card: `lead` in full colour, then `rest` in grey.
export const about = {
  lead: "Front-end developer based in London.",
  rest: "Freelancing since 2020, with a spell at AI Media Group. I'm finishing a BSc in Accounting & Information Systems, so numbers feel familiar.",
  // The grey spec line under the text. Keep it to about five, the tools you'd want to be hired for.
  stack: ["React", "TypeScript", "Next.js", "React Native", "Figma"],
  // TODO: add your CV as public/cv.pdf. The link downloads it under `cvName`.
  cv: "/cv.pdf",
  cvName: "Dimitris Sapountzis CV.pdf",
};

// Text links under the About text; they open in a new tab.
// TODO: point these at your own profiles.
export const elsewhere = [
  { label: "GitHub", href: "https://github.com" },
  { label: "LinkedIn", href: "https://www.linkedin.com" },
];

export type MockKind = "dash" | "phone" | "brand" | "web";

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
   * window in place of the drawn preview. Take it 1440 wide and about 1800 tall, from the top of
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
  /** Three [figure, label] pairs under the preview. */
  results: [[string, string], [string, string], [string, string]];
  /** The live site or store page. The project page shows a View live button when it's set. */
  live?: string;
  /** What the client said. The contact page shows each project's quote, one at a time. */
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
    results: [
      ["40", "Screens on one system"],
      ["−38%", "CSS shipped"],
      ["0.8s", "To first chart"],
    ],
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
    kind: "Mobile app",
    year: 2025,
    color: "#059669",
    mock: "phone",
    summary: "Note-taking for researchers, with offline sync and voice capture.",
    client: "Fieldnote",
    role: "Front-end developer",
    stack: ["React Native", "TypeScript", "SQLite", "Expo"],
    story: {
      problem: "Researchers record interviews where the signal is poor, and the old app lost notes whenever a sync failed.",
      part: "I rebuilt the note editor and the sync layer in React Native, with the product lead and one back-end developer.",
      decisions: [
        [
          "Save on the phone first",
          "Every note is written to SQLite and synced later. That meant handling notes edited on two devices at once.",
        ],
        [
          "Voice memos inside the note",
          "Memos live in the note they belong to rather than a separate list: bigger files, but the context stays together.",
        ],
      ],
      result: "The app works fully offline, holds a 4.7 rating on the App Store, and syncs about 12k notes a week.",
    },
    code: { note: "Private. I can walk you through it on a call." },
    results: [
      ["100%", "Usable offline"],
      ["4.7", "App Store rating"],
      ["12k", "Notes synced weekly"],
    ],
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
    kind: "Identity",
    year: 2024,
    color: "#0f172a",
    mock: "brand",
    summary: "Identity and type system for a calm, fee-free challenger bank.",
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
    results: [
      ["1", "Typeface family"],
      ["24", "Colour tokens"],
      ["6 wk", "Brief to launch"],
    ],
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
    results: [
      ["3 wk", "Brief to launch"],
      ["2×", "Monthly enquiries"],
      ["98", "Lighthouse score"],
    ],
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
    mock: "dash",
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
    results: [
      ["420", "Components"],
      ["3k", "Designers using it"],
      ["4", "Densities"],
    ],
    live: "https://example.com",
    quote: {
      text: "The cleanest Figma library I have used. Every component has the states I need.",
      name: "Designer name",
      role: "Product Designer",
    },
  },
];
