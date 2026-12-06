// DR Garage brand geometry: single source for the logo used by the site
// (Logo.astro) and by scripts/build-brand.mjs, which writes the files in /public.
// The wordmark is drawn from stroked paths (no font dependency), so it renders
// identically in browsers, sharp/librsvg and design tools.

export const colors = {
  ink950: '#070b14',
  ink900: '#0b1220',
  ink700: '#1a2540',
  steel300: '#b4bdcd',
  steel100: '#e8ecf2',
  amber300: '#ffd27a',
  amber400: '#f9b53f',
  amber500: '#f29a1f',
  amber600: '#d97d0b',
  white: '#ffffff',
};

const CAP = 40; // cap height of the wordmark
const C = 7; // chamfer size

/** Letter centre-line paths. `x` = left edge, `s` = stroke width. */
const letters = {
  D: {
    w: 32,
    d: (x, s, W = 32, h = s / 2) =>
      `M${x + h} ${h}H${x + W - h - C}L${x + W - h} ${h + C}V${CAP - h - C}L${x + W - h - C} ${CAP - h}H${x + h}Z`,
  },
  R: {
    w: 32,
    d: (x, s, W = 32, h = s / 2, m = 22) =>
      `M${x + h} ${CAP}V${h}H${x + W - h - C}L${x + W - h} ${h + C}V${m}H${x + h}`,
    // the diagonal leg is a filled polygon so its foot sits flat on the baseline
    leg: (x, s, W = 32, m = 22) =>
      `M${x + 11} ${m}H${x + 11 + s * 1.2}L${x + W} ${CAP}H${x + W - s * 1.2}Z`,
  },
  G: {
    w: 32,
    d: (x, s, W = 32, h = s / 2, m = 22) =>
      `M${x + W - h} ${h + 9}V${h}H${x + h + C}L${x + h} ${h + C}V${CAP - h - C}L${x + h + C} ${CAP - h}H${x + W - h}V${m}H${x + W / 2}`,
  },
  A: {
    w: 32,
    d: (x, s, W = 32, h = s / 2, m = 24) =>
      `M${x + h} ${CAP}V${h + C}L${x + h + C} ${h}H${x + W - h - C}L${x + W - h} ${h + C}V${CAP}M${x + h} ${m}H${x + W - h}`,
  },
  E: {
    w: 28,
    d: (x, s, W = 28, h = s / 2, m = 20) =>
      `M${x + W} ${h}H${x + h}V${CAP - h}H${x + W}M${x + h} ${m}H${x + W - 4}`,
  },
};

/**
 * Builds SVG markup for a word drawn from the letters above.
 * Returns { svg, width } where svg is a <g> positioned at the origin, 40 units tall.
 */
export function wordmark(text, { stroke = 8, tracking = 7, space = 14, colorFor = () => colors.ink900 } = {}) {
  let x = 0;
  const parts = [];
  [...text].forEach((ch, i) => {
    if (ch === ' ') {
      x += space;
      return;
    }
    const L = letters[ch];
    if (!L) throw new Error(`No glyph for ${ch}`);
    const color = colorFor(ch, i);
    parts.push(
      `<path d="${L.d(x, stroke)}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linejoin="miter" stroke-linecap="butt"/>`,
    );
    if (L.leg) parts.push(`<path d="${L.leg(x, stroke)}" fill="${color}"/>`);
    x += L.w + tracking;
  });
  return { svg: parts.join(''), width: x - tracking };
}

/** The chosen mark (concept 3): navy tile, gabled frame, door partly raised, amber light spilling out. */
export function markSvg({ id = 'm', border = false } = {}) {
  const c = colors;
  return `<defs>
<clipPath id="${id}-clip"><rect width="64" height="64" rx="15"/></clipPath>
<linearGradient id="${id}-tile" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16213b"/><stop offset="1" stop-color="${c.ink950}"/></linearGradient>
<linearGradient id="${id}-panel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.steel100}"/><stop offset="1" stop-color="${c.steel300}"/></linearGradient>
<linearGradient id="${id}-light" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.amber300}"/><stop offset="1" stop-color="${c.amber500}"/></linearGradient>
<linearGradient id="${id}-spill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.amber400}" stop-opacity=".55"/><stop offset="1" stop-color="${c.amber400}" stop-opacity="0"/></linearGradient>
</defs>
<g clip-path="url(#${id}-clip)">
<rect width="64" height="64" fill="url(#${id}-tile)"/>
<path d="M17 53H47L62 64H2Z" fill="url(#${id}-spill)"/>
<path d="M9 22.5L32 9L55 22.5" fill="none" stroke="${c.amber400}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M15 54V24H49V54" fill="none" stroke="${c.steel100}" stroke-width="4"/>
<rect x="18.5" y="27.5" width="27" height="5" rx="1" fill="url(#${id}-panel)"/>
<rect x="18.5" y="34" width="27" height="5" rx="1" fill="url(#${id}-panel)"/>
<rect x="18.5" y="40.5" width="27" height="5" rx="1" fill="url(#${id}-panel)"/>
<rect x="17" y="47" width="30" height="6" fill="url(#${id}-light)"/>
<rect x="11" y="53" width="42" height="2" rx="1" fill="${c.amber300}" opacity=".9"/>
</g>${border ? `<rect x=".5" y=".5" width="63" height="63" rx="14.5" fill="none" stroke="#fff" stroke-opacity=".14"/>` : ''}`;
}

/** Horizontal lockup: mark + wordmark. variant 'light' (for light backgrounds) or 'dark'. */
export function logoSvg({ variant = 'light', id = 'logo', title = 'DR Garage' } = {}) {
  const ink = variant === 'light' ? colors.ink900 : colors.white;
  const accent = variant === 'light' ? colors.amber600 : colors.amber400;
  const wm = wordmark('DR GARAGE', { colorFor: (_ch, i) => (i < 2 ? accent : ink) });
  // mark 64 tall; wordmark 40 tall scaled to 30 and vertically centred
  const scale = 0.75;
  const wmX = 80;
  const wmY = (64 - 40 * scale) / 2;
  const width = Math.ceil(wmX + wm.width * scale + 2);
  return {
    width,
    height: 64,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 64" width="${width}" height="64" role="img" aria-label="${title}"><title>${title}</title>${markSvg({ id, border: variant === 'dark' })}<g transform="translate(${wmX} ${wmY}) scale(${scale})">${wm.svg}</g></svg>`,
  };
}

export function markFile({ id = 'mark', border = false } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="DR Garage"><title>DR Garage</title>${markSvg({ id, border })}</svg>`;
}
