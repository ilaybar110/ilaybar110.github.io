// Scroll-scrubbed video intro for the home page (see components/ScrollIntro.astro).
//
// Two parts:
//   A. The logo opener: on arrival a full-screen cream screen plays the 3 s logo animation by itself
//      (no scrolling, no header). When it ends the logo shrinks and flies to the header logo.
//   B. The scroll intro: scrolling scrubs the garage-door clip (the door rolls up, the camera pushes
//      inside); at the end the whole scene rolls up like a door to reveal the hero.
//
// How it stays smooth and sharp:
//  * Scroll position -> target progress; the shown progress eases toward it (time-based, so it
//    feels the same at 60 and 120 Hz) instead of jumping with every wheel tick.
//  * Between two source frames we cross-blend, so the motion is continuous rather than 24 steps/s.
//  * Frames are downloaded as small WebP blobs (coarse-to-fine, so scrubbing works while loading)
//    but only a window around the current frame is decoded to ImageBitmaps off the main thread;
//    the rest is released. That keeps memory around 100-150 MB instead of ~1 GB.
//  * Everything pauses when the intro is off screen.

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

// Where things happen along the section's scroll (0 = top, 1 = unpinned).
const VIDEO_START = 0.015; // hold the first frame for a beat
const VIDEO_END = 0.82; // last frame of the garage clip reached here...
const LIFT_START = 0.86; // ...hold it, then roll the scene up
const LIFT_END = 1;
const EASE = 9; // higher = snappier follow
const CREAM = '#f3f0e3'; // the logo clip's background colour
const OPENER_MS = 3000; // length of the logo animation
let openerPlayed = false; // once per visit (a full page load), not on every trip back to Home
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const nextFrame = () => new Promise<number>((r) => requestAnimationFrame(r));

// Compressed frames survive client-side page changes (back to Home needs no re-download).
const blobCache = new Map<string, Blob>();
let teardown: (() => void) | null = null;

const saveData = () => {
  const c = (navigator as any).connection;
  return !!c && (c.saveData === true || /(^|-)2g$/.test(c.effectiveType || ''));
};

type Fit = 'cover' | 'contain';
interface Track {
  n: number;
  id: string;
  blobs: Array<Blob | undefined>;
  url: (i: number) => string;
  decoded: (i: number) => boolean;
  manage: (center: number, dir: number) => void;
  release: () => void;
  render: (f: number) => void;
  markDirty: () => void;
  close: () => void;
}

function init() {
  teardown?.();
  teardown = null;

  const root = document.querySelector<HTMLElement>('[data-scroll-intro]');
  if (!root) return;
  const stage = root.querySelector<HTMLElement>('.intro-stage')!;
  const canvasG = root.querySelector<HTMLCanvasElement>('[data-intro-canvas]')!;
  const lift = root.querySelector<HTMLElement>('[data-intro-lift]')!;
  const html = document.documentElement;
  const openerEl = document.querySelector<HTMLElement>('[data-logo-opener]');
  const canvasL = openerEl?.querySelector<HTMLCanvasElement>('canvas') ?? null;
  const openerBg = openerEl?.querySelector<HTMLElement>('.logo-opener-bg') ?? null;
  const caps = [...root.querySelectorAll<HTMLElement>('[data-cap]')].map((el) => ({
    el,
    from: parseFloat(el.dataset.from || '0'),
    to: parseFloat(el.dataset.to || '1'),
  }));
  const cueEl = root.querySelector<HTMLElement>('[data-intro-cue]')!;
  const railEl = root.querySelector<HTMLElement>('[data-intro-rail]')!;
  const loadEl = root.querySelector<HTMLElement>('[data-intro-load]')!;
  const skipEl = root.querySelector<HTMLElement>('[data-intro-skip]')!;

  if (reduced() || saveData() || !canvasG.getContext || !('createImageBitmap' in window)) {
    root.classList.add('is-static');
    html.classList.remove('opener-pending');
    if (openerEl) openerEl.hidden = true;
    return;
  }
  root.classList.remove('is-static');

  const phone = matchMedia('(max-width: 767px)').matches;
  const k = phone ? 'M' : 'D';
  const base = (phone ? root.dataset.baseM : root.dataset.baseD)!;
  const ext = root.dataset.ext || 'webp';
  const G = parseInt(root.dataset[`g${k}`]!, 10); // garage frames
  const L = parseInt(root.dataset[`l${k}`]!, 10); // logo frames
  // The opener plays on a full page load of the home page (not on client-side trips back to it).
  const willOpen = !!(openerEl && canvasL && !openerPlayed && html.classList.contains('opener-pending') && !location.hash);
  if (!willOpen) {
    html.classList.remove('opener-pending');
    if (openerEl) openerEl.hidden = true;
  }

  let dead = false;
  const abort = new AbortController();
  let fetched = 0;
  const frameName = (i: number) => `${String(i + 1).padStart(4, '0')}.${ext}`;

  /* ---------- A track = one clip: its blobs, a window of decoded bitmaps, and its canvas ---------- */
  function makeTrack(opts: {
    n: number;
    id: string;
    canvas: HTMLCanvasElement;
    ahead: number;
    behind: number;
    maxW: number;
    fit: () => Fit;
    fill?: string;
    zoom?: number; // <1 draws the frame smaller than the canvas
    onFirstDraw?: () => void;
  }): Track {
    const { n, canvas, ahead, behind, maxW } = opts;
    const ctx = canvas.getContext('2d', { alpha: false })!;
    const blobs: Array<Blob | undefined> = new Array(n);
    const bitmaps = new Map<number, ImageBitmap>();
    const decoding = new Set<number>();
    let cw = 2;
    let ch = 2;
    let lastI = -1;
    let lastA = -1;
    let dirty = true;
    let firstDrawn = false;
    const url = (i: number) => `${base}${opts.id}/${frameName(i)}`;

    const want = (i: number) => {
      if (i < 0 || i >= n || bitmaps.has(i) || decoding.has(i) || !blobs[i]) return;
      decoding.add(i);
      createImageBitmap(blobs[i]!)
        .then((bm) => {
          decoding.delete(i);
          if (dead) return bm.close();
          bitmaps.set(i, bm);
          dirty = true;
        })
        .catch(() => decoding.delete(i));
    };
    const nearest = (i: number): ImageBitmap | undefined => {
      const exact = bitmaps.get(i);
      if (exact) return exact;
      for (let d = 1; d <= 14; d++) {
        const b = bitmaps.get(i - d) ?? bitmaps.get(i + d);
        if (b) return b;
      }
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      cw = Math.max(2, Math.min(Math.round(r.width * dpr), maxW));
      ch = Math.max(2, Math.round((r.height * cw) / Math.max(1, r.width)));
      canvas.width = cw;
      canvas.height = ch;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'medium';
      dirty = true;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const paint = (bm: ImageBitmap, alpha: number) => {
      const fit = opts.fit();
      const s = (fit === 'cover' ? Math.max(cw / bm.width, ch / bm.height) : Math.min(cw / bm.width, ch / bm.height)) * (opts.zoom ?? 1);
      const w = bm.width * s;
      const h = bm.height * s;
      ctx.globalAlpha = alpha;
      ctx.drawImage(bm, (cw - w) / 2, (ch - h) / 2, w, h);
    };

    return {
      n,
      id: opts.id,
      blobs,
      url,
      decoded: (i) => bitmaps.has(i),
      manage(center, dir) {
        const lo = center - (dir < 0 ? ahead : behind);
        const hi = center + (dir < 0 ? behind : ahead);
        // nearest first, so a sudden jump fills in around the target before the edges
        for (let d = 0; d <= ahead && decoding.size < 3; d++) {
          for (const i of [center + d, center - d]) if (i >= lo && i <= hi) want(i);
        }
        for (const [i, bm] of bitmaps) {
          if (i < lo - 6 || i > hi + 6) {
            bm.close();
            bitmaps.delete(i);
          }
        }
      },
      release() {
        if (!bitmaps.size) return;
        bitmaps.forEach((b) => b.close());
        bitmaps.clear();
        lastI = -1;
        dirty = true;
      },
      markDirty() {
        dirty = true;
      },
      render(f) {
        let i0 = Math.floor(f);
        let a = f - i0;
        if (i0 >= n - 1) (i0 = n - 1, (a = 0));
        // near a whole frame, skip the blend: same look, half the drawing
        if (a > 0.94 && i0 < n - 1) (i0++, (a = 0));
        else if (a < 0.06) a = 0;
        if (!dirty && i0 === lastI && Math.abs(a - lastA) <= 0.01) return;
        const A = nearest(i0);
        if (!A) return;
        const B = a > 0.015 && i0 + 1 < n ? bitmaps.get(i0 + 1) : undefined;
        if (opts.fill) {
          ctx.globalAlpha = 1;
          ctx.fillStyle = opts.fill;
          ctx.fillRect(0, 0, cw, ch);
        }
        paint(A, 1);
        if (B) paint(B, a);
        ctx.globalAlpha = 1;
        // If we had to borrow a neighbour, keep trying until the exact frame has been decoded.
        dirty = !bitmaps.has(i0) || (a > 0.015 && i0 + 1 < n && !B);
        lastI = i0;
        lastA = a;
        if (!firstDrawn) {
          firstDrawn = true;
          opts.onFirstDraw?.();
        }
      },
      close() {
        ro.disconnect();
        bitmaps.forEach((b) => b.close());
        bitmaps.clear();
      },
    };
  }

  const garage = makeTrack({
    n: G, id: 'g', canvas: canvasG, ahead: 20, behind: 8, maxW: 1280, fit: () => 'cover',
    onFirstDraw: () => root.classList.add('is-ready'),
  });
  // The logo is always fitted whole (never cropped) on a cream fill that matches its background.
  const logo = willOpen
    ? makeTrack({ n: L, id: 'l', canvas: canvasL!, ahead: 10, behind: 4, maxW: 1920, fit: () => 'contain', fill: CREAM, zoom: phone ? 0.9 : 0.74 })
    : null;
  const tracks = [garage, ...(logo ? [logo] : [])];

  /* ---------- Download ---------- */
  async function load(tr: Track, i: number) {
    const url = tr.url(i);
    try {
      let b = blobCache.get(url);
      if (!b) {
        const res = await fetch(url, { signal: abort.signal });
        if (!res.ok) throw new Error(String(res.status));
        b = await res.blob();
        blobCache.set(url, b);
      }
      tr.blobs[i] = b;
      tr.markDirty();
    } catch {
      /* a missing frame is bridged by its neighbours */
    }
  }
  async function runJobs(list: Array<[Track, number]>, count: number, tick?: () => void) {
    let next = 0;
    const w = async () => {
      while (!dead && next < list.length) {
        const [tr, i] = list[next++];
        await load(tr, i);
        tick?.();
      }
    };
    await Promise.all(Array.from({ length: count }, w));
  }

  // Garage frames: coarse-to-fine so any scroll position has a nearby frame early.
  const jobs: Array<[Track, number]> = [];
  const queued = new Set<number>();
  for (const stride of [16, 8, 4, 2, 1]) {
    for (let i = 0; i < G; i += stride) if (!queued.has(i)) (queued.add(i), jobs.push([garage, i]));
    if (stride === 16 && !queued.has(G - 1)) (queued.add(G - 1), jobs.push([garage, G - 1]));
  }
  const totalJobs = jobs.length;
  const setLoad = () => {
    loadEl.style.setProperty('--load', String(fetched / totalJobs));
    if (fetched >= totalJobs) loadEl.setAttribute('data-done', '');
  };
  setLoad();

  // Start downloading only once the page itself has loaded and the browser is idle (keeps the
  // first paint clean) - or immediately if the visitor scrolls first. With the opener, it starts
  // as soon as the logo animation is ready to play.
  let started = false;
  const begin = () => {
    if (started || dead) return;
    started = true;
    removeEventListener('scroll', begin);
    void runJobs(jobs, 4, () => (fetched++, setLoad()));
  };
  const whenIdle = () => ('requestIdleCallback' in window ? requestIdleCallback(begin, { timeout: 2500 }) : void setTimeout(begin, 600));
  if (!willOpen) {
    if (document.readyState === 'complete') whenIdle();
    else addEventListener('load', whenIdle, { once: true });
    addEventListener('scroll', begin, { passive: true, once: true });
  }

  /* ---------- Logo opener ---------- */
  // Bounding box (0..1) of the non-cream "ink" of an image/canvas.
  function inkBox(src: CanvasImageSource, sw: number, sh: number) {
    const W = 256;
    const H = Math.max(1, Math.round((W * sh) / Math.max(1, sw)));
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const x = c.getContext('2d', { willReadFrequently: true });
    if (!x) return null;
    x.drawImage(src, 0, 0, W, H);
    let d: Uint8ClampedArray;
    try {
      d = x.getImageData(0, 0, W, H).data;
    } catch {
      return null;
    }
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) {
      for (let xx = 0; xx < W; xx++) {
        const o = (y * W + xx) * 4;
        if (d[o + 3] > 40 && Math.abs(d[o] - 243) + Math.abs(d[o + 1] - 240) + Math.abs(d[o + 2] - 227) > 60) {
          if (xx < x0) x0 = xx;
          if (xx > x1) x1 = xx;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < 0) return null;
    return { x: x0 / W, y: y0 / H, w: (x1 - x0 + 1) / W, h: (y1 - y0 + 1) / H };
  }

  const anims: Animation[] = [];
  const finishOpener = () => {
    html.classList.remove('opener-pending', 'opener-active', 'opener-lock');
    if (openerEl) openerEl.hidden = true;
    logo?.close();
  };

  async function playOpener() {
    const lg = logo!;
    const el = openerEl!;
    openerPlayed = true;
    html.classList.add('opener-lock', 'opener-active');
    scrollTo(0, 0);
    el.classList.add('is-running');

    // 1. get the frames (give up waiting after 5 s and play with what we have)
    await Promise.race([runJobs(Array.from({ length: L }, (_, i) => [lg, i] as [Track, number]), 6), sleep(5000)]);
    const t0 = performance.now();
    while (!dead && !lg.decoded(0) && performance.now() - t0 < 2000) {
      lg.manage(0, 1);
      await nextFrame();
    }
    if (dead) return;
    if (!lg.decoded(0)) return finishOpener(); // nothing to show: skip straight to the page
    begin();

    // 2. play the animation in real time
    const start = performance.now();
    for (;;) {
      const now = await nextFrame();
      if (dead) return;
      const f = clamp((now - start) / OPENER_MS) * (L - 1);
      lg.manage(Math.floor(f), 1);
      lg.render(f);
      if (f >= L - 1) break;
    }
    // make sure the final frame is really on screen, then hold on it for a beat
    for (let n = 0; n < 30 && !lg.decoded(L - 1); n++) {
      lg.manage(L - 1, 1);
      lg.render(L - 1);
      await nextFrame();
    }
    lg.render(L - 1);
    await sleep(450);
    if (dead) return;

    // 3. shrink the logo into the header logo
    const cv = canvasL!;
    const vw = innerWidth;
    const vh = innerHeight;
    const from = inkBox(cv, cv.width, cv.height);
    const hImg = document.querySelector<HTMLImageElement>('#site-header a[aria-label] img');
    const hr = hImg?.getBoundingClientRect();
    if (!from || !hImg || !hr || hr.width < 4) {
      // can't work out where to fly: simple fade
      anims.push(el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, easing: 'ease', fill: 'forwards' }));
      html.classList.remove('opener-active');
      await sleep(600);
      return finishOpener();
    }
    const hInk = hImg.complete && hImg.naturalWidth ? inkBox(hImg, hImg.naturalWidth, hImg.naturalHeight) : null;
    const tx0 = hr.left + (hInk ? hInk.x : 0) * hr.width;
    const ty0 = hr.top + (hInk ? hInk.y : 0) * hr.height;
    const tw = (hInk ? hInk.w : 1) * hr.width;
    const th = (hInk ? hInk.h : 1) * hr.height;
    const bx = from.x * vw, by = from.y * vh, bw = from.w * vw, bh = from.h * vh;
    const s = Math.min(tw / bw, th / bh);
    const px = (tx0 + tw / 2) - (bx + bw / 2) * s;
    const py = (ty0 + th / 2) - (by + bh / 2) * s;
    // crop the canvas to the logo (plus a little margin) so the cream edges do not travel with it
    const pad = Math.max(bw, bh) * 0.02;
    const top = Math.max(0, by - pad), left = Math.max(0, bx - pad);
    const right = Math.max(0, vw - (bx + bw + pad)), bottom = Math.max(0, vh - (by + bh + pad));
    const ease = 'cubic-bezier(0.7, 0, 0.2, 1)';
    const D = 1100;
    anims.push(
      cv.animate(
        [
          { transform: 'translate(0px, 0px) scale(1)', clipPath: 'inset(0px 0px 0px 0px)', opacity: 1 },
          { transform: `translate(${px}px, ${py}px) scale(${s})`, clipPath: `inset(${top}px ${right}px ${bottom}px ${left}px)`, opacity: 1, offset: 0.82 },
          { transform: `translate(${px}px, ${py}px) scale(${s})`, clipPath: `inset(${top}px ${right}px ${bottom}px ${left}px)`, opacity: 0 },
        ],
        { duration: D, easing: ease, fill: 'forwards' },
      ),
      openerBg!.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, delay: 250, easing: 'ease', fill: 'forwards' }),
    );
    await sleep(420);
    html.classList.remove('opener-active'); // header + call bar fade in
    await sleep(D - 420);
    finishOpener();
  }
  if (willOpen) void playOpener();

  /* ---------- Scroll -> progress -> pixels ---------- */
  const progressNow = () => {
    const total = root.offsetHeight - stage.offsetHeight;
    return total > 0 ? clamp(-root.getBoundingClientRect().top / total) : 0;
  };
  let target = progressNow();
  let cur = target;
  let prevT = 0;
  let dir = 1;
  let lastT = performance.now();
  let raf = 0;
  let visible = true;
  let introActive = false;

  function apply(p: number) {
    const v = clamp((p - VIDEO_START) / (VIDEO_END - VIDEO_START));
    const t = v * (G - 1); // garage frame
    if (Math.abs(t - prevT) > 0.01) dir = Math.sign(t - prevT);
    prevT = t;
    garage.manage(Math.floor(t), dir);
    garage.render(t);

    // slow push-in while the camera moves
    canvasG.style.transform = `scale(${(1 + 0.07 * smooth(clamp(t / (G - 1)))).toFixed(4)})`;

    for (const c of caps) {
      const span = c.to - c.from;
      const tt = (p - c.from) / span;
      const edge = 0.2;
      const o = tt < 0 || tt > 1 ? 0 : smooth(clamp(tt / edge)) * smooth(clamp((1 - tt) / edge));
      const y = tt < 0.5 ? (1 - smooth(clamp(tt / edge))) * 28 : -(1 - smooth(clamp((1 - tt) / edge))) * 18;
      c.el.style.opacity = o.toFixed(3);
      c.el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    }

    // the scene rolls up like a garage door, uncovering the navy hero
    const e = smooth(clamp((p - LIFT_START) / (LIFT_END - LIFT_START)));
    lift.style.transform = e > 0 ? `translate3d(0, ${(-e * 100).toFixed(3)}%, 0)` : '';
    stage.style.visibility = e >= 1 ? 'hidden' : '';
    lift.style.setProperty('--glow', (Math.min(1, e * 8) * (1 - clamp((e - 0.9) / 0.1))).toFixed(3));

    const early = 1 - smooth(clamp(p / 0.05));
    cueEl.style.opacity = early.toFixed(3);
    const skipO = 1 - smooth(clamp((p - 0.87) / 0.04));
    skipEl.style.opacity = skipO.toFixed(3);
    skipEl.style.pointerEvents = skipO < 0.4 ? 'none' : '';
    railEl.style.transform = `scaleY(${clamp(p).toFixed(4)})`;
    railEl.parentElement!.style.opacity = (1 - e).toFixed(3);
    const active = p < 0.995;
    if (active !== introActive) document.documentElement.classList.toggle('intro-active', (introActive = active));
  }

  function tick(now: number) {
    raf = 0;
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    target = progressNow();
    const kk = 1 - Math.exp(-dt * EASE);
    cur += (target - cur) * kk;
    if (Math.abs(target - cur) < 0.00004) cur = target;
    apply(cur);
    if (visible) raf = requestAnimationFrame(tick);
  }
  const start = () => {
    if (!raf) {
      lastT = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };

  // Only run while the intro (or a screen either side of it) is on screen.
  const io = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
    },
    { rootMargin: '100% 0px' },
  );
  io.observe(root);

  const onSkip = (e: Event) => {
    e.preventDefault();
    document.getElementById('home-hero')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  skipEl.addEventListener('click', onSkip);

  apply(cur);
  start();

  teardown = () => {
    dead = true;
    abort.abort();
    cancelAnimationFrame(raf);
    removeEventListener('scroll', begin);
    removeEventListener('load', whenIdle);
    anims.forEach((a) => a.cancel());
    if (openerEl && !openerEl.hidden && !html.classList.contains('opener-pending')) openerEl.hidden = true;
    html.classList.remove('opener-lock', 'opener-active');
    io.disconnect();
    skipEl.removeEventListener('click', onSkip);
    document.documentElement.classList.remove('intro-active');
    tracks.forEach((t) => t.close());
  };
}

document.addEventListener('astro:page-load', init);
document.addEventListener('astro:before-swap', () => {
  teardown?.();
  teardown = null;
});
