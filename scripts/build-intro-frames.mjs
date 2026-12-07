// Regenerates the scroll-intro frame sets in public/intro/ from the source video.
//
//   npm run intro
//
// Needs ffmpeg. Either have `ffmpeg` on PATH, or point FFMPEG at a binary:
//   FFMPEG="C:/tools/ffmpeg.exe" npm run intro
//   (or: npx -y -p ffmpeg-static node -e "console.log(require('ffmpeg-static'))" prints one)
//
// Output (keep in sync with data-* attributes in src/components/ScrollIntro.astro):
//   public/intro/d/0001.webp ...  every frame, 1280x720, q82   (desktop / tablet)
//   public/intro/m/0001.webp ...  every 2nd frame, 1280x720, q72 (phones, ~1/3 of the bytes)
import { spawnSync } from 'node:child_process';
import { rmSync, mkdirSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const src = process.argv[2] || `${root}design/scrolling-intro/ScrollingVid.mp4`;
const ffmpeg = process.env.FFMPEG || 'ffmpeg';

const run = (outDir, vf, quality, extra = []) => {
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  const args = ['-hide_banner', '-loglevel', 'error', '-y', '-i', src, '-an', '-vf', vf, ...extra,
    '-c:v', 'libwebp', '-quality', String(quality), '-compression_level', '6', `${outDir}/%04d.webp`];
  const r = spawnSync(ffmpeg, args, { stdio: 'inherit' });
  if (r.status !== 0) {
    console.error(`ffmpeg failed (is it installed? set FFMPEG=/path/to/ffmpeg). Source: ${src}`);
    process.exit(r.status ?? 1);
  }
  console.log(`${outDir}: ${readdirSync(outDir).length} frames`);
};

run(`${root}public/intro/d`, 'scale=1280:720:flags=lanczos', 82);
run(`${root}public/intro/m`, "select='mod(n,2)',scale=1280:720:flags=lanczos", 72, ['-fps_mode', 'vfr']);
console.log('Done. Update data-count-d / data-count-m in ScrollIntro.astro if the frame counts changed.');
