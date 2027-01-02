'use strict';
/* ---------- direction attacks: forward presses, back defends and trips, down-forward goes under ----------
   per style: → LP MP LK MK | ← LP MP HP LK MK HK | ↘ MP HP MK HK */
const DIRK = ['fLP', 'fMP', 'fLK', 'fMK', 'bLP', 'bMP', 'bHP', 'bLK', 'bMK', 'bHK', 'dfMP', 'dfHP', 'dfMK', 'dfHK'];
const DIRS = {
  kickbox: 'elbow cross teep side|forearm elbowup hook lowkick hooklead sweep', boxing: 'body cross shin teep|jab upper hook lowkick front sweep', karate: 'palm dpalm teep side|chop elbowup tiger lowkick mid sweep', tkd: 'palm elbow teep round|chop upper dpalm lowkick axe meia',
  capo: 'elbow palm shin martelo|forearm elbowup headbutt lowkick hooklead sweep', wrestle: 'chop headbutt teep knee|forearm elbowup lariat lowkick front sweep', muay: 'elbow cross knee round|forearm elbowup hook lowkick mid sweep', wing: 'palm elbow teep side|chain upper chop lowkick hooklead sweep',
  drunk: 'palm headbutt teep side|chop upper lariat lowkick martelo cslide', judo: 'palm shoulder teep front|chop elbowup lariat lowkick mid sweep', cane: 'poke thrust teep front|jab elbowup slash lowkick hooklead sweep', lucha: 'forearm shoulder teep side|palm elbowup overhand lowkick round dropkick',
  shovel: 'palm shoulder teep side|forearm elbowup swing lowkick front sweep', break: 'elbow palm shin martelo|jab upper lariat lowkick hooklead sweep', hung: 'palm dpalm teep knee|forearm elbowup chop lowkick mid sweep', bjj: 'palm cross teep front|forearm elbowup hook lowkick mid sweep',
  taichi: 'palm shoulder teep front|forearm elbowup dpalm lowkick mid meia', krav: 'forearm headbutt teep side|elbow upper hook lowkick mid sweep', kalari: 'palm elbow teep round|chop upper whip lowkick meia sweep', dual: 'elbow cross teep round|forearm upper tiger lowkick mid meia', mop: 'palm shoulder teep side|forearm elbowup swing lowkick hooklead sweep',
  sumo: 'palm shoulder shin front|forearm elbowup lariat lowkick knee sweep', hockey: 'hook shoulder teep knee|forearm upper lariat lowkick front sweep', savate: 'cross body teep side|forearm upper hook lowkick round meia', stunt: 'elbow shoulder shin round|palm upper lariat lowkick axe sweep', sambo: 'palm cross teep front|forearm elbowup lariat lowkick mid sweep',
  derby: 'shoulder headbutt teep knee|elbow elbowup lariat lowkick side cslide', crane: 'jab dpalm teep front|palm upper chop lowkick round sweep', proto: 'palm elbow teep round|forearm upper tiger lowkick hooklead meia',
};
const DIRN = { f: '→ + ', b: '← + ', df: '↘ + ' };
const DIRW = { fLP: 'Steps in', fMP: 'Drives forward', fLK: 'Steps in with a kick', fMK: 'Long step-in kick', bLP: 'Shoves them off you', bMP: 'Swats jumpers out of the air', bHP: 'Slow, and sends them flying', bLK: 'Hits low from standing', bMK: 'Keeps them away', bHK: 'Sweep. Takes the legs', dfMP: 'Rising shot from a crouch', dfHP: 'Deep launcher', dfMK: 'Creeping low kick', dfHK: 'Slides under fireballs' };
for (const k in DIRS) DIRS[k] = [...DIRS[k].split(/[ |]/), 'elbowup', 'cupper', 'clow', 'cslide'];
{
  const b0 = buildMoves; buildMoves = d => {
    const M = b0(d), L = DIRS[d.style] || DIRS.kickbox, st = STANCE[d.style].base, pow = d.stats[2];
    DIRK.forEach((key, i) => {
      const q = S[L[i]], c = key[key.length - 2], low = ['bLK', 'bHK', 'dfMK', 'dfHK'].includes(key), fw = key[0] === 'f', cat = c, s = c === 'L' ? 5 : c === 'M' ? (key === 'bMP' ? 7 : 8) : key === 'bHP' ? 14 : key === 'bHK' ? 10 : key === 'dfHP' ? 9 : 9, a = key === 'dfHK' ? 8 : c === 'L' ? 3 : 4, r = c === 'L' ? 9 : c === 'M' ? 13 : key === 'bHP' ? 18 : 20;
      M[key] = { key, kind: 'normal', def: q, s, a, r, dmg: Math.round((c === 'L' ? 36 : c === 'M' ? 60 : key === 'bHP' ? 100 : 82) * pow), lv: low ? 'l' : 'h', kb: { bLP: 8, bMK: 7.5, bHP: 13, fMP: 3.4 }[key] || (c === 'L' ? 3.4 : c === 'M' ? 4.6 : 5.6), heavy: c === 'H', med: c === 'M', stun: c === 'L' ? 15 : c === 'M' ? 18 : 21, up: key === 'dfHP' ? 1 : 0, kd: key === 'bHK' || key === 'dfHK' ? 1 : 0, limb: key === 'bMP' || key === 'dfHP' ? 'eN' : q.limb, rx: key === 'bMP' || key === 'dfHP' ? 34 : (q.rx || 11) + 2, cat, adv: fw ? (c === 'L' ? 5 : 7) : key === 'dfHK' ? 10 : key === 'dfHP' ? 7 : key[0] === 'd' ? 4.5 : key === 'bMP' ? 3 : key === 'bHP' ? 4 : 0, keys: strikeKeys(q, st, s, a, r) };
    }); return M;
  };
  const r0 = Fighter.prototype.read; Fighter.prototype.read = function () {
    const c = r0.call(this), k = c.key; if (!k || this.y > 0 || c.blk || c.run) return c; const x = c.mx;
    if (/^[LMH][PK]$/.test(k)) { const n = (x > .35 ? 'f' : x < -.35 ? 'b' : '') + k; if (this.moves[n]) c.key = n; } else if (/^c[LMH][PK]$/.test(k) && x > .35 && this.moves['df' + k.slice(1)]) c.key = 'df' + k.slice(1);
    return c;
  };
  const s0 = Fighter.prototype.start; Fighter.prototype.start = function (k) { const r = s0.call(this, k); if (r && this.mv && this.mv.adv) this.vx = this.face * this.mv.adv; return r; };
  /* the computer uses them as well */
  const t0 = AI.prototype.think; AI.prototype.think = function () { const c = t0.call(this), f = this.f || this.me, L = this.L; if (c && c.key && /^c?[LMH][PK]$/.test(c.key) && Math.random() < .2 + (L.mix || 0) * .4) { const q = Math.random(), k = c.key[0] === 'c' ? 'df' + c.key.slice(1) : (q < .5 ? 'f' : 'b') + c.key; if (DIRK.includes(k)) c.key = k; } return c; };
  const m0 = moveRows; moveRows = d => { const A = m0(d), M = buildMoves(d), i = A.findIndex(r => r[0] === '' && r[1] === 'Normals'), nm = id => id.replace(/^c(?=low|slide)/, 'Crouching ').replace('clow', 'low kick').replace('elbowup', 'rising elbow').replace('cupper', 'crouching uppercut').replace('dpalm', 'double palm').replace('hooklead', 'lead hook kick').replace('spinheel', 'spinning heel').replace('lowkick', 'low kick').replace('meia', 'half-moon kick').replace('teep', 'push kick').replace('mid', 'body kick').replace('jabstaff', 'staff jab').replace('martelo', 'hammer kick').replace(/^./, c => c.toUpperCase());
    A.splice(i, 0, ['', 'Direction attacks'], ...['fLP', 'fMP', 'fHP', 'fLK', 'fMK', 'fHK', 'bLP', 'bMP', 'bHP', 'bLK', 'bMK', 'bHK', 'dfMP', 'dfHP', 'dfMK', 'dfHK'].map(k => { const m = M[k], p = k.slice(0, -2); return [k, nm(m.def.id), DIRN[p] + k.slice(-2), '', `${DIRW[k] || (k === 'fHP' ? 'Overhead. Beats a crouching block' : 'Heavy step-in kick')}. ${LVN[m.lv]}. ${m.dmg} damage.${m.up ? ' Launches.' : m.kd ? ' Knocks down.' : ''}`]; }));
    return A.filter((r, j) => !(j > i + 17 && (r[0] === 'fHP' || r[0] === 'fHK'))); };
  const q0 = trialsFor; trialsFor = d => { const L = q0(d); L.splice(3, 0, ['Walk them down', ['fLP', 'fMP', 'bHK'], '→ + LP, → + MP, ← + HK']); return L; };
  TIPS.push('Hold back and press HK to sweep their legs.', 'Every punch and kick changes when you hold forward or back.', 'Down-forward and HK slides under a fireball.', 'Back and MP swats a jumper out of the air.');
}
