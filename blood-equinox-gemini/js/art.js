'use strict';
/* ---------- drawing fighters: cel-shaded limbs over the solved skeleton ---------- */
const INK = '#120b18';
function seg(g, a, b, r1, rm, r2) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, an = Math.atan2(dy, dx), mx = a.x + dx * .4, my = a.y + dy * .4;
  g.moveTo(a.x + nx * r1, a.y + ny * r1);
  g.quadraticCurveTo(mx + nx * rm, my + ny * rm, b.x + nx * r2, b.y + ny * r2);
  g.arc(b.x, b.y, r2, an + PI / 2, an - PI / 2, true);
  g.quadraticCurveTo(mx - nx * rm, my - ny * rm, a.x - nx * r1, a.y - ny * r1);
  g.arc(a.x, a.y, r1, an - PI / 2, an + PI / 2, true); g.closePath();
}
function shadeSeg(g, a, b, r1, rm, r2, col, lx) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; let nx = -dy / d, ny = dx / d;
  if (nx * lx + ny * -.9 < 0) { nx = -nx; ny = -ny; }
  const off = (k, p) => ({ x: p.x + nx * k, y: p.y + ny * k });
  g.fillStyle = dark(col); g.beginPath(); seg(g, a, b, r1, rm, r2); g.fill();
  g.fillStyle = col; g.beginPath(); seg(g, off(r1 * .24, a), off(r2 * .24, b), r1 * .76, rm * .78, r2 * .76); g.fill();
  g.fillStyle = light(col, .24); g.beginPath(); seg(g, off(r1 * .58, a), off(r2 * .55, b), r1 * .2, rm * .24, r2 * .14); g.fill();
}
function outline(g, w) { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); }

function drawArm(g, J, side, L, b, lx, held) {
  const s = J['s' + side], e = J['e' + side], w = J['w' + side], k = b.w, T = L.top, sleeve = L.sleeve || 0;
  const u = [8.6 * k, 9.4 * k, 6.2 * k], f = [6.4 * k, 7.6 * k, 4.6 * k], skin = L.skin;
  const sU = sleeve > 0, sF = sleeve > 1, loose = L.loose ? 1.28 : 1.1;
  const uc = sU ? T : skin, fc = sF ? T : L.wrapF || skin;
  const uu = sU ? u.map(v => v * loose) : u, ff = sF ? f.map(v => v * loose * (L.loose ? 1.1 : 1)) : f;
  g.beginPath(); seg(g, s, e, ...uu); seg(g, e, w, ...ff); outline(g, 3.4);
  shadeSeg(g, s, e, ...uu, uc, lx); shadeSeg(g, e, w, ...ff, fc, lx);
  if (sleeve === .5) { const m = { x: lerp(s.x, e.x, .5), y: lerp(s.y, e.y, .5) }; g.beginPath(); seg(g, m, e, u[1] * .9, u[1], u[2]); g.fillStyle = INK; g.fill(); shadeSeg(g, { x: lerp(s.x, e.x, .58), y: lerp(s.y, e.y, .58) }, e, u[1] * .86, u[1] * .9, u[2], skin, lx); shadeSeg(g, e, w, ...f, fc, lx); }
  if (L.ink && !sF) { g.strokeStyle = rgba(L.ink, .75); g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 4; i++) { const t = .2 + i * .2, x = lerp(e.x, w.x, t), y = lerp(e.y, w.y, t); g.moveTo(x - 4, y - 3); g.quadraticCurveTo(x, y + 4, x + 4, y - 2); } g.stroke(); }
  /* hand */
  const an = Math.atan2(w.y - e.y, w.x - e.x), hc = L.glove || skin, big = L.bigGlove ? 1.5 : 1;
  g.save(); g.translate(w.x, w.y); g.rotate(an);
  if (L.glove) { g.fillStyle = L.cuff || dark(hc, .25); g.beginPath(); g.roundRect(-9, -5.8 * k * big, 8, 11.6 * k * big, 2); outline(g, 2.6); g.fill(); }
  const op = J.open > .5 && !held && !L.bigGlove;
  g.beginPath();
  if (op) { g.ellipse(4, 0, 6 * k, 4.6 * k, 0, 0, TAU); for (const q of [-.34, -.05, .24]) { g.moveTo(6, q * 9); g.lineTo(15, q * 15); g.lineTo(14, q * 15 + 2.6); g.lineTo(6, q * 9 + 3); } g.moveTo(1, -4); g.lineTo(7, -9); g.lineTo(9, -7); g.lineTo(5, -2); }
  else g.roundRect(-2, -6.3 * k * big, 12.5 * k * big, 12.2 * k * big, 4.6 * big);
  outline(g, 2.8); g.fillStyle = hc; g.fill();
  if (!op) { g.fillStyle = dark(hc, .3); g.beginPath(); g.roundRect(-1, 1.6, 11 * k * big, 4.4 * k * big, 3); g.fill(); g.strokeStyle = dark(hc, .55); g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 3; i++) { g.moveTo(9.5 * k * big, (-3.4 + i * 3) * k * big); g.lineTo(5.5 * k * big, (-3.2 + i * 3) * k * big); } g.stroke(); }
  g.restore();
}
function drawLeg(g, J, side, L, b, lx) {
  const h = J['h' + side], n = J['k' + side], a = J['a' + side], k = b.lw || b.w, pc = L.pants;
  const bag = L.bag || 0, sh = L.shorts;
  const t = [12.4 * k, 13 * k, 8.4 * k], c = [8.6 * k, 10.6 * k, 5.2 * k];
  const tt = t.map(v => v * (1 + bag * .16)), cc = [c[0] * (1 + bag * .22), c[1] * (1 + bag * .26), c[2] * (1 + bag * .75)];
  g.beginPath(); seg(g, h, n, ...tt); seg(g, n, a, ...(sh ? c : cc)); outline(g, 3.4);
  /* foot */
  g.save(); g.translate(a.x, a.y); g.rotate(J['f' + side]);
  const bare = !L.shoe, fc = L.shoe || L.skin; g.beginPath(); g.moveTo(-7, -4); g.quadraticCurveTo(-9, 7, -6, 7.5); g.lineTo(17, 7.5); g.quadraticCurveTo(21, 6, 17, 2.4); g.quadraticCurveTo(8, -1, 6, -6); g.closePath(); outline(g, 3); g.fillStyle = fc; g.fill();
  g.fillStyle = bare ? dark(fc, .25) : L.sole || dark(fc, .5); g.fillRect(-6, 5, 24, 2.6); if (bare) { g.strokeStyle = dark(fc, .5); g.lineWidth = 1; g.beginPath(); g.moveTo(15, 2.4); g.lineTo(18, 5); g.stroke(); }
  g.restore();
  shadeSeg(g, n, a, ...(sh ? c : cc), sh ? L.skin : pc, lx); shadeSeg(g, h, n, ...tt, pc, lx);
  if (sh) { const m = { x: lerp(h.x, n.x, .82), y: lerp(h.y, n.y, .82) }; shadeSeg(g, m, n, t[2] * 1.08, t[2] * 1.05, t[2], L.skin, lx); shadeSeg(g, h, m, tt[0], tt[1], tt[2] * 1.28, pc, lx); g.strokeStyle = L.trim; g.lineWidth = 2; const an = Math.atan2(n.y - h.y, n.x - h.x) + PI / 2, q = tt[2] * 1.2; g.beginPath(); g.moveTo(m.x + Math.cos(an) * q, m.y + Math.sin(an) * q); g.lineTo(m.x - Math.cos(an) * q, m.y - Math.sin(an) * q); g.stroke(); }
  if (L.boot) { const m = { x: lerp(n.x, a.x, L.bootH || .35), y: lerp(n.y, a.y, L.bootH || .35) }; g.beginPath(); seg(g, m, a, c[1] * .92, c[1] * .9, c[2] * 1.15); outline(g, 2.4); shadeSeg(g, m, a, c[1] * .92, c[1] * .9, c[2] * 1.15, L.shoe, lx); }
  if (L.kneepad) { g.beginPath(); g.ellipse(n.x + 2, n.y, 7.5 * k, 9 * k, 0, 0, TAU); outline(g, 2.4); g.fillStyle = L.kneepad; g.fill(); }
  if (L.ankle) { g.strokeStyle = L.ankle; g.lineWidth = 5; const q = { x: lerp(n.x, a.x, .86), y: lerp(n.y, a.y, .86) }; const an = Math.atan2(a.y - n.y, a.x - n.x) + PI / 2; g.beginPath(); g.moveTo(q.x + Math.cos(an) * 5, q.y + Math.sin(an) * 5); g.lineTo(q.x - Math.cos(an) * 5, q.y - Math.sin(an) * 5); g.stroke(); }
}
function torsoPath(g, J, b, grow = 0) {
  const at = Math.abs(J.tw) > 1 ? 1 : Math.abs(J.tw), wc = (11.5 + 9 * at) * b.w * (b.sh || 1) * (b.ch || 1) + grow, ww = (10.5 + 3.5 * at) * b.w * (b.wa || 1) + grow, wh = (11.5 + 3.5 * at) * (b.hi || b.w) + grow;
  const o = (p, an, n, u) => ({ x: p.x + Math.cos(an) * n + Math.sin(an) * u, y: p.y + Math.sin(an) * n - Math.cos(an) * u });
  const T = J.la, B = J.ba, c = J.ch, s = J.sp, h = J.hip;
  const p1 = o(c, T, -7, 9 + grow), p2 = o(c, T, 7, 9 + grow), a1 = o(c, T, -wc, 2), a2 = o(c, T, wc, 2), l1 = o(c, T, -wc * .96, -13), l2 = o(c, T, wc * 1.02, -12), w1 = o(s, B, -ww, -4), w2 = o(s, B, ww, -4), h1 = o(h, B, -wh, -6), h2 = o(h, B, wh, -6);
  g.moveTo(p1.x, p1.y); g.quadraticCurveTo(a1.x, a1.y - 6, a1.x, a1.y); g.quadraticCurveTo(l1.x, l1.y, w1.x, w1.y); g.quadraticCurveTo(h1.x, h1.y - 8, h1.x, h1.y);
  g.lineTo(h2.x, h2.y); g.quadraticCurveTo(h2.x, h2.y - 8, w2.x, w2.y); g.quadraticCurveTo(l2.x, l2.y, a2.x, a2.y); g.quadraticCurveTo(a2.x, a2.y - 6, p2.x, p2.y); g.closePath();
  return { wc, ww, wh, o };
}
function drawTorso(g, J, L, b, lx, th) {
  g.beginPath(); const nkA = J.ch, nkB = { x: lerp(J.nk.x, J.hd.x, .5), y: lerp(J.nk.y, J.hd.y, .5) }; seg(g, nkA, nkB, 9 * b.w, 7.5 * b.w, 6.6 * b.w); outline(g, 3.2); shadeSeg(g, nkA, nkB, 9 * b.w, 7.5 * b.w, 6.6 * b.w, dark(L.skin, .18), lx);
  g.beginPath(); const M = torsoPath(g, J, b); outline(g, 3.4);
  const bare = L.style === 'bare', base = bare || L.style === 'wrap' ? L.skin : L.top; g.fillStyle = base; g.fill();
  g.save(); g.clip();
  const c = J.ch, sp = J.sp, hp = J.hip, tw = clamp(J.tw, -1, 1), an = J.la;
  /* frame: origin at chest, x across toward the front, y down the spine */
  g.save(); g.transform(Math.cos(an), Math.sin(an), (hp.x - c.x) / 58, (hp.y - c.y) / 58, c.x, c.y);
  const W = M.wc, back = tw < -.2, cx = back ? 0 : W * (1 - Math.max(0, tw)) * .8, sx = Math.max(.35, Math.abs(tw));
  const D = dark(base), T = L.trim;
  g.fillStyle = D; /* shadow plane */
  g.beginPath(); if (lx < 0) { g.moveTo(W * .35, -20); g.quadraticCurveTo(W * .1, 20, W * .4, 70); g.lineTo(60, 70); g.lineTo(60, -20); } else { g.moveTo(-W * .35, -20); g.quadraticCurveTo(-W * .1, 20, -W * .4, 70); g.lineTo(-60, 70); g.lineTo(-60, -20); } g.fill();
  const line = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  const muscles = a => {
    g.strokeStyle = rgba(dark(L.skin, .6), a); g.lineWidth = 1.7; const fem = b.fem;
    if (back) { line(0, 0, 0, 50); g.beginPath(); g.arc(-W * .45, 8, 9, -1, 1.6); g.stroke(); g.beginPath(); g.arc(W * .45, 8, 9, 1.5, 4.1); g.stroke(); return; }
    if (!fem) { g.beginPath(); g.moveTo(cx - W * .85 * sx, 12); g.quadraticCurveTo(cx - W * .4 * sx, 21, cx, 15); g.quadraticCurveTo(cx + W * .4 * sx, 21, cx + W * .85 * sx, 12); g.stroke(); line(cx, 2, cx, 48); for (const y of [25, 33, 41]) line(cx - 7 * sx, y, cx + 7 * sx, y); }
    line(cx - W * .5 * sx, 44, cx - 3, 56); line(cx + W * .5 * sx, 44, cx + 3, 56);
  };
  const skinV = (w, d) => { if (back) return; g.fillStyle = L.skin; g.beginPath(); g.moveTo(cx - w * sx, -14); g.lineTo(cx, d); g.lineTo(cx + w * sx, -14); g.fill(); g.strokeStyle = rgba(dark(L.skin, .6), .6); g.lineWidth = 1.4; line(cx, 2, cx, d - 4); };
  switch (L.style) {
    case 'bare': muscles(.75); break;
    case 'wrap': muscles(.5); g.fillStyle = L.top; g.fillRect(-60, 3, 120, 19); g.strokeStyle = D; g.lineWidth = 1.2; for (let i = 0; i < 5; i++) line(-40, 5 + i * 4, 40, 8 + i * 4); break;
    case 'gi': skinV(11, 34); g.strokeStyle = T; g.lineWidth = 4.5; if (!back) { line(cx - 12 * sx, -14, cx + 1, 36, cx + 8 * sx, 58); line(cx + 12 * sx, -14, cx, 32); } g.strokeStyle = rgba(D, .9); g.lineWidth = 1.4; line(-W * .6, 20, -W * .3, 40); line(W * .7, 26, W * .4, 44); break;
    case 'tank': g.fillStyle = L.skin; g.fillRect(-60, -20, 60 - W * .68, 30); g.fillRect(W * .7, -20, 60, 30); skinV(8, 8); g.strokeStyle = T; g.lineWidth = 2.4; if (!back) { g.beginPath(); g.arc(cx, -8, 15 * sx, .1, PI - .1); g.stroke(); } g.strokeStyle = D; g.lineWidth = 1.4; line(cx - W * .5, 18, cx, 21, cx + W * .5, 18); break;
    case 'jacket': case 'coat': case 'vest': if (!back) { g.fillStyle = L.under || L.skin; g.beginPath(); g.moveTo(cx - 9 * sx, -14); g.lineTo(cx - 10 * sx, 62); g.lineTo(cx + 11 * sx, 62); g.lineTo(cx + 9 * sx, -14); g.fill(); if (!L.under) { g.save(); g.globalAlpha = .8; g.strokeStyle = dark(L.skin, .5); g.lineWidth = 1.4; line(cx, 0, cx, 50); for (const y of [16, 25, 33]) line(cx - 6 * sx, y, cx + 6 * sx, y); g.restore(); } g.strokeStyle = T; g.lineWidth = 3; line(cx - 9 * sx, -14, cx - 14 * sx, 12, cx - 10 * sx, 62); line(cx + 9 * sx, -14, cx + 14 * sx, 12, cx + 11 * sx, 62); } break;
    case 'suit': if (!back) { g.fillStyle = '#efe6d2'; g.beginPath(); g.moveTo(cx - 9 * sx, -14); g.lineTo(cx, 30); g.lineTo(cx + 9 * sx, -14); g.fill(); g.fillStyle = T; g.beginPath(); g.moveTo(cx - 3 * sx, -8); g.lineTo(cx, 27); g.lineTo(cx + 3 * sx, -8); g.fill(); g.strokeStyle = D; g.lineWidth = 2; line(cx - 10 * sx, -14, cx - 13 * sx, 6, cx, 32, cx, 60); line(cx + 10 * sx, -14, cx + 13 * sx, 6, cx, 32); g.fillStyle = T; for (const y of [38, 47]) { g.beginPath(); g.arc(cx + 4 * sx, y, 1.6, 0, TAU); g.fill(); } } break;
    case 'singlet': g.fillStyle = L.skin; g.beginPath(); g.moveTo(-60, -20); g.lineTo(W * .1, -20); g.quadraticCurveTo(0, 18, -60, 26); g.fill(); muscles(.35); g.strokeStyle = T; g.lineWidth = 3; g.beginPath(); g.moveTo(W * .15, -20); g.quadraticCurveTo(0, 20, -50, 27); g.stroke(); break;
    case 'plate': g.fillStyle = T; g.beginPath(); g.roundRect(cx - 15 * sx, 2, 30 * sx, 22, 4); g.fill(); g.strokeStyle = D; g.lineWidth = 1.6; line(-40, 30, 40, 30); line(-40, 40, 40, 40); g.fillStyle = light(T, .3); g.fillRect(cx - 12 * sx, 5, 24 * sx, 3); break;
    case 'split': g.fillStyle = L.top2; g.beginPath(); g.moveTo(cx, -20); g.bezierCurveTo(cx + 26 * sx, 4, cx - 24 * sx, 26, cx, 62); g.lineTo(70, 62); g.lineTo(70, -20); g.fill(); g.fillStyle = L.top; g.beginPath(); g.arc(cx + 8 * sx, 8, 3.6, 0, TAU); g.fill(); g.fillStyle = L.top2; g.beginPath(); g.arc(cx - 8 * sx, 32, 3.6, 0, TAU); g.fill(); break;
    default: g.strokeStyle = D; g.lineWidth = 1.5; line(cx - W * .6, 18, cx, 22, cx + W * .6, 18); if (!back) { g.strokeStyle = T; g.lineWidth = 2.6; g.beginPath(); g.arc(cx, -10, 11 * sx, .1, PI - .1); g.stroke(); }
  }
  if (L.strap) { g.strokeStyle = INK; g.lineWidth = 8; line(-W, -6, W, 48); g.strokeStyle = L.strap; g.lineWidth = 5; line(-W, -6, W, 48); }
  if (L.emblem && (back || L.emblemFront)) { g.fillStyle = L.emblem; g.strokeStyle = L.emblem; g.save(); g.translate(back ? 0 : cx, 18); g.scale(sx, 1); emblem(g, L.sign || 'sun', 9); g.restore(); }
  if (L.chain) { g.strokeStyle = '#ffd35c'; g.lineWidth = 2.2; g.beginPath(); g.arc(cx, -8, 15 * sx, .2, PI - .2); g.stroke(); g.fillStyle = '#ffd35c'; g.beginPath(); g.arc(cx, 9, 3.6, 0, TAU); g.fill(); }
  g.restore(); g.restore();
  /* belt */
  if (L.belt) { const q = M.o(hp, J.ba, -M.wh - 1, 5), r = M.o(hp, J.ba, M.wh + 1, 5); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 9.5; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(r.x, r.y); g.stroke(); g.strokeStyle = L.belt; g.lineWidth = 6.4; g.stroke(); const k = M.o(hp, J.ba, back ? 0 : M.wh * (1 - Math.max(0, tw)) * .7 + 1, 5); g.fillStyle = L.buckle || light(L.belt, .2); g.beginPath(); g.roundRect(k.x - 4.5, k.y - 4.5, 9, 9, 2); outline(g, 1.8); g.fill(); g.lineCap = 'butt'; }
}
function emblem(g, k, r) {
  g.beginPath();
  if (k === 'sun') { g.arc(0, 0, r * .5, 0, TAU); g.fill(); g.lineWidth = r * .18; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; g.moveTo(Math.cos(a) * r * .68, Math.sin(a) * r * .68); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); }
  else if (k === 'moon') { g.arc(0, 0, r, .6, TAU - .6); g.arc(r * .45, 0, r * .75, TAU - 1, 1, true); g.fill(); }
  else if (k === 'hand') { g.roundRect(-r * .5, -r * .1, r, r * .9, r * .25); for (let i = 0; i < 4; i++) g.roundRect(-r * .5 + i * r * .26, -r * (i === 1 || i === 2 ? 1 : .8), r * .2, r, r * .1); g.fill(); }
  else if (k === 'eye') { g.moveTo(-r, 0); g.quadraticCurveTo(0, -r, r, 0); g.quadraticCurveTo(0, r, -r, 0); g.arc(0, 0, r * .28, 0, TAU, true); g.fill('evenodd'); }
  else if (k === 'flame') { g.moveTo(0, -r); g.bezierCurveTo(r * .2, -r * .4, r * .9, 0, r * .55, r * .6); g.bezierCurveTo(r * .3, r, -r * .3, r, -r * .55, r * .6); g.bezierCurveTo(-r * .9, 0, -r * .2, -r * .2, 0, -r); g.fill(); }
  else if (k === 'wave') { g.lineWidth = r * .26; for (const y of [-.5, 0, .5]) { g.moveTo(-r, y * r); g.bezierCurveTo(-r * .5, (y - .5) * r, -r * .2, (y + .5) * r, r * .2, y * r); g.quadraticCurveTo(r * .6, (y - .4) * r, r, y * r); } g.stroke(); }
  else if (k === 'thorn') { g.lineWidth = r * .2; g.arc(0, 0, r * .62, 0, TAU); g.stroke(); g.beginPath(); for (let i = 0; i < 7; i++) { const a = i * TAU / 7; g.moveTo(Math.cos(a - .2) * r * .6, Math.sin(a - .2) * r * .6); g.lineTo(Math.cos(a + .1) * r * 1.05, Math.sin(a + .1) * r * 1.05); g.lineTo(Math.cos(a + .2) * r * .6, Math.sin(a + .2) * r * .6); } g.fill(); }
  else if (k === 'clock') { g.lineWidth = r * .2; g.arc(0, 0, r * .85, 0, TAU); g.moveTo(0, -r * .55); g.lineTo(0, 0); g.lineTo(r * .4, r * .2); g.stroke(); }
  else if (k === 'scale') { g.lineWidth = r * .18; g.moveTo(0, -r); g.lineTo(0, r * .8); g.moveTo(-r * .9, -r * .6); g.lineTo(r * .9, -r * .6); g.moveTo(-r * .4, r * .85); g.lineTo(r * .4, r * .85); g.stroke(); g.beginPath(); g.arc(-r * .7, 0, r * .36, 0, PI); g.arc(r * .7, 0, r * .36, 0, PI); g.fill(); }
  else if (k === 'bell') { g.moveTo(-r * .8, r * .5); g.quadraticCurveTo(-r * .5, r * .2, -r * .5, -r * .3); g.quadraticCurveTo(-r * .4, -r, 0, -r); g.quadraticCurveTo(r * .4, -r, r * .5, -r * .3); g.quadraticCurveTo(r * .5, r * .2, r * .8, r * .5); g.closePath(); g.fill(); g.beginPath(); g.arc(0, r * .75, r * .2, 0, TAU); g.fill(); }
}
function yinyang(g, r, a = '#f4ecdc', b = INK) {
  g.fillStyle = a; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.fillStyle = b; g.beginPath(); g.arc(0, 0, r, -PI / 2, PI / 2); g.arc(0, r / 2, r / 2, PI / 2, -PI / 2); g.arc(0, -r / 2, r / 2, PI / 2, -PI / 2, true); g.fill();
  g.fillStyle = b; g.beginPath(); g.arc(0, -r / 2, r * .14, 0, TAU); g.fill(); g.fillStyle = a; g.beginPath(); g.arc(0, r / 2, r * .14, 0, TAU); g.fill();
}
/* ---------- heads ---------- */
function facePath(g, fem) { g.moveTo(-12, -2); g.bezierCurveTo(-14, -19, 10, -20, 12.5, -7); g.lineTo(12.4, -2); g.lineTo(fem ? 14.6 : 15.6, 3.2); g.lineTo(12.4, 5); g.lineTo(13, 8); g.quadraticCurveTo(12, fem ? 13.5 : 15, fem ? 6.5 : 7, fem ? 14.5 : 16); g.quadraticCurveTo(-2, fem ? 13 : 14.5, -6, 6); g.closePath(); }
function drawHead(g, J, L, b, mood, lx, t, back) {
  const hc = L.hair || '#222', H = L.hairs, hs = (b.hd || 1), fem = b.fem, hD = dark(hc, .4), hLt = light(hc, .22);
  g.save(); g.translate(J.hd.x, J.hd.y); g.rotate(J.ha); g.scale(hs, hs);
  const fillHair = f => { g.beginPath(); f(); outline(g, 2.6); g.fillStyle = hc; g.fill(); };
  if (H === 'long' || H === 'bob') fillHair(() => { const d = H === 'bob' ? 15 : 25; g.moveTo(4, -17); g.bezierCurveTo(-20, -20, -20, 2, -17, d); g.lineTo(-3, d - 2); g.lineTo(0, 0); });
  if (H === 'afro') fillHair(() => { for (let i = 0; i < 9; i++) { const a = -3.7 + i * .46; g.moveTo(-1 + Math.cos(a) * 14 + 9, -6 + Math.sin(a) * 13); g.arc(-1 + Math.cos(a) * 14, -6 + Math.sin(a) * 13, 9, 0, TAU); } });
  if (H === 'bun' || H === 'topknot') fillHair(() => g.ellipse(H === 'bun' ? -13 : -3, H === 'bun' ? -12 : -22, 7, 7, 0, 0, TAU));
  if (L.hood) { g.beginPath(); g.moveTo(10, -14); g.bezierCurveTo(0, -25, -21, -18, -18, 4); g.lineTo(-12, 20); g.lineTo(6, 18); outline(g, 3); g.fillStyle = L.hood; g.fill(); }
  const mask = L.mask, skin = mask === 'full' ? L.maskC : L.skin;
  g.beginPath(); facePath(g, fem); outline(g, 3); g.fillStyle = skin; g.fill();
  g.save(); g.beginPath(); facePath(g, fem); g.clip();
  g.fillStyle = dark(skin, .34); g.beginPath(); if (lx < 0) { g.moveTo(-4, 20); g.quadraticCurveTo(8, 12, 9, 4); g.lineTo(20, 4); g.lineTo(20, 20); } else { g.moveTo(-16, -20); g.quadraticCurveTo(-3, 0, 4, 20); g.lineTo(-20, 20); } g.fill();
  if (L.half) { g.fillStyle = L.half; g.beginPath(); g.moveTo(4, -22); g.bezierCurveTo(12, -8, -2, 2, 5, 20); g.lineTo(-20, 20); g.lineTo(-20, -22); g.fill(); }
  if (L.beard) { g.fillStyle = hc; g.beginPath(); g.moveTo(-8, 1); g.quadraticCurveTo(0, 7, 8, 5.5); g.lineTo(14, 5.2); g.lineTo(14, 20); g.lineTo(-10, 20); g.fill(); }
  if (L.stubble) { g.fillStyle = rgba(hc, .35); g.beginPath(); g.moveTo(-7, 3); g.quadraticCurveTo(2, 8, 14, 5); g.lineTo(14, 20); g.lineTo(-10, 20); g.fill(); }
  if (mask === 'full') { g.fillStyle = L.maskT; g.beginPath(); g.moveTo(15, -12); g.quadraticCurveTo(-2, -10, -7, -2); g.quadraticCurveTo(2, 4, 15, 1); g.fill(); g.beginPath(); g.moveTo(-14, 8); g.lineTo(2, 7); g.lineTo(-3, 18); g.lineTo(-14, 18); g.fill(); g.fillStyle = L.skin; g.beginPath(); g.ellipse(11, 9, 5, 3.4, 0, 0, TAU); g.fill(); }
  if (L.paint) { g.fillStyle = L.paint; g.beginPath(); g.moveTo(3, -7); g.lineTo(9, -7); g.lineTo(7, 9); g.lineTo(5, 9); g.fill(); }
  if (L.blush) { g.fillStyle = rgba(L.blush, .35); g.beginPath(); g.ellipse(6, 4.5, 4, 2.4, 0, 0, TAU); g.fill(); }
  g.restore();
  /* features */
  const hurt = mood === 'hurt' || mood === 'ko', atk = mood === 'atk', blink = (t % 190) < 6;
  g.strokeStyle = INK; g.lineCap = 'round';
  if (hurt || blink) { g.lineWidth = 1.8; g.beginPath(); g.moveTo(4.4, -3.4); g.lineTo(7.6, -1.8); g.lineTo(4.6, -.6); if (!hurt) { g.beginPath(); g.moveTo(4, -2); g.lineTo(9, -2); } g.stroke(); }
  else {
    const eg = L.eyeGlow; if (eg) { g.fillStyle = rgba(eg, .4); g.beginPath(); g.ellipse(7, -2.2, 6, 4, 0, 0, TAU); g.fill(); }
    g.fillStyle = eg || '#fff8ec'; g.beginPath(); g.moveTo(3.4, -2); g.quadraticCurveTo(6, -5.4, 10.2, -3); g.quadraticCurveTo(8, .2, 3.4, -2); g.fill(); g.lineWidth = fem ? 1.8 : 1.3; g.beginPath(); g.moveTo(3, -2); g.quadraticCurveTo(6, -5.6, 10.6, -3.2); g.stroke(); if (fem) { g.beginPath(); g.moveTo(3.2, -2); g.lineTo(.6, -3.6); g.stroke(); }
    if (!eg) { g.fillStyle = L.eye || '#3a2415'; g.beginPath(); g.arc(7.6, -2.5, 1.7, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(7.8, -2.5, .8, 0, TAU); g.fill(); }
  }
  g.strokeStyle = mask === 'full' ? L.maskT : (L.brow || (H === 'bald' ? dark(L.skin, .6) : dark(hc, .2))); g.lineWidth = fem ? 1.9 : 2.9; g.beginPath(); g.moveTo(2, hurt ? -5.4 : -6.6); g.lineTo(11.4, hurt ? -7.4 : atk ? -4.6 : -5.4); g.stroke();
  if (L.scar) { g.strokeStyle = dark(L.skin, .5); g.lineWidth = 1.5; g.beginPath(); g.moveTo(3, -10); g.lineTo(7.5, 5); g.stroke(); }
  if (mask !== 'lower') { g.strokeStyle = fem ? (L.lip || '#8c2f3c') : dark(L.skin, .65); g.fillStyle = '#4a0f16'; if (atk || hurt) { g.beginPath(); g.ellipse(10.4, 9, 2.7, atk ? 2.8 : 2.1, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.fillRect(8.8, 6.8, 3.4, 1.2); } else { g.lineWidth = fem ? 2.4 : 1.7; g.beginPath(); g.moveTo(7.6, 9.2); g.lineTo(12, mood === 'smug' ? 8 : 9); g.stroke(); } }
  else { g.beginPath(); g.moveTo(-8, 2); g.lineTo(13, 1.6); g.lineTo(15.4, 4); g.lineTo(13, 9); g.quadraticCurveTo(10, 17, 5, 17); g.quadraticCurveTo(-5, 14, -8, 2); outline(g, 2.2); g.fillStyle = L.maskC; g.fill(); g.fillStyle = L.maskT; g.fillRect(4, 8, 7, 1.8); g.fillRect(4, 11, 6, 1.8); }
  if (!L.hood && mask !== 'full' && H !== 'afro') { g.beginPath(); g.ellipse(-3.4, 1, 2.6, 4, -.1, 0, TAU); outline(g, 1.8); g.fillStyle = skin; g.fill(); if (L.ear) { g.fillStyle = L.ear; g.beginPath(); g.arc(-3.4, 6, 1.8, 0, TAU); g.fill(); } }
  /* hair on top */
  const cap = () => { g.moveTo(12.6, -8); g.bezierCurveTo(12, -21, -15, -23, -13.4, -1); g.lineTo(-7, 4); g.lineTo(-5, -4); g.quadraticCurveTo(-1, -10, 12.6, -8); };
  if (H === 'short' || H === 'long' || H === 'bun' || H === 'topknot' || H === 'pony' || H === 'bob') { fillHair(cap); if (H === 'bob' || H === 'long') fillHair(() => { g.moveTo(12.6, -9); g.quadraticCurveTo(0, -24, -12, -12); g.quadraticCurveTo(0, -11, 3, -5); g.quadraticCurveTo(8, -10, 12.6, -6); }); g.strokeStyle = hLt; g.lineWidth = 2; g.beginPath(); g.moveTo(-9, -12); g.quadraticCurveTo(-1, -19, 8, -14); g.stroke(); }
  if (H === 'fade') { g.fillStyle = rgba(hc, .5); g.beginPath(); cap(); g.fill(); fillHair(() => { g.moveTo(13, -8); g.lineTo(13, -19); g.quadraticCurveTo(0, -24, -11, -17); g.quadraticCurveTo(-4, -11, 13, -8); }); }
  if (H === 'spike') { fillHair(() => { g.moveTo(12.6, -7); const pts = [[17, -20], [8, -17], [7, -28], [0, -19], [-7, -28], [-8, -17], [-20, -20], [-14, -9], [-22, -4], [-12, 0]]; for (const q of pts) g.lineTo(...q); g.lineTo(-7, 3); g.lineTo(-5, -5); g.lineTo(2, -6); g.lineTo(5, -10); g.closePath(); }); g.fillStyle = hLt; g.beginPath(); g.moveTo(2, -15); g.lineTo(6, -25); g.lineTo(6, -14); g.moveTo(-6, -15); g.lineTo(-6, -25); g.lineTo(-2, -15); g.fill(); }
  if (H === 'mohawk') { g.fillStyle = rgba(hc, .35); g.beginPath(); cap(); g.fill(); fillHair(() => { g.moveTo(12, -10); g.lineTo(16, -24); g.lineTo(8, -21); g.lineTo(6, -32); g.lineTo(-1, -24); g.lineTo(-8, -32); g.lineTo(-9, -21); g.lineTo(-20, -22); g.lineTo(-14, -9); g.lineTo(-20, 0); g.lineTo(-11, 2); g.quadraticCurveTo(-9, -14, 12, -10); }); }
  if (H === 'slick') { fillHair(() => { g.moveTo(13, -9); g.bezierCurveTo(8, -23, -14, -22, -17, -4); g.lineTo(-14, 6); g.lineTo(-6, 3); g.lineTo(-4, -5); g.quadraticCurveTo(2, -10, 13, -9); }); g.strokeStyle = hLt; g.lineWidth = 1.3; g.beginPath(); for (let i = 0; i < 3; i++) { g.moveTo(10 - i * 2, -12 - i); g.quadraticCurveTo(-4, -18 + i * 4, -14, -3 + i * 2); } g.stroke(); }
  if (H === 'dreads') { fillHair(cap); for (let i = 0; i < 6; i++) { const x = 6 - i * 4; g.beginPath(); g.moveTo(x, -14); g.quadraticCurveTo(x - 8, -12 + i * 2, x - 9 - i * .6, 9 + i * 2 + Math.sin(t * .1 + i) * 1.5); g.strokeStyle = INK; g.lineWidth = 6.4; g.stroke(); g.strokeStyle = i % 2 ? hc : hLt; g.lineWidth = 4; g.stroke(); } }
  if (H === 'split') { fillHair(() => { g.moveTo(12.6, -8); g.bezierCurveTo(14, -24, 4, -27, 0, -26); g.lineTo(3, -7); }); g.beginPath(); g.moveTo(3, -7); g.lineTo(0, -26); g.bezierCurveTo(-18, -25, -20, -6, -15, 4); g.lineTo(-7, 4); g.lineTo(-5, -4); outline(g, 2.6); g.fillStyle = L.hair2; g.fill(); }
  if (L.band) { g.beginPath(); g.moveTo(13, -10.5); g.quadraticCurveTo(0, -13, -14, -7); g.lineTo(-13.4, -2.5); g.quadraticCurveTo(0, -8, 13, -6); g.closePath(); outline(g, 2); g.fillStyle = L.band; g.fill(); }
  if (L.goatee) { g.fillStyle = hc; g.beginPath(); g.moveTo(5, 12); g.lineTo(13, 11.5); g.lineTo(9, L.goatee === 2 ? 28 : 20); g.closePath(); outline(g, 1.8); g.fill(); }
  if (L.stache) { g.fillStyle = L.stache === true ? hc : L.stache; g.beginPath(); g.moveTo(15, 5); g.quadraticCurveTo(9, 4.5, 3, 9.5); g.quadraticCurveTo(10, 9.5, 15.5, 7.2); outline(g, 1.6); g.fill(); }
  if (L.shades) { g.beginPath(); g.roundRect(3, -5.6, 11, 6.4, 2); outline(g, 2); g.fillStyle = L.shades; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(3, -4); g.lineTo(-4, -2.5); g.stroke(); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(5, -4.6, 4, 1.6); }
  if (L.monocle) { g.strokeStyle = '#e8c25a'; g.lineWidth = 1.8; g.beginPath(); g.arc(7.4, -2, 4.6, 0, TAU); g.moveTo(6, 2.6); g.lineTo(3, 14); g.stroke(); }
  if (L.hat === 'bowler') { g.beginPath(); g.ellipse(0, -11, 19, 3.6, -.05, 0, TAU); outline(g, 2.4); g.fillStyle = L.hatC; g.fill(); g.beginPath(); g.moveTo(-12, -12); g.bezierCurveTo(-13, -30, 13, -30, 12.6, -12.5); g.closePath(); outline(g, 2.6); g.fill(); g.fillStyle = L.trim; g.fillRect(-12, -15.5, 24.5, 3.4); }
  if (L.hat === 'brim') { g.beginPath(); g.ellipse(0, -10, 27, 4.6, -.08, 0, TAU); outline(g, 2.6); g.fillStyle = L.hatC; g.fill(); g.beginPath(); g.moveTo(-12, -11); g.lineTo(-9, -29); g.quadraticCurveTo(0, -25, 9, -29); g.lineTo(12, -11.5); g.closePath(); outline(g, 2.6); g.fill(); g.fillStyle = dark(L.hatC, .5); g.fillRect(-11.6, -15, 23.4, 3.6); }
  if (L.hat === 'cap') { g.beginPath(); g.moveTo(-13, -7); g.bezierCurveTo(-14, -23, 11, -23, 12.6, -9); g.closePath(); outline(g, 2.6); g.fillStyle = L.hatC; g.fill(); g.beginPath(); if (L.capB) { g.moveTo(-12, -9); g.lineTo(-25, -5); g.lineTo(-24, -2.6); g.lineTo(-11, -5); } else { g.moveTo(8, -11); g.lineTo(25, -8); g.lineTo(24, -5.6); g.lineTo(9, -7); } outline(g, 2.2); g.fill(); }
  if (L.hat === 'helm') { g.beginPath(); g.moveTo(-15, -4); g.bezierCurveTo(-15, -27, 14, -27, 14, -8); g.lineTo(20, -6); g.lineTo(19, -3.6); g.lineTo(-20, 0); g.lineTo(-20, -3); g.closePath(); outline(g, 2.8); g.fillStyle = L.hatC; g.fill(); g.fillStyle = L.trim; g.beginPath(); g.roundRect(3, -19, 7, 9, 2); g.fill(); }
  if (L.flower) { for (let i = 0; i < 5; i++) { const a = i * TAU / 5; g.beginPath(); g.arc(-7 + Math.cos(a) * 4.4, -11 + Math.sin(a) * 4.4, 4, 0, TAU); outline(g, 1.4); g.fillStyle = L.flower; g.fill(); } g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(-7, -11, 2.4, 0, TAU); g.fill(); }
  if (L.phones) { g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(-2, -4, 17, PI + .2, -.5); g.stroke(); g.strokeStyle = L.phones; g.lineWidth = 2.8; g.stroke(); g.beginPath(); g.ellipse(-3.5, 1, 5, 6.4, 0, 0, TAU); outline(g, 2); g.fillStyle = L.phones; g.fill(); }
  if (L.halo) { g.save(); g.translate(-3, -4); g.rotate(t * .01); g.globalAlpha = .9; g.lineWidth = 2.4; g.strokeStyle = L.halo; g.setLineDash([9, 5]); g.beginPath(); g.arc(0, 0, 27, 0, TAU); g.stroke(); g.restore(); }
  g.restore();
}
/* ---------- weapons ---------- */
function weaponTip(f, J) {
  const k = f.look.weapon; if (!k) return J.wN;
  if (k === 'cane') { const a = Math.atan2(J.wN.y - J.eN.y, J.wN.x - J.eN.x); return { x: J.wN.x + Math.cos(a) * 46, y: J.wN.y + Math.sin(a) * 46 }; }
  if (k === 'whip') { const a = Math.atan2(J.wN.y - J.eN.y, J.wN.x - J.eN.x); return { x: J.wN.x + Math.cos(a) * 62, y: J.wN.y + Math.sin(a) * 62 }; }
  const a = Math.atan2(J.wL.y - J.wN.y, J.wL.x - J.wN.x); return { x: J.wL.x + Math.cos(a) * 40, y: J.wL.y + Math.sin(a) * 40 };
}
function drawWeapon(g, f, J) {
  const k = f.look.weapon, T = weaponTip(f, J), L = f.look;
  const bar = (x1, y1, x2, y2, w, c) => { g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = w + 3; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.strokeStyle = c; g.lineWidth = w; g.stroke(); g.lineCap = 'butt'; };
  if (k === 'cane') { const dx = (T.x - J.wN.x) / 46, dy = (T.y - J.wN.y) / 46; bar(J.wN.x - dx * 10, J.wN.y - dy * 10, T.x, T.y, 4, '#3a2016'); g.beginPath(); g.arc(J.wN.x - dx * 12, J.wN.y - dy * 12, 5, 0, TAU); outline(g, 2); g.fillStyle = '#e6c15a'; g.fill(); bar(T.x - dx * 5, T.y - dy * 5, T.x, T.y, 4, '#d9d2c4'); }
  else if (k === 'whip') { const c = f.wchain; if (!c) return; g.lineCap = 'round'; for (const [w, col] of [[5, INK], [2.6, '#cfe6ee']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(J.wN.x, J.wN.y); for (const q of c) { const p = f.toLocal(q); g.lineTo(p.x, p.y); } g.stroke(); } g.lineCap = 'butt'; }
  else {
    const dx = J.wL.x - J.wN.x, dy = J.wL.y - J.wN.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, an = Math.atan2(uy, ux); bar(J.wN.x - ux * 22, J.wN.y - uy * 22, T.x, T.y, 4.4, '#6b4a2c');
    g.save(); g.translate(T.x, T.y); g.rotate(an); g.beginPath();
    if (k === 'shovel') { g.moveTo(-10, -5); g.lineTo(-4, -12); g.lineTo(14, -11); g.quadraticCurveTo(30, -4, 31, 0); g.quadraticCurveTo(30, 4, 14, 11); g.lineTo(-4, 12); g.lineTo(-10, 5); g.closePath(); outline(g, 3); g.fillStyle = '#8f9aa3'; g.fill(); g.fillStyle = '#c8d2d6'; g.beginPath(); g.moveTo(-3, -10); g.lineTo(13, -9); g.quadraticCurveTo(26, -3, 28, 0); g.lineTo(-3, -2); g.fill(); }
    else { g.roundRect(-6, -14, 9, 28, 3); outline(g, 2.6); g.fillStyle = '#b8863f'; g.fill(); g.strokeStyle = '#efe8d8'; g.lineWidth = 3.4; for (let i = -3; i < 4; i++) { g.beginPath(); g.moveTo(3, i * 4); g.quadraticCurveTo(14, i * 5 + Math.sin(f.t * .15 + i) * 3, 20, i * 6 + Math.sin(f.t * .12 + i) * 4); g.stroke(); } }
    g.restore();
  }
}
/* ---------- cloth: small verlet chains pinned to the body ---------- */
class Chain {
  constructor(n, len, grav = .5, drag = .9) { this.n = n; this.len = len; this.gr = grav; this.dr = drag; this.p = null; }
  step(x, y, wind, floor = true) {
    if (!this.p || Math.abs(this.p[0].x - x) > 160) this.p = Array.from({ length: this.n }, (_, i) => ({ x, y: y + i * this.len, px: x, py: y + i * this.len }));
    const p = this.p; p[0].x = x; p[0].y = y;
    for (let i = 1; i < this.n; i++) { const q = p[i], vx = (q.x - q.px) * this.dr, vy = (q.y - q.py) * this.dr; q.px = q.x; q.py = q.y; q.x += vx + wind * (.4 + i / this.n); q.y += vy + this.gr; if (floor && q.y > -3) q.y = -3; }
    for (let k = 0; k < 3; k++) for (let i = 1; i < this.n; i++) { const a = p[i - 1], b = p[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, e = (d - this.len) / d; if (i === 1) { b.x -= dx * e; b.y -= dy * e; } else { a.x += dx * e * .5; a.y += dy * e * .5; b.x -= dx * e * .5; b.y -= dy * e * .5; } }
  }
}
function ribbon(g, f, ch, w0, w1, col) {
  if (!ch || !ch.p) return; const p = ch.p.map(q => f.toLocal(q)), n = p.length, L = [], R = [];
  for (let i = 0; i < n; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / (n - 1)); L.push([p[i].x - dy / d * w, p[i].y + dx / d * w]); R.unshift([p[i].x + dy / d * w, p[i].y - dx / d * w]); }
  const path = a => { g.beginPath(); g.moveTo(...a[0]); for (let i = 1; i < a.length - 1; i++) g.quadraticCurveTo(a[i][0], a[i][1], (a[i][0] + a[i + 1][0]) / 2, (a[i][1] + a[i + 1][1]) / 2); g.lineTo(...a[a.length - 1]); g.closePath(); };
  path([...L, ...R]); outline(g, 2.8); g.fillStyle = col; g.fill(); path([...L, ...p.map(q => [q.x, q.y]).reverse()]); g.fillStyle = dark(col, .3); g.fill();
}
function panel(g, f, a, b, col, inner) {
  if (!a || !a.p || !b.p) return; const A = a.p.map(q => f.toLocal(q)), B = b.p.map(q => f.toLocal(q)); g.beginPath(); g.moveTo(A[0].x, A[0].y); for (const q of A) g.lineTo(q.x, q.y); const la = A[A.length - 1], lb = B[B.length - 1]; g.quadraticCurveTo((la.x + lb.x) / 2, (la.y + lb.y) / 2 + 7, lb.x, lb.y); for (const q of B.slice().reverse()) g.lineTo(q.x, q.y); g.closePath(); outline(g, 3.2); g.fillStyle = col; g.fill();
  g.fillStyle = inner || dark(col, .35); g.beginPath(); g.moveTo((A[0].x + B[0].x) / 2, (A[0].y + B[0].y) / 2); for (let i = 1; i < A.length; i++) g.lineTo(lerp(A[i].x, B[i].x, .5), lerp(A[i].y, B[i].y, .5)); for (const q of B.slice().reverse()) g.lineTo(q.x, q.y); g.closePath(); g.fill();
}
const ALLP = { head: 1, torso: 1, armL: 1, armN: 1, legL: 1, legN: 1 };
/* draw one body. f needs: look, build, J, t, mood, and world transform x,y,vf,S */
function drawBody(g, f, o = {}) {
  let L = f.look; const b = f.build, J = f.J, show = o.show || f.show || ALLP, lx = (f.vf < 0 ? 1 : -1) * .55, t = f.t;
  if (f.flat) L = f.flatLook || (f.flatLook = Object.fromEntries(Object.entries(L).map(([k, v]) => [k, typeof v === 'string' && v[0] === '#' ? mix(v, f.flat, f.flatK || .85) : v])));
  else f.flatLook = null;
  const C = f.cloth || {}, full = show.torso;
  if (full) { if (L.cape) panel(g, f, C.c1, C.c2, L.cape, L.capeIn); if (L.tails) panel(g, f, C.t1, C.t2, L.top); }
  if (show.head && (L.hairs === 'pony' || L.hairs === 'braid' || L.hairs === 'long')) ribbon(g, f, C.hair, L.hairs === 'braid' ? 4 : 6.5, 1.5, L.hair);
  if (show.head && (L.band || L.maskTail)) { ribbon(g, f, C.b1, 2.6, 2, L.maskTail || L.band); ribbon(g, f, C.b2, 2.6, 2, L.maskTail || L.band); }
  if (show.armL) drawArm(g, J, 'L', L, b, lx, L.weapon === 'shovel' || L.weapon === 'mop');
  if (show.legL) drawLeg(g, J, 'L', L, b, lx);
  if (show.legN) drawLeg(g, J, 'N', L, b, lx);
  if (full) { drawTorso(g, J, L, b, lx, t); if (L.belt && L.sash) { ribbon(g, f, C.s1, 3.4, 4.2, L.belt); ribbon(g, f, C.s2, 3.2, 4, light(L.belt, .1)); } }
  if (show.head && L.scarf) { ribbon(g, f, C.sc, 5, 6.5, L.scarf); }
  if (show.head) drawHead(g, J, L, b, f.mood, lx, t);
  if (full && L.scarf) { g.beginPath(); g.ellipse(J.nk.x + 1, J.nk.y + 2, 11 * b.w, 6.5, J.la, 0, TAU); outline(g, 2.6); g.fillStyle = L.scarf; g.fill(); }
  if (full && L.pads) for (const q of [J.sN]) { g.beginPath(); g.ellipse(q.x, q.y - 2, 12 * b.w, 9.5 * b.w, J.la, 0, TAU); outline(g, 2.8); g.fillStyle = L.pads; g.fill(); g.fillStyle = light(L.pads, .4); g.beginPath(); g.ellipse(q.x - 2, q.y - 6, 6, 2.4, J.la, 0, TAU); g.fill(); }
  if (L.weapon && show.armN && !f.noWeapon) drawWeapon(g, f, J);
  if (show.armN) drawArm(g, J, 'N', L, b, lx, !!L.weapon && !f.noWeapon);
}
function drawFighter(g, f, o = {}) {
  g.save(); g.translate(f.x + (f.shx || 0), -f.y); g.scale(f.vf * f.S, f.S); if (f.alpha < 1) g.globalAlpha *= Math.max(0, f.alpha);
  drawBody(g, f, o); g.restore();
}
function portrait(cv, def, mood = '', bg) {
  const d = new Model(def), g = cv.getContext('2d'), w = cv.width, h = cv.height; { const p = d.stance.base.slice(); if (typeof R3 !== 'undefined' && R3.on) { p[5] = 20; p[6] = -46; p[7] = 12; p[8] = -50; p[3] = .5; p[2] = .06; p[16] = .04; p[4] = 0; p[15] = 0; } d.pose(p); } g.clearRect(0, 0, w, h);
  if (bg !== 0) { const T = def.fx; g.fillStyle = dark(T.c1, .62); g.fillRect(0, 0, w, h); g.fillStyle = rgba(T.c1, .55); g.beginPath(); g.moveTo(0, h); g.lineTo(w, h * .2); g.lineTo(w, h); g.fill(); g.fillStyle = rgba(T.c2, .18); g.beginPath(); g.arc(w * .5, h * .44, w * .4, 0, TAU); g.fill(); }
  const s = h / 74, k = d.J.hd; d.mood = mood; g.save(); g.translate(w * .47 - k.x * s, h * .47 - k.y * s); g.scale(s, s); d.vf = 1; d.x = d.y = 0; d.S = 1; d.cloth = {}; drawBody(g, d); g.restore();
}
/* Model: anything that can be posed and drawn (fighters, menu dolls, story actors, gibs) */
class Model {
  constructor(def, pal = 0) {
    this.def = def; this.look = pal ? altLook(def.look, pal) : def.look; this.build = def.build; this.S = def.build.h; this.stance = STANCE[def.style]; this.x = 0; this.y = 0; this.vf = 1; this.face = 1; this.t = rnd(400) | 0; this.mood = ''; this.alpha = 1; this.cloth = {}; this.off = null; this.offT = 0; this.cur = this.stance.base.slice(); this.pose(this.cur);
    const L = this.look, C = this.cloth; if (L.cape) { C.c1 = new Chain(7, 15); C.c2 = new Chain(7, 15); } if (L.tails) { C.t1 = new Chain(6, 12); C.t2 = new Chain(6, 12); }
    if (L.hairs === 'pony' || L.hairs === 'braid') C.hair = new Chain(7, L.hairs === 'braid' ? 10 : 7.5, .4); if (L.hairs === 'long') C.hair = new Chain(5, 7, .5);
    if (L.band || L.maskTail) { C.b1 = new Chain(6, 7, .25); C.b2 = new Chain(6, 6, .35); } if (L.sash) { C.s1 = new Chain(5, 8, .6); C.s2 = new Chain(5, 7, .6); } if (L.scarf) C.sc = new Chain(8, 9, .28);
  }
  pose(p) { this.cur = p; this.J = solve(p, this.build); return this.J; }
  toLocal(q) { return { x: (q.x - this.x) / (this.vf * this.S || .01), y: (q.y + this.y) / this.S }; }
  toWorld(j) { return { x: this.x + j.x * this.vf * this.S, y: -this.y + j.y * this.S }; }
  blendFrom(n) { this.from = this.cur.slice(); this.blendN = this.offT = n; }
  /* inertial blend: carry the difference between the old and new motion and let it die out */
  show2(p) {
    if (this.from) { this.off = this.from.map((v, i) => { let d = v - p[i]; if (i === 15) { d = d % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; } return d; }); this.from = null; }
    if (this.offT > 0 && this.off) { const k = ss(this.offT / (this.blendN + 1)); p = p.map((v, i) => v + this.off[i] * k); this.offT--; }
    if (this.hpMax !== 0 && this.max) { const v = (this.vx || 0) * (this.face || 1), a = v - (this.lv || 0); this.lv = v; this.sp = this.sp || 0; this.sv = ((this.sv || 0) - a * .012 - this.sp * .16) * .8; if (this.rk) { this.sv -= this.rk * .05; this.rk = 0; } this.sp = clamp(this.sp + this.sv, -.3, .3); p = p.slice(); p[2] += this.sp * .7; p[16] += this.sp * .5; p[4] -= this.sp * .9; p[6] -= this.sp * 14; p[8] -= this.sp * 14; }
    return this.pose(p);
  }
  clothStep(wind = 0) {
    const J = this.J, C = this.cloth, w = (j, dx = 0, dy = 0) => this.toWorld({ x: j.x + dx, y: j.y + dy }), wv = wind - this.vf * .12 + Math.sin(this.t * .07) * .12;
    const st = (c, q) => c.step(q.x, q.y, wv), a = J.ha, hb = (d, u) => w(J.hd, -Math.cos(a) * d + Math.sin(a) * u, -Math.sin(a) * d - Math.cos(a) * u);
    if (C.c1) { st(C.c1, w(J.sN, 2, -3)); st(C.c2, w(J.sL, 2, -3)); } if (C.t1) { st(C.t1, w(J.hN, -8, -6)); st(C.t2, w(J.hL, 6, -6)); }
    if (C.hair) st(C.hair, hb(this.look.hairs === 'long' ? 11 : 13, this.look.hairs === 'long' ? 0 : 5)); if (C.b1) { st(C.b1, hb(13, 5)); st(C.b2, hb(13, 4)); }
    if (C.s1) { st(C.s1, w(J.hip, 3, -4)); st(C.s2, w(J.hip, 6, -4)); } if (C.sc) st(C.sc, w(J.nk, -6, 2));
    if (this.look.weapon === 'whip') { if (!this.wch) this.wch = new Chain(9, 9.5, .35, .93); const h = w(J.wN), T = w(weaponTip(this, J)); this.wch.step(h.x, h.y, 0); if (this.whipOut) this.wch.p.forEach((q, i) => { q.x = lerp(q.x, lerp(h.x, T.x, i / 8), .55); q.y = lerp(q.y, lerp(h.y, T.y, i / 8), .55); }); this.wchain = this.wch.p; }
  }
  idle(k = 1) { this.t += k; const s = this.stance; return alive(loop(s.idle, this.t / s.per), this.t); }
}
const PALSW = [[], [['#', 0]]];
function hueRot(h, d) { let [r, g, b] = rgb(h); const c = Math.cos(d), s = Math.sin(d), m = [.213 + c * .787 - s * .213, .715 - c * .715 - s * .715, .072 - c * .072 + s * .928, .213 - c * .213 + s * .143, .715 + c * .285 + s * .14, .072 - c * .072 - s * .283, .213 - c * .213 - s * .787, .715 - c * .715 + s * .715, .072 + c * .928 + s * .072]; return '#' + [0, 3, 6].map(i => clamp(Math.round(r * m[i] + g * m[i + 1] + b * m[i + 2]), 0, 255).toString(16).padStart(2, '0')).join(''); }
function altLook(L, n) { const o = { ...L }; for (const k of ['top', 'pants', 'trim', 'belt', 'cape', 'scarf', 'glove', 'maskC', 'maskT', 'band', 'hatC', 'hood', 'under', 'pads', 'shoe']) if (typeof o[k] === 'string') { o[k] = hueRot(o[k], n * 1.9); if (n === 2) o[k] = mix(o[k], '#15121c', .45); if (n === 3) o[k] = mix(o[k], '#f3ead6', .55); } return o; }
