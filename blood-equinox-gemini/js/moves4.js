'use strict';
/* ---------- stick motions: quarter, half and full circles, spread around so no two fighters play the same hand ----------
   a light button is quick and short, a heavy one is slow, goes further and hits hardest */
const MOT = { qcf: [[2, 3, 6], '↓↘→'], qcb: [[2, 1, 4], '↓↙←'], dp: [[6, 2, 3], '→↓↘'], rdp: [[4, 2, 1], '←↓↙'], hcf: [[4, 2, 6], '←↙↓↘→', 40], hcb: [[6, 2, 4], '→↘↓↙←', 40], dd: [[2, 5, 2], '↓ ↓', 20] };
const MORD = ['hcf', 'hcb', 'dp', 'rdp', 'dd', 'qcf', 'qcb'];
const MOPT = { proj: 'qcfP hcfP qcbP qcfK', wave: 'qcfK hcfK ddK qcfP', rise: 'dpP dpK rdpK ddP', rush: 'qcfP qcbP hcfP qcfK', spin: 'qcbK hcbK qcfK', grab: 'hcbP hcfP hcbK', counter: 'qcbP rdpP qcbK', dive: 'qcfK ddK qcbK', port: 'rdpP dpK rdpK', trap: 'ddP ddK qcbK', slam: 'ddK ddP qcbP', slide: 'qcfK hcfK qcbK', buff: 'ddP ddK', whip: 'hcfP qcbP hcbP' };
const SMOT = [[[2, 3, 6, 2, 3, 6], 'P', '↓↘→ ↓↘→ + P'], [[2, 1, 4, 2, 1, 4], 'P', '↓↙← ↓↙← + P'], [[2, 3, 6, 2, 3, 6], 'K', '↓↘→ ↓↘→ + K'], [[2, 1, 4, 2, 1, 4], 'K', '↓↙← ↓↙← + K'], [[6, 2, 4, 6, 2, 4], 'P', '→↘↓↙← twice + P']];
/* rise moves led by a kick want a kick; two motions that hide inside each other never share a button */
const MIX = { qcf: 'hcf', hcf: 'qcf', qcb: 'hcb', hcb: 'qcb' }, MCA = new Map();
function motionsOf(d) {
  let M = MCA.get(d); if (M) return M; M = {}; const i = Math.max(0, R.findIndex(r => r.id === (d.custom ? d.base : d.id))), used = [], cost = m => used.includes(m) ? 9 : used.includes((MIX[m.slice(0, -1)] || '') + m.slice(-1)) ? 5 : 0;
  ['n', 'f', 'd', 'b'].forEach((k, j) => { const [t, , o] = d.sp[k]; let L = (MOPT[t] || 'qcfP').split(' '); if (t === 'rise') L = o.kick || o.knee ? ['dpK', 'rdpK', 'ddK', 'dpP'] : ['dpP', 'rdpP', 'ddP', 'dpK']; const r = (i * 7 + j * 3) % L.length; L = [...L.slice(r), ...L.slice(0, r), 'qcfP', 'qcbP', 'qcfK', 'qcbK', 'dpP', 'dpK', 'rdpP', 'rdpK', 'ddP', 'ddK']; L = L.filter(m => MOT[m.slice(0, -1)]); let b = L[0]; for (const m of L) if (cost(m) < cost(b)) b = m; M[k] = b; used.push(b); });
  M.list = MORD.flatMap(m => ['n', 'f', 'd', 'b'].filter(k => M[k].slice(0, -1) === m).map(k => [k, MOT[m][0], M[k].slice(-1) === 'P', MOT[m][2] || 30])); M.sup = d.sup[0] === 'grab' ? SMOT[4] : SMOT[i % 4]; MCA.set(d, M); return M;
}
const motLabel = (d, k) => { const m = motionsOf(d)[k]; return `${MOT[m.slice(0, -1)][1]} + ${m.slice(-1)}`; };
function superMotion(f, p, P_, F) { const [s, b] = motionsOf(f.def).sup; return (b === 'P') === !!P_ && p.motion(s, F, s[0] === 6 ? 64 : 50); }
function motionKey(f, p, P_, F) { if (P_ && f.moves.fc && circle(p)) return 'fc'; for (const [k, s, b, w] of motionsOf(f.def).list) if (b === !!P_ && p.motion(s, F, w)) return k; return null; }
/* a full turn of the stick, either way round, starting anywhere */
function circle(p) { const S = new Set(); let n = 0; for (let i = p.hist.length - 1; i >= 0; i--) { const h = p.hist[i]; if (i < p.hist.length - 1 && p.t - p.hist[i + 1].t > 52) break; if (h.d !== 5) { S.add(h.d); n++; } } const u = S.has(8) || S.has(7) || S.has(9); return u && S.has(4) && S.has(6) && S.has(2) && n >= 5; }
/* the big ones */
const TURN = { brendon: ['The Whole Ring', 'suplex'], otis: ['The World Turns Over', 'slam'], dan: ['Group Hug', 'suplex'], nate: ['Nobody Leaves', 'hip'], katie: ['Pile-Up', 'slam'], mark: ['Capstone', 'slam'], steve: ['Whiteout', 'suplex'], freddy: ['Last Dance', 'suplex'] };
{
  const b0 = buildMoves; buildMoves = d => { const M = b0(d), T = TURN[d.id] || d.custom && TURN[d.base]; if (T) M.fc = { key: 'fc', kind: 'special', t: 'grab', name: T[0], o: { k: T[1], r: 104, pw: 1.3 }, cat: 'S', lv: 'h', heavy: 1, free: 1, turn: 1 }; return M; };
  const PWR = { L: .9, M: 1, H: 1.14 };
  const s0 = Fighter.prototype.start; Fighter.prototype.start = function (k) {
    const r = s0.call(this, k), m = this.mv; if (!r || !m || m.kind !== 'special') return r; let s = this.cmd && this.pad && /^[LMH]$/.test(this.cmd.str || '') && this.cmd.raw !== 'SP' ? this.cmd.str : this.pad ? 'M' : 'LMMH'[Math.random() * 4 | 0];
    const o = m.o = { ...m.o }; m.lvl = s; o.pw = (o.pw || 1) * PWR[s]; if (m.turn) { m.armor = 1; this.f = -3; if (this.cmd && this.cmd.easy) o.pw = 1.02 * PWR[s]; return r; }
    if (s === 'M') return r; const H = s === 'H'; m.sf = H ? 1.16 : .84; if (H) this.f = -3; if (m.t === 'spin') { o.n = Math.max(2, (o.n || 3) + (H ? 1 : -1)); if (H) o.pw *= .84; } else if (m.t === 'grab') o.r += H ? -5 : 9; else if (m.t === 'rush' && H && !o.flur) o.far = 1; else if (m.t === 'trap') o.d = Math.max(14, o.d + (H ? 8 : -8)); return r;
  };
  /* heavy and light shots and slides cover different ground */
  const sp0 = spStep; spStep = (f, m, t) => { sp0(f, m, t); if (m.t === 'slide' && m.sf && m.sf !== 1 && t > 5 && t < 22) f.x += f.face * (m.sf - 1) * 16; };
  const r0 = Fighter.prototype.read; Fighter.prototype.read = function () { const c = r0.call(this), p = this.pad; if (p && c.key === 'throw' && c.raw === 'TH' && c.down && this.y <= 0 && this.moves.fc && !W.mods.nospecial) { c.key = 'fc'; c.easy = 1; } return c; };
  const u0 = Fighter.prototype.update; Fighter.prototype.update = function () { const r = u0.call(this), p = this.pad; if (p && W.phase === 'fight' && this.moves.fc && (this.st === 'prejump' || this.st === 'air' && this.f < 7 && !this.acted) && p.q.length && /^[LMH]P$/.test(p.q[0].k) && !W.mods.nospecial && circle(p)) { const q = p.q.shift(); this.y = 0; this.vy = 0; this.cmd = { ...this.cmd, str: q.k[0], raw: q.k }; this.start('fc'); } return r; };
  const t0 = AI.prototype.think; AI.prototype.think = function () { const c = t0.call(this), f = this.f; if (c && f.moves.fc && (c.key === 'throw' && Math.random() < .3 || f.def.sp[c.key] && f.def.sp[c.key][0] === 'grab' && Math.random() < .3)) c.key = 'fc'; return c; };
  const m0 = moveRows; moveRows = d => { const A = m0(d), M = buildMoves(d), Q = motionsOf(d); for (const r of A) if ('nfdb'.includes(r[0]) && r[0].length === 1) r[2] = motLabel(d, r[0]); else if (r[0] === 'super') r[2] = Q.sup[2]; else if (r[0] === 'y6') { r[1] = 'Quick flick'; r[4] = `A shortcut: P for ${M.n.name}, K for ${M.d.name}.`; } const i = A.findIndex(r => r[0] === 'b'); if (M.fc) A.splice(i + 1, 0, ['fc', M.fc.name, 'Full circle + P', '↓ + THROW', 'A huge grab. Cannot be blocked, and shrugs off a hit. The full circle hurts more than the shortcut.']); A.splice(A.findIndex(r => r[0] === 'b') + (M.fc ? 2 : 1), 0, ['', '', ''], ['y3', 'Light, medium, heavy', 'Any special', '', 'Light is quick and short. Heavy is slower, goes further and hits hardest.']); return A.filter(r => !(r[0] === '' && r[1] === '')); };
  const q0 = trialsFor; trialsFor = d => { const L = q0(d), M = buildMoves(d); ['n', 'f', 'd', 'b'].forEach((k, i) => L.splice(3 + i, 0, [M[k].name + ', by hand', [k], motLabel(d, k)])); if (M.fc) L.splice(7, 0, [M.fc.name, ['fc'], 'Full circle + P']); return L; };
  TIPS.push('The harder the button, the harder the special.', 'Everybody’s special moves are on a different part of the stick. Check the list.', 'The big grapplers have something for you if you spin the stick all the way round.');
  const h0 = how; how = ACT.how = () => { h0(); for (const c of document.querySelectorAll('#page .card')) if (c.firstChild.textContent === 'Motions') c.lastChild.textContent = 'Quarter circles, half circles, dragon-punch motions, double taps down: each fighter uses a different mix, listed in their moves. A light button makes a special quick and short, a heavy one makes it slow, long and painful. Big grapplers have a full-circle grab. SP is the shortcut for everyone.'; };
}
