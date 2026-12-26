/* Twelve bands share one screen. Scroll decides which one gets the room; the rest are
   squeezed until their titles read as stripes. One spring drives the lot. */
(() => {
'use strict';
const { sin, abs, min, max, exp, floor, round, PI, ceil } = Math;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const root = document.documentElement, track = document.getElementById('track'), stack = document.getElementById('stack'), mug = document.getElementById('mug');
const calm = matchMedia('(prefers-reduced-motion: reduce)'), F = 200;
const bands = [...document.querySelectorAll('.band')].map((el, i) => ({ el, i, d: el.querySelector('.d'), t: el.dataset.t, L: [], hot: 0, o: 0 }));
const n = bands.length;
let W = 0, V = 0, pad = 0, step = 1, cap = 1, running = false, raf = 0, last = 0, T = 0, pos = 0, vel = 0, intro = 0, odd = false;
const ptr = { x: 0, y: 0, on: false };

/* Titles live on one canvas: redrawn from outlines each frame, so they stay sharp however hard they are squashed. */
const type = document.createElement('canvas'), g = type.getContext('2d', { alpha: false }); type.id = 'type'; type.setAttribute('aria-hidden', 'true'); stack.prepend(type);
let k2 = 1;
const setFont = () => { g.font = `900 ${F}px Anybody, "Arial Black", sans-serif`; };
function measure() {
  setFont(); cap = g.measureText('H').actualBoundingBoxAscent;
  bands.forEach(b => { b.L = [...b.t].map(ch => ({ ch, w: ch === ' ' ? F * .28 : g.measureText(ch).width })); });
}
/* returns false when some band's text can't fit on this screen, in which case the page stays a normal document */
function layout() {
  W = stack.clientWidth; V = stack.clientHeight; pad = parseFloat(getComputedStyle(bands[0].d).left); step = V * .62;
  const th = V * (W < 761 ? .13 : .27);
  for (const b of bands) {
    const need = b.d.offsetHeight + th + pad * 1.7; b.th = th;
    if (need > V * .88) return false;
    b.H = max(need, V * (W < 761 ? .4 : .5));
  }
  track.style.height = (n - 1) * step + V + 'px';
  k2 = min(devicePixelRatio || 1, 2); type.width = round(W * k2); type.height = round(V * k2); setFont();
  const r = mug.getBoundingClientRect(), k = min(devicePixelRatio || 1, 2); mug.width = round(r.width * k); mug.height = round(r.height * k);
  return true;
}
const top0 = () => track.offsetTop - parseFloat(getComputedStyle(root).getPropertyValue('--bar'));
const toBand = (i, behavior = 'smooth') => scrollTo({ top: top0() + i * step, behavior });

/* portrait, one ink, its rows sliding like a badly tuned set */
let P = null;
function face(o) {
  if (!P) { if (!window.PORTRAIT) return; P = new Int16Array(Uint8Array.from(atob(window.PORTRAIT), c => c.charCodeAt(0)).buffer); }
  const g = mug.getContext('2d'), w = mug.width, h = mug.height, S = min(h / 2, w / 1.84), cx = w / 2, cy = h * .5;
  g.clearRect(0, 0, w, h); g.fillStyle = '#000'; g.beginPath();
  const shake = .006 + min(.5, abs(vel) * .22) + (1 - o) * .5, R = mug.getBoundingClientRect(), my = ptr.on ? ((ptr.y - R.top) / R.height * h - cy) / S : 9, mx = ptr.on ? clamp((ptr.x - R.left - R.width / 2) / R.width, -1, 1) : 0;
  for (let i = 0; i < P.length; i += 4) {
    let x = P[i] / 16000; const y = P[i + 1] / 16000, row = floor(y * 26);
    x += sin(row * 2.4 + T * 1.7) * shake + mx * .22 * exp(-(((y - my) / .16) ** 2));
    const r = P[i + 2] / 1e5 * S * 1.02, X = cx + x * S, Y = cy + y * S; g.moveTo(X + r, Y); g.arc(X, Y, r, 0, 6.2832);
  }
  g.fill();
}

function frame(ms) {
  if (!running) return;
  raf = requestAnimationFrame(frame);
  const dt = clamp((ms - last) / 1000, .001, .1), q = ceil(dt / .012), h = dt / q; last = ms; T += dt;
  // scroll rests on each band for a moment instead of sliding straight through
  const s = clamp((scrollY - top0()) / step, 0, n - 1), a = round(s), e = (s - a) * 2, goal = a + Math.sign(e) * abs(e) ** 2.4 / 2;
  for (let k = 0; k < q; k++) { vel += ((goal - pos) * 110 - vel * 15) * h; pos += vel * h; }
  intro += (1 - intro) * (1 - exp(-dt * 3.2));

  let open = 0, sum = 0;
  bands.forEach(b => {
    const d = abs(b.i - pos); b.o = ease(clamp(1 - d)) * ease(clamp(intro * 1.15 - .1)); open += b.o * b.H;
    b.hot += ((ptr.on && b.over && b.o < .3 ? 1 : 0) - b.hot) * (1 - exp(-dt * 12));
    b.f = (1 / (.55 + max(d, .9) * .5)) * (1 + b.hot * 1.5); sum += b.f;
  });
  const rest = max(V - open, n * 2); let y = 0;
  const lean = clamp(vel * .05, -.32, .32);
  bands.forEach((b, bi) => {
    const hh = b.o * b.H + rest * b.f / sum, y0 = y; y += hh;
    const p0 = round(y0 * k2), ink = bi % 2 ? '#fff' : '#000';
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = bi % 2 ? '#000' : '#fff'; g.fillRect(0, p0, type.width, type.height - p0); g.fillStyle = ink;
    b.el.style.transform = `translateY(${y0.toFixed(2)}px)`; b.el.style.height = (hh + 1).toFixed(2) + 'px';
    b.over = ptr.on && ptr.y - stack.offsetTopNow >= y0 && ptr.y - stack.offsetTopNow < y;
    const gap = lerp(min(4, hh * .12), pad * .55, b.o), tall = max(1, lerp(hh - gap * 2, b.th - gap, b.o)), sy = tall / cap;
    // every letter swells and shrinks; the row always fills the width exactly
    let tot = 0; const A = lerp(.62, .2, b.o), inner = W - pad * 2;
    b.L.forEach((l, i) => {
      const u = (i + .5) / b.L.length; let m = 1 + A * sin(T * .9 + i * .85 - bi * .7 + pos * 1.6);
      if (b.over) m += 1.5 * exp(-((((ptr.x - pad) / inner - u) / .13) ** 2));
      l.m = lerp(l.m || 1, m, 1 - exp(-dt * 10)); tot += l.w * l.m;
    });
    let x = pad; const k = inner / tot;
    b.L.forEach(l => { const w = l.w * l.m * k, sx = w / l.w, c = -lean * sy;
      g.setTransform(sx * k2, 0, c * k2, sy * k2, (x + c * cap / 2) * k2, p0 + (gap + tall) * k2); if (l.ch !== ' ') g.fillText(l.ch, 0, 0); x += w; });
    const seen = clamp((b.o - .62) / .33); b.d.style.opacity = seen.toFixed(3); b.d.style.transform = `translateY(${(b.th + pad * .7 + (1 - seen) * 40).toFixed(1)}px)`;
    const isOpen = b.o > .6; if (isOpen !== b.was) { b.was = isOpen; b.el.classList.toggle('open', isOpen); }
  });
  if (bands[0].o > .3 && (odd = !odd)) face(bands[0].o);
}

function start() {
  cancelAnimationFrame(raf); running = false; root.classList.remove('run'); track.style.height = '';
  if (calm.matches) return plain();
  root.classList.add('run'); measure();
  if (!layout()) return plain();
  stack.offsetTopNow = parseFloat(getComputedStyle(root).getPropertyValue('--bar'));
  running = true; last = performance.now(); frame(last);   // draw now, so a resize never shows an empty stage
}
function plain() {
  root.classList.remove('run'); track.style.height = '';
  bands.forEach(b => { b.was = undefined; b.el.removeAttribute('style'); b.d.removeAttribute('style'); });
}

addEventListener('pointermove', e => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = e.pointerType === 'mouse'; }, { passive: true });
root.addEventListener('pointerleave', () => { ptr.on = false; });
bands.forEach(b => {
  b.el.addEventListener('click', e => { if (running && b.o < .6 && !e.target.closest('a')) toBand(b.i); });
  b.d.addEventListener('focusin', () => { if (running && b.o < .6) setTimeout(() => toBand(b.i, 'instant')); });   // after the browser's own focus scroll
});
let rw = innerWidth, rh = innerHeight, rt;
addEventListener('resize', () => { if (innerWidth === rw && abs(innerHeight - rh) < 120) return; rw = innerWidth; rh = innerHeight; clearTimeout(rt); rt = setTimeout(start, 120); });
calm.addEventListener('change', start);
addEventListener('beforeprint', () => { running = false; plain(); }); addEventListener('afterprint', start);

const fonts = Promise.all([document.fonts.load('900 200px Anybody'), document.fonts.load('450 16px "Schibsted Grotesk"')]);
let begun = false; const go = () => { if (!begun) { begun = true; start(); } };
Promise.race([fonts, new Promise(r => setTimeout(r, 1800))]).then(go, go);
fonts.then(() => { if (begun && running) { measure(); if (!layout()) plain(), running = false; } }).catch(() => {});
})();
