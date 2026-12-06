# Service photos

Drop `<slug>.jpg` here (for example `garage-door-spring-replacement.jpg`) and rebuild.

- The file name must match the service `slug` in `src/data/services.ts` (case doesn't matter).
- `.jpg`, `.jpeg`, `.png`, `.webp` and `.avif` all work. Use at least 1440 px wide, landscape.
- Astro optimises each photo to AVIF/WebP at several widths, and uses a 1200×630 crop for the
  service page's social-share image.
- Services without a photo keep the designed door-panel placeholder.
