// Scroll-scrubbed video intro for the home page (see components/ScrollIntro.astro).
//
// One continuous timeline driven by the scroll position:
//   1. the garage-door clip (frames 0..G-1): the door rolls up and the camera pushes inside,
//   2. a crossfade (X frames) from the dim interior into the cream logo animation,
//   3. the logo animation (frames 0..L-1) building "DR Garage",
//   4. a hold on the finished logo, then the whole scene rolls up like a door, revealing the hero.
//
// How it stays smooth and sharp:
//  * Scroll position -> target progress; the shown progress eases toward it (time-based, so it
//    feels the same at 60 and 120 Hz) instead of jumping with every wheel tick.
//  * Between two source frames we cross-blend, so the motion is continuous rather than 24 steps/s.
//  * Each clip has its own canvas; the garage -> logo dissolve is a plain CSS opacity change, so the
//    GPU does the blend.
//  * Frames are downloaded as small WebP blobs (coarse-to-fine, so scrubbing works while loading)
//    but only a window around the current frame is decoded to ImageBitmaps off the main thread;
//    the rest is released. That keeps memory around 100-150 MB instead of ~1 GB.
//  * Everything pauses when the intro is off screen.

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

// Where things happen along the section's scroll (0 = top, 1 = unpinned).
const VIDEO_START = 0.015; // hold the first frame for a beat
const VIDEO_END = 0.86; // finished logo reached here...
const LIFT_START = 0.9; // ...hold it, then roll the scene up
const LIFT_END = 0.99;
const EASE = 9; // higher = snappier follow
const CREAM = '#f3f0e3'; // the logo clip's background colour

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
  const canvasL = root.querySelector<HTMLCanvasElement>('[data-intro-canvas-logo]')!;
  const lift = root.querySelector<HTMLElement>('[data-intro-lift]')!;
  const cream = root.querySelector<HTMLElement>('[data-intro-cream]')!;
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
    return;
  }
  root.classList.remove('is-static');

  const phone = matchMedia('(max-width: 767px)').matches;
  const k = phone ? 'M' : 'D';
  const base = (phone ? root.dataset.baseM : root.dataset.baseD)!;
  const ext = root.dataset.ext || 'webp';
  const G = parseInt(root.dataset[`g${k}`]!, 10); // garage frames
  const L = parseInt(root.dataset[`l${k}`]!, 10); // logo frames
  const X = parseInt(root.dataset[`x${k}`]!, 10); // frames of crossfade overlap
  const T = G + L - X; // length of the whole timeline, in frames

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
      const s = fit === 'cover' ? Math.max(cw / bm.width, ch / bm.height) : Math.min(cw / bm.width, ch / bm.height);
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
  // The logo is always fitted whole (never cropped) on a cream fill that matches its background,
  // so it keeps clear of the header and works on any screen shape.
  const logo = makeTrack({
    n: L, id: 'l', canvas: canvasL, ahead: 10, behind: 4, maxW: 1920,
    fit: () => 'contain', fill: CREAM,
  });
  const tracks = [garage, logo];

  /* ---------- Download: coarse-to-fine so any scroll position has a nearby frame early ---------- */
  const jobs: Array<[Track, number]> = [];
  const queued = new Set<string>();
  const enqueue = (tr: Track, i: number) => {
    const key = `${tr.id}${i}`;
    if (!queued.has(key)) (queued.add(key), jobs.push([tr, i]));
  };
  for (const stride of [16, 8, 4, 2, 1]) {
    for (const tr of tracks) {
      for (let i = 0; i < tr.n; i += stride) enqueue(tr, i);
      if (stride === 16) enqueue(tr, tr.n - 1);
    }
  }
  const totalJobs = jobs.length;
  let next = 0;
  const setLoad = () => {
    loadEl.style.setProperty('--load', String(fetched / totalJobs));
    if (fetched >= totalJobs) loadEl.setAttribute('data-done', '');
  };
  async function worker() {
    while (!dead && next < jobs.length) {
      const [tr, i] = jobs[next++];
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
        if (dead) return;
      }
      fetched++;
      setLoad();
    }
  }
  setLoad();

  // Start downloading only once the page itself has loaded and the browser is idle (keeps the
  // first paint and Lighthouse-style metrics clean) - or immediately if the visitor scrolls first.
  let started = false;
  const begin = () => {
    if (started || dead) return;
    started = true;
    removeEventListener('scroll', begin);
    for (let w = 0; w < 4; w++) void worker();
  };
  const whenIdle = () => ('requestIdleCallback' in window ? requestIdleCallback(begin, { timeout: 2500 }) : void setTimeout(begin, 600));
  if (document.readyState === 'complete') whenIdle();
  else addEventListener('load', whenIdle, { once: true });
  addEventListener('scroll', begin, { passive: true, once: true });

  const onResizeFit = () => logo.markDirty();
  addEventListener('resize', onResizeFit);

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
    const t = v * (T - 1); // position on the timeline, in frames
    if (Math.abs(t - prevT) > 0.01) dir = Math.sign(t - prevT);
    prevT = t;
    const gf = Math.min(t, G - 1); // garage frame
    const lf = t - (G - X); // logo frame (negative until the logo starts to fade in)
    const alphaL = lf <= 0 ? 0 : smooth(clamp(lf / Math.max(1, X - 1)));

    // garage layer: only while it is (at least partly) visible
    if (alphaL < 1) {
      garage.manage(Math.floor(gf), dir);
      garage.render(gf);
      canvasG.style.visibility = '';
    } else {
      garage.release();
      canvasG.style.visibility = 'hidden';
    }
    // logo layer: prepare a little before it appears, and release when far from it
    if (lf > -30) {
      logo.manage(clamp(Math.floor(lf), 0, L - 1), dir);
      if (lf > -1) logo.render(clamp(lf, 0, L - 1));
    } else logo.release();
    canvasL.style.opacity = alphaL.toFixed(3);
    cream.style.opacity = alphaL.toFixed(3);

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

    // the finished logo scene rolls up like a garage door, uncovering the navy hero
    const e = smooth(clamp((p - LIFT_START) / (LIFT_END - LIFT_START)));
    lift.style.transform = e > 0 ? `translate3d(0, ${(-e * 100).toFixed(3)}%, 0)` : '';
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
    removeEventListener('resize', onResizeFit);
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
