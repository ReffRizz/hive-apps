'use strict';
let MG = null; /* whichever mini-game owns the screen: {step, draw, two, labels, name, quit} */
/* ---------- shared helpers ---------- */
const PI = Math.PI, TAU = PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const ss = t => t * t * (3 - 2 * t);
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const hexc = {};
function rgb(h) { if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; return hexc[h] || (hexc[h] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))); }
const mixc = {};
function mix(a, b, t) {
  const k = a + b + t; if (mixc[k]) return mixc[k];
  const x = rgb(a), y = rgb(b);
  return mixc[k] = '#' + x.map((v, i) => Math.round(lerp(v, y[i], t)).toString(16).padStart(2, '0')).join('');
}
const rgba = (h, a) => `rgba(${rgb(h).join()},${a})`;
const dark = (c, t = .38) => mix(c, '#140a24', t), light = (c, t = .3) => mix(c, '#fff4dc', t);

/* ---------- poses ----------
   A pose is 18 numbers. Hands are targets relative to the chest, feet relative to the
   ground under the fighter, y up, facing right. Limbs are solved with IK, so bones never
   stretch. "a"/"f" are the far (lead) hand and foot, "b"/"g" the near (rear) ones. */
const DEF = [0, 90, .08, .8, 0, 30, -6, 13, -8, 26, 0, 0, -26, 0, 0, 0, .06, 0];
function P(o, base) {
  const p = (base || DEF).slice();
  if (o.h) { p[0] = o.h[0]; p[1] = o.h[1]; }
  if ('l' in o) p[2] = o.l; if ('t' in o) p[3] = o.t; if ('d' in o) p[4] = o.d;
  if (o.a) { p[5] = o.a[0]; p[6] = o.a[1]; } if (o.b) { p[7] = o.b[0]; p[8] = o.b[1]; }
  if (o.f) { p[9] = o.f[0]; p[10] = o.f[1] || 0; p[11] = o.f[2] || 0; }
  if (o.g) { p[12] = o.g[0]; p[13] = o.g[1] || 0; p[14] = o.g[2] || 0; }
  if ('r' in o) p[15] = o.r; if ('c' in o) p[16] = o.c; if ('o' in o) p[17] = o.o;
  return p;
}
function mixPose(a, b, t) { const p = new Array(18); for (let i = 0; i < 18; i++) p[i] = a[i] + (b[i] - a[i]) * t; return p; }
function ik(ax, ay, bx, by, l1, l2, sg) {
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || .01; const mx = (l1 + l2) * .995;
  if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; }
  const mn = Math.abs(l1 - l2) + 8; if (d < mn) { dx *= mn / d; dy *= mn / d; d = mn; }
  const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
  return [{ x: ax + dx * k / d - sg * dy * h / d, y: ay + dy * k / d + sg * dx * h / d }, { x: ax + dx, y: ay + dy }];
}
function solve(p, b) {
  const arm = b.arm || 1, UA = 33 * arm, FA = 31 * arm, sw = 17 * (b.sh || 1);
  const hy = p[1] > 60 ? Math.max(p[1], Math.min(101, p[1] + 10 * Math.min(1, (p[1] - 60) / 18))) : p[1]; const hip = { x: p[0], y: -hy }, l = p[2], l2 = l + p[16], tw = p[3];
  const sp = { x: hip.x + Math.sin(l) * 28, y: hip.y - Math.cos(l) * 28 };
  const ux = Math.sin(l2), uy = -Math.cos(l2);
  const ch = { x: sp.x + ux * 30, y: sp.y + uy * 30 };
  const ha = l2 * .45 + p[4], nk = { x: ch.x + ux * 8, y: ch.y + uy * 8 };
  const hd = { x: nk.x + Math.sin(ha) * 16 + 2, y: nk.y - Math.cos(ha) * 16 };
  const ox = -uy * tw * sw, oy = ux * tw * sw;
  const sL = { x: ch.x + ox, y: ch.y + oy + 4 }, sN = { x: ch.x - ox, y: ch.y - oy + 4 };
  const hL = { x: hip.x + tw * 6, y: hip.y + 3 }, hN = { x: hip.x - tw * 6, y: hip.y + 3 };
  const [eL, wL] = ik(sL.x, sL.y, ch.x + p[5], ch.y - p[6], UA, FA, 1), [eN, wN] = ik(sN.x, sN.y, ch.x + p[7], ch.y - p[8], UA, FA, 1);
  const [kL, aL] = ik(hL.x, hL.y, p[9], -p[10] - 7, 50, 49, -1), [kN, aN] = ik(hN.x, hN.y, p[12], -p[13] - 7, 50, 49, -1);
  const J = { hip, sp, ch, nk, hd, sL, sN, hL, hN, eL, wL, eN, wN, kL, aL, kN, aN };
  const r = p[15];
  if (r) { const c = Math.cos(r), s = Math.sin(r), cx = hip.x, cy = hip.y; for (const k in J) { const q = J[k], x = q.x - cx, y = q.y - cy; if (q !== hip) { q.x = cx + c * x - s * y; q.y = cy + s * x + c * y; } } }
  J.ha = ha + r; J.la = l2 + r; J.ba = l + r; J.fL = -p[11] + r; J.fN = -p[14] + r; J.tw = tw; J.open = p[17];
  return J;
}
/* timeline: [time, pose, ease]; ease: 0 smooth, 1 accelerate into it, 2 settle out of it */
function sample(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  const n = keys.length;
  for (let i = 1; i < n; i++) {
    const k = keys[i];
    if (t <= k[0]) {
      const j = keys[i - 1], D = k[0] - j[0] || 1, u = (t - j[0]) / D, e = k[2];
      if (e === 1) return mixPose(j[1], k[1], u * u * (1.6 - .6 * u)); if (e === 2) return mixPose(j[1], k[1], 1 - (1 - u) * (1 - u) * (1 - u));
      /* Hermite: limbs keep moving through passing poses instead of stopping at each one */
      const a = i > 1 && j[2] !== 1 ? keys[i - 2] : null, b = i < n - 1 && !keys[i + 1][2] ? keys[i + 1] : null, u2 = u * u, u3 = u2 * u, h0 = 2 * u3 - 3 * u2 + 1, h1 = u3 - 2 * u2 + u, h2 = 3 * u2 - 2 * u3, h3 = u3 - u2, p = new Array(18);
      for (let q = 0; q < 18; q++) { const A = j[1][q], B = k[1][q], m0 = a ? (B - a[1][q]) / (k[0] - a[0]) * D * .8 : 0, m1 = b ? (b[1][q] - A) / (b[0] - j[0]) * D * .8 : 0; p[q] = h0 * A + h1 * m0 + h2 * B + h3 * m1; }
      return p;
    }
  }
  return keys[n - 1][1];
}
/* Kinetic chain: real bodies never move all at once. Hips and waist fire first, then the
   shoulders, then the fist; the head and idle hand arrive last. Height leads reach, so
   hands and feet travel in arcs. Offsets are in frames. */
const LEAD = [1.9, 1.2, 1.3, 1.7, -1.5, 0, 1.1, 0, 1.1, 0, 1, -.6, 0, 1, -.7, 0, .7, 0];
function sampleBody(keys, t, limb, k = 1) { const p = new Array(18), memo = {}; for (let i = 0; i < 18; i++) { let o = LEAD[i] * k; if (limb === 'wN' && (i === 5 || i === 6) || limb === 'wL' && (i === 7 || i === 8)) o = -1.3 * k; const m = memo[o] || (memo[o] = sample(keys, t + o)); p[i] = m[i]; } return p; }
/* idle: each joint breathes on its own phase, with a little human unsteadiness on top */
const PHASE = [0, .1, .07, .12, -.16, -.1, -.13, -.18, -.2, 0, 0, 0, 0, 0, 0, 0, .05, 0];
function loop(poses, t) { const n = poses.length, p = new Array(18); for (let c = 0; c < 18; c++) { const q = (((t + PHASE[c]) % n) + n) % n, i = q | 0, u = q - i, P0 = poses[(i - 1 + n) % n][c], P1_ = poses[i][c], P2_ = poses[(i + 1) % n][c], P3 = poses[(i + 2) % n][c]; if (n < 3 || c > 8 && c < 15) { p[c] = P1_ + (P2_ - P1_) * ss(u); } else { const m0 = (P2_ - P0) * .5, m1 = (P3 - P1_) * .5, u2 = u * u, u3 = u2 * u; p[c] = (2 * u3 - 3 * u2 + 1) * P1_ + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * P2_ + (u3 - u2) * m1; } } return p; }
const wob = (t, a, b) => Math.sin(t * a) * .6 + Math.sin(t * a * 1.618 + b) * .4;
function alive(p, t, k = 1) { p = p.slice(); p[0] += wob(t, .031, 1) * 1.3 * k; p[1] += Math.sin(t * .055) * .9 * k; p[2] += wob(t, .027, 2) * .012 * k; p[3] += wob(t, .021, 3) * .03 * k; p[4] += wob(t, .037, 4) * .035 * k; p[5] += wob(t, .043, 5) * 1.3 * k; p[6] += wob(t, .051, 6) * 1.4 * k; p[7] += wob(t, .047, 7) * 1.3 * k; p[8] += wob(t, .039, 8) * 1.4 * k; return p; }

/* ---------- stances: one per martial art. idle = loop of poses, per = frames per pose ---------- */
const STANCE = {};
function stance(id, base, idle, per, x = {}) { const b = P(base); STANCE[id] = { base: b, idle: [b, ...idle.map(o => P(o, b))], per, hop: 0, ...x }; }
stance('kickbox', { h: [0, 89], l: .1, t: .75, a: [32, 0], b: [14, -2], g: [-26, 2, -.3], c: .1 }, [{ h: [1, 86], a: [31, -3], b: [14, -5] }], 26);
stance('boxing', { h: [0, 87], l: .14, t: .7, a: [27, 3], b: [12, 2], f: [24], g: [-24, 3, -.35], c: .16 }, [{ h: [4, 84], l: .2, a: [26, -1] }, { h: [0, 87], l: .12 }, { h: [-4, 85], l: .06, b: [13, 5] }], 15);
stance('karate', { h: [-4, 77], l: 0, t: 1, a: [42, -8], b: [0, -27], f: [40], g: [-40], c: 0, o: .5 }, [{ h: [-4, 75], a: [41, -10], b: [0, -29] }], 46);
stance('tkd', { h: [0, 93], l: -.04, t: 1.1, a: [20, -26], b: [9, -10], f: [20, 2, -.25], g: [-20, 3, -.35], c: .04 }, [{ h: [0, 88], a: [21, -30], f: [20, 0, 0], g: [-20, 0, -.1] }], 11);
stance('capo', { h: [-6, 74], l: .3, t: .2, a: [14, 8], b: [34, 2], f: [30], g: [-46, 3, -.5], c: .1, o: 1 }, [{ h: [0, 82], l: .12, t: .7, a: [34, -14], b: [2, -16], f: [14], g: [-16] }, { h: [6, 73], l: .3, t: 1, a: [36, 4], b: [12, 8], f: [-34, 3, -.5], g: [34] }, { h: [0, 82], l: .12, t: .6, a: [20, -18], b: [18, -12], f: [-2], g: [6] }], 19);
stance('wrestle', { h: [-4, 70], l: .48, t: .55, a: [42, -16], b: [32, -26], f: [32], g: [-32, 2, -.2], c: .12, d: -.25, o: 1 }, [{ h: [-2, 67], a: [44, -22], b: [33, -18] }], 30);
stance('muay', { h: [-2, 94], l: .03, t: .45, a: [29, 11], b: [22, 9], f: [17], g: [-20], c: .1 }, [{ h: [-4, 93], f: [18, 9, -.25], a: [30, 13] }, { h: [-1, 91], a: [28, 8] }, {}], 17);
stance('wing', { h: [-5, 82], l: -.05, t: .15, a: [45, -2], b: [26, -12], f: [17], g: [-19], c: .02, o: 1 }, [{ a: [43, -6], b: [29, -8], h: [-5, 80] }], 40);
stance('drunk', { h: [-4, 82], l: -.14, t: .7, a: [38, 2], b: [10, 12], f: [22], g: [-22], c: .1, d: .2, o: .3 }, [{ h: [8, 78], l: .25, a: [44, 12], b: [2, -8], d: -.25, f: [22], g: [-22, 4, -.5] }, { h: [-12, 80], l: -.34, a: [28, -14], b: [24, 20], d: .35, f: [22, 6, .3] }], 34);
stance('judo', { h: [0, 86], l: .1, t: .6, a: [38, 0], b: [30, -14], f: [24], g: [-24], c: .08, o: 1 }, [{ h: [1, 83], a: [36, -4], b: [32, -10] }], 38);
stance('cane', { h: [0, 94], l: -.03, t: -.75, a: [-10, -30], b: [36, -14], f: [-22, 0, .1], g: [26], c: 0, o: .2 }, [{ h: [0, 92], b: [37, -18] }], 44, { back: 1 });
stance('lucha', { h: [0, 83], l: .16, t: .6, a: [46, 16], b: [28, 30], f: [32], g: [-30], c: .04, o: 1 }, [{ h: [0, 79], a: [48, 8], b: [26, 24] }], 20);
stance('shovel', { h: [-2, 84], l: .12, t: .9, a: [36, 0], b: [2, -24], f: [30], g: [-30], c: .1 }, [{ h: [-2, 81], a: [35, -4], b: [2, -28] }], 48, { two: 1 });
stance('break', { h: [0, 88], l: .1, t: .8, a: [28, -2], b: [-8, -14], f: [26], g: [-18], c: .1, o: .5 }, [{ h: [0, 82], a: [8, -20], b: [30, 2], f: [-4], g: [4, 8, -.3], t: .2 }, { h: [0, 89], a: [-6, -12], b: [-22, 4], f: [26, 9, .2], g: [-18], t: 1.1 }, { h: [0, 82], a: [30, 4], b: [10, -20], f: [4], g: [-10], t: .4 }], 15);
stance('hung', { h: [-2, 64], l: 0, t: 1.1, a: [38, 4], b: [14, -16], f: [42], g: [-42], c: 0, o: 1 }, [{ h: [-2, 62], a: [36, -2], b: [18, -10] }], 50);
stance('bjj', { h: [0, 79], l: .3, t: .6, a: [37, -6], b: [27, -14], f: [28], g: [-26, 2, -.3], c: .1, d: -.1, o: 1 }, [{ h: [3, 76], a: [39, -12], b: [25, -8] }, { h: [-3, 77], a: [34, -4] }], 24);
stance('taichi', { h: [-6, 78], l: 0, t: .8, a: [40, 8], b: [14, -24], f: [32, 0, .15], g: [-28], c: 0, o: 1 }, [{ h: [2, 75], a: [30, -20], b: [36, 2], t: .2, f: [32] }, { h: [-10, 77], a: [22, -28], b: [20, 10], t: 1, f: [32, 2, .35] }], 54);
stance('krav', { h: [0, 87], l: .15, t: .5, a: [33, 7], b: [26, 2], f: [22], g: [-26, 2, -.3], c: .1, o: 1 }, [{ h: [1, 85], a: [32, 3], b: [27, 5] }], 24);
stance('kalari', { h: [-10, 52], l: .4, t: .9, a: [40, -2], b: [-30, -4], f: [56], g: [-44, 1, -.2], c: 0, d: -.25, o: 1 }, [{ h: [-6, 49], a: [42, -8], b: [-28, 2] }], 40);
stance('dual', { h: [0, 98], l: -.05, t: .95, a: [34, -18], b: [-20, 22], f: [9, 14, -.6], g: [-9, 9, -.75], c: 0, o: 1 }, [{ h: [0, 103], a: [30, -26], b: [-26, 16], f: [8, 20, -.6], g: [-8, 15, -.75] }], 46, { float: 1 });
stance('mop', { h: [0, 86], l: .1, t: .9, a: [34, 6], b: [6, -24], f: [22], g: [-24], c: .14 }, [{ h: [0, 84], a: [33, 2] }], 34, { two: 1 });

/* ---------- shared body poses ---------- */
const POSE = {
  crouch: P({ h: [-6, 46], l: .3, t: .7, a: [30, -4], b: [16, -6], f: [26], g: [-26, 4, -.5], c: .12 }),
  squat: P({ h: [-2, 66], l: .3, a: [8, -34], b: [-6, -36], f: [18], g: [-18], c: .1 }),
  rise: P({ h: [0, 98], l: .06, t: .6, a: [22, 22], b: [8, -18], f: [14, 20, -.5], g: [-10, -2, -.9] }),
  apex: P({ h: [0, 92], l: .22, t: .5, a: [30, 4], b: [14, -2], f: [22, 44, -.3], g: [-14, 32, -.8], c: .15 }),
  fall: P({ h: [0, 96], l: .06, t: .6, a: [26, 20], b: [-4, 18], f: [18, 14, -.3], g: [-14, 6, -.5] }),
  land: P({ h: [0, 62], l: .34, t: .6, a: [24, -22], b: [4, -26], f: [24], g: [-22], c: .1 }),
  blockH: P({ h: [-8, 84], l: -.06, t: .35, a: [20, 14], b: [17, 6], f: [24], g: [-30], c: .18, d: .1 }),
  blockL: P({ h: [-12, 45], l: .12, t: .35, a: [22, 6], b: [19, -4], f: [24], g: [-30, 2, -.3], c: .2, d: .1 }),
  hitH: P({ h: [-8, 86], l: -.34, t: .5, a: [10, -18], b: [-18, -14], f: [24], g: [-32], c: -.18, d: -.55 }),
  hitG: P({ h: [-16, 78], l: .55, t: .4, a: [22, -26], b: [14, -30], f: [20], g: [-34], c: .3, d: .35 }),
  hitL: P({ h: [-6, 62], l: .3, t: .5, a: [24, -10], b: [-10, -20], f: [6, 0], g: [-30, 2, -.4], c: .1, d: .2 }),
  launch: P({ h: [0, 84], l: -.2, t: .5, a: [34, 26], b: [16, 34], f: [34, 44, .4], g: [18, 30, .2], r: -.9, c: -.2, d: -.3, o: 1 }),
  tumble: P({ h: [0, 70], l: .1, t: .3, a: [26, 20], b: [6, 30], f: [34, 30, .2], g: [14, 12, 0], r: -1.5, c: .2, d: .2, o: 1 }),
  down: P({ h: [0, 13], l: 0, t: .8, a: [-6, 40], b: [-32, 14], f: [9, -84, -.3], g: [-8, -82, -.5], r: -1.54, c: 0, d: -.1, o: 1 }),
  face: P({ h: [0, 13], l: 0, t: -.6, a: [26, 34], b: [12, -30], f: [9, -84, -1.2], g: [-8, -82, -1.2], r: 1.54, c: 0, d: .1, o: 1 }),
  up1: P({ h: [-10, 30], l: .5, t: .7, a: [20, -40], b: [-20, -44], f: [22], g: [-30, 6, -.8], r: -.2, c: .2, o: 1 }),
  dizzy: P({ h: [-2, 84], l: .12, t: .5, a: [8, -52], b: [-6, -52], f: [18], g: [-18], c: .25, d: .5, o: 1 }),
  dizzy2: P({ h: [4, 82], l: -.16, t: .7, a: [14, -50], b: [-16, -48], f: [18], g: [-18], c: .1, d: -.4, o: 1 }),
  kneel: P({ h: [-6, 48], l: .3, t: .5, a: [14, -46], b: [0, -46], f: [18], g: [-44, 2, -1.2], c: .3, d: .5, o: 1 }),
  held: P({ h: [0, 96], l: -.05, t: .5, a: [10, 10], b: [4, 12], f: [14, 6, -.7], g: [-10, 2, -.9], c: 0, d: -.25, o: 1 }),
  lift: P({ h: [0, 92], l: -.06, t: -.7, a: [-6, -34], b: [56, 30], f: [24], g: [-26], c: 0, d: -.15, o: 1 }),
  spread: P({ h: [0, 95], l: -.12, t: .9, a: [56, 26], b: [-56, 26], f: [20], g: [-22], c: -.08, d: -.25, o: 1 }),
  raise: P({ h: [0, 94], l: -.05, t: .8, a: [18, 62], b: [-8, -32], f: [18], g: [-20], d: -.2 }),
  armsx: P({ h: [0, 94], l: -.05, t: .7, a: [6, -12], b: [18, -14], f: [18], g: [-18], c: 0, d: -.08 }),
  bow: P({ h: [-8, 92], l: .75, t: .5, a: [14, -50], b: [2, -52], f: [6], g: [-6], c: .2, d: .1, o: 1 }),
  point: P({ h: [0, 92], l: .06, t: -.8, a: [-6, -38], b: [68, 8], f: [22], g: [-22], d: 0 }),
  shrug: P({ h: [0, 92], l: 0, t: .8, a: [40, -6], b: [-34, -6], f: [16], g: [-16], d: .2, o: 1 }),
  kneelw: P({ h: [-4, 44], l: .1, t: .8, a: [30, -24], b: [-10, -36], f: [26], g: [-36, 2, -1.1], c: .05, d: -.1 }),
  handst: P({ h: [0, 96], l: 0, t: .7, a: [10, 62], b: [-10, 62], f: [20, 6, 0], g: [-26, 30, -.5], r: PI, c: 0, o: 1 }),
  cast: P({ h: [12, 80], l: .18, t: -.2, a: [64, 4], b: [64, -8], f: [36], g: [-34, 3, -.5], c: .05, o: 1 }),
  castw: P({ h: [-12, 78], l: -.05, t: .9, a: [-6, -22], b: [-18, -26], f: [28], g: [-32], c: .05, o: 1 }),
  stomp: P({ h: [0, 66], l: .5, t: .4, a: [34, -44], b: [22, -48], f: [30], g: [-26], c: .2, o: .5 }),
  tuck: P({ h: [0, 76], l: .6, t: .4, a: [28, -24], b: [24, -28], f: [18, 52, -.4], g: [10, 46, -.5], c: .5, d: .3 }),
  kara: P({ h: [0, 95], l: 0, t: 1, a: [26, -44], b: [-26, -44], f: [14], g: [-14], c: 0 }),
  drink: P({ h: [-4, 92], l: -.22, t: .7, a: [10, 24], b: [-14, -26], f: [18], g: [-20], d: -.5 }),
  fly: P({ h: [0, 90], l: .1, t: .5, a: [40, 44], b: [34, 50], f: [0, 6, -1], g: [-10, 2, -1], r: 1.1, o: 1 }),
};
for (const k in POSE) POSE[k].id = k;

/* ---------- strike library: w wind-up, m chamber, x impact, v follow-through ----------
   s/a/r = start-up, active, recovery frames. limb: which end carries the hit. */
const S = {
  jab: { w: { a: [22, 0], h: [2, 87] }, x: { a: [74, 5], t: 1.05, h: [9, 86], l: .16, b: [13, 4] }, limb: 'wL', s: 4, a: 3, r: 7, d: 30 },
  cross: { w: { b: [-6, -4], t: 1, h: [-5, 86], l: .02 }, x: { b: [76, 4], a: [13, 2], t: -1, h: [16, 82], l: .3, g: [-20, 6, -.8] }, v: { b: [58, -6], t: -.9, h: [14, 82], l: .32 }, limb: 'wN', s: 8, a: 4, r: 15, d: 85 },
  hook: { w: { a: [8, -12], t: 1.15, h: [-2, 82], l: .05 }, m: { a: [44, -8], t: .7 }, x: { a: [56, 12], t: -.2, h: [12, 84], l: .22, f: [26, 4, -.5] }, v: { a: [26, 14], t: -.8 }, limb: 'wL', s: 8, a: 4, r: 15, d: 88 },
  upper: { w: { h: [-2, 66], l: .34, t: .9, b: [8, -44] }, x: { h: [14, 98], l: -.14, t: -1, b: [34, 50], a: [6, -20], g: [-12, 8, -.9] }, v: { b: [18, 58], h: [12, 96] }, limb: 'wN', s: 7, a: 5, r: 20, d: 92, up: 1 },
  body: { w: { h: [-2, 72], l: .2, t: 1, b: [-4, -20] }, x: { h: [16, 66], l: .4, t: -.9, b: [72, -12], a: [14, 8], g: [-24, 6, -.8] }, limb: 'wN', s: 7, a: 3, r: 13, d: 78 },
  elbow: { w: { b: [-8, 12], t: 1, l: 0 }, x: { b: [26, 16], t: -1.1, l: .3, h: [20, 86], a: [6, -14], g: [-16, 6, -.8] }, v: { b: [4, -4], t: -1.1 }, limb: 'eN', s: 6, a: 4, r: 14, d: 84, rx: 16 },
  elbowup: { w: { h: [0, 76], b: [6, -24], t: .9 }, x: { b: [10, 46], t: -1, h: [20, 95], l: .05, a: [12, 2] }, limb: 'eN', s: 6, a: 4, r: 17, d: 84, rx: 14, up: 1 },
  knee: { w: { g: [-30, 4, -.5], a: [44, 16], b: [40, 14], l: .2 }, x: { g: [26, 54, -.9], h: [24, 97], l: -.22, a: [20, -12], b: [14, -16], t: -.3, f: [18, 3, -.5] }, limb: 'kN', s: 7, a: 5, r: 14, d: 86, rx: 18 },
  front: { w: { g: [-10, 40, -.4], h: [0, 90], l: 0 }, m: { g: [34, 66, .5], h: [6, 92], l: -.1, t: .2 }, x: { g: [104, 98, 1.3], h: [18, 91], l: -.3, t: -.2, a: [14, -20], b: [-14, -22], f: [8] }, v: { g: [40, 56, .5], h: [8, 92] }, limb: 'aN', s: 8, a: 4, r: 15, d: 84 },
  teep: { w: { f: [22, 46, .3], h: [-4, 93] }, x: { f: [100, 92, 1.35], h: [8, 92], l: -.3, a: [14, -14], b: [-6, -10], g: [-10] }, v: { f: [36, 40, .3] }, limb: 'aL', s: 7, a: 4, r: 13, d: 60 },
  lowkick: { w: { g: [-34, 8, -.5], t: .9, h: [-2, 86] }, x: { g: [88, 22, .2], t: -.8, h: [6, 86], l: -.14, a: [20, 6], b: [-20, -18], f: [14] }, v: { g: [46, 16, 0] }, limb: 'aN', s: 6, a: 3, r: 11, d: 42, lv: 'l' },
  shin: { w: { f: [30, 16, 0] }, x: { f: [84, 30, .6], h: [0, 90], l: -.12 }, limb: 'aL', s: 5, a: 3, r: 9, d: 34 },
  round: { w: { g: [-36, 10, -.5], t: 1, h: [-4, 86], l: .05 }, m: { g: [14, 88, -.2], t: .1, l: -.2, h: [4, 93], f: [12] }, x: { g: [92, 152, .5], h: [10, 94], l: -.62, t: -1, a: [16, 2], b: [-34, -26], f: [6, 2, -.3], d: .4 }, v: { g: [56, 96, .2], l: -.3, t: -1.1 }, limb: 'aN', s: 10, a: 4, r: 18, d: 96 },
  mid: { w: { g: [-36, 10, -.5], t: 1, h: [-4, 88] }, m: { g: [10, 62, -.2], t: .2, l: -.1 }, x: { g: [98, 108, .4], h: [8, 93], l: -.4, t: -1, a: [18, 8], b: [-34, -24], f: [6, 3, -.4], d: .2 }, v: { g: [50, 50, .1], t: -1.1 }, limb: 'aN', s: 9, a: 4, r: 17, d: 94 },
  side: { w: { g: [8, 70, .2], t: .9, l: -.1, h: [-4, 90] }, x: { g: [108, 112, 1.1], h: [14, 90], l: -.78, t: 1.3, a: [-4, -18], b: [14, -24], f: [0], d: .6 }, v: { g: [34, 62, .3], l: -.3 }, limb: 'aN', s: 10, a: 4, r: 17, d: 96 },
  axe: { w: { g: [-10, 60, 0], h: [0, 92] }, m: { g: [56, 186, 1], h: [10, 96], l: -.24, t: -.3, f: [10, 2, -.3] }, x: { g: [86, 78, .5], h: [20, 88], l: .1, a: [20, -14], b: [-14, -18] }, limb: 'aN', s: 15, a: 4, r: 15, d: 92, lv: 'o' },
  spinheel: { w: { t: -1, h: [0, 88], a: [6, -6], g: [-22, 2, -.3], l: .1 }, m: { g: [-58, 84, .2], t: -1.3, l: .2, h: [4, 93], f: [8] }, x: { g: [94, 148, .9], t: 1.2, l: -.62, h: [6, 94], a: [-12, -12], b: [-32, 6], f: [4], d: .5 }, v: { g: [-20, 90, -.2], t: .9, l: -.1 }, limb: 'aN', s: 12, a: 4, r: 18, d: 105 },
  hooklead: { w: { f: [20, 60, 0], h: [-6, 92] }, x: { f: [76, 150, .8], h: [0, 93], l: -.5, t: .6, g: [-8] }, limb: 'aL', s: 7, a: 4, r: 13, d: 60 },
  meia: { w: { h: [-4, 70], l: .6, t: -.6, a: [36, -40], b: [20, -44], g: [-34, 2, -.4] }, m: { h: [0, 72], l: 1.25, c: .3, t: -1, a: [24, -56], b: [10, -56], g: [-40, 120, .2], f: [6], d: -.4 }, x: { h: [4, 76], l: 1.0, c: .3, t: -.6, a: [14, -56], b: [0, -54], g: [88, 132, .9], f: [2] }, v: { h: [0, 74], l: .5, g: [-20, 30, 0] }, limb: 'aN', s: 12, a: 5, r: 18, d: 104 },
  au: { w: { h: [0, 60], l: .6, a: [30, -50], b: [10, -50] }, m: { h: [8, 84], r: 1.9, a: [24, 58], b: [-4, 60], f: [30, 20, 0], g: [-34, 20, 0] }, x: { h: [18, 88], r: 2.6, a: [14, 60], b: [-12, 60], f: [46, 6, .5], g: [-60, 40, .6], t: .9 }, v: { h: [10, 66], r: 6.283, l: .3 }, limb: 'aL', s: 11, a: 7, r: 15, d: 92 },
  martelo: { w: { g: [-34, 8, -.4], h: [-4, 78] }, x: { g: [90, 134, .5], h: [6, 88], l: -.66, t: -.9, a: [2, 20], b: [-40, -30], f: [8], d: .5 }, limb: 'aN', s: 8, a: 4, r: 14, d: 66 },
  palm: { w: { b: [-2, -16], t: .9, h: [-6, 76], o: 1 }, x: { b: [72, 0], a: [10, -24], t: -.9, h: [14, 74], l: .2, o: 1, g: [-28, 4, -.6] }, limb: 'wN', s: 7, a: 4, r: 14, d: 82 },
  dpalm: { w: { a: [8, -18], b: [2, -18], t: .6, h: [-8, 74], l: -.05, o: 1 }, x: { a: [66, 4], b: [64, -8], t: 0, h: [16, 74], l: .22, o: 1, g: [-32, 4, -.6] }, limb: 'wN', s: 9, a: 4, r: 16, d: 92 },
  chain: { w: { a: [18, -4], b: [42, 0], o: 0 }, x: { a: [70, 4], b: [18, -4], t: .6, h: [2, 82] }, limb: 'wL', s: 3, a: 3, r: 6, d: 26 },
  chop: { w: { b: [-14, 38], t: 1.1, o: 1, l: -.08 }, x: { b: [68, -2], t: -.8, l: .32, h: [12, 78], o: 1, a: [6, -24] }, limb: 'wN', s: 9, a: 4, r: 15, d: 88 },
  overhand: { w: { b: [-22, 30], t: 1.15, h: [-8, 88], l: -.14 }, m: { b: [20, 54], t: .2, h: [4, 92] }, x: { b: [70, -14], t: -1.1, l: .5, h: [22, 74], a: [0, -18], g: [-20, 8, -.9] }, limb: 'wN', s: 17, a: 4, r: 17, d: 98, lv: 'o' },
  lariat: { w: { b: [-46, 2], t: 1.1, h: [-8, 80], l: -.05, o: .2 }, x: { b: [66, 10], t: -1, h: [22, 82], l: .24, a: [-26, -20], g: [-18, 6, -.8] }, v: { b: [30, 16], t: -1.3, h: [20, 82] }, limb: 'wN', s: 11, a: 5, r: 18, d: 106, kb: 9 },
  headbutt: { w: { l: -.3, c: -.15, d: -.5, a: [40, 2], b: [38, 0], o: 1 }, x: { l: .62, c: .25, d: .35, h: [20, 80], a: [20, -22], b: [16, -24], o: 1 }, limb: 'hd', s: 9, a: 4, r: 16, d: 96, rx: 18 },
  forearm: { w: { a: [0, 10], t: 1.2 }, x: { a: [50, 8], t: .3, h: [12, 74], l: .36 }, limb: 'wL', s: 5, a: 3, r: 9, d: 36 },
  shoulder: { w: { h: [-10, 66], l: .5, t: .4 }, x: { h: [34, 70], l: .8, t: -.8, a: [4, -28], b: [10, -24], g: [-34, 6, -.8], f: [48] }, limb: 'sN', s: 9, a: 5, r: 17, d: 96, rx: 26 },
  dropkick: { w: { h: [-4, 62], l: .3 }, x: { h: [24, 92], r: -1.1, l: .1, c: .2, f: [26, -2, .6], g: [14, -4, .6], a: [14, 20], b: [-6, 22] }, v: { h: [20, 40], r: -1.3, f: [30, -20, 0], g: [14, -22, 0] }, limb: 'aL', s: 12, a: 6, r: 22, d: 112, kb: 11 },
  thrust: { w: { b: [4, -6], t: -.2, h: [-8, 90] }, x: { b: [66, 4], t: -1.1, h: [18, 78], l: .16, g: [46], f: [-34, 3, -.4], a: [-34, 4] }, limb: 'tip', s: 7, a: 4, r: 13, d: 80 },
  poke: { w: { b: [20, -8] }, x: { b: [60, 2], t: -1, h: [8, 90], l: .06 }, limb: 'tip', s: 5, a: 3, r: 8, d: 34 },
  slash: { w: { b: [-20, 44], t: .3, h: [-4, 92] }, x: { b: [60, -4], t: -1, h: [14, 82], l: .24, g: [38], a: [-30, 0] }, v: { b: [28, -38], t: -1.1 }, limb: 'tip', s: 9, a: 5, r: 16, d: 92 },
  swing: { w: { a: [-8, 34], b: [-30, 10], t: 1.2, h: [-8, 82], l: -.1 }, x: { a: [62, 2], b: [30, -12], t: -.3, h: [14, 78], l: .32, g: [-26, 4, -.6] }, v: { a: [42, -36], b: [14, -34], t: -.8, l: .4 }, limb: 'tip', s: 12, a: 5, r: 19, d: 112 },
  jabstaff: { w: { a: [22, -6], b: [-10, -16] }, x: { a: [58, 2], b: [26, -8], h: [8, 82], l: .16 }, limb: 'tip', s: 6, a: 3, r: 10, d: 38 },
  whip: { w: { b: [-34, 40], t: 1.1, h: [-10, 62], l: 0 }, x: { b: [70, 14], t: -1, h: [6, 62], l: .22, a: [-20, -14] }, v: { b: [40, -30], t: -1 }, limb: 'tip', s: 10, a: 5, r: 18, d: 90 },
  windmill: { w: { h: [0, 46], l: .6, a: [20, -40], b: [10, -42] }, m: { h: [0, 72], r: 2.2, a: [14, 26], b: [-10, 24], f: [50, 10, 0], g: [-50, 20, 0] }, x: { h: [6, 76], r: 3.6, a: [14, 26], b: [-12, 24], f: [60, 20, 0], g: [-60, 20, 0] }, v: { h: [0, 50], r: 6.283, l: .4 }, limb: 'aL', s: 11, a: 8, r: 14, d: 90 },
  tiger: { w: { a: [10, 30], b: [-4, 30], t: .8, h: [-6, 66], o: 1 }, x: { a: [62, 12], b: [60, -18], t: 0, h: [14, 62], l: .26, o: 1 }, limb: 'wN', s: 9, a: 4, r: 15, d: 94 },
  /* crouching */
  cjab: { c: 1, w: { a: [20, -4] }, x: { a: [72, -2], t: 1, h: [0, 45], l: .34 }, limb: 'wL', s: 4, a: 3, r: 7, d: 26 },
  cupper: { c: 1, w: { h: [-4, 42], b: [6, -40], t: .9, l: .4 }, x: { h: [12, 92], l: -.14, t: -1, b: [30, 54], a: [4, -22], f: [26], g: [-16, 8, -.9] }, v: { b: [16, 58], h: [10, 88] }, limb: 'wN', s: 7, a: 6, r: 21, d: 90, up: 1 },
  clow: { c: 1, w: { f: [30, 4, 0] }, x: { f: [88, 4, .1], h: [-10, 44], l: .1 }, limb: 'aL', s: 5, a: 3, r: 9, d: 30, lv: 'l' },
  sweep: { c: 1, w: { h: [-6, 42], g: [-46, 4, -.4], t: 1 }, x: { h: [-8, 40], l: .1, g: [98, 5, .2], t: -.9, a: [22, -24], b: [-26, -30], f: [8] }, v: { g: [30, 8, 0], t: -1 }, limb: 'aN', s: 9, a: 4, r: 20, d: 86, lv: 'l', kd: 1 },
  cslide: { c: 1, w: { h: [-4, 36] }, x: { h: [0, 20], l: -.7, f: [84, 3, .2], g: [30, 8, 0], a: [6, 10], b: [-30, -10] }, limb: 'aL', s: 8, a: 8, r: 16, d: 82, lv: 'l', kd: 1 },
  /* airborne */
  apunch: { j: 1, w: { b: [-8, 24], l: .1 }, x: { b: [60, -26], a: [6, 10], t: -.8, l: .4, f: [16, 46, -.4], g: [-16, 36, -.8] }, limb: 'wN', s: 5, a: 12, r: 10, d: 76, lv: 'o' },
  akick: { j: 1, w: { g: [10, 46, 0] }, x: { g: [82, 52, .7], h: [0, 92], l: -.1, f: [6, 50, -.6], t: -.5 }, limb: 'aN', s: 6, a: 12, r: 10, d: 84, lv: 'o' },
  ajab: { j: 1, w: { a: [18, 0] }, x: { a: [58, -18], l: .3, f: [16, 46, -.4], g: [-16, 40, -.8] }, limb: 'wL', s: 4, a: 12, r: 8, d: 42, lv: 'o' },
  aknee: { j: 1, w: { g: [6, 40, -.5] }, x: { g: [20, 46, -1], h: [8, 92], l: -.1, a: [24, 10], b: [10, 14] }, limb: 'kN', s: 4, a: 14, r: 8, d: 46, lv: 'o', rx: 16 },
};
for (const k in S) S[k].id = k;
/* Build a strike timeline from a base pose, speeding it up or down with `k` */
function strikeKeys(def, base, s, a, r) {
  const b = def.c ? P({}, POSE.crouch) : def.j ? POSE.apex : base;
  const w = P(def.w, b), x = P(def.x, b), v = P(def.v || {}, x), keys = [[0, b, 0]];
  if (def.m) { keys.push([s * .36, w, 2], [s * .76, P(def.m, w), 0]); } else keys.push([s * .58, w, 2]);
  const ov = mixPose(w, x, 1.03); ov[1] = x[1];
  keys.push([s, x, 1], [s + a, def.v ? mixPose(x, v, .22) : ov, 2], [s + a + r * .34, v, 0], [s + a + r, b, 0]);
  return keys;
}
