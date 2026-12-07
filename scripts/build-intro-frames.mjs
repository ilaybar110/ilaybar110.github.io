// Regenerates the scroll-intro frame sets in public/intro/ from the two source videos.
//
//   npm run intro
//
// Needs ffmpeg. Either have `ffmpeg` on PATH, or point FFMPEG at a binary:
//   FFMPEG="C:/tools/ffmpeg.exe" npm run intro
//   (or: npx -y -p ffmpeg-static node -e "console.log(require('ffmpeg-static'))" prints one)
//
// Sources (design/scrolling-intro/):
//   ScrollingVid.mp4    garage door opens, camera pushes in. Only the first GARAGE_FRAMES frames
//                       are used: from frame 164 on, the clip crossfades back out to the street,
//                       which looks like the video "jumping backwards".
//   LogoAnimation.mp4   the DR Garage line-drawing logo (cream background, 3 s).
//
// Output (keep in sync with the data-* attributes in src/components/ScrollIntro.astro):
//   public/intro/d/g/0001.webp ...  garage, every frame, 1280x720          (desktop / tablet)
//   public/intro/d/l/0001.webp ...  logo,   every frame, 1920x1080         (sharp line art)
//   public/intro/m/g/..., m/l/...   every 2nd frame, 1280x720, lower quality (phones, ~1/3 of the bytes)
import { spawnSync } from 'node:child_process';
import { rmSync, mkdirSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dir = `${root}design/scrolling-intro/`;
const GARAGE = process.argv[2] || `${dir}ScrollingVid.mp4`;
const LOGO = process.argv[3] || `${dir}LogoAnimation.mp4`;
const GARAGE_FRAMES = 163; // frames 0..162 (frame 163 is the last one before the crossfade starts)
const ffmpeg = process.env.FFMPEG || 'ffmpeg';

const run = (src, outDir, vf, quality, extra = []) => {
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

// old flat layout (before the logo was added)
for (const old of ['d', 'm']) for (const f of readdirSync(`${root}public/intro/${old}`, { withFileTypes: true })) {
  if (f.isFile()) rmSync(`${root}public/intro/${old}/${f.name}`);
}

const keep = `lt(n,${GARAGE_FRAMES})`;
run(GARAGE, `${root}public/intro/d/g`, `select='${keep}',scale=1280:720:flags=lanczos`, 82, ['-fps_mode', 'vfr']);
run(GARAGE, `${root}public/intro/m/g`, `select='${keep}*not(mod(n,2))',scale=1280:720:flags=lanczos`, 72, ['-fps_mode', 'vfr']);
run(LOGO, `${root}public/intro/d/l`, 'scale=1920:1080:flags=lanczos', 88);
run(LOGO, `${root}public/intro/m/l`, "select='not(mod(n,2))',scale=1280:720:flags=lanczos", 82, ['-fps_mode', 'vfr']);
console.log('Done. Update the data-count-* attributes in ScrollIntro.astro if the frame counts changed.');
