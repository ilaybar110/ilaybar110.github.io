// Scroll-scrubbed video intro for the home page (see components/ScrollIntro.astro).
//
// How it stays smooth and sharp:
//  * Scroll position -> target progress; the shown progress eases toward it (time-based, so it
//    feels the same at 60 and 120 Hz) instead of jumping with every wheel tick.
//  * Between two source frames we cross-blend, so the motion is continuous rather than 24 steps/s.
//  * Frames are downloaded as small WebP blobs (coarse-to-fine, so scrubbing works while loading)
//    but only a window around the current frame is decoded to ImageBitmaps off the main thread;
//    the rest is released. That keeps memory ~100 MB instead of ~700 MB.
//  * Everything pauses when the intro is off screen.

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

// Where things happen along the section's scroll (0 = top, 1 = unpinned).
const VIDEO_START = 0.015; // hold the first frame for a beat
const VIDEO_END = 0.9; // last frame reached here...
const FADE_START = 0.9; // ...then dissolve into the hero's navy
const FADE_END = 0.985;
const AHEAD = 20; // frames kept decoded in the direction of travel
const BEHIND = 8;
const EASE = 9; // higher = snappier follow

// Compressed frames survive client-side page changes (back to Home needs no re-download).
const blobCache = new Map<string, Blob>();
let teardown: (() => void) | null = null;

const saveData = () => {
  const c = (navigator as any).connection;
  return !!c && (c.saveData === true || /(^|-)2g$/.test(c.effectiveType || ''));
};

function init() {
  teardown?.();
  teardown = null;

  const root = document.querySelector<HTMLElement>('[data-scroll-intro]');
  if (!root) return;
  const stage = root.querySelector<HTMLElement>('.intro-stage')!;
  const canvas = root.querySelector<HTMLCanvasElement>('[data-intro-canvas]')!;
  const caps = [...root.querySelectorAll<HTMLElement>('[data-cap]')].map((el) => ({
    el,
    from: parseFloat(el.dataset.from || '0'),
    to: parseFloat(el.dataset.to || '1'),
  }));
  const fadeEl = root.querySelector<HTMLElement>('[data-intro-fade]')!;
  const cueEl = root.querySelector<HTMLElement>('[data-intro-cue]')!;
  const railEl = root.querySelector<HTMLElement>('[data-intro-rail]')!;
  const loadEl = root.querySelector<HTMLElement>('[data-intro-load]')!;
  const skipEl = root.querySelector<HTMLElement>('[data-intro-skip]')!;
  const ctx = canvas.getContext('2d', { alpha: false });

  if (reduced() || saveData() || !ctx || !('createImageBitmap' in window)) {
    root.classList.add('is-static');
    return;
  }
  root.classList.remove('is-static');

  const phone = matchMedia('(max-width: 767px)').matches;
  const base = (phone ? root.dataset.baseM : root.dataset.baseD)!;
  const N = parseInt((phone ? root.dataset.countM : root.dataset.countD)!, 10);
  const ext = root.dataset.ext || 'webp';
  const frameUrl = (i: number) => `${base}${String(i + 1).padStart(4, '0')}.${ext}`;

  let dead = false;
  const abort = new AbortController();
  const blobs: Array<Blob | undefined> = new Array(N);
  const bitmaps = new Map<number, ImageBitmap>();
  const decoding = new Set<number>();
  let fetched = 0;
  let dirty = true;

  /* ---------- Download: coarse-to-fine so any scroll position has a nearby frame early ---------- */
  const order: number[] = [];
  const queued = new Set<number>();
  for (const stride of [16, 8, 4, 2, 1]) {
    for (let i = 0; i < N; i += stride) if (!queued.has(i)) (queued.add(i), order.push(i));
    if (stride === 16 && !queued.has(N - 1)) (queued.add(N - 1), order.push(N - 1));
  }
  let next = 0;
  const setLoad = () => {
    loadEl.style.setProperty('--load', String(fetched / N));
    if (fetched >= N) loadEl.setAttribute('data-done', '');
  };
  async function worker() {
    while (!dead && next < order.length) {
      const i = order[next++];
      const url = frameUrl(i);
      try {
        let b = blobCache.get(url);
        if (!b) {
          const res = await fetch(url, { signal: abort.signal });
          if (!res.ok) throw new Error(String(res.status));
          b = await res.blob();
          blobCache.set(url, b);
        }
        blobs[i] = b;
      } catch {
        if (dead) return;
      }
      fetched++;
      setLoad();
      dirty = true;
    }
  }
  setLoad();

  // Start downloading only once the page itself has loaded and the browser is idle (keeps the
  // first paint and Lighthouse-style metrics clean) - or immediately if the visitor scrolls first.
  let started = false;
  const begin = () => {
    if (started || dead) return;
    started = true;
    removeEventListener("scroll", begin);
    for (let w = 0; w < 4; w++) void worker();
  };
  const whenIdle = () => ("requestIdleCallback" in window ? requestIdleCallback(begin, { timeout: 2500 }) : void setTimeout(begin, 600));
  if (document.readyState === "complete") whenIdle();
  else addEventListener("load", whenIdle, { once: true });
  addEventListener("scroll", begin, { passive: true, once: true });

  /* ---------- Decode window ---------- */
  function wantDecoded(i: number) {
    if (i < 0 || i >= N || bitmaps.has(i) || decoding.has(i) || !blobs[i]) return;
    decoding.add(i);
    createImageBitmap(blobs[i]!)
      .then((bm) => {
        decoding.delete(i);
        if (dead) return bm.close();
        bitmaps.set(i, bm);
        dirty = true;
      })
      .catch(() => decoding.delete(i));
  }
  function manageWindow(center: number, dir: number) {
    const lo = center - (dir < 0 ? AHEAD : BEHIND);
    const hi = center + (dir < 0 ? BEHIND : AHEAD);
    // nearest first, so a sudden jump fills in around the target before the edges
    for (let d = 0; d <= AHEAD && decoding.size < 3; d++) {
      for (const i of [center + d, center - d]) if (i >= lo && i <= hi) wantDecoded(i);
    }
    for (const [i, bm] of bitmaps) {
      if (i < lo - 6 || i > hi + 6) {
        bm.close();
        bitmaps.delete(i);
      }
    }
  }
  const nearest = (i: number): ImageBitmap | undefined => {
    const exact = bitmaps.get(i);
    if (exact) return exact;
    for (let d = 1; d <= 14; d++) {
      const b = bitmaps.get(i - d) ?? bitmaps.get(i + d);
      if (b) return b;
    }
  };

  /* ---------- Canvas ---------- */
  let cw = 0;
  let ch = 0;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    // No point painting more pixels than the footage has (1280 wide): the compositor upscales for free.
    cw = Math.max(2, Math.min(Math.round(r.width * dpr), 1280));
    ch = Math.max(2, Math.round((r.height * cw) / Math.max(1, r.width)));
    canvas.width = cw;
    canvas.height = ch;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "medium";
    dirty = true;
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  const paint = (bm: ImageBitmap, alpha: number) => {
    const s = Math.max(cw / bm.width, ch / bm.height);
    const w = bm.width * s;
    const h = bm.height * s;
    ctx.globalAlpha = alpha;
    ctx.drawImage(bm, (cw - w) / 2, (ch - h) / 2, w, h);
  };

  let lastI = -1;
  let lastA = -1;
  let readyShown = false;
  function render(i0: number, a: number) {
    const A = nearest(i0);
    if (!A) return;
    const B = a > 0.015 && i0 + 1 < N ? bitmaps.get(i0 + 1) : undefined;
    paint(A, 1);
    if (B) paint(B, a);
    ctx.globalAlpha = 1;
    // If we had to borrow a neighbour, keep trying until the exact frame has been decoded.
    dirty = !bitmaps.has(i0) || (a > 0.015 && i0 + 1 < N && !B);
    lastI = i0;
    lastA = a;
    if (!readyShown) {
      readyShown = true;
      root!.classList.add('is-ready');
    }
  }

  /* ---------- Scroll -> progress -> pixels ---------- */
  const progressNow = () => {
    const total = root.offsetHeight - stage.offsetHeight;
    return total > 0 ? clamp(-root.getBoundingClientRect().top / total) : 0;
  };
  let target = progressNow();
  let cur = target;
  let prevI = 0;
  let dir = 1;
  let lastT = performance.now();
  let raf = 0;
  let visible = true;
  let introActive = false;

  function apply(p: number) {
    const v = clamp((p - VIDEO_START) / (VIDEO_END - VIDEO_START));
    const f = v * (N - 1);
    let i0 = Math.floor(f);
    let a = f - i0;
    if (i0 >= N - 1) (i0 = N - 1, (a = 0));
    // near a whole frame, skip the blend: same look, half the drawing
    if (a > 0.94 && i0 < N - 1) (i0++, (a = 0));
    else if (a < 0.06) a = 0;
    if (i0 !== prevI) dir = Math.sign(i0 - prevI) || dir;
    prevI = i0;
    manageWindow(i0, dir);
    if (dirty || i0 !== lastI || Math.abs(a - lastA) > 0.01) render(i0, a);

    // slow push-in across the whole scroll
    canvas.style.transform = `scale(${(1 + 0.07 * smooth(clamp(p / VIDEO_END))).toFixed(4)})`;

    for (const c of caps) {
      const span = c.to - c.from;
      const t = (p - c.from) / span;
      const edge = 0.2;
      const o = t < 0 || t > 1 ? 0 : smooth(clamp(t / edge)) * smooth(clamp((1 - t) / edge));
      const y = t < 0.5 ? (1 - smooth(clamp(t / edge))) * 28 : -(1 - smooth(clamp((1 - t) / edge))) * 18;
      c.el.style.opacity = o.toFixed(3);
      c.el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    }
    const fade = smooth(clamp((p - FADE_START) / (FADE_END - FADE_START)));
    fadeEl.style.opacity = fade.toFixed(3);
    const early = 1 - smooth(clamp(p / 0.05));
    cueEl.style.opacity = early.toFixed(3);
    skipEl.style.opacity = (1 - fade).toFixed(3);
    skipEl.style.pointerEvents = fade > 0.6 ? 'none' : '';
    railEl.style.transform = `scaleY(${clamp(p).toFixed(4)})`;
    railEl.parentElement!.style.opacity = (1 - fade).toFixed(3);
    const active = p < 0.995;
    if (active !== introActive) document.documentElement.classList.toggle("intro-active", (introActive = active));
  }

  function tick(now: number) {
    raf = 0;
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    target = progressNow();
    const k = 1 - Math.exp(-dt * EASE);
    cur += (target - cur) * k;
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
    removeEventListener("scroll", begin);
    removeEventListener("load", whenIdle);
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    skipEl.removeEventListener('click', onSkip);
    document.documentElement.classList.remove("intro-active");
    bitmaps.forEach((b) => b.close());
    bitmaps.clear();
  };
}

document.addEventListener('astro:page-load', init);
document.addEventListener('astro:before-swap', () => {
  teardown?.();
  teardown = null;
});
