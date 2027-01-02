'use strict';
/* ---------- running, two-way throws, and a named set of button strings for every fighter ----------
   string: [name, buttons, last strike, what it does: u launch, k knock down, o overhead, l low, b blast back] */
const STRINGS = {
  jeff: [['Roll Call', 'LP LP MP HP', 'upper', 'u'], ['Lock the Doors', 'MP MK HP', 'overhand', 'o'], ['House Fire', 'LK MK HK HP', 'lariat', 'b']],
  michelle: [['Three Winds', 'LK LK MK HK', 'spinheel', 'k'], ['Kite String', 'LP MK HK', 'axe', 'o'], ['Sea to Sky', 'MP MK HK HP', 'upper', 'u']],
  cameron: [['Ladeira', 'LK MK LK HK', 'au', 'u'], ['Drum Break', 'LP LK MK HP', 'headbutt', 'b'], ['Low Tide Samba', 'MK LK HK', 'sweep', 'l']],
  brendon: [['Ring Announcement', 'LP LP HP', 'lariat', 'k'], ['Main Gate', 'MP HP HK', 'dropkick', 'b'], ['Title Belt', 'LK MP HP HP', 'upper', 'u']],
  shihan: [['First Lesson', 'LP MP HP', 'dpalm', 'b'], ['Second Lesson', 'LK MK HK', 'spinheel', 'k'], ['Last Lesson', 'LP MP MK HP', 'chop', 'o']],
  shane: [['Four Points', 'LP MP HP HK', 'knee', 'u'], ['Kick the Pillar', 'LK LK MK HK', 'round', 'b'], ['Short Fuse', 'MP HP HP', 'elbowup', 'u']],
  sean: [['One-One-Two', 'LP LP MP', 'cross', 'b'], ['Count to Six', 'LP LP MP HP HP', 'upper', 'u'], ['Dig and Climb', 'MK MP HP', 'overhand', 'o']],
  seth: [['Quarter Past', 'LP LP LP MP', 'dpalm', 'b'], ['Half Past', 'LP MP LK HK', 'sweep', 'l'], ['On the Hour', 'LP LP MP HP HP', 'upper', 'u']],
  rai: [['Ebb', 'LP MP HP', 'whip', 'b'], ['Flow', 'LK MK HK', 'spinheel', 'u'], ['Spring Tide', 'MP MK HP HP', 'whip', 'k']],
  randy: [['First Round', 'LP MP HP', 'headbutt', 'b'], ['Second Round', 'LP LK MK HK', 'dropkick', 'k'], ['Regret', 'MP HP HK HP', 'overhand', 'o']],
  kyle: [['Knock, Knock', 'LP LP HP', 'elbow', 'b'], ['Forced Entry', 'MP MK HK', 'knee', 'u'], ['Clear the Stairs', 'LK MK HP HP', 'shoulder', 'k']],
  dan: [['Knead', 'LP MP HP', 'dpalm', 'b'], ['Fold', 'LK LP HP', 'chop', 'o'], ['Rest Ten Minutes', 'MP MK HP HK', 'shoulder', 'k']],
  al: [['Good Evening', 'LP LP MP HP', 'slash', 'k'], ['Your Card, Sir', 'LP MK HP', 'thrust', 'b'], ['Mind the Step', 'MP HP LK', 'sweep', 'l']],
  freddy: [['Opening Number', 'LP LP HP', 'lariat', 'k'], ['Key Change', 'LK MK HK', 'dropkick', 'b'], ['Big Finish', 'LP MP MK HK', 'spinheel', 'u']],
  charles: [['Break Ground', 'LP MP HP', 'swing', 'k'], ['Six Down', 'LK MK HP', 'overhand2', 'o'], ['Pat It Flat', 'MP HP HP', 'swing', 'b']],
  bzane: [['Four on the Floor', 'LP LK LP LK', 'martelo', 'b'], ['Drop', 'LP MP HP HK', 'windmill', 'u'], ['Cut the Bass', 'MK HK LK', 'cslide', 'l']],
  mark: [['Rough Cut', 'LP MP HP', 'tiger', 'b'], ['Split the Block', 'MP HP HP', 'chop', 'o'], ['Keystone', 'LK MP HP', 'upper', 'u']],
  nate: [['Ground Rules', 'LP MP LK', 'sweep', 'l'], ['No Referee', 'LP LP HP HK', 'knee', 'u'], ['Turn the Lights Off', 'MP MK HP', 'overhand', 'k']],
  rose: [['Deadhead', 'LP MP HP', 'dpalm', 'b'], ['Prune', 'LK MK HK', 'axe', 'o'], ['Repot', 'LP LK MP HP', 'upper', 'u']],
  reff: [['One', 'LP MP HP', 'dpalm', 'b'], ['Two', 'LK MK HK', 'spinheel', 'k'], ['Three', 'LP LP MP HP HP', 'upper', 'u']],
  rizz: [['Come Closer', 'LP MP HP', 'chop', 'o'], ['Closer', 'LK MK HK', 'spinheel', 'u'], ['Gotcha', 'LP LP MK HP', 'dpalm', 'b']],
  mopp: [['Once Over', 'LP MP HP', 'swing', 'k'], ['Under the Sofa', 'LK MK HK', 'sweep', 'l'], ['Deep Clean', 'MP HP HP', 'swinglow', 'u']],
};
/* a quick flick back then forward; walking back and then attacking forward is not one */
function flick(p, F) { const h = p.hist, n = h.length, a = h[n - 1], f = F > 0 ? 6 : 4, b = F > 0 ? 4 : 6; if (!a || a.d !== f || p.t - a.t > 7) return false; let i = n - 2; if (i >= 0 && h[i].d === 5) i--; return i >= 0 && h[i].d === b && p.t - h[i].t < 13; }
const PROPN = { u: 'Launches', k: 'Knocks down', o: 'Overhead', l: 'Low', b: 'Blasts them away' };
const strOf = d => STRINGS[d.id] || STRINGS[d.base] || STRINGS.jeff;
const RUNM = { wrestle: ['lariat', 'dropkick'], lucha: ['lariat', 'dropkick'], judo: ['shoulder', 'cslide'], hung: ['shoulder', 'side'], bjj: ['shoulder', 'cslide'], capo: ['headbutt', 'cslide'], tkd: ['elbow', 'side'], boxing: ['overhandq', 'body'], break: ['shoulder', 'cslide'], drunk: ['headbutt', 'dropkick'], shovel: ['swing', 'dropkick'], mop: ['swing', 'dropkick'], kalari: ['whip', 'cslide'], cane: ['thrust', 'side'] };
const THROWB = { suplex: 'slam', hip: 'suplex', knee: 'toss', slam: 'suplex', toss: 'suplex', trip: 'hip', lift: 'slam' };
function mkMove(def, key, id, o = {}) { const q = S[id], st = STANCE[def.style].base, s = o.s || Math.min(q.s, 9), a = q.a + (o.a || 0), r = o.r || Math.min(q.r, 20); return { key, kind: 'normal', def: q, s, a, r, dmg: Math.round((o.d || 96) * def.stats[2]), lv: q.lv || 'h', kb: q.kb || 7, heavy: 1, stun: 23, limb: q.limb, rx: (q.rx || 11) + 5, cat: 'X', keys: strikeKeys(q, st, s, a, r), ...o.x }; }
{
  const b0 = buildMoves; buildMoves = d => { const M = b0(d), R_ = RUNM[d.style] || ['shoulder', 'side']; M.runP = mkMove(d, 'runP', R_[0], { s: 7, r: 22, d: 98, x: { run: 1, kb: 10 } }); M.runK = mkMove(d, 'runK', R_[1], { s: 7, r: 24, d: 94, x: { run: 1, kd: 1, kb: 8 } }); strOf(d).forEach((q, i) => { const p = q[3], m = M['x' + i] = mkMove(d, 'x' + i, q[2], { d: 84, x: { str: q[0] } }); m.up = p === 'u' ? 1 : 0; m.kd = p === 'k' || p === 'l' ? 1 : 0; m.lv = p === 'o' ? 'o' : p === 'l' ? 'l' : 'h'; if (p === 'b') m.kb = 13; if (p === 'u') m.cat = 'H'; }); return M; };
  /* --- reading: two buttons together, and quick back-forward motions --- */
  const r0 = Fighter.prototype.read; Fighter.prototype.read = function () {
    const p = this.pad; if (!p) { const c = r0.call(this); if (c.dash === 1 && this.dist() > 230) this.ai.runT = 34; return c; }
    const q = p.q[0], six = q && /^[LMH][PK]$/.test(q.k); if (six) { const m = Math.abs((p.last.MP || -99) - (p.last.MK || -99)) < 4 && (q.k === 'MP' || q.k === 'MK'); if (m) { p.q = p.q.filter(e => e.k !== 'MP' && e.k !== 'MK'); p.last.MP = p.last.MK = -99; p.q.unshift({ k: 'SP', t: p.t }); } else if (p.t - q.t < 2) { const k = p.q; p.q = []; const c = r0.call(this); p.q = k; return c; } }
    const c = r0.call(this); if (six && c.key && c.key.length > 1 && c.key !== 'super' && c.key !== 'throw' && this.y <= 0 && flick(p, this.face)) c.key = c.raw[1] === 'P' ? 'n' : 'd'; c.run = p.h.RN; if (c.raw === 'RN') { c.key = null; p.q = p.q.filter(e => e.k !== 'RN'); } return c;
  };
  /* --- strings --- */
  const c0 = Fighter.prototype.cancel; Fighter.prototype.cancel = function (m, sp) {
    const c = this.cmd; if (!sp && m.kind === 'normal' && !m.air && this.y <= 0 && c && !m.run && m.cat !== 'X') {
      const base = m.sq || (/^[fb]?[LMH][PK]$/.test(m.key) ? [m.key.slice(-2)] : null), ST_ = strOf(this.def); let raw = /^[LMH][PK]$/.test(c.raw || '') && !c.down ? c.raw : null;
      if (this.ai && m.hit === 1 && base && !m.ask) { m.ask = 1; if (Math.random() < this.ai.L.cb * .55) { const o = ST_.map(s => s[1].split(' ')).filter(k => k.length > base.length && base.every((b, i) => b === k[i])); if (o.length) m.nx = pick(o)[base.length]; } } if (this.ai && m.nx) raw = m.nx;
      if (CH.auto && this.pad && raw && c.raw === 'LP') { const nx = m.cat === 'L' ? 'MP' : m.cat === 'M' ? 'HP' : null, sq = base && base.length > 1 ? null : nx; if (sq && this.start(sq)) { this.mv.sq = [...(base || []), sq]; this.eat(c); return; } if (!nx && !m.ato) { const k = ['f', 'd', 'n', 'b'].find(k => ['rush', 'rise', 'spin'].includes(this.def.sp[k][0])) || 'n'; if (this.start(k)) { this.eat(c); return; } } }
      if (raw && base) { const n = [...base, raw], i = ST_.findIndex(s => s[1].startsWith(n.join(' ')) && (s[1].length === n.join(' ').length || s[1][n.join(' ').length] === ' ')); if (i >= 0) { const full = ST_.findIndex(s => s[1] === n.join(' ')), more = ST_.some(s => s[1].startsWith(n.join(' ') + ' ')); const k = full >= 0 && !more ? 'x' + full : full >= 0 && this.cmd.mx <= 0 && !more ? 'x' + full : /^[fb][LMH][PK]$/.test(c.key || '') && c.key.slice(1) === raw && !c.key.endsWith('fHP') ? c.key : raw; if (this.start(k)) { this.eat(c); this.mv.sq = n; this.mv.ch = (m.ch || 0) + 1; if (this.mv.str) { this.say = this.mv.str; } return; } } }
    } return c0.call(this, m, sp);
  };
  /* --- run --- */
  const u0 = Fighter.prototype.update; Fighter.prototype.update = function () {
    const sta = this.sta == null ? 100 : this.sta; if (this.st !== 'run') this.sta = Math.min(100, sta + (this.y > 0 ? .25 : .55));
    const c1 = this.cmd, hold = this.pad ? this.pad.x * this.face > 0 : this.ai.runT > 0; if (this.ai && this.ai.runT > 0) this.ai.runT--;
    if (W.phase === 'fight' && this.y <= 0 && (this.st === 'dash' && this.dd > 0 && this.f >= 10 && hold || this.pad && this.pad.h.RN && ['idle', 'walk'].includes(this.st)) && this.sta > 12) { this.go('run', 6); this.rp = 0; AU.hit('swish'); }
    if (this.st === 'run') {
      this.t++; this.f++; if (this.inv > 0) this.inv--; const c = this.cmd = this.read(), F = this.face; this.vf = lerp(this.vf, F, .42); if (!CH.run) this.sta -= 1.15; this.vx = lerp(this.vx, F * 8.6 * this.spd, .3); this.rp = (this.rp || 0) + Math.abs(this.vx) / 132; this.show2(runPose(this, this.rp)); if (this.f % 7 === 0) dust(this.x - F * 20, 2); if (this.f % 3 === 0) this.ghost.push({ J: this.J, x: this.x, y: this.y, vf: this.vf, a: .2 });
      if (c.key) { const k = c.key, raw = c.raw || k, far = k.length === 1 || k === 'super'; if (far) { if (this.start(k)) this.eat(c); } else if (k === 'throw') { this.start('throw'); this.mv.rg = 1; this.eat(c); } else { this.start(/P$/.test(raw) ? 'runP' : 'runK'); this.eat(c); this.vx = F * 7; } if (this.st === 'run') this.eat(c); }
      else if (c.up) { this.jx = 1.5; this.go('prejump', 3); } else if (this.sta <= 0 || !(this.pad ? this.pad.x * F > 0 || this.pad.h.RN : this.ai.runT > 0 && this.dist() > 92) || c.down) { if (this.ai && this.dist() < 120 && Math.random() < .6) this.start(pick(['runP', 'runK', 'throw'])); else this.go('idle', 9); }
      this.phys(); return;
    }
    u0.call(this); const m = this.mv; if (m && m.kind === 'normal' && m.run && this.f < m.s + m.a) this.vx = this.face * 7.2; if (m && m.rg && this.f < 9) this.vx = this.face * 8; if (m && m.str && m.hit === 1 && !m.told) { m.told = 1; txt(m.str.toUpperCase(), this.x, -236, this.FX.c1); }
  };
  /* --- throws: hold back to throw behind you, run in to tackle --- */
  const t0 = startThrow; startThrow = (A, kind, dmg, sp) => { const c = A.cmd || {}, rg = A.mv && A.mv.rg, back = !sp && !rg && (A.pad ? c.mx < 0 : Math.random() < .3); if (!back) return t0(A, rg ? 'slam' : kind, rg ? dmg * 1.12 : dmg, sp); const k = THROWB[kind] || 'suplex'; A.face *= -1; t0(A, k, dmg, sp); const g = A.mv && A.mv.g; if (g) A.mv.g = { ...g, v: [[0, -46, 0, 0, POSE.held, 0], ...g.v.slice(1)] }; };
  const rr = resetRound; resetRound = f => { rr(f); for (const q of W.fs) q.sta = 100; };
}
/* a real sprint: drive off the back foot, knees up, arms pumping against the legs */
function runPose(f, p) { const leg = u => { u = ((u % 1) + 1) % 1; if (u < .36) { const k = u / .36; return [46 - 98 * k, k > .7 ? (k - .7) * 16 : 0, k > .6 ? -(k - .6) * 1.7 : .1 * (1 - k)]; } const k = (u - .36) / .64, e = ss(k); return [-52 + 98 * e, 5 + Math.sin(k * PI) * 46 * (1 - k * .25), -1.05 * (1 - k) + .25 * k]; }, a = leg(p), b = leg(p + .5), s = Math.sin(p * TAU), two = f.look.weapon === 'shovel' || f.look.weapon === 'mop'; return P({ h: [10, 84 + Math.abs(Math.sin(p * TAU + .6)) * 7], l: .44 + s * .03, c: .06, t: s * .75, d: -.3, a: two ? [34, -4] : [-s * 34 + 6, -16 + Math.max(0, -s) * 18], b: two ? [6, -24] : [s * 34, -18 + Math.max(0, s) * 18], f: a, g: b, o: .2 }); }
BTN.push('RN', 'BL');
