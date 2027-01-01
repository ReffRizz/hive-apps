'use strict';
/* ---------- materials: skin, cloth and leather each take light their own way ---------- */
let CURL = null, SHINE = {};
{
  const d0 = drawBody; drawBody = (g, f, o) => { const k = CURL; CURL = f.look || null; if (f.flat && f.flatLook) CURL = f.flatLook; d0(g, f, o); CURL = k; };
  const at = (a, b, u, nx, ny, o) => [a.x + (b.x - a.x) * u + nx * o, a.y + (b.y - a.y) * u + ny * o];
  shadeSeg = (g, a, b, r1, rm, r2, col, lx) => {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; let nx = -dy / d, ny = dx / d; if (nx * lx + ny * -.9 < 0) { nx = -nx; ny = -ny; }
    const off = (k, p) => ({ x: p.x + nx * k, y: p.y + ny * k }), L = CURL, skin = L && (col === L.skin), hard = L && !skin && (col === L.shoe || L.style === 'jacket' && col === L.top || L.style === 'plate' && col === L.top);
    g.fillStyle = dark(col, .42); g.beginPath(); seg(g, a, b, r1, rm, r2); g.fill();
    g.fillStyle = mix(dark(col, .42), col, .55); g.beginPath(); seg(g, off(r1 * .16, a), off(r2 * .16, b), r1 * .86, rm * .88, r2 * .86); g.fill();
    g.fillStyle = col; g.beginPath(); seg(g, off(r1 * .32, a), off(r2 * .3, b), r1 * .68, rm * .68, r2 * .7); g.fill();
    g.lineCap = 'round';
    if (skin) { /* muscle: a soft swell on the belly of the limb and a line where it ends */
      g.fillStyle = rgba(light(col, .34), .62); g.save(); const c = at(a, b, .36, nx, ny, rm * .42); g.translate(c[0], c[1]); g.rotate(Math.atan2(dy, dx)); g.beginPath(); g.ellipse(0, 0, d * .25, rm * .21, 0, 0, TAU); g.fill(); g.restore();
      g.strokeStyle = rgba(dark(col, .55), .5); g.lineWidth = 1.3; g.beginPath(); g.moveTo(...at(a, b, .2, nx, ny, -rm * .5)); g.quadraticCurveTo(...at(a, b, .55, nx, ny, -rm * .12), ...at(a, b, .8, nx, ny, -r2 * .5)); g.stroke();
    } else if (hard) { g.strokeStyle = rgba(light(col, .5), .75); g.lineWidth = Math.max(1.2, rm * .15); g.beginPath(); g.moveTo(...at(a, b, .1, nx, ny, r1 * .6)); g.quadraticCurveTo(...at(a, b, .35, nx, ny, rm * .66), ...at(a, b, .62, nx, ny, rm * .5)); g.stroke(); }
    else { /* cloth: folds gather at the joint, and hang along the limb */
      g.strokeStyle = rgba(dark(col, .55), .62); g.lineWidth = 1.4; g.beginPath(); for (const [u, w, s] of [[.84, .9, 1], [.72, .62, -1], [.13, .8, 1]]) { const r = (u < .5 ? r1 : r2) * .8; g.moveTo(...at(a, b, u, nx, ny, r * s)); g.quadraticCurveTo(...at(a, b, u - .05, nx, ny, r * s * .3), ...at(a, b, u + .04, nx, ny, r * s * (.9 - w * 1.5))); } g.stroke();
      g.strokeStyle = rgba(light(col, .3), .5); g.lineWidth = 1.5; g.beginPath(); g.moveTo(...at(a, b, .18, nx, ny, r1 * .66)); g.quadraticCurveTo(...at(a, b, .42, nx, ny, rm * .7), ...at(a, b, .64, nx, ny, rm * .52)); g.stroke(); }
    if (RIMC && OPT.quality) { const q = nx * -lx + ny * -.2 < 0 ? -1 : 1; g.strokeStyle = RIMC; const ga = g.globalAlpha; g.globalAlpha = ga * .42; g.lineWidth = 1.6; g.beginPath(); g.moveTo(...at(a, b, .04, nx, ny, q * (r1 - 1.2))); g.quadraticCurveTo(...at(a, b, .4, nx, ny, q * (rm - 1.2)), ...at(a, b, .96, nx, ny, q * (r2 - 1))); g.stroke(); g.globalAlpha = ga; }
    g.lineCap = 'butt';
  };
  /* nothing goes through the floor: knees, elbows and hands rest on it */
  const s0 = solve; solve = (p, b) => { const J = s0(p, b); for (const k of ['kL', 'kN', 'eL', 'eN', 'wL', 'wN', 'hip', 'hd']) { const lim = k[0] === 'k' ? -9 : k === 'hd' ? -13 : -6; if (J[k].y > lim) J[k].y = lim; } return J; };
  /* laces, soles and trouser hems */
  const l0 = drawLeg; drawLeg = (g, J, side, L, b, lx) => { l0(g, J, side, L, b, lx); const a = J['a' + side], n = J['k' + side], k = b.lw || b.w; if (L.shoe) { g.save(); g.translate(a.x, a.y); g.rotate(J['f' + side]); g.strokeStyle = rgba(light(L.shoe, .6), .8); g.lineWidth = 1.3; g.beginPath(); for (let i = 0; i < 3; i++) { g.moveTo(3.5 + i * 3.4, -3.6 + i * 1.5); g.lineTo(6.6 + i * 3.4, -.6 + i * 1); } g.stroke(); g.restore(); } if (!L.shorts && !L.boot && (L.bag || 0) > .4) { const an = Math.atan2(a.y - n.y, a.x - n.x), r = 5.2 * k * (1 + L.bag * .75), x = a.x - Math.cos(an) * 2, y = a.y - Math.sin(an) * 2; g.strokeStyle = rgba(dark(L.pants, .5), .8); g.lineWidth = 2; g.beginPath(); g.moveTo(x - Math.sin(an) * r, y + Math.cos(an) * r); g.quadraticCurveTo(x + Math.cos(an) * 4, y + Math.sin(an) * 4, x + Math.sin(an) * r, y - Math.cos(an) * r); g.stroke(); } };
}
/* ---------- air between the fighters and the back wall, and light on the floor they stand on ---------- */
{ const d0 = drawStage; const haze = (g, id, cx, t) => { if (!OPT.quality || typeof R3 !== 'undefined' && R3.on) return; const s = STAGES[id], c = s.rim; const a = g.globalAlpha; g.globalAlpha = .17; g.drawImage(glowSp(c), cx - 820, -330, 1640, 420); g.globalAlpha = .15; g.drawImage(glowSp(c), cx - 420 + Math.sin(t * .006) * 30, -30, 840, 190); g.globalAlpha = a; }; drawStage = (g, id, cx, t, F) => { d0(g, id, cx, t, F); haze(g, id, cx, t); }; }
/* ---------- faces beside the life bars, and they react ---------- */
function faceOf(f, hurt_) { const k = hurt_ ? 'pf1' : 'pf0', key = f.def.id + (f.look.top || ''); if (!f[k] || f[k].key !== key) { const c = document.createElement('canvas'); c.width = c.height = 128; /* cropped to the head when drawn */ portrait(c, { ...f.def, look: f.look }, hurt_ ? 'hurt' : ''); c.key = key; f[k] = c; } return f[k]; }
{ const h0 = drawHud; drawHud = (g, cw, ch) => { h0(g, cw, ch); if (W.mods.sil) return; const k = clamp(cw / DPR / 860, .64, 1.25) * DPR, pad = 14 * k, y = 13 * k + 21 * k + 10 * k, n = 38 * k; for (const f of W.fs) { if (f.juke) continue; const s = f.side, x = s ? cw - pad - n : pad, hit = f.hurtT > 0, j = hit ? rnd(-1, 1) * 2 * k : 0; g.fillStyle = INK; g.beginPath(); g.moveTo(x - 3 * k + 5 * k, y - 3 * k); g.lineTo(x + n + 3 * k, y - 3 * k); g.lineTo(x + n - 2 * k, y + n + 3 * k); g.lineTo(x - 3 * k, y + n + 3 * k); g.fill(); g.save(); g.beginPath(); g.moveTo(x + 4 * k, y); g.lineTo(x + n, y); g.lineTo(x + n - 4 * k, y + n); g.lineTo(x, y + n); g.clip(); g.translate(x + j, y + j); if (s) { g.translate(n, 0); g.scale(-1, 1); } g.drawImage(faceOf(f, hit || f.hp <= 0), 26, 8, 84, 84, 0, 0, n, n); g.restore(); if (hit) { g.fillStyle = 'rgba(216,32,42,.35)'; g.fillRect(x, y, n, n); } } }; }
