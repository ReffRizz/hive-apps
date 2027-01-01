'use strict';
/* ---------- rollback: both devices run the same fight; guess what the other player holds, and quietly redo it when wrong ---------- */
const NKEY = ['LP', 'MP', 'HP', 'LK', 'MK', 'HK', 'SP', 'TH', 'SU', 'BL', 'RN', 'S1', 'S2', 'S3', 'S4'], MAXPRED = 8, NBUF = 32;
let RB = null, RESIM = false, INSIM = false;
const natRnd = Math.random; let simS = 1;
const simRnd = () => {  simS = simS + 0x6D2B79F5 | 0; let t = Math.imul(simS ^ simS >>> 15, 1 | simS); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hashS = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h | 0; };
/* anything that is only for show draws its luck from elsewhere, so settings like blood colour can't split the two screens */
function cosmetic(f) { return function () { if (!INSIM) return f.apply(this, arguments); const r = Math.random; Math.random = natRnd; try { return f.apply(this, arguments); } finally { Math.random = r; } }; }
burst = cosmetic(burst); blood = cosmetic(blood); bigBlood = cosmetic(bigBlood); ambient = cosmetic(ambient); aura = cosmetic(aura); stepParts = cosmetic(stepParts); stepPartsSlow = cosmetic(stepPartsSlow); ring = cosmetic(ring); txt = cosmetic(txt);
{ const c0 = cam; cam = () => { if (!RESIM) c0(); }; const m0 = moppWatch; moppWatch = () => { if (!RB) m0(); }; const k0 = Model.prototype.clothStep; Model.prototype.clothStep = function (w) { if (!RESIM) k0.call(this, w); }; const r0 = rumble; rumble = (...a) => { if (!RESIM) r0(...a); }; }
/* a sound belongs to a frame: play it once, even when that frame is run again */
for (const k of ['hit', 'say']) { const f0 = cosmetic(AU[k]); AU[k] = function (n) { if (RB && INSIM) { const s = k + n, L = RB.snd; for (let i = -4; i <= 4; i++) { const q = L.get(RB.F + i); if (RESIM && q && q.has(s)) return; } let q = L.get(RB.F); if (!q) L.set(RB.F, q = new Set()); q.add(s); } return f0.apply(AU, arguments); }; }
/* ---------- remembering a moment: walk everything the fight can change and note it down ---------- */
const SKIP = new Set(['parts', 'splats', 'gibs', 'fx', 'texts', 'cam', 'cam0', 'cloth', 'def', 'look', 'moves', 'stance', 'FX', 'build', 'p0', 'wch', 'wchain', 'pf0', 'pf1', 'keys', 'opts', 'onEnd', 'mods', 'rule', 'perf', 'trail', 'ghost', 'graves']);
const plain = v => { if (!v || typeof v !== 'object') return false; if (Array.isArray(v)) return true; const p = Object.getPrototypeOf(v); return p === Object.prototype || p === Fighter.prototype || p === Model.prototype || p === Pad.prototype || p === null; };
function remember(root) {
  const seen = new Set(), out = [], st = [root]; seen.add(root);
  while (st.length) { const o = st.pop(); if (Array.isArray(o)) { const c = o.slice(); out.push(o, c); for (let i = 0; i < c.length; i++) { const v = c[i]; if (typeof v === 'object' && v && !seen.has(v) && plain(v)) { seen.add(v); st.push(v); } } } else { const c = {}; for (const k in o) { if (!Object.prototype.hasOwnProperty.call(o, k) || SKIP.has(k)) continue; const v = o[k]; c[k] = v; if (typeof v === 'object' && v && !seen.has(v) && plain(v)) { seen.add(v); st.push(v); } } out.push(o, c); } }
  return out;
}
function putBack(m) { for (let i = 0; i < m.length; i += 2) { const o = m[i], c = m[i + 1]; if (Array.isArray(o)) { o.length = c.length; for (let j = 0; j < c.length; j++) o[j] = c[j]; } else { for (const k in o) if (!(k in c) && !SKIP.has(k) && Object.prototype.hasOwnProperty.call(o, k)) { const v = o[k]; if (!v || typeof v !== 'object' || plain(v)) delete o[k]; } for (const k in c) if (o[k] !== c[k]) o[k] = c[k]; } } }
const hf = new Float64Array(1), hu = new Uint32Array(hf.buffer);
function checksum() { let h = 2166136261; const n = v => { hf[0] = +v || 0; h = Math.imul(h ^ hu[0], 16777619); h = Math.imul(h ^ hu[1], 16777619); }; for (const f of W.fs) { n(f.x); n(f.y); n(f.vx); n(f.vy); n(f.hp); n(f.meter); n(f.f); n(f.stun); n(f.combo); n(hashS(f.st)); n(f.face); n(f.sta); } n(W.pt); n(W.clock); n(W.stop); n(W.proj.length); n(hashS(W.phase)); n(simS); return h >>> 0; }
/* ---------- buttons as one small number ---------- */
const LO = 524288;
function packIn(x, y, h, q, rite) { let a = (x + 1) | (y + 1) << 2, b = rite << 15; NKEY.forEach((k, i) => { if (h[k]) a |= 1 << 4 + i; if (q[k]) b |= 1 << i; }); return a + b * LO; }
const heldOnly = v => v % LO;
function feed(p, v) { const a = v % LO, b = Math.floor(v / LO); p.x = (a & 3) - 1; p.y = (a >> 2 & 3) - 1; for (let i = 0; i < NKEY.length; i++) { const k = NKEY[i], dn = a >> 4 + i & 1; if (b >> i & 1) { p.h[k] = 0; p.press(k); } if (!dn) p.h[k] = 0; else if (!p.h[k]) p.h[k] = 1; } return b >> 15; }
const RITES_ = [null, 0, 1, 2, 3, 4, 'a', 'm'];
function rbStart(o) {
  P1.clear(); P2.clear(); simS = hashS(o.seed); const keep = { opt: { ...OPT }, ch: { ...CH } }; OPT.rounds = o.rounds || 2; OPT.timer = 1; OPT.rites = 1; for (const k in CH) delete CH[k]; CH.ko = 1;
  RB = { side: o.side, send: o.send, delay: o.delay || 2, F: 0, loc: [], rem: [], used: [], conf: -1, ack: -1, bad: 1e9, sv: [], fxn: [], snd: new Map(), hs: new Map(), rh: new Map(), rite: 0, keep, ahead: 0, their: 0, skip: 0, stall: 0, rtt: o.rtt || 60, lastT: 0, lastAt: 0, maxrb: 0, nrb: 0, onDesync: o.onDesync, onStall: o.onStall, bot: o.bot, pads: [new Pad(), new Pad()], heard: performance.now() };
  for (let i = 0; i < RB.delay; i++) RB.loc[i] = packIn(0, 0, {}, {}, 0); INSIM = true; Math.random = simRnd;
  try { newWorld({ defs: o.defs, pal: o.pal, pads: RB.pads, stage: o.stage, mode: 'net', mods: {}, lines: null, graves: [], onEnd: (w, q) => { RB.over = 1; o.onEnd(w, q); } }); } finally { Math.random = natRnd; INSIM = false; }
}
function rbStop() { if (!RB) return; Object.assign(OPT, RB.keep.opt); for (const k in CH) delete CH[k]; Object.assign(CH, RB.keep.ch); RB = null; }
function rbSample() { if (RB.bot) return RB.bot(RB.F); const q = {}, h = {}; for (const P of [P1, P2]) { for (const e of P.q) q[e.k] = 1; for (const k in P.h) if (P.h[k]) h[k] = 1; P.q = []; P.seq = []; } const r = RB.rite; RB.rite = 0; return packIn(clamp(P1.x + P2.x, -1, 1), clamp(P1.y + P2.y, -1, 1), h, q, r); }
function rbHear(m) {
  const r = RB; if (!r || !m || typeof m !== 'object' || !Array.isArray(m.i)) return; r.heard = performance.now(); const f0 = m.f | 0; if (f0 < 0 || m.i.length > 90) return;
  m.i.forEach((v, j) => { const f = f0 + j; if (typeof v !== 'number' || !(v >= 0) || v > 1.4e11 || f > r.F + 200 || r.rem[f] !== undefined) return; r.rem[f] = Math.floor(v); if (f < r.F && r.used[f] !== r.rem[f]) r.bad = Math.min(r.bad, f); });
  while (r.rem[r.conf + 1] !== undefined) r.conf++; r.ack = Math.max(r.ack, m.a | 0); r.lastT = m.t; r.lastAt = performance.now(); if (m.e) { const q = performance.now() - m.e - (m.d || 0); if (q >= 0 && q < 3000) r.rtt = lerp(r.rtt, q, .1); }
  if (m.n != null) { r.ahead = lerp(r.ahead, r.F - (m.n + r.rtt / 2 / 16.667), .08); r.their = +m.h || 0; } if (Array.isArray(m.c)) { r.rh.set(m.c[0], m.c[1]); rbCheck(m.c[0]); }
}
function rbCheck(f) { const r = RB, a = r.hs.get(f), b = r.rh.get(f); if (a == null || b == null || r.conf < f - 1 || r.bad < f) return; if (a !== b && !r.broken) { r.broken = f; r.onDesync && r.onDesync(f); } r.hs.delete(f); r.rh.delete(f); }
function rbSend() { const r = RB, f = r.ack + 1, now = performance.now(), i = r.loc.slice(f, f + 80); let c = null; for (const [k, v] of r.hs) if (r.conf >= k - 1 && r.bad >= k && k > (r.sentC || 0)) { c = [k, v]; r.sentC = k; break; } r.send({ f, i, a: r.conf, n: r.F, h: +r.ahead.toFixed(2), t: now, e: r.lastT, d: now - r.lastAt, c }); }
const safePhase = () => W.phase === 'fight' || W.phase === 'intro';
function rbStep(real) {
  const r = RB, F = r.F; r.sv[F % NBUF] = { F, m: remember(W), s: simS, g: [sayT] }; if (F % 30 === 0 && F && safePhase()) { const h = checksum(); r.hs.set(F, h); }
  const L = r.loc[F], R_ = F <= r.conf ? r.rem[F] : heldOnly(r.conf >= 0 ? r.rem[r.conf] : 5); r.used[F] = R_; const v = r.side ? [R_, L] : [L, R_], k = [feed(r.pads[0], v[0]), feed(r.pads[1], v[1])];
  r.pads[r.side].gp = P1.gp; if (W.phase === 'judge' && W.winner && k[W.winner.side]) { const q = RITES_[k[W.winner.side]]; if (q === 'a' || q === 'm' && !W.mercy || ritesOf(W.winner.def)[q]) W.riteBtn = q; }
  const n0 = W.parts.length + W.fx.length + W.texts.length; INSIM = true; Math.random = simRnd; try { real(); } finally { Math.random = natRnd; INSIM = false; } if (!RESIM) r.fxn[F] = W.fx.length + W.texts.length > 0 && W.parts.length + W.fx.length + W.texts.length > n0 ? 1 : 0; r.F++;
}
function rbRedo(real) {
  const r = RB, to = r.F, from = r.bad, s = r.sv[from % NBUF]; r.bad = 1e9; if (!s || s.F !== from) { if (!r.broken) { r.broken = from; r.onDesync && r.onDesync(from); } return; }
  r.nrb++; r.maxrb = Math.max(r.maxrb, to - from); const show = ['parts', 'fx', 'texts', 'splats', 'gibs'], keep = show.map(k => W[k]), sl = [W.slow, W.slowK], imp = W.imp; putBack(s.m); simS = s.s; sayT = s.g[0]; r.F = from; W.slow = 0; RESIM = true;
  const add = show.map(() => []); try { while (r.F < to) { show.forEach(k => W[k] = []); const f = r.F; rbStep(real); if (!r.fxn[f] && (W.fx.length || W.parts.length > 3 || W.texts.length)) { r.fxn[f] = 1; show.forEach((k, i) => add[i].push(...W[k])); } } } finally { RESIM = false; }
  show.forEach((k, i) => { W[k] = keep[i].concat(add[i]); }); if (!(W.slow > 0 && sl[0] <= 0 && !r.slowF)) { W.slow = sl[0]; W.slowK = sl[1]; } W.imp = W.imp || imp;
}
/* the game loop calls this once per tick while an online fight is running */
{
  const s0 = stepWorld; stepWorld = () => {
    const r = RB; if (!r || W.mode !== 'net') return s0(); if (r.over || r.dead) return;
    if (r.bad < r.F) rbRedo(s0); if (r.over) return; const F = r.F; for (let f = Math.floor(F / 30) * 30; f > 0 && f > F - 90; f -= 30) rbCheck(f); while (r.loc.length <= F + r.delay) r.loc.push(rbSample()); rbSend();
    const lim = safePhase() ? MAXPRED : 0; if (F - r.conf > lim) { if (r.stall++ > 0) r.onStall && r.onStall(performance.now() - r.heard); return; } if (r.stall) { r.stall = 0; r.onStall && r.onStall(0); }
    if (r.skip > 0) r.skip--; else if (Math.min(r.ahead, (r.ahead - r.their) / 2) > .9) { r.skip = 10; r.ahead -= .8; return; }
    rbStep(s0); if (F % 120 === 0) for (const k of r.snd.keys()) if (k < F - 40) r.snd.delete(k);
  };
  /* only the person who won sees the finisher buttons; the guest's super button follows the guest */
  const f0 = fightUI; fightUI = () => { const r = RB; if (!r || W.mode !== 'net') return f0(); const w = W.winner, hide = w && w.side !== r.side, p = w && w.pad; if (hide) w.pad = null; f0(); if (hide) w.pad = p; for (const q of document.querySelectorAll('#bt [data-k=SU]')) q.classList.toggle('dim', W.fs[r.side].meter < 300); };
  const h1 = drawHud; drawHud = (g, cw, ch) => { const r = RB, w = W.winner; if (!r || W.mode !== 'net' || !w || w.side === r.side) return h1(g, cw, ch); const p = w.pad; w.pad = null; h1(g, cw, ch); w.pad = p; };
  $('#rb').addEventListener('click', () => { if (RB && W && W.riteBtn != null) { const i = RITES_.indexOf(W.riteBtn); W.riteBtn = undefined; if (i > 0) RB.rite = i; } });
}
