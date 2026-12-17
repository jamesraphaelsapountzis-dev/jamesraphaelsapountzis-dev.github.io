# Dimitris Sapountzis — portfolio

A one-screen bento portfolio built with Next.js (App Router), React, Tailwind CSS v4 and shadcn/ui.

Three routes: `/` (the bento), `/work/[slug]` (one page per project) and `/contact` (message or book a call). Moving between them, the tiles deflate into bubbles, the App Router navigates, and the new page's tiles inflate into place.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (the page prerenders as static HTML)
npm start
```

Requires Node.js 20.9 or later.

To open the dev server from a phone or laptop on the same network, use this computer's IP address, for example `http://192.168.1.5:3000`. `next.config.ts` adds the computer's own addresses to `allowedDevOrigins`, so the page's scripts load there too. On Windows, Node must be allowed through the firewall for the network's profile.

## Deploy

Push the repository to GitHub and import it in Vercel. It needs no settings or environment variables.

## Where things live

| Path | What it is |
| --- | --- |
| `src/content/site.ts` | All text: profile, experience, about, projects, contact details, availability, call times and the contact form's choices (`enquiry`). Edit content here. |
| `src/app/page.tsx` | The home bento and which cards it holds. |
| `src/app/work/[slug]/page.tsx` | Project pages, one per entry in `work`, prerendered at build time. |
| `src/app/contact/page.tsx` | The contact page: intro card and the Message / Book a call form. |
| `src/app/globals.css` | Design tokens (shadcn naming, neutral palette), the shared pieces listed under **Design system** below, and card styles. |
| `src/components/bento/` | The home cards, `BentoGrid` (enter animation) and `BentoLink` (exit animation, then `router.push`). |
| `src/components/contact/` | The contact page's intro card and form. |
| `src/components/work/` | The project page bento (`ProjectView`) and the preview stage (`ProjectStage`; pass `light` for the moving shader backdrop). |
| `src/components/ui/` | shadcn/ui components (Button, Input, Textarea, Tabs, Kbd, Sonner). |
| `src/hooks/use-squircle.ts` | Apple continuous corners, painted as SVG so every browser shows the same shape. |
| `src/hooks/use-magnetic.ts` | Magnetic hover: the "Let's talk" button drifts toward the mouse and its arrow follows further. Mouse only. |
| `src/lib/spring.ts` | Apple-style spring (response + bounce) turned into a CSS `linear()` easing. |
| `src/lib/feedback.ts` | Sound and haptic cues (`cue("turn")` and so on) and the visitor's sound setting. Swap a sound here by name. |
| `src/lib/bencho-sounds.ts` | Bencho's 30 free interface sounds, generated in the browser (MIT, licence in the file). |
| `public/avatar.jpg` | Profile photo. |

## Design system

Monochrome interface, colour only in the work. One font (Geist Sans), semibold headlines with tight tracking, muted card labels.

- **Project art:** each project's colour (`color` in `site.ts`) tints its preview backdrop through `--c`. In dark mode it mixes toward a lifted black (`--mix`) so very dark colours still read. The big preview on a project page adds a slow Paper Shaders `MeshGradient` over the same colours; it stands still under reduced motion.
- **`.glass`:** frosted material for anything that floats over the art: the caption under the home wheel, the Next project caption and toasts. It turns solid under `prefers-reduced-transparency` and gets an edge under `prefers-contrast: more`.
- **`.cap`:** the floating caption (title, type, round arrow) used on both preview cards.
- **`.pill`:** the one primary button: View live, Send message, Request call, Open email app.
- **`.back-link`, segmented control, wheel band:** grey trays (`--tray`) with a raised thumb (`--thumb`), like iOS.
- **Form:** fields (`.in`), choices (`.chip`) and the booking days and times are grey trays too. A picked choice, day or time fills in black (white in dark mode); a focused field turns to the card colour with a thin outline.
- **`.status`:** the green dot and availability line on the home and contact intro cards.

## shadcn/ui

`components.json` is set up, so `npx shadcn@latest add <component>` adds more components into `src/components/ui/`.

## Notes

- **Contact form:** the message tab asks what the visitor needs, their budget and timeline as optional choices; the booking tab shows each time in the visitor's own zone and asks which call app and topic, also optional. The answers are added to the email. The site has no backend yet. Submitting opens the visitor's email app with the message or booking request filled in. To send for real, add a route handler with Resend or a service like Formspree. For bookings, Cal.com can supply real availability.
- **Times:** call times use `contact.timeZone` in `src/content/site.ts`.
- **Experience:** laid out like an iPhone list: the role, then one grey line with the organisation and the optional `detail` ("Freelance · Web apps and dashboards"), with the years on the right. Keep each `detail` to about 25 characters so that line doesn't wrap. The current details are drafts.
- **About:** `about.lead` shows in full colour and `about.rest` in grey. The `elsewhere` links (GitHub, LinkedIn) sit underneath and open in a new tab; they point at the sites' home pages until you add your profile addresses.
- **Projects:** the five projects are placeholders with drawn previews (`work-mocks.tsx`). Replace them with real work and screenshots. Each one's `slug` sets its page URL, and `client`, `role`, `stack`, `overview` and `results` fill the page. `live` is the address of the live site or store page; the page shows a View live button when it's set, and every project's is `https://example.com` for now. `kind` shows under each title in the home card's roller, and beside the title in the row under its preview, which is laid out like the Next project card. On the home card, Enter, or a click on the centred title, the preview or that row opens the page. `quote` shows on the contact page's first card, small and grey just above the headline, one at a time; page dots (or a sideways swipe, or the arrow keys on the dots) switch them; all five are placeholders signed "Client name", so replace them with real quotes (with permission) or delete them.
- **Page transitions:** `BentoLink` is a normal `<Link>` (prefetched, opens in a new tab with Cmd/Ctrl-click). A plain click plays the exit, then calls `router.push`. Next keeps the previous page mounted but hidden (React `<Activity>`) for instant Back, so `BentoGrid` clears any leftover exit animation and replays the entrance each time a page becomes visible, including on browser Back.
- **Motion:** the intro animation, the roller, the transitions, the button's shader and its magnetic arrow respect `prefers-reduced-motion`.
- **Sound:** cues from [Bencho](https://bencho.dev/sounds) play on the roller, page links, contact tabs, the contact page's quote buttons, copying, and the form's error and success. They are on by default; the speaker button on the intro card turns them off, and the choice is stored in `localStorage`. Nothing plays until the visitor first clicks, taps or presses a key, which browsers require anyway. On iPhone, sounds follow the silent switch.
- **Haptics:** on touch screens the same cues vibrate, through [web-haptics](https://haptics.lochie.me). Android vibrates. iPhone has no vibration API for the web; web-haptics uses a workaround that recent iOS versions may block.
- **Shader:** the "Let's talk" button draws a glowing ring with Paper Shaders' `PulsingBorder` (`cta-shader.tsx`). The package is pre-1.0, so its version is pinned exactly in `package.json`.
