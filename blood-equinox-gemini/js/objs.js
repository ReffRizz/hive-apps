/* realistic thrown things, painted with Gemini. Only the look changes: size, speed and hits stay the same */
{
  const T = {"bolt": [2, 978, 111, 400], "rock": [117, 978, 178, 400], "vine": [299, 978, 160, 400], "iron": [463, 978, 127, 400], "pool": [594, 978, 240, 100], "burst": [838, 978, 205, 240], "drop": [1047, 978, 46, 160], "loaf": [2, 2, 240, 82], "card": [246, 2, 173, 240], "bottle": [490, 2, 240, 70], "gear": [734, 2, 239, 240], "puck": [978, 2, 227, 240], "sheet": [1222, 2, 240, 234], "ink": [2, 246, 239, 240], "soil": [246, 246, 240, 160], "foam": [490, 246, 240, 167], "fire": [734, 246, 240, 131], "spear": [978, 246, 240, 89], "water": [1222, 246, 240, 183], "wind": [2, 490, 176, 240], "packet": [246, 490, 240, 126], "ring": [490, 490, 189, 240], "glass": [734, 490, 240, 209], "yyv": [978, 490, 229, 240], "light": [1222, 490, 240, 142], "slab": [2, 734, 238, 240], "petal": [246, 734, 188, 240], "leaf": [490, 734, 240, 169], "soul": [734, 734, 240, 126], "yy": [978, 734, 236, 240], "spark": [1222, 734, 240, 226]};
  const im = new Image(); im.src = 'gs/objs.webp?v=g22';
  /* what each fighter throws: [picture, size, spin, anchor] */
  const WHO = { jeff: { orb: 'fire' }, michelle: { blade: 'wind' }, rai: { wave: 'water', blade: 'water' }, charles: { soul: 'soul', wave: 'soil' }, mopp: { wave: 'foam' }, cameron: { wave: 'leaf' }, john: { orb: 'glass' }, steve: { orb: 'puck' }, myke: { card: 'sheet' }, james: { flame: 'spear', orb: 'light' }, cipheris: { orb: 'packet' }, rizz: { yy: 'yyv' } };
  const ANY = { flame: 'spear', gear: 'gear', bottle: 'bottle', loaf: 'loaf', card: 'card', rock: 'slab', petal: 'petal', ink: 'ink', ring: 'ring', yy: 'yy', soul: 'soul' };
  const SZ = { fire: 118, spear: 150, water: 150, wind: 104, packet: 120, ring: 92, glass: 62, yyv: 76, light: 132, slab: 76, petal: 96, leaf: 140, soul: 128, yy: 70, loaf: 84, card: 52, bottle: 80, gear: 66, puck: 36, sheet: 62, ink: 104, soil: 138, foam: 140 };
  const SPIN = { loaf: .3, card: .5, bottle: .38, gear: .3, slab: .16, sheet: .22, glass: .3, yy: .2, yyv: .2, puck: .5 }, HEAD = { fire: 1, spear: 1, packet: 1, light: 1, soul: 1 }, GLOW = { fire: 1, spear: 1, packet: 1, light: 1, soul: 1, yy: 1, yyv: 1, wind: 1, ring: 1 };
  const art = p => { const id = p.o && p.o.def && p.o.def.id, w = WHO[id]; if (w && w[p.sh]) return w[p.sh]; return p.o && p.o.def && p.o.def.custom ? '' : ANY[p.sh] || ''; };
  const d0 = drawProj; drawProj = g => {
    const all = W.proj; if (!im.complete || !im.naturalWidth || !all.length) return d0(g);
    const mine = all.filter(art); W.proj = all.filter(p => !art(p)); try { d0(g); } finally { W.proj = all; }
    for (const p of mine) {
      const n = art(p), q = T[n], t = p.t, k0 = SZ[n] * (p.r / 22) ** (n === 'slab' ? 0 : 1) * Math.min(1, .3 + t / 6) * (p.ex ? 1.25 : 1) / Math.max(q[2], q[3]), w = q[2] * k0, h = q[3] * k0, d = Math.sign(p.vx) || 1, wave = p.sh === 'wave';
      g.save(); g.translate(p.x, p.y); g.imageSmoothingQuality = 'high';
      if (GLOW[n]) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5; const s = Math.max(h, 50) * 1.5; g.drawImage(glowSp(p.fx.c1), -s, -s, s * 2, s * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      g.scale(d, 1);
      if (wave) { const b = 1 + Math.sin(t * .4) * .05; g.drawImage(im, q[0], q[1], q[2], q[3], -w * .55, 8 - h * b, w, h * b); }
      else if (HEAD[n]) { const b = 1 + Math.sin(t * .7) * .06; g.drawImage(im, q[0], q[1], q[2], q[3], -w * .78, -h * b / 2, w, h * b); }
      else { if (SPIN[n]) { for (let i = 2; i > 0; i--) { g.save(); g.translate(-Math.abs(p.vx) * i * 1.4, 0); g.rotate((t - i * 1.5) * SPIN[n]); g.globalAlpha = .16; g.drawImage(im, q[0], q[1], q[2], q[3], -w / 2, -h / 2, w, h); g.restore(); } g.globalAlpha = 1; g.rotate(t * SPIN[n]); } g.drawImage(im, q[0], q[1], q[2], q[3], -w / 2, -h / 2, w, h); }
      g.restore();
    }
  };
  /* real sparks on a clean heavy hit */
  const f0 = drawFx; drawFx = g => {
    f0(g); if (!im.complete || !im.naturalWidth) return; const q = T.spark;
    for (const e of W.fx) if (e.k === 'hit' && e.t < 10) { const k = e.t / 10, s = (e.big ? 150 : 80) * (.5 + .7 * k); g.save(); g.translate(e.x, e.y); g.rotate(e.a || 0); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - k) * .9; g.drawImage(im, q[0], q[1], q[2], q[3], -s / 2, -s / 2, s, s); g.restore(); }
  };
  /* things that come up through the floor in a finisher */
  const ready = () => im.complete && im.naturalWidth, put = (g, n, x, y, h, a = 0) => { const q = T[n], w = h * q[2] / q[3]; g.save(); g.translate(x, y); g.rotate(a); g.drawImage(im, q[0], q[1], q[2], q[3], -w / 2, -h, w, h); g.restore(); };
  const SPK = { john: 'bolt', jeff: 'rock', rose: 'vine' }, i0 = BEAT.impale; BEAT.impale = (A, D, t, r) => {
    const z = i0(A, D, t, r); if (t === 20 && ready()) { const n = SPK[A.def.id] || 'iron', L = n === 'bolt' ? [[-46, 150, -.05], [46, 158, .05], [0, 232, 0]] : [[-62, 120, -.16], [62, 126, .16], [-32, 168, -.07], [33, 172, .07], [0, 214, 0]];
      W.rdraw = g => { const q = r.end ? 999 : r.t; L.forEach(([x, h, a], i) => { const u = clamp((q - 19 - i * .6) / 4, 0, 1); if (u <= 0) return; g.save(); g.beginPath(); g.rect(D.x - 200, -400, 400, 412); g.clip(); g.fillStyle = 'rgba(4,2,8,.55)'; g.beginPath(); g.ellipse(D.x + x, 8, 24, 5, 0, 0, TAU); g.fill(); put(g, n, D.x + x, 10 + h * (1 - u), h, a); g.restore(); }); }; } return z; };
  /* blood that looks wet */
  const red = c => /^#([7-9a-f])[0-9a-f]([0-3])[0-9a-f]([0-4])/i.test(c);
  window.SPLAT = (g, s) => { if (!ready() || !red(s.c)) return false; const q = T.pool, w = s.s * 4.6; g.globalAlpha = .86; g.drawImage(im, q[0], q[1], q[2], q[3], s.x - w / 2, s.y - w * .17, w, w * .34); g.globalAlpha = 1; return true; };
  const d9 = drawParts; drawParts = g => { const all = W.parts, D = all.filter(p => p.p === 'dust' || p.p === 'smoke'); if (!D.length) return d9(g); W.parts = all.filter(p => !(p.p === 'dust' || p.p === 'smoke')); try { d9(g); } finally { W.parts = all; } for (const p of D) { const a = clamp(p.l / (p.m * .6), 0, 1), r = p.s * (3.4 - a * 1.4); g.globalAlpha = a * .42; g.drawImage(glowSp(p.c), p.x - r, p.y - r, r * 2, r * 2); } g.globalAlpha = 1; };
  const p0 = drawParts; drawParts = g => { const all = W.parts; if (!ready() || all.length > 420) return p0(g); const B = all.filter(p => p.p === 'blood' && red(p.c)); if (!B.length) return p0(g); W.parts = all.filter(p => !(p.p === 'blood' && red(p.c))); try { p0(g); } finally { W.parts = all; } const q = T.drop; g.globalAlpha = 1; for (const p of B) { const v = Math.hypot(p.vx, p.vy), h = p.s * (2.2 + v * .22), w = p.s * 1.7; g.save(); g.translate(p.x, p.y); g.rotate(Math.atan2(p.vy, p.vx) - PI / 2); g.drawImage(im, q[0], q[1], q[2], q[3], -w / 2, -h * .7, w, h); g.restore(); } };
  const b0 = bigBlood; bigBlood = (x, y, n) => { b0(x, y, n); if ((n || 40) > 14) W.fx.push({ k: 'gush', x, y, t: 0, n: Math.min(90, n || 40), a: (x * 7.3 + y * 3.1) % 6.28 }); };
  const f2 = drawFx; drawFx = g => { const all = W.fx, cuts = all.filter(e => e.k === 'lash'); if (cuts.length) W.fx = all.filter(e => e.k !== 'lash'); try { f2(g); } finally { W.fx = all; }
    /* a cut is one clean streak of light */
    for (const e of cuts) { if (e.t > 13) continue; const u = e.t / 13, y2 = e.y2 == null ? e.y : e.y2, dx = e.x2 - e.x, dy = y2 - e.y, l = Math.hypot(dx, dy) || 1; g.save(); g.translate((e.x + e.x2) / 2, (e.y + y2) / 2); g.rotate(Math.atan2(dy, dx)); g.globalCompositeOperation = 'lighter'; for (const [c, w, a] of [[e.d || e.c, 15, .5], ['#ffffff', 5, 1]]) { const h = w * (1 - u), r = l * (.42 + .3 * Math.min(1, e.t / 4)); g.globalAlpha = a * (1 - u); g.fillStyle = c; g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, -h, r, 0); g.quadraticCurveTo(0, h, -r, 0); g.fill(); } g.restore(); } if (!ready()) return; const q = T.burst; for (const e of W.fx) if (e.k === 'gush' && e.t < 14) { const u = e.t / 14, s = (80 + e.n * 1.6) * (.45 + .75 * u); g.save(); g.translate(e.x, e.y + u * u * 30); g.rotate(e.a); g.globalAlpha = Math.min(1, (1 - u) * 2); g.drawImage(im, q[0], q[1], q[2], q[3], -s / 2, -s / 2, s, s); g.restore(); } };
}
