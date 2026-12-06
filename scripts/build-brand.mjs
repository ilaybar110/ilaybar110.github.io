// Generates the brand files in /public from src/lib/brand.mjs.
// Run: node scripts/build-brand.mjs   (uses sharp, which ships with Astro)
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { colors as c, wordmark, markSvg, logoSvg, markFile } from '../src/lib/brand.mjs';

const pub = (p) => fileURLToPath(new URL(`../public/${p}`, import.meta.url));
mkdirSync(pub('logo-concepts'), { recursive: true });

/* ---------- Final logo files (concept 3) ---------- */
writeFileSync(pub('logo.svg'), logoSvg({ variant: 'light', id: 'l' }).svg);
writeFileSync(pub('logo-white.svg'), logoSvg({ variant: 'dark', id: 'w' }).svg);
writeFileSync(pub('logo-mark.svg'), markFile({ id: 'm' }));
writeFileSync(pub('favicon.svg'), markFile({ id: 'f' }));

/* ---------- Concepts (presentation boards, 640x360) ---------- */
const board = (inner, bg = '#f7f8fa') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360"><rect width="640" height="360" fill="${bg}"/>${inner}</svg>`;
const tagline = (x, y, fill, anchor = 'start', size = 11) =>
  `<text x="${x}" y="${y}" fill="${fill}" font-family="Archivo, 'Arial Narrow', Arial, sans-serif" font-size="${size}" font-weight="600" letter-spacing="3.2" text-anchor="${anchor}">OPENING DOORS · BUILDING TRUST</text>`;

// Concept 1 — Monogram shield: a heraldic shield whose lower half is a sectional door
// lifting off an amber floor of light, "DR" monogram set in the crown.
{
  const dr = wordmark('DR', { stroke: 8, colorFor: () => c.amber400 });
  const name = wordmark('DR GARAGE', { stroke: 7, colorFor: () => c.ink900 });
  const shield = `
  <defs>
    <clipPath id="c1s"><path d="M0 0H120V78C120 118 86 140 60 150C34 140 0 118 0 78Z"/></clipPath>
    <linearGradient id="c1l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.amber300}"/><stop offset="1" stop-color="${c.amber600}"/></linearGradient>
  </defs>
  <g clip-path="url(#c1s)">
    <rect width="120" height="150" fill="${c.ink900}"/>
    <rect x="14" y="70" width="92" height="12" rx="1.5" fill="${c.steel100}"/>
    <rect x="14" y="86" width="92" height="12" rx="1.5" fill="${c.steel300}"/>
    <rect x="0" y="104" width="120" height="50" fill="url(#c1l)"/>
  </g>
  <path d="M0 0H120V78C120 118 86 140 60 150C34 140 0 118 0 78Z" fill="none" stroke="${c.amber500}" stroke-width="4"/>
  <g transform="translate(${60 - (dr.width * 0.95) / 2} 16) scale(0.95)">${dr.svg}</g>`;
  writeFileSync(
    pub('logo-concepts/concept-1.svg'),
    board(`<g transform="translate(80 105)">${shield}</g>
      <g transform="translate(232 150) scale(0.82)">${name.svg}</g>
      ${tagline(233, 210, c.steel500 ?? '#5d6a84')}
      <text x="24" y="340" font-family="Arial, sans-serif" font-size="11" fill="#8a96ad">Concept 1 · Monogram shield</text>`),
  );
}

// Concept 2 — Minimal line: a single-weight outline of a gabled garage with the door
// lifted, one amber line of light underneath; light-weight stencil wordmark.
{
  const name = wordmark('DR GARAGE', { stroke: 4, tracking: 9, space: 18, colorFor: () => c.ink900 });
  const icon = `
  <path d="M6 44L60 8L114 44" fill="none" stroke="${c.ink900}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M18 112V44H102V112" fill="none" stroke="${c.ink900}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M30 56H90M30 68H90M30 80H90" stroke="${c.ink900}" stroke-width="4" stroke-linecap="round"/>
  <path d="M30 94H90" stroke="${c.amber500}" stroke-width="4" stroke-linecap="round"/>
  <path d="M4 112H116" stroke="${c.ink900}" stroke-width="4" stroke-linecap="round"/>`;
  writeFileSync(
    pub('logo-concepts/concept-2.svg'),
    board(`<g transform="translate(70 120)">${icon}</g>
      <g transform="translate(222 158) scale(0.8)">${name.svg}</g>
      <rect x="223" y="204" width="28" height="3" fill="${c.amber500}"/>
      ${tagline(262, 209, '#5d6a84')}
      <text x="24" y="340" font-family="Arial, sans-serif" font-size="11" fill="#8a96ad">Concept 2 · Minimal line</text>`),
  );
}

// Concept 3 — Bold geometric badge (CHOSEN): navy tile, amber gable, door partly raised,
// light spilling onto the floor; heavy chamfered wordmark with "DR" in amber.
{
  const light = logoSvg({ variant: 'light', id: 'c3a' });
  const dark = logoSvg({ variant: 'dark', id: 'c3b' });
  writeFileSync(
    pub('logo-concepts/concept-3.svg'),
    board(`<g transform="translate(40 36) scale(1.6)">${light.svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g>
      <rect y="180" width="640" height="180" fill="${c.ink950}"/>
      <g transform="translate(40 216) scale(1.6)">${dark.svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace(/id="c3b/g, 'id="c3b')}</g>
      <g transform="translate(530 222)"><svg viewBox="0 0 64 64" width="32" height="32">${markSvg({ id: 'c3s' })}</svg></g>
      <g transform="translate(572 230)"><svg viewBox="0 0 64 64" width="16" height="16">${markSvg({ id: 'c3t' })}</svg></g>
      <text x="530" y="272" font-family="Arial, sans-serif" font-size="10" fill="#8a96ad">32px / 16px</text>
      <text x="24" y="345" font-family="Arial, sans-serif" font-size="11" fill="#8a96ad">Concept 3 · Bold geometric badge (chosen)</text>`),
  );
}

/* ---------- PNGs ---------- */
await sharp(Buffer.from(markFile({ id: 'a' })), { density: 1200 })
  .resize(180, 180)
  .flatten({ background: c.ink950 })
  .png()
  .toFile(pub('apple-touch-icon.png'));

// OG image 1200x630: logo + tagline on navy. Text drawn from the same stroked glyph
// set where possible; tagline uses <text> with a generic sans fallback.
{
  const W = 1200, H = 630;
  const tag1 = wordmark('DR GARAGE', { stroke: 8, colorFor: (_ch, i) => (i < 2 ? c.amber400 : '#fff') });
  const s = 2.1;
  const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="og-g" cx="50%" cy="100%" r="70%"><stop offset="0" stop-color="${c.amber500}" stop-opacity=".45"/><stop offset=".5" stop-color="${c.amber600}" stop-opacity=".08"/><stop offset="1" stop-color="${c.ink950}" stop-opacity="0"/></radialGradient>
    <linearGradient id="og-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.ink900}"/><stop offset="1" stop-color="${c.ink950}"/></linearGradient>
    <linearGradient id="og-t" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.amber300}"/><stop offset=".5" stop-color="${c.amber500}"/><stop offset="1" stop-color="${c.amber300}"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#og-bg)"/>
  ${Array.from({ length: 6 }, (_, i) => `<rect x="0" y="${i * 42 - 10}" width="${W}" height="40" fill="#fff" opacity="${0.025 + i * 0.004}"/>`).join('')}
  <rect width="${W}" height="${H}" fill="url(#og-g)"/>
  <rect x="0" y="${H - 6}" width="${W}" height="6" fill="url(#og-t)"/>
  <g transform="translate(${(W - (64 * 2.4 + 32 + tag1.width * s)) / 2} 250)">
    <g transform="scale(2.4)">${markSvg({ id: 'og', border: true })}</g>
    <g transform="translate(${64 * 2.4 + 32} ${(64 * 2.4 - 40 * s) / 2}) scale(${s})">${tag1.svg}</g>
  </g>
  <text x="${W / 2}" y="500" text-anchor="middle" font-family="Archivo, 'Segoe UI', Arial, sans-serif" font-size="46" font-weight="700" fill="url(#og-t)" letter-spacing="-0.5">Opening Doors. Building Trust.</text>
  <text x="${W / 2}" y="552" text-anchor="middle" font-family="Inter, 'Segoe UI', Arial, sans-serif" font-size="24" fill="#b4bdcd">Garage door repairs across Adelaide · Mon–Sat</text>
</svg>`;
  await sharp(Buffer.from(ogSvg)).png({ compressionLevel: 9 }).toFile(pub('og-image.png'));
}

console.log('Brand files written.');
