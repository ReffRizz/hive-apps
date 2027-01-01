'use strict';
/* ---------- a reason to main every fighter: trait, learning curve, who they suit, go-to combo ---------- */
const TRAITS = {
  jeff: ['Last Round', 'Below a third of his life, he hits 18% harder.', 1, 'you want a bit of everything and love a comeback', 'LP, LK, HP, ← + SP'],
  michelle: ['Second Wind', 'Jumps again in mid-air.', 2, 'you live in the air and poke from range', 'Jump HK, HP, ↓ + SP'],
  cameron: ['Unbroken Circle', 'Heavy kicks and punches flow into each other.', 3, 'you never want to stop moving', 'LK, HP, HK, ↓ + SP'],
  brendon: ['Iron Shoulders', 'Forward heavies shrug off a hit. Throws hurt 25% more.', 1, 'you like to walk forward and grab people', '→ + HK, then SP up close'],
  shihan: ['The Clean Answer', 'Block at the last instant to recover at once and gain meter.', 3, 'you win by waiting for a mistake', 'Clean block, HP, → + SP'],
  shane: ['Kindling', 'Heavies leave them burning.', 2, 'you like close range and constant pressure', 'LP, HP, ↓ + SP'],
  sean: ['Footwork', 'Dash out of any punch that lands.', 2, 'you think in jabs', 'LP, LP, HP, dash, LP, ↓ + SP'],
  seth: ['Borrowed Time', 'Slowly wins back a third of the damage he takes.', 3, 'you like tricks, traps and teleports', 'LP, LK, HP, → + SP'],
  rai: ['Long Water', 'Hits 18% harder from the end of her reach.', 2, 'you like to keep people out', 'HP at full range, ↓ + SP'],
  randy: ['Beginner’s Luck', 'One hit in eight lands for 60% more.', 1, 'you enjoy chaos', '→ + SP to drink, then ↓ + SP'],
  kyle: ['Turnout Gear', 'No block damage, and projectiles hurt 40% less.', 1, 'you hate being zoned out', 'LK, HP, ↓ + SP'],
  dan: ['Warm Heart', 'Every throw gives him life back.', 1, 'you want to be very hard to beat', 'THROW, then → + SP as they stand'],
  al: ['House Cut', 'Every hit steals meter.', 2, 'you like to control the whole table', 'LP, HP, SP'],
  freddy: ['Showman', 'Long combos fill his meter fast.', 2, 'you want the crowd on its feet', 'LP, LK, HP, ↓ + SP'],
  charles: ['Cold Ground', 'Special hits slow them down.', 2, 'you like to set traps and take your time', 'SP, walk in, HP, ↓ + SP'],
  bzane: ['On the Beat', 'Hits on the pulse do 20% more. Watch the ring at his feet.', 3, 'you can keep time', 'LP, HP, ↓ + SP, on the beat'],
  mark: ['Stone Skin', 'The first hit of any combo does 40% less to him.', 1, 'you like few, enormous hits', '→ + HP, then ↓ + SP'],
  nate: ['No Way Out', 'His throws work on people who are blocking or reeling.', 2, 'you want people scared to block', 'LP, LK, then ↓ + SP'],
  rose: ['Nightshade', 'Special hits poison.', 2, 'you win slowly, and smile about it', 'LP, HP, ↓ + SP'],
  reff: ['The Balance', 'Hits harder when behind, takes less when ahead.', 2, 'you’ve earned him', 'LP, LK, HP, → + SP'],
  rizz: ['Whisper', 'Every hit heals him.', 2, 'you’ve earned him', 'LP, HP, ↓ + SP'],
  mopp: ['Came Prepared', 'Starts each round with a full bar of meter.', 2, 'you were nice to the janitor', 'LK, HP, ↓ + SP'],
};
const LEARN = ['', 'Easy to pick up', 'Takes practice', 'Hard, and worth it'];
const trOf = d => d.trait || d.id;
/* signature gear for fighters whose art calls for it */
Object.assign(byId('kyle').look, { weapon: 'axe' }); Object.assign(byId('mark').look, { weapon: 'hammer' }); Object.assign(byId('seth').look, { weapon: 'hand' }); Object.assign(byId('michelle').look, { weapon: 'fan' }); Object.assign(byId('shihan').look, { weapon: 'brush' });
const ONEH = { axe: 30, hammer: 30, hand: 50, fan: 24, brush: 42 }, GEAR = { cane: 'Cane', shovel: 'Spade', whip: 'Ribbon sword', mop: 'Mop', axe: 'Fire axe', hammer: 'Mason’s hammer', hand: 'Clock-hand blade', fan: 'War fan', brush: 'Great brush' };
const POWN = { amber: 'Ember fists', gale: 'Wind', drum: 'Sunlight and drums', iron: 'Raw iron strength', ink: 'Living ink', ember: 'Fire', flash: 'Lightning hands', brass: 'Stolen time', tide: 'The tide', booze: 'Liquid courage', flare: 'Backdraft', crust: 'Flour and gravity', cards: 'Marked cards', disco: 'Mirrorball light', grave: 'Lantern souls', bass: 'Bass', stone: 'Living stone', red: 'Grudge', rose: 'Blackthorn', yang: 'Light', yin: 'Shadow', suds: 'Suds' };
{
  const wt0 = weaponTip; weaponTip = (f, J) => { const n = ONEH[f.look.weapon]; if (!n) return wt0(f, J); const a = Math.atan2(J.wN.y - J.eN.y, J.wN.x - J.eN.x) - .25; return { x: J.wN.x + Math.cos(a) * n, y: J.wN.y + Math.sin(a) * n }; };
  const dw0 = drawWeapon; drawWeapon = (g, f, J) => {
    const k = f.look.weapon, n = ONEH[k]; if (!n) return dw0(g, f, J); const a = Math.atan2(J.wN.y - J.eN.y, J.wN.x - J.eN.x) - .25, c = f.look; g.save(); g.translate(J.wN.x, J.wN.y); g.rotate(a); const st = (l, w, col) => { g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = w + 3; g.beginPath(); g.moveTo(-10, 0); g.lineTo(l, 0); g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); }; const sh = (col, fn) => { g.beginPath(); fn(); outline(g, 3); g.fillStyle = col; g.fill(); };
    if (k === 'axe') { st(34, 4, '#8a5a34'); sh('#c9302c', () => { g.moveTo(24, -3); g.lineTo(38, -3); g.lineTo(44, -22); g.quadraticCurveTo(30, -27, 17, -21); g.closePath(); }); g.fillStyle = '#e8eef2'; g.beginPath(); g.moveTo(17, -21); g.quadraticCurveTo(30, -28, 44, -22); g.lineTo(42, -16); g.quadraticCurveTo(30, -21, 19, -15); g.fill(); sh('#c9302c', () => { g.moveTo(26, 3); g.lineTo(36, 3); g.lineTo(31, 15); g.closePath(); }); }
    else if (k === 'hammer') { st(34, 5, '#7a5230'); sh('#8c8378', () => g.roundRect(22, -17, 20, 34, 4)); g.fillStyle = '#c9bfae'; g.fillRect(24, -14, 5, 28); }
    else if (k === 'hand') { sh('#d9a441', () => { g.moveTo(2, -3); g.lineTo(20, -3); g.quadraticCurveTo(28, -12, 36, -3); g.lineTo(60, 0); g.lineTo(36, 3); g.quadraticCurveTo(28, 12, 20, 3); g.lineTo(2, 3); g.closePath(); }); g.fillStyle = '#fff2c4'; g.fillRect(6, -1, 48, 1.6); }
    else if (k === 'fan') { const o = f.mv ? 1.15 : .5; for (let i = 0; i < 7; i++) { const q = -o + i * o / 3; sh(i % 2 ? '#0f8c86' : '#f2f4ee', () => { g.moveTo(3, 0); g.arc(3, 0, 31, q - .13 * o - .06, q + .13 * o + .06); g.closePath(); }); } g.fillStyle = '#12302f'; g.beginPath(); g.arc(3, 0, 4, 0, TAU); g.fill(); }
    else { st(34, 4.4, '#5a1a1a'); sh('#14101c', () => { g.moveTo(32, -6); g.quadraticCurveTo(50, -8, 58, 1 + Math.sin(f.t * .1) * 2); g.quadraticCurveTo(46, 8, 32, 6); g.closePath(); }); g.fillStyle = '#d9a441'; g.fillRect(28, -6, 6, 12); }
    g.restore();
  };
  /* one-handed gear reaches as far as it looks */
  const lp = Fighter.prototype.limbPos; Fighter.prototype.limbPos = function (l) { return l === 'wN' && ONEH[this.look.weapon] && !this.noWeapon ? weaponTip(this, this.J) : lp.call(this, l); };
  const ah = applyHit; applyHit = (A, D, h) => {
    h = { ...h }; const a = trOf(A.def), d = trOf(D.def), fresh = !['hit', 'launch'].includes(D.st), thr = A.mv && A.mv.kind === 'grabbing'; let k = 1;
    if (a === 'jeff' && A.hp < A.max * .34) k *= 1.18; if (a === 'rai' && Math.abs(A.x - D.x) > 118) k *= 1.18; if (a === 'randy' && Math.random() < .125) { k *= 1.6; h.lucky = 1; } if (a === 'bzane' && W.t % 32 < 12) { k *= 1.2; h.beat = 1; } if (a === 'brendon' && thr) k *= 1.25; if (a === 'reff') { if (A.hp / A.max < D.hp / D.max) k *= 1.2; }
    if (d === 'reff' && D.hp / D.max > A.hp / A.max) k *= .85; if (d === 'kyle') { h.chip = 0; if (h.proj) k *= .6; } if (d === 'mark' && fresh) k *= .6;
    h.dmg *= k; const hp = D.hp, r = ah(A, D, h);
    if (r === 'hit' && D.hp < hp) {
      const sp = h.spc || h.proj || h.sup; if (h.lucky) txt('LUCKY', D.x, -236, A.FX.c1); if (h.beat && h.heavy) ring(D.x, -100, A.FX.c2, 70);
      if (a === 'shane' && h.heavy) D.dot = { n: 120, d: .24, c: '#ff7a2a', p: 'flame' }; if (a === 'rose' && sp) D.dot = { n: 210, d: .2, c: '#9be05a', p: 'bubble' }; if (a === 'al') { const m = Math.min(14, D.meter); D.meter -= m; A.meter = Math.min(300, A.meter + m); } if (a === 'freddy' && D.combo > 4) A.meter = Math.min(300, A.meter + 7); if (a === 'charles' && sp) D.slow = 150; if (d === 'seth') D.rec = Math.min(260, (D.rec || 0) + (hp - D.hp) * .33); if (a === 'rizz') A.hp = Math.min(A.max, A.hp + (hp - D.hp) * .14); if (a === 'dan' && thr) { A.hp = Math.min(A.max, A.hp + 55); burst(FX.crust, A.x, -130, 12, 4); }
      D.rk = h.heavy ? 1 : .55; rumble(D.pad, h.heavy ? .8 : .35, h.heavy ? 150 : 70); rumble(A.pad, h.heavy ? .35 : .12, 60);
    } else if (r === 'block') { if (d === 'shihan') { const q = D.pad && D.pad.hist[D.pad.hist.length - 1]; if (q ? D.pad.t - q.t < 9 : Math.random() < .2) { D.stun = 4; D.meter = Math.min(300, D.meter + 24); txt('CLEAN', D.x, -225, '#f5efe2'); ring(h.x, h.y, '#f5efe2', 70); } } rumble(D.pad, .15, 50); }
    return r;
  };
  const up = Fighter.prototype.update; Fighter.prototype.update = function () {
    const tr = trOf(this.def), fight = W.phase === 'fight';
    if (this.dot && this.dot.n > 0 && fight) { this.dot.n--; this.hp = Math.max(1, this.hp - this.dot.d); if (W.t % 5 === 0) W.parts.push({ x: this.x + rnd(-20, 20), y: -this.y - rnd(40, 160), vx: 0, vy: -1.6, l: 24, m: 24, s: 6, c: this.dot.c, p: this.dot.p }); } if (this.slow > 0) this.slow--; this.spd = this.def.stats[1] * (this.slow > 0 ? .7 : 1); if (this.slow > 0 && W.t % 9 === 0) W.parts.push({ x: this.x + rnd(-24, 24), y: -2, vx: 0, vy: -1, l: 28, m: 28, s: 5, c: '#7df0a0', p: 'soul' });
    if (this.rec > 0 && fight && this.hp > 0 && !['hit', 'launch'].includes(this.st)) { this.rec -= .22; this.hp = Math.min(this.max, this.hp + .22); }
    if (tr === 'michelle') { const u = this.pad ? this.pad.y > 0 : this.st === 'air' && this.vy < 1 && Math.random() < .012; if (this.y <= 0) this.aj = 0; if (this.st === 'air' && u && !this.up0 && !this.aj && this.vy < 8) { this.aj = 1; this.acted = 0; this.vy = 11; this.blendFrom(7); ring(this.x, -this.y, this.FX.c1, 60, .3); burst(this.FX, this.x, -this.y, 8, 4); AU.hit('jump'); } this.up0 = u; }
    if (tr === 'sean' && this.st === 'atk' && this.mv && this.mv.kind === 'normal' && this.mv.hit === 1 && !this.mv.air && this.f > this.mv.s + 2 && this.pad && this.checkDash({})) { AU.hit('swish'); }
    up.call(this);
    if (fight && (this.st === 'idle' || this.st === 'walk')) aura(this);
  };
  const st = Fighter.prototype.start; Fighter.prototype.start = function (k) { const r = st.call(this, k); if (r && this.mv && trOf(this.def) === 'brendon' && (k === 'fHP' || k === 'fHK')) this.mv.armor = 1; return r; };
  const rr = resetRound; resetRound = f => { rr(f); for (const q of W.fs) { q.dot = null; q.slow = 0; q.rec = 0; if (trOf(q.def) === 'mopp') q.meter = Math.max(100, q.meter); } if (f) W.cam = { x: -380, y: 130, z: .86 }; W.noTrain = 0; W.over = null; };
}
function aura(f) { if (W.t % (OPT.quality ? 7 : 16) === f.side * 3) { const q = f.toWorld(W.t % 2 ? f.J.wN : f.J.wL); W.parts.push({ x: q.x, y: q.y, vx: rnd(-.5, .5), vy: -rnd(.5, 1.6), l: 24, m: 30, s: rnd(3, 5.5), c: f.FX.c1, p: f.FX.p, r: rnd(TAU) }); } }
function rumble(p, s, ms) { if (!p || p.gp == null || !SV.opt || SV.opt.rum === 0) return; try { const g = navigator.getGamepads()[p.gp]; if (g && g.vibrationActuator) g.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: s, weakMagnitude: s * .7 }).catch(() => { }); } catch (e) { } }
