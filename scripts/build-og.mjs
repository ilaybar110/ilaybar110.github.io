// Generates public/og-image.png (1200x630 social share card) from the official logo.
// Run: npm run og
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const logoH = 380;
const logo = await sharp(`${root}src/assets/brand/logo.png`).resize({ height: logoH }).png().toBuffer();
const { width: logoW } = await sharp(logo).metadata();
const rounded = await sharp(logo)
  .composite([{ input: Buffer.from(`<svg width="${logoW}" height="${logoH}"><rect width="${logoW}" height="${logoH}" rx="28" fill="#fff"/></svg>`), blend: 'dest-in' }])
  .png().toBuffer();

const bg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <radialGradient id="g" cx="0.3" cy="0.5" r="0.8"><stop offset="0" stop-color="#1a2540"/><stop offset="1" stop-color="#070b14"/></radialGradient>
    <linearGradient id="a" x1="0" x2="1"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="#f29a1f"/></linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <rect x="0" y="622" width="1200" height="8" fill="url(#a)"/>
  <text x="640" y="250" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="60" fill="#ffffff">Opening Doors.</text>
  <text x="640" y="322" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="60" fill="url(#a)">Building Trust.</text>
  <text x="642" y="390" font-family="Arial, sans-serif" font-size="26" fill="#b4bdcd">Garage door repairs across Adelaide</text>
  <text x="642" y="430" font-family="Arial, sans-serif" font-size="26" fill="#b4bdcd">24/7 emergency service · Mon–Sat</text>
</svg>`;

await sharp(Buffer.from(bg))
  .composite([{ input: rounded, left: 80, top: Math.round((630 - logoH) / 2) }])
  .png({ compressionLevel: 9 })
  .toFile(`${root}public/og-image.png`);
console.log('wrote public/og-image.png');
