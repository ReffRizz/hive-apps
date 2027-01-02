'use strict';
/* ---------- hold-and-release, rapid-tap and air specials, and air blocking. None of it needs meter. ----------
   order: hold ← then → + P | hold ← then → + K | hold ↓ then ↑ + K | tap a punch 4 times | tap a kick 4 times | SP in the air (not everyone) */
const SPK5 = ['hp', 'hk', 'hu', 'mp', 'mk', 'as', 'fc'];
const NM = {
  jeff: 'Closing Time:F cross|Kick the Door In:F side|Fire Escape:Un|Overtime:K jab,cross,body,cross|Ankle Breaker:K lowkick,shin,lowkick,round|',
  michelle: 'Headwind:P blade 11|Tailwind:F side|Kite Strings:Uk|Thousand Leaves:K palm,chop,palm,dpalm|Wind Chimes:K teep,hooklead,teep,round|Squall:a3',
  cameron: 'Bass Line:F headbutt|Full Court:S4|Alley-Oop:Uk|Hand Drum:K palm,elbow,palm,headbutt|Crossover:K martelo,hooklead,martelo,meia|Fast Break:a4',
  brendon: 'Main Event:A lariat|Big Boot:F front|Turnbuckle:Ua|Ten Punches in the Corner:K forearm,chop,forearm,lariat|Stomp the Yard:K shin,lowkick,shin,front|',
  shihan: 'Long Stroke:F dpalm|Turning Page:F spinheel|Heron:Uk|Hundred Characters:K palm,chop,palm,dpalm|Rain on Gravel:K front,lowkick,front,mid|Falling Ink:a2 ink',
  shane: 'Brushfire:V8|Long Knee:F knee|Flashpoint:Un|Hot Hands:K elbow,jab,elbow,elbowup|Kindling Kicks:K lowkick,mid,lowkick,round|Spark Drop:a1',
  sean: 'Express Mail:F cross|Step Around:X|Corkscrew:U|Speed Bag:K jab,cross,jab,hook|Footwork Drill:K shin,lowkick,shin,body|',
  seth: 'Fast Forward:F dpalm|Rewind:X|Spring Loaded:Uk|Sixty Seconds:K chain,chain,chain,dpalm|Second Hand:K shin,front,shin,side|Dropped Stitch:a4',
  rai: 'Rip Current:P blade 9|Breaker:F spinheel|Waterspout:Uk|Rain on the Roof:K palm,elbow,palm,dpalm|Ankle Deep:K lowkick,martelo,lowkick,sweep|Sea Spray:a2 blade',
  randy: 'Last Call:F headbutt|Wrong Door:F dropkick|Head Rush:Ua|Hold My Drink:K jab,overhandq,jab,headbutt|Happy Feet:K shin,teep,shin,meia|Fell Off the Stool:a1',
  kyle: 'Battering Ram:A shoulder|Kick It Down:F front|Up the Stairwell:Un|Knock Louder:K forearm,elbow,forearm,shoulder|Stamp It Out:K shin,lowkick,shin,front|',
  dan: 'Rolling Pin:A shoulder|Oven Door:F front|Proof:Ua|Knead to Know:K palm,dpalm,palm,dpalm|Crumbs:K shin,lowkick,shin,knee|',
  al: 'Calling Card:P card 13|Out of My Way:F side|Ace High:Uk|Count the Money:K poke,poke,poke,thrust|Mind Your Shoes:K shin,lowkick,shin,side|Loose Change:a2 card',
  freddy: 'Spotlight:F lariat|Grand Entrance:F dropkick|Disco Inferno:Uk|Clap Along:K chop,palm,chop,lariat|Two-Step:K shin,hooklead,shin,round|Crowd Dive:a1',
  charles: 'Graveside Manner:F shoulder|Shallow Grave:V7|Wake Up:Ua|Dig, Dig, Dig:K palm,forearm,palm,swing|Tread Lightly:K shin,lowkick,shin,front|',
  bzane: 'Needle Scratch:P ring 9|Floor Spin:L4|Skyline:Uk|Sixteenth Notes:K jab,elbow,jab,elbow|Quick Step:K shin,hooklead,shin,meia|Break Beat:a3',
  mark: 'Landslide:A shoulder|Cornerstone:M|Plumb Line:Ua|Chisel:K palm,forearm,palm,tiger|Tamp It Down:K shin,knee,shin,front|',
  nate: 'Cellar Door:A shoulder|Trip Wire:Z|Attic Window:Un|Ground and Pound:K jab,cross,jab,hook|Chop the Tree:K lowkick,lowkick,lowkick,mid|',
  rose: 'Thorn in Your Side:P petal 10|Garden Path:F side|Climbing Vine:Uk|He Loves Me:K palm,chop,palm,dpalm|Weeding:K shin,lowkick,shin,axe|Scatter Seeds:a2 petal',
  reff: 'Break It Up:F dpalm|Out of Bounds:F meia|High Court:Uk|Count to Ten:K palm,chop,palm,dpalm|Technical Foul:K shin,hooklead,shin,spinheel|Judgement Falls:a1',
  rizz: 'Closer Still:X|Cut the Line:F meia|Rumour:Uk|Whisper, Whisper:K palm,chop,palm,dpalm|Cold Feet:K shin,hooklead,shin,spinheel|Bad News:a2 yy',
  mopp: 'Coming Through:F shoulder|Slippery When Wet:Z|Top Shelf:Uk|Scrub, Scrub:K palm,forearm,palm,swing|Squeaky Shoes:K shin,lowkick,shin,front|Bucket Drop:a1',
  john: 'Forced Lock:F cross|Steel-Toe:F side|Skylight:Uk|Pick Every Pin:K jab,body,jab,cross|Jiggle the Handle:K shin,hooklead,shin,side|',
  steve: 'Breakaway:A shoulder|Goal Kick:F front|Lift the Puck:U|Pull the Jersey:K hook,hook,hook,overhandq|Sharp Blades:K shin,lowkick,shin,knee|',
  amy: 'Car Chase:F shoulder|Slide Under the Gate:Z|Stairwell Flip:Uk|Fight Scene:K elbow,jab,elbow,lariat|Chase Scene:K martelo,hooklead,martelo,spinheel|Rooftop Jump:a4',
  myke: 'Strongly Worded Letter:F cross|Appendix B:F front|Footnote:Un|Typing Fast:K jab,jab,jab,cross|Small Print:K lowkick,shin,lowkick,mid|',
  katie: 'Inside Pass:A shoulder|Toe Stop:F dropkick|Jump the Apex:Ua|Elbows Out:K elbow,forearm,elbow,lariat|Quick Crossovers:K shin,lowkick,shin,side|Cannonball:a1',
  james: 'Foghorn:P orb 7|Long Way Down:F axe|Lighthouse Stairs:Un|Wave Goodbye:K jab,palm,jab,cross|Cold Water:K teep,mid,teep,round|',
  otis: 'Tachiai:A shoulder|Shake the Hall:M|Lift the Mountain:Ua|Salt Shower:K palm2,palm2,palm2,dpalm|Heavy Steps:K shin,knee,shin,front|',
  cipheris: 'Overclock:F dpalm|Parallel Process:X|Launch Sequence:Uk|Brute Force:K chain,chain,chain,dpalm|Iterate:K shin,hooklead,shin,spinheel|Packet Loss:a2 orb',
};
/* who gets which: hold-back bruisers, rapid-tappers and flyers. Nobody has all six. */
const SPREAD = {
  brendon: 'hp hk hu', steve: 'hp hk hu', john: 'hp hk hu', james: 'hp hk hu', al: 'hp hk', nate: 'hp hk', kyle: 'hp hu', mark: 'hp hk', katie: 'hp hk as', otis: 'hp hu mp',
  jeff: 'hk mp', sean: 'hp mp', dan: 'hp mp', charles: 'hk mp', myke: 'hu mp', seth: 'mp hk as', shihan: 'mp as', randy: 'hp mp as', freddy: 'mp hu as', mopp: 'hk mp as', shane: 'hk mk as', cipheris: 'mp hk as',
  cameron: 'mk as', bzane: 'hk mk as', michelle: 'hu mk as', amy: 'hu mk as', rai: 'hp hu as', rose: 'hp hu as', reff: 'mp hu as', rizz: 'hp mk as',
};
/* who can block in mid-air */
const AIRB = ['michelle', 'cameron', 'shihan', 'seth', 'rai', 'freddy', 'bzane', 'rose', 'reff', 'rizz', 'mopp', 'amy', 'cipheris'];
const AIRD = { a1: 'Comes straight down on top of them. Overhead.', a2: 'Throws a shot down from the air.', a3: 'Spins in the air and hits over and over.', a4: 'Shoots forward across the air.' };
const nmOf = d => NM[d.id] || NM[d.base] || NM[d.sig] || NM.jeff, airB = d => AIRB.includes(d.id) || d.custom && AIRB.includes(d.base);
{
  const parse = s => { const [name, c] = s.split(':'), [h, ...x] = c.split(' '), L = (x[0] || '').split(','), n = +h.slice(1) || 0; let t, o = { pw: .88 };
    if (h === 'R' || h === 'F' || h === 'A') { t = 'rush'; o.n = L; o.far = 1; if (h === 'A') o.armor = 1; } else if (h === 'K') { t = 'rush'; o.n = [...L.slice(0, 3), ...L]; o.pw = .55; o.flur = 1; } else if (h[0] === 'U') { t = 'rise'; o.h = 1.05; if (h[1] === 'k') o.kick = 1; if (h[1] === 'n') o.kick = o.knee = 1; if (h[1] === 'a') { o.arm = 1; o.h = .85; } } else if (h[0] === 'S' || h[0] === 'L') { t = 'spin'; o.n = n || 3; if (h[0] === 'L') o.low = 1; } else if (h === 'Z') t = 'slide'; else if (h === 'P') { t = 'proj'; o.sh = x[0]; o.v = +x[1]; } else if (h[0] === 'V') { t = 'wave'; o.v = n; } else if (h === 'X') t = 'port'; else if (h === 'M') t = 'slam'; else { t = h; o.sh = x[0]; o.v = 7; } return { name, t, o }; };
  const b0 = buildMoves; buildMoves = d => { const M = b0(d); nmOf(d).split('|').forEach((s, i) => { const key = SPK5[i]; if (!s || !(SPREAD[d.id] || SPREAD[d.base] || SPREAD[d.sig] || SPREAD.jeff).split(' ').includes(key)) return; const q = parse(s); M[key] = { key, kind: 'special', t: q.t, name: q.name, o: q.o, cat: 'S', lv: 'h', heavy: 1, free: 1 }; }); return M; };
  /* --- reading the stick and the taps --- */
  const held = (p, set, rel, F) => { const fl = d => F > 0 ? d : d + (d % 3 === 1 ? 2 : d % 3 === 0 ? -2 : 0), h = p.hist; let i = h.length - 1; if (i < 1 || !rel.includes(fl(h[i].d))) return false; while (i > 0 && !set.includes(fl(h[i].d))) { if (p.t - h[i].t > 11) return false; i--; } if (!set.includes(fl(h[i].d))) return false; const end = h[i + 1].t; while (i > 0 && set.includes(fl(h[i - 1].d))) i--; return end - h[i].t >= 34; };
  const taps = (p, k) => p.seq.filter(q => q.k === k && p.t - q.t < 46).length >= 4;
  const special = (f, p, raw) => { if (!/^[LMH][PK]$/.test(raw || '')) return null; const P_ = raw[1] === 'P', F = f.face * (W.mods.mirror ? -1 : 1); if (!P_ && held(p, [1, 2, 3], [7, 8, 9], F)) return 'hu'; if (held(p, [1, 4, 7], [6, 3, 9], F)) return P_ ? 'hp' : 'hk'; if (!CH.auto && taps(p, raw)) return P_ ? 'mp' : 'mk'; return null; };
  const r0 = Fighter.prototype.read; Fighter.prototype.read = function () {
    const c = r0.call(this), p = this.pad; if (!p || !c.key || W.mods.nospecial || this.y > 0 || c.key === 'super' || c.key === 'throw' || c.key.length === 1) return c; const k = special(this, p, c.raw); if (k && this.moves[k]) { c.key = k; c.nk = 1; } return c;
  };
  const c0 = Fighter.prototype.cancel; Fighter.prototype.cancel = function (m, sp) { const c = this.cmd; if (c && SPK5.includes(c.key)) { if (sp || m.kind !== 'normal' || m.hit !== 1 && m.hit !== 2) return; const ch = (m.ch || 0) + 1, k = c.key; if (this.start(k)) { this.eat(c); this.mv.ch = ch; if (this.pad) this.pad.seq = []; W.fx.push({ k: 'cancel', x: this.x, y: -90, t: 0, c: this.FX.c1 }); } return; } return c0.call(this, m, sp); };
  const s0 = Fighter.prototype.start; Fighter.prototype.start = function (k) { const r = s0.call(this, k); if (r && SPK5.includes(k)) { if (this.pad && k[0] === 'm') this.pad.seq = []; this.say = this.mv.name; } return r; };
  const air = f => { const m = f.moves.as, vy = f.vy, vx = f.vx; if (!m || W.mods.nospecial) return false; f.acted = 1; f.turn(); f.go('atk', 4); f.mv = { ...m, hit: 0, ex: 0, n: 0, ev: 0, air: 1, vr: [0, 0, 0, 0, 0] }; f.vx = vx; f.vy = vy; f.trail = []; f.lastKey = 'as'; spStart(f, f.mv); return true; };
  const u0 = Fighter.prototype.update; Fighter.prototype.update = function () {
    if (this.abT > 0) { this.abT--; this.acted = 1; if (this.y <= 0) this.abT = 0; }
    const st = this.st, r = u0.call(this), c = this.cmd, p = this.pad; if (W.phase !== 'fight') return r;
    if (this.st === 'air' && !this.acted && this.moves.as) { if (p ? c && (c.raw === 'SP' || c.key && c.key.length === 1) : this.ai && this.vy < 3 && this.y > 40 && Math.random() < .03 + this.ai.L.mix * .05) { if (air(this)) this.eat(c); } }
    /* hold down, then up and a kick: the jump it started becomes the move */
    else if (p && (this.st === 'prejump' || this.st === 'air' && this.f < 5 && !this.acted) && p.q.length && !W.mods.nospecial) { const q = p.q[0]; if (special(this, p, q.k) === 'hu') { p.q.shift(); this.y = 0; this.vy = 0; this.start('hu'); } }
    if (this.abT > 0 && this.st === 'air') this.show2(POSE.blockH);
    return r;
  };
  /* --- the air moves themselves --- */
  const ss0 = spStart; spStart = (f, m) => {
    const b = f.stance.base, t = m.t; if (t[0] !== 'a' || t.length !== 2) return ss0(f, m);
    m.keys = t === 'a2' ? [[0, POSE.apex], [6, POSE.castw, 2], [11, POSE.cast, 1], [22, POSE.cast], [30, POSE.fall]] : t === 'a4' ? [[0, POSE.apex], [6, POSE.tuck, 2], [11, P({ a: [70, 6], b: [-20, -10], l: .9, f: [-30, 30, -.6], g: [-46, 24, -.8], t: .8 }, POSE.apex), 1], [26, P({ a: [70, 6], b: [-20, -10], l: .9, f: [-30, 30, -.6], g: [-46, 24, -.8], t: .8 }, POSE.apex)], [34, POSE.fall]] : [[0, POSE.apex], [7, POSE.tuck, 2], [14, P({ g: [56, 20, .4], f: [0, 46, -.7], l: .3, t: -.6, a: [-14, 30], b: [-34, 24], r: -.2 }, POSE.apex), 1], [40, POSE.fall]]; AU.hit('swishH');
  };
  const sp0 = spStep; spStep = (f, m, t) => {
    const T = m.t; if (T[0] !== 'a' || T.length !== 2) { const pw = f.def.stats[2], k = m.o && m.o.pw; if (!k) return sp0(f, m, t); f.def.stats[2] = pw * k; try { return sp0(f, m, t); } finally { f.def.stats[2] = pw; } }
    const F = f.face, K = PW(f), hit = h => f.strike(m, { spc: 1, heavy: 1, chip: 7, stun: 22, ...h });
    if (T === 'a1') { if (t < 8) { f.vx *= .7; f.vy = 1.2; f.show2(sample(m.keys, t)); } else { f.vx = F * 7; f.vy = -13; f.show2(sample(m.keys, Math.min(t, 14))); m.limb = 'aN'; m.rx = 24; f.addTrail('aN', 1); themed(f, 'aN'); if (!m.hit && hit({ dmg: 92 * K, lv: 'o', kd: 1, kx: 4 })) { f.vy = 7; f.vx = -F * 2.5; m.t = 'a9'; } } }
    else if (T === 'a2') { f.show2(sample(m.keys, t)); if (t < 11) { f.vy = Math.max(f.vy, .4); gather(f, 'wN'); } if (t === 11) { const n = W.proj.length; spawnProj(f, m, { ...m.o, arc: 0 }, K * .78); const p = W.proj[n]; if (p) { p.y = -f.y - 92; p.vx = F * 7.5; p.vy = 5.6; p.g = .0001; } f.vx = -F * 2; f.vy = 3; AU.hit('swishH'); } if (t > 30) { f.go('air', 6); f.acted = 1; } }
    else if (T === 'a3') { if (t < 30) { const a = t * .5; f.vx = F * 4.6; f.vy = t < 6 ? 2 : -.5; f.show2(P({ t: Math.cos(a), g: [Math.cos(a) * 88, 110, .3], f: [4, 30, -.7], l: -.3 * Math.cos(a), h: [0, 94], a: [Math.sin(a) * 30, -4], b: [-Math.sin(a) * 30, -4] }, POSE.apex)); m.limb = 'aN'; m.rx = 26; f.addTrail('aN', 1); themed(f, 'aN'); if (t % 9 === 0) { m.hit = 0; AU.hit('swish'); } if (!m.hit && t > 4 && hit({ dmg: 34 * K, kb: 4, kd: t > 20 ? 1 : 0, chip: 4 })) m.hit = 1; } else { f.show2(POSE.fall); } }
    else if (T === 'a4') { f.show2(sample(m.keys, t)); if (t < 8) { f.vy = .8; f.vx *= .7; } else if (t < 26) { f.vy = 0; f.vx = F * 13 * (1 - (t - 8) / 30); m.limb = 'wL'; m.rx = 26; f.addTrail('wL', 1); themed(f, 'wL'); if (t % 3 === 0) f.ghost.push({ J: f.J, x: f.x, y: f.y, vf: f.vf, a: .3 }); if (!m.hit) hit({ dmg: 88 * K, kd: 1, kx: 5 }); } }
    else f.show2(POSE.fall);
    f.vy -= t > 14 || T === 'a9' ? .62 : .1; m.cw = 0;
  };
  /* a shot fired nose to nose starts in front of them, not behind */
  const pj0 = spawnProj; spawnProj = (f, m, o, K) => { const n = W.proj.length; pj0(f, m, o, K); const p = W.proj[n], D = f.o; if (p && (D.x - f.x) * f.face > 0 && (p.x - D.x) * f.face > -18) p.x = D.x - f.face * 18; };
  /* --- blocking in the air --- */
  const ah = applyHit; applyHit = (A, D, h) => {
    if (D.st === 'air' && D.y > 0 && airB(D.def) && !h.unb && !(D.inv > 0) && !W.mods.noblock && !(A.mv && A.mv.kind === 'grabbing') && (D.ai ? D.ai.L.bl > Math.random() * 1.15 : D.cmd && D.cmd.mx < 0)) {
      const dirn = h.dir || A.face; D.abT = 18; D.acted = 1; D.vx = dirn * (h.heavy ? 4.5 : 3); D.vy = Math.max(D.vy, 2); W.stop = h.proj ? 3 : 5; D.hp = Math.max(1, D.hp - (h.chip || 2)); D.meter = Math.min(300, D.meter + 5); A.meter = Math.min(300, A.meter + 4); W.fx.push({ k: 'block', x: h.x, y: h.y, t: 0, c: '#bfe9ff', f: dirn }); AU.hit('block'); return 'block';
    } return ah(A, D, h);
  };
  const rr = resetRound; resetRound = f => { rr(f); for (const q of W.fs) q.abT = 0; };
  /* --- the computer learns them too --- */
  const FAR = ['proj', 'wave', 'slide', 'port'], t0 = AI.prototype.think; AI.prototype.think = function () { const c = t0.call(this), f = this.f; if (c && 'nfdb'.includes(c.key || '?') && Math.random() < .42) { const d = f.dist(), L = SPK5.slice(0, 5).filter(k => { const m = f.moves[k]; return m && (d > 190 ? FAR.includes(m.t) || m.o.far : k === 'hu' ? f.o.y > 20 || d < 90 : d < 100 || m.o.far || FAR.includes(m.t)); }); if (L.length) c.key = L[Math.random() * L.length | 0]; } return c; };
  /* --- move list, tips, lessons --- */
  const IN = { hp: 'Hold ←, then → + P', hk: 'Hold ←, then → + K', hu: 'Hold ↓, then ↑ + K', mp: 'Tap one punch, 4 times', mk: 'Tap one kick, 4 times', as: 'SP in the air' }, DS = { rush: 'Charges across the screen.', rise: 'Anti-air. Hard to hit as it starts.' };
  const m0 = moveRows; moveRows = d => { const A = m0(d), M = buildMoves(d), i = A.findIndex(r => r[0] === '' && r[1] === 'Direction attacks'), rows = SPK5.filter(k => M[k] && k !== 'fc').map(k => { const m = M[k]; return [k, m.name, IN[k], '', k === 'as' ? AIRD[m.t] : k[0] === 'm' ? 'A flurry. Keep tapping from a hit to roll into it.' : m.o.armor ? 'Charges through one hit.' : DS[m.t] || SPDESC[m.t]]; }); if (airB(d)) rows.push(['y3', 'Air block', 'Hold ← in the air', '', 'Only some fighters can.']); A.splice(i, 0, ['', 'Hold, tap and air moves'], ...rows); return A; };
  const q0 = trialsFor; trialsFor = d => { const L = q0(d), M = buildMoves(d); SPK5.filter(k => M[k] && k !== 'fc').forEach((k, i) => L.splice(4 + i, 0, [M[k].name, [k], k === 'as' ? 'Jump, SP' : IN[k].replace('then ', '').replace('Tap one punch, 4', 'Tap one punch 4').replace('Tap one kick, 4', 'Tap one kick 4')])); return L; };
  TIPS.push('Some fighters save it up. Hold back for a second, then forward and a punch.', 'Some fighters like it when you tap one button as fast as you can.', 'Hold down, then up and a kick. For some, that clears the sky.', 'Some fighters can block in the air. Their move list says so.');
  const h0 = how; how = ACT.how = () => { h0(); const c = document.querySelector('#page .cols'); if (c) c.insertAdjacentHTML('beforeend', '<div class="card"><h3>More from every button</h3><p>Hold forward or back as you press a punch or kick and you get a different attack. Back and HK sweeps. Down-forward and HK slides.</p></div><div class="card"><h3>Hold, tap, fly</h3><p>Every fighter has a few extra moves that cost no meter. Some hold back, then press forward with a punch or a kick. Some hold down, then press up with a kick. Some tap one button four times. Some press SP in the air. Check their move list to see which.</p></div>'); };
}
