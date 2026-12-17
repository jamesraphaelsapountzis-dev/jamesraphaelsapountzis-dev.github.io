# Dimitris Sapountzis — portfolio

A one-screen bento portfolio built with Next.js (App Router), React, Tailwind CSS v4 and shadcn/ui.

Three routes: `/` (the bento), `/work/[slug]` (one page per project) and `/contact` (message or book a call), plus a 404 and an error page. Between pages, the tiles deflate into bubbles, the App Router navigates, and the new page's tiles inflate into place. A project opens beside the Selected work card and scrolls on its own (the split view, below).

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export: the whole site as HTML files in out/
```

`next start` doesn't work with a static export. To look at the built site, serve `out/` with any static file server.

Requires Node.js 20.9 or later.

To open the dev server from a phone or laptop on the same network, use this computer's IP address, for example `http://192.168.1.5:3000`. `next.config.ts` adds the computer's own addresses to `allowedDevOrigins`, so the page's scripts load there too. On Windows, Node must be allowed through the firewall for the network's profile.

## Deploy

The site is hosted on GitHub Pages at https://jamesraphaelsapountzis-dev.github.io, from the `jamesraphaelsapountzis-dev/jamesraphaelsapountzis-dev.github.io` repository. Every push to `main` runs `.github/workflows/pages.yml`, which builds the static export and publishes `out/`; the repository's Pages source is set to GitHub Actions. A deploy takes a minute or two, and the Actions tab shows each run.

`next.config.ts` sets `output: "export"`, so `next build` writes plain HTML, and the things that need a server are off:

- **No Cache Components, Partial Prefetching or proxy.** Unknown addresses have no file, so Pages answers them with `404.html` and a real 404 status; `dynamicParams = false` on `/work/[slug]` keeps it that way.
- **`trailingSlash: true`.** Every page is a folder with an `index.html` (`/contact/`), next to the page-data files the router fetches from it. Without it, `/contact` would be both a file and a folder, and Pages sends folders to the address ending in `/`.
- **Images are served as they are** (`images.unoptimized`), because resizing them needs a server. Keep screenshots under about 300 KB each.
- **No `prefetch={true}` on links.** In a static export, it asks for the HTML page instead of its page-data file, and the click never finishes. The default prefetch works.
- **No server code.** Sending messages with Resend needs a form service or a serverless function elsewhere; a Cal.com embed works, because it runs in the browser.

Building on Windows writes some page-data files into nested folders (`__next.contact/__PAGE__.txt` instead of `__next.contact.__PAGE__.txt`), a bug in this Next.js version's export, so the router can't find them in a local copy of `out/`. The GitHub Actions build runs on Linux and writes them correctly.

`profile.url` in `site.ts` is the site's address: the sitemap, robots file, canonical links and structured data are all built from it, so change it if you move to a domain of your own. After the first deploy, submit `/sitemap.xml` in Google Search Console, and check the structured data with the [Schema Markup Validator](https://validator.schema.org).

## Where things live

| Path | What it is |
| --- | --- |
| `src/content/site.ts` | All text: profile, experience, about, projects, contact details, availability, call times and the contact form's choices (`enquiry`). Edit content here. |
| `src/app/page.tsx` | The home bento and which cards it holds. |
| `src/app/work/layout.tsx` | The split view: the Selected work card on the left, the open project on the right. It stays mounted while the visitor moves between projects. |
| `src/app/work/[slug]/page.tsx` | Project pages, one per entry in `work`, prerendered at build time. |
| `src/app/contact/page.tsx` | The contact page: intro card and the Message / Book a call form. |
| `src/app/not-found.tsx`, `error.tsx`, `global-error.tsx` | The 404 page, the page shown when a page fails to render (Try again renders it again), and the same for a failure in the root layout. All three use `LostPage` in `src/components/bento/lost-page.tsx`: what happened on the left, every project on the right. |
| `src/app/sitemap.ts`, `robots.ts` | The sitemap (home, every project, contact) and the robots file that points crawlers at it. Both are built from `site.ts`, so new projects are listed with no change here. |
| `src/app/icon.svg`, `apple-icon.png` | The tab icon, the bento's shape: dark on light tabs, light on dark tabs. The home-screen icon is the same mark, white on near-black. |
| `src/lib/structured-data.ts`, `src/components/json-ld.tsx` | Structured data (schema.org JSON-LD) for search engines and AI tools: on the home page, you as a `Person` (role, city, stack, profiles) on a `ProfilePage`; on each project page, the project as a `CreativeWork` made by you. |
| `src/app/globals.css` | Design tokens (shadcn naming, neutral palette), the shared pieces listed under **Design system** below, and card styles. |
| `src/components/bento/` | The home cards, `BentoGrid` (enter animation), `BentoLink` (bubble exit, then `router.push`), `ViewLink` / `goTo` (moves between home and the split view) and `bento-motion.ts` (every page transition). |
| `src/components/contact/` | The contact page's intro card and form. |
| `src/components/work/` | The project column (`ProjectView` inside `ProjectDoc`), the split view's work card (`SplitWorkCard`) and the preview stage (`ProjectStage`; pass `light` for the moving shader backdrop). |
| `src/components/ui/` | shadcn/ui components (Button, Input, Textarea, Tabs, Kbd, Sonner). |
| `src/hooks/use-squircle.ts` | Apple continuous corners, painted as SVG so every browser shows the same shape. |
| `src/hooks/use-magnetic.ts` | Magnetic hover: the "Let's talk" button drifts toward the mouse and its arrow follows further. Mouse only. |
| `src/lib/work-nav.ts` | State the views share: where the visitor came from (to pick a transition) and which project the wheels are on. |
| `src/lib/spring.ts` | Apple-style spring (response + bounce) turned into a CSS `linear()` easing. |
| `src/lib/feedback.ts` | Sound and haptic cues (`cue("turn")` and so on) and the visitor's sound setting. Swap a sound here by name. |
| `src/lib/bencho-sounds.ts` | Bencho's 30 free interface sounds, generated in the browser (MIT, licence in the file). |
| `public/avatar.jpg` | Profile photo. |

## Design system

Monochrome interface, colour only in the work. One font (Geist Sans), semibold headlines with tight tracking, muted card labels.

- **Project art:** each project's colour (`color` in `site.ts`) tints its preview backdrop through `--c`. In dark mode it mixes toward a lifted black (`--mix`) so very dark colours still read. The big preview on a project page adds a slow Paper Shaders `MeshGradient` over the same colours; it stands still under reduced motion.
- **Selected work glow:** the bottom of the home card, behind the preview, fills with the centred project's colour and fades out into the card just above the preview (`.wt-glow`). It's one heavily blurred shape that runs past the card's sides and bottom, so it stays full to those edges, and its blurred top edge makes the fade; `work-card.tsx` measures where the preview starts and passes it to the glow (`--wk-t`), so the fade sits in the same place at every size. It breathes slowly (held still under reduced motion), and the colour fades from one project to the next as the wheel turns. It's clipped to the card's rounded shape (`useSquircle(…, "tile-clip")`), and in dark mode very dark colours are lifted so they still read as colour. When you swap in real screenshots, set each project's `color` to match its image.
- **Contact glow:** the contact page's first card is lit along all four edges in the colour of the project being quoted, fading in toward the middle like Siri's edge glow (`.ci-glow`). The colour fills the card and a blurred shape in the card's own colour covers the middle; the middle breathes slowly, and the colour fades to the next project's as the quotes change. It shares the dark-mode lift with the Selected work glow.
- **`.glass`:** frosted material for anything that floats over the art: the caption under the home wheel, the Next project caption and toasts. It turns solid under `prefers-reduced-transparency` and gets an edge under `prefers-contrast: more`.
- **`.cap`:** the floating caption (title, type, round arrow) used on both preview cards.
- **`.pill`:** the one primary button: View live, Send message, Request call, Open email app.
- **`.back-link`, segmented control, wheel band:** grey trays (`--tray`) with a raised thumb (`--thumb`), like iOS.
- **Form:** fields (`.in`), choices (`.chip`) and the booking days and times are grey trays too. A picked choice, day or time fills in black (white in dark mode); a focused field turns to the card colour with a thin outline.

## shadcn/ui

`components.json` is set up, so `npx shadcn@latest add <component>` adds more components into `src/components/ui/`.

## Notes

- **Contact form:** one question at a time, with a progress bar and Back. The message tab asks what the visitor needs (pick any, then Continue), their budget and their timeline (one tap moves on; both can be skipped, and "Skip to message" jumps straight to the fields), then name, email and message. The booking tab asks for a day, then a time (shown in the visitor's own zone too), then email, topic and call app. The last step shows the answers so far as chips that go back to their question. Focus moves to each new question so screen readers announce it, and the card keeps one height from step to step. The steps and their order are `STEPS` in `contact-form.tsx`; the choices are `enquiry` in `site.ts`. The answers are added to the email. The site has no backend yet. Submitting opens the visitor's email app with the message or booking request filled in. To send for real, add a route handler with Resend or a service like Formspree. For bookings, Cal.com can supply real availability.
- **Times:** call times use `contact.timeZone` in `src/content/site.ts`.
- **Experience:** laid out like an iPhone list: the role, then one grey line with the organisation and the optional `detail` ("Freelance · Web apps and dashboards"), with the years on the right. Keep each `detail` to about 25 characters so that line doesn't wrap. The current details are drafts.
- **About:** `about.lead` shows in full colour and `about.rest` in grey. Under it, `about.stack` is one grey spec line (keep it to about five tools; a long line wraps with each dot kept at the end of a name). The `elsewhere` links (GitHub, LinkedIn) open in a new tab; they point at the sites' home pages until you add your profile addresses. The CV link downloads `public/cv.pdf` as `about.cvName`: add your PDF there.
- **Projects:** the five projects are placeholders with drawn previews (`work-mocks.tsx`). Replace them with real work and screenshots. For a screenshot, put it in `public/` and set the project's `image` (for example `/work/northwind.jpg`): it replaces the drawn preview in the same browser window, on the home card, the project page and the Next project card. Take it 1440 wide and about 1800 tall from the top of the page, because the window fits it to its width and cuts it off at the bottom; a single 16:10 screen would leave the squarer home preview cropped at the sides. Each one's `slug` sets its page URL, and `client`, `role`, `stack`, `overview` and `results` fill the page. `live` is the address of the live site or store page; the page shows a View live button when it's set, and every project's is `https://example.com` for now. `kind` shows under each title in the home card's roller, and beside the title in the row under its preview, which is laid out like the Next project card. On the home card, Enter, or a click on the centred title, the preview or that row opens the page. `quote` shows at the bottom of the contact page's first card, small and grey under the headline, one at a time. The quotes move on by themselves every 7 seconds (`DWELL` in `client-quotes.tsx`), and the current page dot fills as each one plays. They hold while the pointer rests on them, while a dot has keyboard focus and while the tab is hidden; the button beside the dots pauses them, and with reduced motion they wait for play. Page dots, a sideways swipe or the arrow keys on the dots switch them by hand. All five are placeholders signed "Client name", so replace them with real quotes (with permission) or delete them.
- **Page transitions:** `BentoLink` and `ViewLink` are normal `<Link>`s (prefetched, open in a new tab with Cmd/Ctrl-click). A plain click plays the leaving half, then navigates. Next keeps the previous page mounted but hidden (React `<Activity>`) for instant Back, so `BentoGrid` clears any leftover exit animation and plays the arrival each time a page becomes visible, including on browser Back. Every move between pages is the same: the cards deflate into bubbles, the clicked one last, and the new page's cards inflate in reading order (`bento-motion.ts`). A new page starts at the top; going back home returns to where the visitor had scrolled it.
- **Layouts:** three, chosen by screen shape. The one-screen bento (three columns) is for landscape screens over 900px wide with more than 500px of height, such as laptops, monitors and an iPad held sideways. On ultrawide screens, or a window across two screens, it stays at most 2.2 times as wide as it is tall, centred on the page colour; 16:9 and 16:10 screens are below that, so they fill the window. Everything else is *compact*: the cards stack and the page scrolls. That covers phones, anything held upright (tablets, monitors turned on their side, tall windows) and short screens such as phones held sideways. Compact screens 700px wide or more get two columns; narrower ones get one. Upright screens at least 720px wide and 1100px tall, from an iPad mini to a monitor on its side, fit the home page to one screen and let the contact page fill the screen. The `compact` Tailwind variant and the `@media` rules marked "compact" in `globals.css` share one query.
- **Split view (bento layout only):** a project page shows the Selected work card in the left column and the project as a column on the right that scrolls on its own. Each project card is at least as tall as a home card (`--home-row` in `globals.css`), so the title card matches one and every two rows fill the window; a card whose content needs more room grows instead. "Portfolio", Escape and the browser's Back button go home. On the left, the wheel switches project by drag, click or the arrow keys, never by scrolling (scrolling over it scrolls the project), and only once it has rested for a moment, so a fast spin opens one project, not several. Switching replaces the address instead of adding to history, so Back always goes home; Next project at the bottom does the same. The wheel's titles are real links, so every project is crawlable and opens in a new tab with a modified click. With the open project centred, the caption's arrow points up and scrolls the project back to its top. Switching only swaps the project column: it fades out and the new one rises in. On compact layouts there is no split: the project is the page, and Next project switches.
- **404 and error pages:** both are laid out like the contact page. The left card says what happened, with the way back; the 404 shows its code as a large number fading into the headline. The right card lists every project, each with its colour as an icon, so a broken link still leads somewhere. The error page adds Try again, which renders the failed page again. Leaving a 404 reloads the page rather than navigating in place; that's how Next.js handles it, and the bubbles still play.
- **Motion:** the intro animation, the roller, the page transitions (a crossfade instead of the bubbles), the button's shader and its magnetic arrow respect `prefers-reduced-motion`.
- **Sound:** cues from [Bencho](https://bencho.dev/sounds) play on the roller, page links, contact tabs, the contact page's quote buttons, copying, and the form's error and success. They are on by default; the speaker button on the intro card turns them off, and the choice is stored in `localStorage`. Nothing plays until the visitor first clicks, taps or presses a key, which browsers require anyway. On iPhone, sounds follow the silent switch.
- **Haptics:** on touch screens the same cues vibrate, through [web-haptics](https://haptics.lochie.me). Android vibrates. iPhone has no vibration API for the web; web-haptics uses a workaround that recent iOS versions may block.
- **Shader:** the "Let's talk" button draws a glowing ring with Paper Shaders' `PulsingBorder` (`cta-shader.tsx`). The package is pre-1.0, so its version is pinned exactly in `package.json`.
