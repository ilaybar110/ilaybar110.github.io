// Site-wide progressive enhancements. Re-initialised after every client-side
// navigation (astro:page-load fires on first load too). No dependencies.

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let cleanups: Array<() => void> = [];

function onPage() {
  cleanups.forEach((fn) => fn());
  cleanups = [];
  // Switches off the CSS reveal fail-safe (global.css). Re-added after every swap
  // because the client router replaces <html> attributes.
  document.documentElement.classList.add('reveal-ready');
  initReveal();
  initHeader();
  initMenu();
  initDropdown();
  initTilt();
  initCountUp();
  initFaq();
}

/* Scroll reveal: [data-reveal] gets .is-visible when it enters the viewport. */
function initReveal() {
  const els = document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-visible)');
  if (!('IntersectionObserver' in window) || reduced()) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  );
  els.forEach((el) => io.observe(el));
  cleanups.push(() => io.disconnect());
}

/* Glass header tightens once the page scrolls. */
function initHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;
  let ticking = false;
  const update = () => {
    header.toggleAttribute('data-scrolled', scrollY > 24);
    ticking = false;
  };
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  update();
  addEventListener('scroll', onScroll, { passive: true });
  cleanups.push(() => removeEventListener('scroll', onScroll));
}

/* Mobile menu: toggle, Escape, focus or tap outside the header, and growing to
   the desktop layout (lg) all close it. */
function initMenu() {
  const btn = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const header = document.getElementById('site-header');
  if (!btn || !header) return;
  const isOpen = () => header.hasAttribute('data-menu-open');
  const set = (open: boolean) => {
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    header.toggleAttribute('data-menu-open', open);
  };
  set(false);
  const onClick = () => set(!isOpen());
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && isOpen()) {
      set(false);
      btn.focus();
    }
  };
  // Keyboard focus moved out of the header (e.g. tabbing past the last link).
  const onFocusOut = (e: FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (isOpen() && next && !header.contains(next)) set(false);
  };
  // Tap or click anywhere outside the header.
  const onPointerDown = (e: PointerEvent) => {
    if (isOpen() && !header.contains(e.target as Node)) set(false);
  };
  const desktop = matchMedia('(min-width: 64rem)');
  const onResize = () => {
    if (desktop.matches && isOpen()) set(false);
  };
  btn.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);
  header.addEventListener('focusout', onFocusOut);
  document.addEventListener('pointerdown', onPointerDown);
  desktop.addEventListener('change', onResize);
  cleanups.push(() => {
    btn.removeEventListener('click', onClick);
    document.removeEventListener('keydown', onKey);
    header.removeEventListener('focusout', onFocusOut);
    document.removeEventListener('pointerdown', onPointerDown);
    desktop.removeEventListener('change', onResize);
  });
}

/* Desktop Services dropdown opens on hover/focus (CSS). Escape dismisses it until
   the pointer leaves or focus moves out (WCAG 1.4.13). */
function initDropdown() {
  document.querySelectorAll<HTMLElement>('[data-nav-dropdown]').forEach((dd) => {
    const trigger = dd.querySelector<HTMLElement>(':scope > a');
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !dd.matches(':hover, :focus-within')) return;
      dd.toggleAttribute('data-dismissed', true);
      if (dd.contains(document.activeElement) && document.activeElement !== trigger) trigger?.focus();
    };
    const reset = () => dd.removeAttribute('data-dismissed');
    const onFocusOut = (e: FocusEvent) => {
      if (!dd.contains(e.relatedTarget as Node | null)) reset();
    };
    document.addEventListener('keydown', onKey);
    dd.addEventListener('pointerleave', reset);
    dd.addEventListener('focusout', onFocusOut);
    cleanups.push(() => {
      document.removeEventListener('keydown', onKey);
      dd.removeEventListener('pointerleave', reset);
      dd.removeEventListener('focusout', onFocusOut);
    });
  });
}

/* Pointer-based 3D tilt on cards (fine pointers only, never with reduced motion). */
function initTilt() {
  if (reduced() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
    let raf = 0;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--ry', `${(x * 7).toFixed(2)}deg`);
        el.style.setProperty('--rx', `${(-y * 7).toFixed(2)}deg`);
        el.style.setProperty('--mx', `${((x + 0.5) * 100).toFixed(1)}%`);
        el.style.setProperty('--my', `${((y + 0.5) * 100).toFixed(1)}%`);
      });
    };
    const leave = () => {
      cancelAnimationFrame(raf);
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    cleanups.push(() => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    });
  });
}

/* Count-up numbers: <span data-count="30">30</span>. Final value is in the HTML. */
function initCountUp() {
  const els = document.querySelectorAll<HTMLElement>('[data-count]');
  if (!els.length || reduced() || !('IntersectionObserver' in window)) return;
  const run = (el: HTMLElement) => {
    const to = Number(el.dataset.count);
    const dur = 1400;
    const start = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = String(Math.round(to * eased));
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = '0';
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          run(e.target as HTMLElement);
          io.unobserve(e.target);
        }
      }
    },
    { threshold: 0.6 },
  );
  els.forEach((el) => io.observe(el));
  cleanups.push(() => io.disconnect());
}

/* FAQ accordion: animate open/close height where CSS ::details-content
   interpolation isn't supported. Native <details> keeps keyboard support. */
function initFaq() {
  if (reduced() || CSS.supports('interpolate-size', 'allow-keywords')) return;
  document.querySelectorAll<HTMLDetailsElement>('details[data-faq]').forEach((d) => {
    const summary = d.querySelector('summary');
    const body = d.querySelector<HTMLElement>('[data-faq-body]');
    if (!summary || !body) return;
    const onClick = (e: MouseEvent) => {
      e.preventDefault();
      if (d.dataset.animating) return;
      d.dataset.animating = '1';
      const opening = !d.open;
      if (opening) d.open = true;
      const h = body.scrollHeight;
      const anim = body.animate(
        opening
          ? [{ height: '0px', opacity: 0 }, { height: `${h}px`, opacity: 1 }]
          : [{ height: `${h}px`, opacity: 1 }, { height: '0px', opacity: 0 }],
        { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' },
      );
      body.style.overflow = 'hidden';
      anim.onfinish = () => {
        if (!opening) d.open = false;
        body.style.overflow = '';
        delete d.dataset.animating;
      };
    };
    summary.addEventListener('click', onClick);
    cleanups.push(() => summary.removeEventListener('click', onClick));
  });
}

document.addEventListener('astro:page-load', onPage);
