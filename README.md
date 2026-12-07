# DR Garage website

Static marketing site for DR Garage, garage door repairs across metropolitan Adelaide.

**Stack:** [Astro 7](https://astro.build) (static output) · Tailwind CSS v4 · Netlify (hosting + Forms).
Fonts are self-hosted (`@fontsource-variable/inter`, `@fontsource-variable/archivo`), so the site makes
no third-party requests apart from the OpenStreetMap embed on `/service-areas/`.

## Commands

Node `>=22.23.4` (same as Astro 7; Netlify is pinned to `22.23.4` in `netlify.toml`).

| Command           | What it does                                                         |
| :---------------- | :------------------------------------------------------------------- |
| `npm install`     | Install dependencies                                                 |
| `npm run dev`     | Dev server at `http://localhost:4321`                                |
| `npm run build`   | Production build into `dist/`                                        |
| `npm run preview` | Serve the `dist/` build locally                                      |
| `npm run og`      | Regenerate `public/og-image.png` (social share card) from the logo in `src/assets/brand/` |

## Editing business details

Everything about the business lives in **`src/data/site.ts`**: name, phone, email, ABN, hours,
emergency wording, service area and the "Our promise" list. Change it there and every page,
the footer and the JSON-LD update.

Two pre-launch switches live in the same file:

- **`launched: false`**: every page outputs `<meta name="robots" content="noindex, nofollow">`, so the
  preview site stays out of search results. Set it to `true` on launch day. After that, only pages that
  pass `noindex` (404, thank-you) stay hidden.
- **`abnConfirmed: false`**: the ABN is hidden everywhere (footer, privacy page, trust bar) and left
  out of the JSON-LD. Set it to `true` once `abn` holds the client's real ABN.

**The phone number is a placeholder.** `0491 570 156` is an ACMA number reserved for fictitious use.
Replace `phone.display`, `phone.href` and `phone.international` with the real number before launch.

Other content: services in `src/data/services.ts`, suburbs in `src/data/areas.ts`, FAQs in
`src/data/faq.ts`, navigation in `src/data/nav.ts`.

## Adding service photos

Drop a photo named after the service slug into **`src/assets/services/`**, for example
`src/assets/services/garage-door-spring-replacement.jpg`, and rebuild. Any of jpg, png, webp and avif works;
use at least 1440 px wide, landscape. Astro converts it to responsive AVIF/WebP, and the service page
uses a 1200×630 crop of it as its social-share image. Services without a photo keep the designed
door-panel placeholder.

## Deploying to Netlify

1. Push the repo to GitHub and create a Netlify site from it. The build settings come from `netlify.toml`
   (`npm run build`, publish `dist`, Node 22.23.4, security headers including the CSP).
2. **Form notifications:** the quote form is a Netlify Form named `quote`. After the first deploy, open
   *Site configuration → Forms → Form notifications → Add notification → Email notification*, choose the
   `quote` form and enter **Drgarage7@gmail.com**. Uploaded photos arrive as links in that email.
   Netlify caps a whole submission at 8 MB, so the form limits photos to 7 MB.
3. Add the custom domain under *Domain management*, then update `site` in `astro.config.mjs` and `url` in
   `src/data/site.ts` to the new domain.

## Pre-launch checklist

- [ ] Real phone number in `src/data/site.ts` (replace the `0491 570 156` placeholder)
- [ ] Real ABN in `site.abn`, then `abnConfirmed: true`
- [ ] Custom domain bought and connected; `astro.config.mjs` `site` and `site.url` updated
- [ ] Netlify form email notification to Drgarage7@gmail.com set up and tested with a real submission
      (including a photo)
- [ ] Service photos added to `src/assets/services/` (optional, but recommended)
- [ ] Privacy policy (`src/pages/privacy.astro`) reviewed by the client
- [ ] `launched: true` in `src/data/site.ts`, rebuild and deploy
- [ ] Submit `https://<domain>/sitemap-index.xml` in Google Search Console and set up the Google Business Profile

## Logo

The official logo lives in `src/assets/brand/` (`logo.png` full lockup, `logo-mark.png` icon only).
Components use `<Logo>` (`src/components/Logo.astro`), which serves resized WebP via `astro:assets` —
never link the raw PNGs from pages. `public/logo.png` is kept only as the JSON-LD `logo` URL;
`public/favicon.png` and `public/apple-touch-icon.png` are the browser icons. After changing the logo,
run `npm run og` to rebuild the share image. Early concept work is archived in `design/logo-concepts/`.

## Home page opening (logo opener + scroll intro)

1. **Logo opener.** On a full page load of the home page a cream full-screen layer plays the 3-second logo
   animation by itself (no header, no scrolling). It then shrinks and flies into the header logo (top left).
   It plays once per page load, not when navigating back to Home. Reduced-motion / no-JS visitors skip it.
2. **Scroll intro.** Scrolling scrubs the garage-door film frame by frame (door rolls up, camera pushes inside);
   at the end the scene rolls up like a door to reveal the navy hero.

- Component: `src/components/ScrollIntro.astro` (markup, captions) and `src/scripts/scroll-intro.ts` (engine, both parts).
  Styles live in the "Scroll intro" block of `src/styles/global.css`. `Hero afterIntro` skips the old roll-up door.
  `BaseLayout.astro` adds the `opener-pending` class to `<html>` on page load, which enables the opener.
- Frames: `public/intro/{d,m}/g/` (garage clip: 163 desktop / 82 phone frames) and `public/intro/{d,m}/l/` (logo animation:
  72 / 36 frames), generated from `design/scrolling-intro/ScrollingVid.mp4` and `LogoAnimation.mp4`. The tail of the garage
  video (where it jumps backward) is cut at frame 162. To use different videos, replace those files and run `npm run intro`
  (needs ffmpeg: on PATH, or `FFMPEG=/path/to/ffmpeg npm run intro`), then update the `data-g-*` / `data-l-*` attributes in
  `ScrollIntro.astro`. The opener length is `OPENER_MS` in `scroll-intro.ts`.
- Length of the scroll: `470svh` in global.css (`.js .scroll-intro:not(.is-static)`). Timing of captions: `data-from` / `data-to`
  on each caption; where the video ends and the roll-up starts: the constants at the top of `scroll-intro.ts`.
- Fallbacks: no JS, reduced-motion and data-saver visitors get a single static screen (first frame) and download none of the frames.
