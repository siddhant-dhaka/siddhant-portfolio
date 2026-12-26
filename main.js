/* 7,000 dots, one spring each. Every section is a "formation": a function that
   says where dot i belongs right now. Changing section only changes the target,
   so any move can be interrupted halfway and nothing ever restarts. */
(() => {
'use strict';
const N = 7000, TAU = Math.PI * 2;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const { sin, cos, abs, min, max, floor, sqrt, exp, PI } = Math;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let seed = 41;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

/* ---------- small DOM jobs ---------- */
$$('h2').forEach(h => {
  const words = h.textContent.split(' ');
  h.innerHTML = '';
  words.forEach((w, n) => {
    const o = document.createElement('span'), s = document.createElement('span');
    o.className = 'w'; s.textContent = w; s.style.setProperty('--n', n);
    o.append(s); h.append(o, n < words.length - 1 ? ' ' : '');
  });
});
const seen = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
}), { rootMargin: '0px 0px -12% 0px' });
$$('h2:not([data-at])').forEach(h => seen.observe(h));

const copyBtn = $('#copy');
copyBtn.addEventListener('click', async () => {
  const label = $('span', copyBtn), mail = copyBtn.dataset.copy;
  try { await navigator.clipboard.writeText(mail); label.textContent = 'Copied'; }
  catch { label.textContent = mail; }
  setTimeout(() => { label.textContent = 'Copy address'; }, 2400);
});

/* ---------- viewport, pointer ---------- */
const gc = $('#ground'), g2 = gc.getContext('2d'), dc = $('#dots');
let W = 0, H = 0, vh = 0, dpr = 1;
const ptr = { x: -9999, y: -9999, on: false, gx: 0, gy: 0 };
addEventListener('pointermove', e => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = true; }, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { ptr.on = false; });
const letGo = e => { if (e.pointerType !== 'mouse') ptr.on = false; };
addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo);
addEventListener('pointerdown', e => {
  ptr.x = e.clientX; ptr.y = e.clientY;
  if (calm.matches || e.target.closest('a,button,input,label')) return;
  const R = min(W, H) * .42;
  for (let i = 0; i < N; i++) {
    const dx = X[i] - ptr.x, dy = Y[i] - ptr.y, d = sqrt(dx * dx + dy * dy) + 1;
    if (d < R) { const f = (1 - d / R) * (1500 + 1700 * r2[i]); VX[i] += dx / d * f; VY[i] += dy / d * f; }
  }
});

/* ---------- dots ---------- */
const F = () => new Float32Array(N);
const X = F(), Y = F(), VX = F(), VY = F(), R = F(), A = F(), K = F(), at = F(), r1 = F(), r2 = F(), r3 = F();
const sc = new Uint8Array(N), out = new Float32Array(N * 4);
for (let i = 0; i < N; i++) { r1[i] = rnd(); r2[i] = rnd(); r3[i] = rnd(); K[i] = 70 + 90 * r1[i]; }

/* Even halftone points from any drawing. Red pixels become accent dots, alpha becomes dot size. */
function stipple(w, h, n, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = x.strokeStyle = '#00f'; draw(x, w, h);
  const d = x.getImageData(0, 0, w, h).data;
  const walk = (s, keep) => {
    let k = 0, row = 0;
    for (let y = s / 2; y < h; y += s * .866, row++) for (let q = (row & 1) * s / 2 + s / 4; q < w; q += s) {
      const o = (floor(y) * w + floor(q)) * 4;
      if (d[o + 3] > 40) { k++; if (keep) keep.push([(q - w / 2) / (h / 2), (y - h / 2) / (h / 2), s / h * (.42 + .58 * d[o + 3] / 255), d[o] > d[o + 2] ? 1 : 0]); }
    }
    return k;
  };
  let lo = 1, hi = 60;
  for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; walk(m) >= n ? lo = m : hi = m; }
  const p = []; walk(hi, p);                  // just under n: spares double up unseen, instead of leaving holes
  if (!p.length) p.push([0, 0, 0, 0]);
  p.length = min(p.length, n);
  const base = p.length; while (p.length < n) p.push(p[floor(rnd() * base)]);
  p.sort((a, b) => a[0] - b[0]);
  const f = new Float32Array(n * 4); p.forEach((v, i) => f.set(v, i * 4));
  return f;
}
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };

/* portrait */
const FACE = new Int16Array(Uint8Array.from(atob(window.PORTRAIT), c => c.charCodeAt(0)).buffer);

/* parcel: three boxes that start life as one */
const BOX = (() => {
  const S = [[.62, -.44], [.5, .12], [.38, .56]], hy = .5, hz = .46;
  const make = s => {
    const p = [];
    S.forEach(([w, cx], b) => {
      const hx = w / 2;
      const face = (ax, n, u, v) => {
        for (let a = -u + s / 2; a < u; a += s) for (let c = -v + s / 2; c < v; c += s) {
          const q = ax === 0 ? [n * hx, a, c] : ax === 1 ? [a, n * hy, c] : [a, c, n * hz];
          const tape = ax !== 0 && abs(ax === 1 ? q[2] : q[0]) < .055;
          p.push([...q, b, ax, n, tape ? 1 : 0, cx, max(abs(a) / u, abs(c) / v) > .93 ? 1 : 0]);
        }
      };
      for (const n of [-1, 1]) { face(0, n, hy, hz); face(1, n, hx, hz); face(2, n, hx, hy); }
    });
    return p;
  };
  let lo = .01, hi = .2;
  for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; make(m).length >= N ? lo = m : hi = m; }
  const p = make(hi);
  while (p.length < N) p.push(p[floor(rnd() * p.length)]);
  p.sort((a, b) => a[0] + a[7] - b[0] - b[7]);
  const f = new Float32Array(N * 9); p.forEach((v, i) => f.set(v, i * 9)); f.s = hi; return f;
})();

/* film: the four stages of the pipeline, one frame each */
const FN = N / 4;
const FILM = [
  (x, w, h) => { [.62, .8, .7, .45, 0, .75, .66, .8, .3, 0, .7, .55].forEach((l, k) => { if (l) { x.fillStyle = k === 0 ? '#f00' : '#00f'; x.fillRect(w * .12, h * (.13 + k * .063), w * l, h * .03); } }); },
  (x, w, h) => { x.fillStyle = '#f00'; x.beginPath(); x.arc(w * .66, h * .3, w * .16, 0, TAU); x.fill();
    x.fillStyle = 'rgba(0,0,255,.35)'; x.beginPath(); x.moveTo(w * .06, h * .72); x.lineTo(w * .62, h * .42); x.lineTo(w * .94, h * .62); x.lineTo(w * .94, h * .96); x.lineTo(w * .06, h * .96); x.fill();
    x.fillStyle = '#00f'; x.beginPath(); x.moveTo(w * .06, h * .96); x.lineTo(w * .06, h * .66); x.lineTo(w * .3, h * .52); x.lineTo(w * .78, h * .96); x.fill(); },
  (x, w, h) => { for (let k = 0; k < 11; k++) { const a = h * (.04 + .2 * abs(sin(k * 1.9 + .6))); x.fillStyle = k < 5 ? '#f00' : '#00f'; x.fillRect(w * (.12 + k * .07), h * .46 - a, w * .042, a * 2); } x.fillStyle = '#00f'; x.fillRect(w * .2, h * .8, w * .6, h * .022); x.fillRect(w * .3, h * .85, w * .4, h * .022); },
  (x, w, h) => { x.fillStyle = 'rgba(0,0,255,.3)'; x.fillRect(w * .07, h * .045, w * .86, h * .91); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(w * .5, h * .46, w * .3, 0, TAU); x.fill(); x.globalCompositeOperation = 'source-over';
    x.fillStyle = '#f00'; x.beginPath(); x.moveTo(w * .4, h * .36); x.lineTo(w * .4, h * .56); x.lineTo(w * .7, h * .46); x.fill(); x.fillRect(w * .12, h * .89, w * .76, h * .018); }
].map(draw => stipple(450, 800, FN, (x, w, h) => { x.lineWidth = 16; rr(x, 9, 9, w - 18, h - 18, 34); x.stroke(); draw(x, w, h); }));

/* ID card, shared with a small copy of the portrait */
const CARD = stipple(1000, 640, N / 2, (x, w, h) => {
  x.lineWidth = 15; rr(x, 10, 10, w - 20, h - 20, 44); x.stroke();
  x.lineWidth = 8; rr(x, 62, 110, 360, 420, 18); x.stroke();
  x.fillRect(490, 120, 300, 40); x.globalAlpha = .55;
  x.fillRect(490, 205, 420, 22); x.fillRect(490, 255, 360, 22); x.fillRect(490, 305, 400, 22);
  x.globalAlpha = 1; x.strokeStyle = '#f00'; x.lineWidth = 34; x.lineCap = 'round'; x.lineJoin = 'round';
  x.beginPath(); x.moveTo(700, 460); x.lineTo(760, 520); x.lineTo(890, 390); x.stroke();
});

const coin = (txt, size) => stipple(700, 700, N / 2, x => {
  x.lineWidth = 22; x.beginPath(); x.arc(350, 350, 336, 0, TAU); x.stroke();
  x.globalAlpha = .6; x.beginPath(); x.arc(350, 350, 292, 0, TAU); x.fill(); x.globalAlpha = 1;
  x.globalCompositeOperation = 'destination-out'; x.font = `900 ${size}px "Anybody","Arial Black",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (txt) x.fillText(txt, 350, 368);
  else { x.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 88 : 205, a = k * PI / 5 - PI / 2; x.lineTo(350 + cos(a) * r, 360 + sin(a) * r); } x.fill(); }
});
let GOLD = coin('', 0), SILVER = coin('5%', 290);

/* words */
const words = new Map(); let word = 'Python';
function wordPts(t) {
  if (!words.has(t)) {
    if (words.size > 60) words.clear();
    words.set(t, stipple(1500, 520, N, (x, w, h) => {
      let s = 420; x.textAlign = 'center'; x.textBaseline = 'middle';
      const set = () => { x.font = `900 ${s}px "Anybody","Arial Black",sans-serif`; };
      set(); s = min(s, s * (w * .98) / x.measureText(t).width); set(); x.fillText(t, w / 2, h / 2);
    }));
  }
  return words.get(t);
}

/* ---------- formations: write tx, ty, tr, ta ---------- */
let tx = 0, ty = 0, tr = 0, ta = 0, T = 0, blink = 0;
const NAMES = ['face', 'mess', 'parcel', 'voice', 'film', 'kyc', 'road', 'rows', 'word', 'coins', 'face2'];
const st = NAMES.map(name => {
  const el = $(`[data-scene="${name}"]`);
  return { name, el, stage: $('.stage', el), top: 0, h: 0, cx: 0, cy: 0, hw: 1, hh: 1, p: 0, dy: 0, on: false, ink: null, u: {} };
});

function face(i, s) {
  const o = i * 4, S = s.u.S; let x = FACE[o] / 16000, y = FACE[o + 1] / 16000; const f = FACE[o + 3];
  const dep = 1 - clamp((x * x + (y + .28) * (y + .28)) * 1.3), gx = s.u.gx, gy = s.u.gy;
  if (y < -.3 && y > -.39 && abs(abs(x) - .173) < .09) y = lerp(y, -.312, blink);   // lids
  x += gx * .045 * dep; y += gy * .032 * dep;
  if (f > 1) { x += gx * .02; y += gy * .008; }
  tx = s.cx + x * S; ty = s.u.cy + y * S; tr = FACE[o + 2] / 1e5 * S; ta = f === 1 ? 1 : 0;
}

const form = [
  face,
  function mess(i, s) {                       // a tangle of thread pulled into straight rows
    const u = i / N, a = u * TAU, m = s.u;
    const q = ease(clamp((s.p * 1.75 - .35 - r2[i] * .35) / .55));
    const wob = (r1[i] - .5) * .05, w = 1 - q;
    const x = .6 * sin(11 * a + T * .13) + .38 * sin(17 * a + 1.3 - T * .09) + wob;
    const y = .56 * cos(13 * a + .5 + T * .11) + .4 * sin(19 * a - T * .07) + wob;
    const c = floor(i / 70), row = i % 70;
    tx = s.cx + lerp(x * m.S, ((c + .5) / 100 * 2 - 1) * m.S, q);
    ty = s.cy + lerp(y * m.S, ((row + .5) / 70 * 2 - 1) * m.S * .92, q);
    tr = m.S * lerp(.0075, .0062, q); ta = w > .5 && r3[i] < .1 ? 1 : q > .5 && row % 10 === 0 ? 1 : 0;
  },
  function parcel(i, s) {
    const o = i * 9, m = s.u, b = BOX[o + 3], k = m.b[b], ax = BOX[o + 4], n = BOX[o + 5];
    let x = BOX[o] * k.c + BOX[o + 2] * k.s, z = -BOX[o] * k.s + BOX[o + 2] * k.c, y = BOX[o + 1];
    x += k.x; y += k.y; z += k.z;
    const X1 = x * m.c + z * m.s, Z1 = -x * m.s + z * m.c, Y1 = y * m.pc - Z1 * m.ps, Z2 = y * m.ps + Z1 * m.pc;
    let nx = 0, ny = 0, nz = 0; if (ax === 0) nx = n; else if (ax === 1) ny = n; else nz = n;
    const n1 = nx * k.c + nz * k.s, n2 = -nx * k.s + nz * k.c, Nx = n1 * m.c + n2 * m.s, Nz1 = -n1 * m.s + n2 * m.c;
    const vis = ny * m.ps + Nz1 * m.pc;       // faces the viewer?
    const f = 3.4 / (3.4 - Z2);
    tx = s.cx + X1 * f * m.S; ty = s.cy + Y1 * f * m.S;
    const inner = ax === 0 && ((b === 0 && n > 0) || b === 1 || (b === 2 && n < 0)) && m.e < .06;
    const tone = ny < 0 ? .5 : Nx > 0 ? .95 : .72;
    tr = vis > .02 && !inner ? BOX.s * m.S * f * .5 * (BOX[o + 8] ? 1.12 : BOX[o + 6] ? 1.05 : tone) : 0;
    ta = BOX[o + 6];
  },
  function voice(i, s) {
    const m = s.u, b = min(m.n - 1, floor(i / N * m.n)), per = N / m.n, k = floor(i - b * per), rows = per / 3;
    tx = s.cx + ((b + .5) / m.n * 2 - 1) * s.hw + (k % 3 - 1) * m.gap;
    ty = s.cy + (floor(k / 3) / rows * 2 - .98) * m.amp[b] * s.hh;
    tr = m.gap * .46; ta = b / m.n < m.head ? 1 : 0;
  },
  function film(i, s) {
    const m = s.u, k = min(3, floor(i / FN)), o = (i - k * FN) * 4, P = FILM[k], d = k - m.pos, ad = abs(d);
    const z = m.S * (1 - .3 * min(1, ad)), turn = clamp(d, -1, 1) * -.5, x = P[o] * cos(turn), f = 1 / (1 + P[o] * sin(turn) * .5);
    tx = s.cx + d * m.gap + x * f * z; ty = s.cy + P[o + 1] * f * z; tr = P[o + 2] * z * f * .98 * clamp((1.75 - ad) * 3); ta = P[o + 3];
  },
  function kyc(i, s) {
    const m = s.u, j = i >> 1; let x, y, r;
    if (i & 1) { const o = j * 4; x = CARD[o]; y = CARD[o + 1]; r = CARD[o + 2] * .98; ta = CARD[o + 3]; }
    else { const o = i * 4; x = FACE[o] / 16000 * .58 - .806; y = FACE[o + 1] / 16000 * .58 + .02; r = FACE[o + 2] / 1e5 * .78; ta = FACE[o + 3] === 1 ? 1 : 0; }
    const near = max(0, 1 - abs(y - m.scan) / .07);
    r *= 1 + near * .7; if (near > .25) ta = 1;
    const z = x * m.sn, f = 1 / (1 + z * .28);
    tx = s.cx + x * m.cs * f * m.S; ty = s.cy + (y + x * .05) * f * m.S; tr = r * m.S * f;
  },
  function road(i, s) {
    const m = s.u, k = i % 20, d = .05 + .95 * r1[i], hor = s.cy - s.hh * .34, bot = s.cy + s.hh * 1.02;
    let lane = 0, q = d; ta = 0; let on = 1, big = 1;
    if (k < 6) { lane = (k & 1 ? 1 : -1) * (1 + (r2[i] - .5) * .13); ta = 1; }
    else if (k < 9) { lane = (r2[i] - .5) * .12; const z = 1 / d + m.z; on = (z * .42 % 1) < .5 ? 1 : 0; ta = 1; }
    else if (k < 16) {                        // tarmac grain streaming past
      const z = (r1[i] * 14 + 14 - m.z % 14) % 14 + .92; q = 1 / z; lane = (r2[i] * 2 - 1) * 3.4; big = .62; if (abs(abs(lane) - 1) < .1) on = 0;
    } else {                                   // hills
      const h = r2[i] * 2 - 1, top = .1 + .1 * sin(h * 5 + 1) + .07 * sin(h * 13) + .035 * sin(h * 31);
      tx = s.cx + h * s.hw * 1.02 - m.bend * .05; ty = hor - sqrt(r1[i]) * max(.012, top) * s.hh * 1.5; tr = m.r * .42; return;
    }
    tx = s.cx + lane * q * m.w + m.bend * (1 - q) * (1 - q); ty = hor + (bot - hor) * q; tr = on * m.r * big * (.34 + q * 1.15);
  },
  function rows(i, s) {
    const m = s.u, q = ease(clamp((s.p * 1.7 - .3 - r2[i] * .4) / .5));
    let b = 0; while (b < 6 && i >= m.cut[b + 1]) b++;
    const k = i - m.cut[b], cx = k % m.c, cy = floor(k / m.c);
    const gx = s.cx + ((floor(i / m.gr) + .5) / m.gc * 2 - 1) * s.hw, gy = s.cy + ((i % m.gr + .5) / m.gr * 2 - 1) * s.hh;
    tx = lerp(gx, s.cx - m.bw / 2 + (b * (m.c + m.g) + cx + .5) * m.sp, q);
    ty = lerp(gy, s.cy + s.hh - (cy + .5) * m.sp, q);
    tr = lerp(m.r0, m.sp * .42, q); ta = b === 0 ? 1 : 0;
  },
  function wordF(i, s) {
    const P = s.u.P, o = i * 4, S = s.u.S, y = P[o + 1];
    tx = s.cx + P[o] * S; ty = s.cy + (y + .035 * sin(P[o] * 2.2 - T * 1.8)) * S; tr = P[o + 2] * S * .95; ta = P[o + 3];
  },
  function coins(i, s) {
    const m = s.u, g = i & 1, o = (i >> 1) * 4, P = g ? GOLD : SILVER, k = g ? m.g : m.v;
    const x = P[o] * k.c, z = P[o] * k.s, f = 1 / (1 + z * .3);
    tx = s.cx + (k.x + x * f * k.r) * m.S; ty = s.cy + (k.y + P[o + 1] * f * k.r) * m.S; tr = P[o + 2] * k.r * m.S * .95; ta = 1 - g;
  },
  face
];

const ANG = new Float32Array(200);
const prep = {
  face: s => { s.u.S = min(s.hh * 1.0, s.hw * 1.22); s.u.cy = s.cy + s.hh - s.u.S; s.u.gx = ptr.gx; s.u.gy = ptr.gy; },
  mess: s => { s.u.S = min(s.hw, s.hh); },
  parcel: s => {
    const e = ease(clamp((s.p - .12) / .62)), m = s.u, yaw = -.62 + sin(T * .4) * .07 + ptr.gx * .3, pit = -.5 + ptr.gy * .12;
    m.e = e; m.S = min(s.hw / 1.42, s.hh / 1.1) * lerp(1.08, .94, e); m.c = cos(yaw); m.s = sin(yaw); m.pc = cos(pit); m.ps = sin(pit);
    m.b = [[-.92, -.2, 0, .35], [.02, .5, .3, -.3], [.86, -.42, -.5, .15]].map(([x, y, z, r], b) => {
      const fl = e * .03 * sin(T * 1.1 + b * 2);
      return { x: lerp([-.44, .12, .56][b], x, e), y: y * e + fl, z: z * e, c: cos(r * e), s: sin(r * e) };
    });
  },
  voice: s => {
    const m = s.u; m.n = W < 821 ? 30 : 64; m.gap = min(s.hw * 2 / m.n / 3.7, 8); m.head = (T * .09) % 1.15; m.amp = ANG;
    for (let b = 0; b < m.n; b++) {
      const v = b / m.n, bx = s.cx + (v * 2 - 1) * s.hw, say = .5 + .5 * sin(v * 9 - T * 1.1);
      let a = .07 + .8 * abs(sin(b * .55 - T * 2.3) * sin(b * .21 + T * 1.3)) * (.25 + .75 * say) * sqrt(sin(PI * clamp(v + .01)));
      if (ptr.on && abs(ptr.y - s.cy) < s.hh * 1.3) a += .6 * exp(-(((bx - ptr.x) / (s.hw * .13)) ** 2)) * (.7 + .3 * sin(T * 11 + b));
      ANG[b] = min(1, a);
    }
  },
  film: s => { const q = clamp(s.p * 1.12 - .06) * 3, k = min(2, floor(q)); s.u.pos = k + ease(clamp((q - k - .2) / .6)); s.u.S = min(s.hh * .96, s.hw * .84); s.u.gap = s.u.S * .92; },
  kyc: s => { const a = ptr.gx * .45 + sin(T * .5) * .12, m = s.u; m.S = min(s.hw / 1.62, s.hh * .9); m.cs = cos(a); m.sn = sin(a); m.scan = sin(T * 1.25) * 1.08; },
  road: s => { const m = s.u; m.w = min(s.hw * .9, s.hh * 1.7); m.z = T * 2.4 + s.p * 14; m.bend = (sin(T * .28) * .35 + ptr.gx * .45) * m.w; m.r = max(2, min(W, 1500) / 330); },
  rows: s => {
    const m = s.u, share = [.27, .21, .165, .13, .1, .075, .05]; m.gc = clamp(Math.round(sqrt(N * s.hw / s.hh)), 40, 200); m.gr = Math.ceil(N / m.gc);
    m.r0 = min(s.hw / m.gc, s.hh / m.gr) * .62; m.c = clamp(Math.round(sqrt(1890 * (s.hw / s.hh) / 7.6)), 10, 60); m.g = Math.round(m.c * .16);
    m.sp = min(2 * s.hh / (1890 / m.c + 1), 2 * s.hw / (7 * m.c + 6 * m.g)); m.bw = (7 * m.c + 6 * m.g) * m.sp;
    let a = 0; m.cut = [0]; share.forEach(v => m.cut.push(Math.round(a += v * N)));
  },
  word: s => { s.u.P = wordPts(word); s.u.S = min(s.hw / 2.885, s.hh); },
  coins: s => {
    const m = s.u, a = sin(T * .7) * .75 + ptr.gx * .3, b = sin(T * .7 + 1.1) * .75 + ptr.gx * .3; m.S = min(s.hw / .98, s.hh);
    m.g = { c: cos(a), s: sin(a), x: -.3, y: -.34 + sin(T) * .02, r: .62 }; m.v = { c: cos(b), s: sin(b), x: .42, y: .5 - sin(T) * .02, r: .47 };
  }
};
prep.face2 = prep.face;

/* ---------- renderer ---------- */
const hex = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16) / 255);
const css = getComputedStyle;
st.forEach(s => { const c = css(s.el); s.ink = { g: c.getPropertyValue('--g').trim(), i: c.getPropertyValue('--i').trim(), a: c.getPropertyValue('--a').trim() }; s.iv = hex(s.ink.i); s.av = hex(s.ink.a); });

const gl = dc.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
let U = null, flat = null;
function initGL() {
  const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); return o; };
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, `attribute vec4 d;uniform vec2 v;uniform float k;varying float a;varying float s;
    void main(){a=d.w;s=d.z*k*2.+1.5;gl_PointSize=s;gl_Position=vec4(d.x/v.x*2.-1.,1.-d.y/v.y*2.,0.,d.z<.12?0.:1.);if(d.z<.12)gl_Position=vec4(2.,2.,2.,1.);}`));
  // Ink is picked per pixel by which poster the pixel is over, so a dot changes colour as it crosses the edge.
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `precision highp float;varying float a;varying float s;uniform vec2 px;uniform float b,w;uniform vec3 i0,a0,i1,a1;
    void main(){float r=length(gl_PointCoord-.5)*s;float c=1.-smoothstep(s*.5-1.25,s*.5-.25,r);float x=gl_FragCoord.x/px.x;float y=px.y-gl_FragCoord.y;
    float m=step(b+4.*w*x*(1.-x),y);vec3 q=mix(mix(i0,i1,m),mix(a0,a1,m),a);gl_FragColor=vec4(q*c,c);}`));
  gl.linkProgram(p); gl.useProgram(p);
  U = {}; for (const n of ['v', 'k', 'px', 'b', 'w', 'i0', 'a0', 'i1', 'a1']) U[n] = gl.getUniformLocation(p, n);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, out.byteLength, gl.DYNAMIC_DRAW);
  const l = gl.getAttribLocation(p, 'd'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
}
if (gl) { initGL(); dc.addEventListener('webglcontextlost', e => e.preventDefault()); dc.addEventListener('webglcontextrestored', () => { initGL(); size(); }); }
else flat = dc.getContext('2d');

function size() {
  W = gc.clientWidth; H = gc.clientHeight; vh = innerHeight; dpr = min(devicePixelRatio || 1, 2);
  for (const c of [gc, dc]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
  if (gl) gl.viewport(0, 0, dc.width, dc.height);
  fitName();
}

/* ---------- the name: letters trade width, the line never changes length ---------- */
const AX = [50, 75, 100, 125, 150];
const rowsN = $$('.name').map(el => ({ el, word: el.dataset.name, cells: [...el.dataset.name].map((ch, n) => {
  const c = document.createElement('span'), i = document.createElement('i'); i.textContent = ch; i.style.setProperty('--n', n + (el.dataset.name === 'DHAKA' ? 4 : 0));
  c.append(i); el.append(c); return { c, w: null, last: -1 };
}) }));
function measure() {
  const t = document.createElement('span'); t.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;font:850 200px/1 Anybody,"Arial Black",sans-serif';
  document.body.append(t);
  rowsN.forEach(r => r.cells.forEach((k, n) => { k.w = AX.map(a => { t.textContent = r.word[n]; t.style.fontVariationSettings = `"wdth" ${a}`; return t.getBoundingClientRect().width / 200; }); k.last = -1; }));
  t.remove();
}
function fitName() {
  if (!rowsN[0].cells[0].w) return;
  const tall = W < 821;
  rowsN.forEach((r, n) => {
    const base = tall ? [.06, .4][n] : [.3, .72][n]; r.w = r.el.clientWidth;
    const em = r.cells.reduce((a, k) => a + lerp(k.w[0], k.w[4], base), 0);
    r.fs = min(r.w / em, vh * (tall ? .2 : .4) / .74); r.el.style.fontSize = r.fs + 'px'; r.cells.forEach(k => k.last = -1);
  });
}
function drawName() {
  const s = st[0]; if (s.top + s.h < 0) return;
  const pad = r0 => r0.left;
  rowsN.forEach((r, ri) => {
    if (!r.fs) return;
    const n = r.cells.length, box = r.el.getBoundingClientRect(), cy = box.top + box.height / 2;
    const near = ptr.on ? exp(-(((ptr.y - cy) / (vh * .34)) ** 2)) : 0; r.near = lerp(r.near || 0, near, .12);
    const g = r.cells.map((k, i) => {
      const u = (i + .5) / n, wave = calm.matches ? 0 : .22 * sin(T * .9 + u * 5 + ri * 2.4) * (1 - r.near);
      return wave + r.near * .95 * exp(-((((ptr.x - pad(box)) / r.w - u) / .15) ** 2));
    });
    const tw = r.w / r.fs; let lo = -1.6, hi = 1.6;
    const wd = b => r.cells.reduce((a, k, i) => a + lerp(k.w[0], k.w[4], clamp(b + g[i])), 0);
    for (let q = 0; q < 14; q++) { const m = (lo + hi) / 2; wd(m) < tw ? lo = m : hi = m; }
    const fit = tw / wd(lo); let x = 0;
    r.cells.forEach((k, i) => {
      const need = lerp(k.w[0], k.w[4], clamp(lo + g[i])); let q = 0; while (q < 3 && need > k.w[q + 1]) q++;
      const a = lerp(AX[q], AX[q + 1], clamp((need - k.w[q]) / (k.w[q + 1] - k.w[q] || 1)));
      if (abs(a - k.last) > .15) { k.c.style.fontVariationSettings = `"wdth" ${a.toFixed(1)}`; k.last = a; }
      k.c.style.transform = `translateX(${(x * r.fs).toFixed(2)}px) scaleX(${fit.toFixed(4)})`; x += need * fit;
    });
  });
}

/* ---------- tools ---------- */
const kit = $('#kit'), toolBtns = [];
$$('p', kit).forEach(p => {
  const names = p.textContent.split(', '); p.textContent = '';
  names.forEach(n => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.setAttribute('aria-pressed', n === word); p.append(b, ' '); toolBtns.push(b); });
});
function say(t) {
  if (!t || t === word) return; word = t;
  toolBtns.forEach(b => b.setAttribute('aria-pressed', b.textContent === t));
  if (!calm.matches) for (let i = 0; i < N; i++) if (sc[i] === 8) { const a = r3[i] * TAU, f = 260 * r2[i]; VX[i] += cos(a) * f; VY[i] += sin(a) * f; }
}
let hoverT;
toolBtns.forEach(b => {
  b.addEventListener('click', () => say(b.textContent));
  b.addEventListener('focus', () => say(b.textContent));
  b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { clearTimeout(hoverT); hoverT = setTimeout(() => say(b.textContent), 60); } });
  b.addEventListener('pointerleave', () => clearTimeout(hoverT));
});
$('#sayit').addEventListener('input', e => say(e.target.value.trim() || 'Python'));
$('#say').addEventListener('submit', e => { e.preventDefault(); $('#sayit').blur(); });

/* ---------- frame ---------- */
const nav = $('.nav'), theme = $('meta[name=theme-color]'), second = $('.second'), at2 = +second.dataset.at;
let scene = -1, bend = 0, bendV = 0, lastY = scrollY, lastT = 0, navIdx = -1, nextBlink = 2.6, navY = scrollY, pace = 0, started = false;

function read() {
  st.forEach(s => {
    const r = s.el.getBoundingClientRect(); s.top = r.top; s.h = r.height; s.on = r.top < H + 200 && r.bottom > -200;
    if (!s.on && !s.need) return;
    const q = s.stage.getBoundingClientRect(), cs = s.pt === undefined ? s.pt = parseFloat(css(s.stage).paddingTop) || 0 : s.pt;
    const cy = q.top + cs + (q.height - cs) / 2; s.dy = s.cy ? cy - s.cy : 0; s.cx = q.left + q.width / 2; s.cy = cy; s.hw = max(1, q.width / 2); s.hh = max(1, (q.height - cs) / 2);
    s.p = clamp(-r.top / max(1, r.height - vh));
  });
}
function go(n) {
  const quick = scene < 0 || calm.matches, prev = scene; scene = n;
  for (let i = 0; i < N; i++) {
    // A dot already waiting to leave keeps its slot. Restarting the wait on every section stranded dots during long scrolls.
    if (!quick && sc[i] !== prev && at[i] > T) continue;
    at[i] = quick ? T : T + (i / N * .22 + r2[i] * .26) * (1 - .8 * abs(pace));   // they leave in a wave, left to right
  }
}

function frame(ms) {
  requestAnimationFrame(frame);
  const dt = min(.1, max(.001, (ms - lastT) / 1000)), steps = Math.ceil(dt / .017), h = dt / steps; lastT = ms; const still = calm.matches;
  T += dt; const realT = T;
  read();
  // Look ahead in the direction of travel, so the dots are already forming when a section arrives.
  pace += (clamp((scrollY - lastY) / dt / 1400, -1, 1) - pace) * (1 - exp(-dt * 14));
  const mid = vh * (.56 + (pace < 0 ? pace * .5 : pace * .3)); let n = 0, edge = -1;
  st.forEach((s, i) => { if (s.top <= mid) n = i; if (i && s.top > 0 && s.top < H + 160 && edge < 0) edge = i; });
  if (n !== scene) go(n);
  const over = st.reduce((a, s, i) => s.top <= 36 ? i : a, 0);
  if (over !== navIdx) { navIdx = over; nav.style.color = st[over].ink.i; theme.content = st[over].ink.g; }
  if (st[1].p > at2 && st[1].top <= 0) second.classList.add('in');

  // gaze
  const fs = scene === 10 ? st[10] : st[0], follow = ptr.on && !still;
  const wx = follow ? clamp((ptr.x - fs.cx) / (W * .42), -1, 1) : still ? 0 : sin(realT * .6) * .45, wy = follow ? clamp((ptr.y - fs.cy) / (vh * .5), -1, 1) : 0;
  const kG = 1 - exp(-dt * 9); ptr.gx += (wx - ptr.gx) * kG; ptr.gy += (wy - ptr.gy) * kG;
  if (!still && T > nextBlink) { const b = (T - nextBlink) / .2; blink = b < 1 ? sin(b * PI) : 0; if (b >= 1) nextBlink = T + 2.4 + rnd() * 3.5; }

  // poster edge: a sheet with some give
  const sy = scrollY, v = (sy - lastY) / dt; lastY = sy;
  // the menu gets out of the way going down, comes back going up
  if (abs(sy - navY) > 6) { nav.classList.toggle('away', sy > navY && sy > 120); navY = sy; }
  for (let q = 0; q < steps; q++) { bendV += (((still ? 0 : clamp(-v * .05, -vh * .13, vh * .13)) - bend) * 130 - bendV * 14) * h; bend += bendV * h; }
  const cur = edge > 0 ? edge - 1 : navIdx >= 0 ? navIdx : 0, nxt = edge > 0 ? edge : cur, by = edge > 0 ? st[edge].top : H + 999;
  g2.setTransform(dpr, 0, 0, dpr, 0, 0); g2.fillStyle = st[cur].ink.g; g2.fillRect(0, 0, W, H);
  if (edge > 0) { g2.fillStyle = st[nxt].ink.g; g2.beginPath(); g2.moveTo(0, by); g2.quadraticCurveTo(W / 2, by + bend * 2, W, by); g2.lineTo(W, H + 400); g2.lineTo(0, H + 400); g2.fill(); }

  st.forEach(s => { if (s.on || s.need) { if (still) { const t = T; T = 1.4; prep[s.name](s); T = t; } else prep[s.name](s); s.need = false; } });
  const keepT = T; if (still) T = 1.4;
  const pr = ptr.on && !still ? min(130, W * .16) : 0, pr2 = pr * pr, kR = 1 - exp(-dt * 11);
  for (let i = 0; i < N; i++) {
    let s = st[sc[i]];
    if (sc[i] !== scene && (keepT >= at[i] || !s.on)) {   // never stay behind with a section that has left the screen
      sc[i] = scene; s = st[scene];
      if (still) { R[i] = 0; X[i] = NaN; }
      else { const a = r3[i] * TAU, f = 420 * r1[i]; VX[i] += cos(a) * f; VY[i] += sin(a) * f - 160; }
    }
    s.need = true;
    form[sc[i]](i, s);
    if (still) { X[i] = tx; Y[i] = ty; }
    else {
      const lim = 2600 * dt; Y[i] += clamp(s.dy, -lim, lim) * .86;     // carried by the page, the spring adds the lag
      if (T > 1.6) Y[i] = clamp(Y[i], -vh * .08, H + vh * .08);   // wait just off stage, not thousands of pixels away
      if (!(abs(X[i]) < 1e5 && abs(VX[i]) < 1e6 && abs(VY[i]) < 1e6 && Y[i] === Y[i])) { X[i] = tx; Y[i] = ty; VX[i] = VY[i] = 0; }
      const k = K[i], c = 1.5 * sqrt(k);
      for (let q = 0; q < steps; q++) {
      let ax = (tx - X[i]) * k - VX[i] * c, ay = (ty - Y[i]) * k - VY[i] * c;
      if (pr) { const dx = X[i] - ptr.x, dy = Y[i] - ptr.y, d2 = dx * dx + dy * dy; if (d2 < pr2) { const d = sqrt(d2) + .01, f = (1 - d / pr); ax += dx / d * f * f * 15000; ay += dy / d * f * f * 15000; } }
      VX[i] += ax * h; VY[i] += ay * h; X[i] += VX[i] * h; Y[i] += VY[i] * h;
      }
    }
    R[i] += (tr - R[i]) * kR; A[i] += (ta - A[i]) * kR;
    const o = i * 4; out[o] = X[i]; out[o + 1] = Y[i]; out[o + 2] = R[i]; out[o + 3] = A[i];
  }
  T = keepT;

  const a = st[cur], b = st[nxt];
  if (gl) {
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.v, W, H); gl.uniform1f(U.k, dpr); gl.uniform2f(U.px, dc.width, dc.height); gl.uniform1f(U.b, by * dpr); gl.uniform1f(U.w, bend * dpr);
    gl.uniform3fv(U.i0, a.iv); gl.uniform3fv(U.a0, a.av); gl.uniform3fv(U.i1, b.iv); gl.uniform3fv(U.a1, b.av);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, out); gl.drawArrays(gl.POINTS, 0, N);
  } else {
    flat.setTransform(dpr, 0, 0, dpr, 0, 0); flat.clearRect(0, 0, W, H);
    for (let i = 0; i < N; i++) { const q = Y[i] < by ? a : b, r = R[i]; if (r < .12) continue; flat.fillStyle = A[i] > .5 ? q.ink.a : q.ink.i; flat.beginPath(); flat.arc(X[i], Y[i], r, 0, TAU); flat.fill(); }
  }
  drawName();
}

/* ---------- start ---------- */
function start() {
  if (started) return; started = true;
  measure(); size(); read();
  // dots fall in from above, already heading for their places
  for (let i = 0; i < N; i++) { X[i] = W * r1[i]; Y[i] = -vh * (.1 + 1.1 * r2[i]); VY[i] = 900 * r3[i]; }
  addEventListener('resize', () => { st.forEach(s => { s.pt = undefined; s.need = true; }); size(); });
  requestAnimationFrame(t => { lastT = t; lastY = scrollY; frame(t); requestAnimationFrame(() => rowsN.forEach(r => r.el.classList.add('up'))); });
}
const fonts = Promise.all(['850 100px Anybody', '900 100px Anybody', '400 16px "Schibsted Grotesk"'].map(f => document.fonts.load(f))).then(() => document.fonts.ready);
Promise.race([fonts, new Promise(r => setTimeout(r, 1800))]).then(start);
fonts.then(() => { words.clear(); SILVER = coin('5%', 290); if (started) { measure(); fitName(); } }).catch(() => {});
})();
