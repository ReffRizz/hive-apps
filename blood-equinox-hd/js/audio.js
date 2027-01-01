'use strict';
/* ---------- original soundtrack and effects, synthesised live ---------- */
const AU = {
  ctx: null, mus: .55, sfx: .8, voice: true, song: null, step: 0, next: 0, heat: 0, timer: 0,
  init() {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume().catch(() => { }); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const c = this.ctx = new C(), cp = c.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 5; cp.connect(c.destination);
    this.gm = c.createGain(); this.gs = c.createGain(); this.duck = c.createGain(); this.gm.connect(this.duck); this.duck.connect(cp); this.gs.connect(cp);
    const n = c.sampleRate * 2, b = this.noise = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const ir = c.createBuffer(2, c.sampleRate * 2.2, c.sampleRate); for (let k = 0; k < 2; k++) { const q = ir.getChannelData(k); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / q.length) ** 3.2; }
    this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .32; this.rev.connect(rg); rg.connect(cp);
    const sh = this.shape = new Float32Array(512); for (let i = 0; i < 512; i++) { const x = i / 256 - 1; sh[i] = Math.tanh(x * 3.2); }
    this.vol(); this.timer = setInterval(() => this.tick(), 45);
  },
  vol() { if (!this.ctx) return; this.gm.gain.value = this.mus * .62; this.gs.gain.value = this.sfx; },
  env(g, t, a, p, d) { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); },
  osc(type, f, t, d, v, out, o = {}) {
    const c = this.ctx, s = c.createOscillator(), g = c.createGain(); s.type = type; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || d)); if (o.det) s.detune.value = o.det;
    this.env(g, t, o.a || .004, v, d); let e = s; if (o.lp) { const q = c.createBiquadFilter(); q.type = o.ft || 'lowpass'; q.frequency.setValueAtTime(o.lp, t); if (o.lpt) q.frequency.exponentialRampToValueAtTime(o.lpt, t + d); q.Q.value = o.q || 1; e.connect(q); e = q; }
    if (o.dr) { const w = c.createWaveShaper(); w.curve = this.shape; e.connect(w); e = w; } e.connect(g); g.connect(out); if (o.rv) g.connect(this.rev); s.start(t); s.stop(t + d + (o.a || 0) + .05);
  },
  nz(t, d, v, out, o = {}) { const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), q = c.createBiquadFilter(); s.buffer = this.noise; q.type = o.ft || 'bandpass'; q.frequency.setValueAtTime(o.f || 1200, t); if (o.to) q.frequency.exponentialRampToValueAtTime(o.to, t + d); q.Q.value = o.q || 1; this.env(g, t, o.a || .002, v, d); s.connect(q); q.connect(g); g.connect(out); if (o.rv) g.connect(this.rev); s.start(t, Math.random()); s.stop(t + d + (o.a || 0) + .05); },
  play(id) { if (this.song === id) return; this.song = id; this.step = 0; if (this.ctx) this.next = this.ctx.currentTime + .08; },
  tick() {
    const c = this.ctx, s = SONGS[this.song]; if (!c || !s || c.state !== 'running') return; if (this.next < c.currentTime - .3) this.next = c.currentTime + .05;
    const sp = 60 / (s.bpm * (1 + this.heat * .07)) / 4; while (this.next < c.currentTime + .16) { this.note(s, this.step, this.next, sp); this.next += sp * (s.sw ? (this.step % 2 ? 1 - s.sw : 1 + s.sw) : 1); this.step++; }
  },
  note(s, i, t, sp) {
    const q = i % 16, bar = (i / 16 | 0), ch = s.prog[bar % s.prog.length], sec = (bar / 4 | 0) % s.form.length, f = s.form[sec], o = this.gm, hz = n => 55 * 2 ** ((n + s.key) / 12), sc = s.scale, deg = d => sc[((d % sc.length) + sc.length) % sc.length] + 12 * Math.floor(d / sc.length);
    const on = (p, c) => p && p[q % p.length] === c, has = k => f.includes(k);
    if (has('d')) {
      if (on(s.k, 'x')) { this.osc('sine', 150, t, .2, .95, o, { to: 42, glide: .09 }); this.nz(t, .018, .3, o, { f: 3500 }); }
      if (on(s.s, 'x')) { this.nz(t, .17, .5, o, { f: 1900, q: .6, rv: 1 }); this.osc('triangle', 210, t, .1, .4, o, { to: 130 }); }
      if (on(s.h, 'x')) this.nz(t, .035, .15, o, { ft: 'highpass', f: 8200 }); if (on(s.h, 'o')) this.nz(t, .17, .13, o, { ft: 'highpass', f: 7000 });
      if (bar % 4 === 3 && q > 11 && s.fill !== 0) this.osc('sine', 190 - q * 6, t, .2, .5, o, { to: 62, rv: 1 });
    }
    if (has('t') && on(s.t, 'x')) { this.osc('sine', 98, t, .5, .8, o, { to: 46, glide: .2, rv: 1 }); this.nz(t, .06, .2, o, { f: 420, rv: 1 }); } if (has('t') && on(s.t, 'o')) this.osc('sine', 165, t, .24, .45, o, { to: 92, rv: 1 });
    if (has('b') && s.b) { const n = s.b[i % s.b.length]; if (n !== null) { const w = hz(deg(ch + n)); this.osc('sawtooth', w, t, sp * 1.7, .3, o, { lp: 900 + this.heat * 900, lpt: 130, q: 5, dr: 1 }); this.osc('sine', w / 1, t, sp * 1.8, .32, o); } }
    if (has('g') && q % 16 === 0 || has('g') && s.stab && on(s.stab, 'x')) for (const d of [0, 4, 7]) for (const de of [-9, 9]) this.osc('sawtooth', hz(deg(ch) + [0, 7, 12][[0, 4, 7].indexOf(d)] + 12), t, s.stab ? sp * 2.2 : sp * 7, .075, o, { det: de, dr: 1, lp: 2300, lpt: 700 });
    if (has('p') && q === 0) for (const d of [0, 2, 4]) for (const de of [-7, 6]) this.osc('sawtooth', hz(deg(ch + d) + 24), t, sp * 15, .035, o, { a: sp * 4, det: de, lp: 850, lpt: 1500, q: 2, rv: 1 });
    const L = s.l[sec % s.l.length]; if (has('l') && L) { const n = L[i % L.length]; if (n !== null) { const w = hz(deg(n + (s.follow ? ch : 0)) + 36), v = s.v || 'pluck'; if (v === 'pluck') { this.osc('triangle', w, t, .5, .2, o, { rv: 1 }); this.osc('square', w, t, .1, .045, o, { lp: 3800 }); } else if (v === 'lead') { for (const de of [-6, 6]) this.osc('sawtooth', w, t, sp * 2.6, .07, o, { det: de, lp: 2900, lpt: 1100, q: 3, rv: 1 }); } else if (v === 'bell') { this.osc('sine', w, t, 1.1, .14, o, { rv: 1 }); this.osc('sine', w * 2.76, t, .5, .05, o, { rv: 1 }); } else { this.osc('sine', w, t, sp * 3.4, .17, o, { a: .03, rv: 1, to: w * 1.006 }); this.nz(t, sp * 2, .02, o, { f: w, q: 18, a: .03 }); } } }
  },
  sfxp: {
    swish(a, t) { a.nz(t, .1, .22, a.gs, { f: 900, to: 2800, q: 1.4, a: .03 }); }, swishH(a, t) { a.nz(t, .18, .36, a.gs, { f: 420, to: 1900, q: 1.2, a: .05 }); },
    hitL(a, t) { a.nz(t, .06, .7, a.gs, { f: rnd(1500, 2100), q: .8 }); a.osc('sine', 210, t, .09, .6, a.gs, { to: 80 }); },
    hitH(a, t) { a.nz(t, .11, .95, a.gs, { f: rnd(750, 1050), q: .6 }); a.nz(t, .03, .6, a.gs, { ft: 'highpass', f: 3800 }); a.osc('sine', 165, t, .24, 1, a.gs, { to: 38, glide: .13 }); a.osc('square', 92, t, .07, .22, a.gs, { to: 45, dr: 1 }); },
    hitS(a, t) { a.sfxp.hitH(a, t); a.nz(t, .4, .5, a.gs, { f: 2600, to: 240, rv: 1 }); a.osc('sine', 72, t, .5, .9, a.gs, { to: 27 }); },
    block(a, t) { a.nz(t, .07, .5, a.gs, { f: 520, q: 1.5 }); a.osc('triangle', 330, t, .07, .32, a.gs, { to: 190 }); },
    land(a, t) { a.nz(t, .1, .32, a.gs, { f: 210, q: .8 }); }, fall(a, t) { a.nz(t, .22, .8, a.gs, { f: 170, q: .5 }); a.osc('sine', 92, t, .26, .8, a.gs, { to: 34 }); },
    jump(a, t) { a.nz(t, .12, .16, a.gs, { f: 500, to: 1300 }); }, blood(a, t) { a.nz(t, .22, .55, a.gs, { f: 620, to: 190, q: 2.4 }); a.nz(t + .05, .13, .32, a.gs, { f: 1300, to: 350, q: 4 }); },
    fire(a, t) { a.nz(t, .5, .5, a.gs, { f: 320, to: 1500, q: .6, a: .08, rv: 1 }); a.osc('sawtooth', 120, t, .32, .2, a.gs, { to: 330, lp: 1200 }); }, zap(a, t) { for (let i = 0; i < 4; i++) a.osc('square', rnd(300, 1900), t + i * .03, .05, .13, a.gs, { to: 110 }); },
    boom(a, t) { a.nz(t, 1, 1, a.gs, { f: 420, to: 55, q: .4, rv: 1 }); a.osc('sine', 112, t, .9, 1.1, a.gs, { to: 22, glide: .5 }); }, charge(a, t) { a.osc('sawtooth', 62, t, .8, .24, a.gs, { to: 500, lp: 400, lpt: 3200, a: .3, rv: 1 }); },
    super(a, t) { a.osc('sawtooth', 110, t, .9, .32, a.gs, { to: 880, lp: 600, lpt: 5200, rv: 1 }); a.sfxp.boom(a, t); a.osc('sine', 1760, t + .1, .9, .15, a.gs, { rv: 1 }); },
    crack(a, t) { for (let i = 0; i < 6; i++) a.nz(t + i * .018 + rnd(.01), .03, .7, a.gs, { f: rnd(900, 3200), q: 3 }); a.osc('sine', 130, t, .2, .7, a.gs, { to: 50 }); }, slice(a, t) { a.nz(t, .22, .6, a.gs, { ft: 'highpass', f: 2400, to: 8200 }); a.osc('sine', 2500, t, .32, .09, a.gs, { to: 3500, rv: 1 }); },
    ui(a, t) { a.osc('triangle', 540, t, .06, .18, a.gs, { to: 700 }); }, ok(a, t) { a.osc('triangle', 440, t, .1, .22, a.gs, { rv: 1 }); a.osc('triangle', 880, t + .06, .22, .2, a.gs, { rv: 1 }); a.sfxp.hitL(a, t); }, no(a, t) { a.osc('square', 140, t, .15, .15, a.gs, { to: 90, lp: 800 }); },
    gong(a, t) { for (const [m, v] of [[1, .7], [1.48, .3], [2.03, .26], [2.74, .2], [3.8, .11]]) a.osc('sine', 88 * m, t, 2.7, v, a.gs, { rv: 1 }); a.nz(t, .6, .2, a.gs, { f: 1900, to: 700, rv: 1 }); }, bell(a, t) { for (const m of [1, 2.4, 3.9]) a.osc('sine', 620 * m, t, 1.1, .22 / m, a.gs, { rv: 1 }); },
    secret(a, t) { [0, 3, 7, 10, 14].forEach((n, i) => a.osc('triangle', 440 * 2 ** (n / 12), t + i * .075, .32, .2, a.gs, { rv: 1 })); }, heart(a, t) { a.osc('sine', 66, t, .15, .9, a.gs, { to: 40 }); a.osc('sine', 58, t + .2, .17, .7, a.gs, { to: 36 }); }, mop(a, t) { a.nz(t, .25, .25, a.gs, { f: 2200, to: 900, q: 3 }); },
    rise(a, t) { a.nz(t, 2.4, .5, a.gs, { f: 180, to: 6500, q: 1, a: 2.1 }); a.osc('sawtooth', 55, t, 2.4, .3, a.gs, { to: 220, a: 2, lp: 300, lpt: 4200 }); }, crowd(a, t) { a.nz(t, 1.6, .25, a.gs, { f: 750, to: 1050, q: .8, a: .4, rv: 1 }); a.nz(t + .1, 1.4, .18, a.gs, { f: 1500, q: 1.2, a: .5, rv: 1 }); },
  },
  hit(n) { if (this.ctx && this.ctx.state === 'running' && this.sfx > 0) this.sfxp[n](this, this.ctx.currentTime + .002); },
  say(s, pitch = .1, rate = .86) { if (!this.voice || this.sfx <= 0) return; try { const y = window.speechSynthesis; if (!y) return; y.cancel(); const u = new SpeechSynthesisUtterance(s); u.pitch = pitch; u.rate = rate; u.volume = Math.min(1, this.sfx); u.lang = 'en-US'; const v = y.getVoices().find(v => /en/i.test(v.lang) && /(daniel|male|fred|george|david|alex)/i.test(v.name)); if (v) u.voice = v; y.speak(u); } catch (e) { } },
  soft(ms) { if (!this.ctx) return; const g = this.duck.gain, t = this.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(.25, t, .05); g.setTargetAtTime(1, t + ms / 1000, .4); },
};
const _ = null, MIN = [0, 2, 3, 5, 7, 8, 10], HAR = [0, 2, 3, 5, 7, 8, 11], PHR = [0, 1, 4, 5, 7, 8, 10], HIR = [0, 2, 3, 7, 8], DOR = [0, 2, 3, 5, 7, 9, 10], PEN = [0, 3, 5, 7, 10];
const SONGS = {
  title: { bpm: 92, key: -5, scale: HAR, prog: [0, 0, 5, 4], k: 'x.....x.x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.xo', t: 'x..o..x.x..o.ooo', b: [0, _, _, 0, _, _, 0, _, 0, _, _, 0, _, 2, 1, _], v: 'bell', form: ['tp', 'tpl', 'tpblg', 'tdpblg'], l: [[_], [7, _, _, _, 6, _, _, _, 4, _, _, _, _, _, _, _, 5, _, _, _, 4, _, _, _, 2, _, _, _, _, _, 1, _], [7, _, _, 9, _, _, 8, _, 7, _, _, _, 4, _, _, _, 5, _, _, 7, _, _, 6, _, 4, _, _, _, _, _, _, _]] },
  select: { bpm: 124, key: -3, scale: PHR, prog: [0, 0, 1, 0], k: 'x..x..x.x..x..x.', s: '....x.......x..x', h: 'x.xxx.xxx.xxx.xo', t: 'x...o...x..o.o..', b: [0, _, 0, 7, _, 0, _, 5, 0, _, 0, 7, _, 4, _, 1], v: 'pluck', form: ['db', 'dbt', 'dbtl', 'dbtlg'], l: [[7, _, _, 8, _, 7, _, _, 4, _, 5, _, 4, _, 1, _]] },
  gym: { bpm: 140, key: -7, scale: MIN, prog: [0, 5, 3, 4], k: 'x.......x.x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', stab: 'x..x..x...x..x..', b: [0, _, 0, 0, _, 0, _, 0, 0, _, 0, 0, _, 2, _, 4], v: 'lead', form: ['dbg', 'dbgl', 'dbp', 'dbgpl'], l: [[7, _, _, _, 8, _, 9, _, _, _, 7, _, _, 4, _, _, 5, _, _, _, 7, _, 6, _, _, _, 4, _, _, _, _, _], [11, _, _, 9, _, _, 7, _, 9, _, _, 8, _, _, 7, _, 7, _, _, 5, _, _, 4, _, 5, _, 6, _, 7, _, _, _]] },
  bar: { bpm: 112, sw: .22, key: 0, scale: DOR, prog: [0, 0, 3, 4], k: 'x..x......x..x..', s: '....x..x.x..x...', h: 'x.x.x.x.x.x.x.o.', stab: '..x...x...x...x.', b: [0, _, 2, _, 4, _, 5, _, 7, _, 5, _, 4, _, 2, _], v: 'pluck', form: ['db', 'dbg', 'dbgl', 'dbl'], l: [[7, _, 9, 10, _, 9, 7, _, _, 4, _, 5, _, 7, _, _, 9, _, 7, _, 5, 4, _, 2, _, 4, _, _, 0, _, _, _]] },
  pier: { bpm: 132, key: -2, scale: HIR, prog: [0, 2, 0, 3], k: 'x...x...x...x...', s: '....x.......x...', h: '..o...o...o...o.', t: 'x..xo.x.x..xo.oo', b: [0, _, _, 0, _, 0, _, _, 0, _, _, 0, _, 1, _, 2], v: 'flute', form: ['tb', 'tbl', 'dtbpl', 'dtbp'], l: [[5, _, _, _, 6, _, 5, _, 3, _, _, _, 2, _, _, _, 0, _, _, _, 2, _, 3, _, 5, _, _, _, _, _, _, _], [8, _, 7, _, 5, _, _, _, 7, _, 5, _, 3, _, _, _, 5, _, 3, _, 2, _, 3, _, 0, _, _, _, _, _, _, _]] },
  hill: { bpm: 100, key: -8, scale: HAR, prog: [0, 5, 3, 4], k: 'x.......x..x....', s: '........x.......', h: '..x...x...x...x.', t: 'x.....o.x...o.o.', b: [0, _, _, _, 0, _, _, _, 4, _, _, _, 2, _, 1, _], v: 'bell', form: ['tpb', 'tpbl', 'dtpbl', 'dtpblg'], l: [[7, _, _, 6, _, _, 7, _, 9, _, _, _, 8, _, _, _, 7, _, _, 5, _, _, 4, _, 2, _, _, _, 1, _, _, _]] },
  quarry: { bpm: 118, key: -5, scale: PEN, prog: [0, 0, 3, 1], k: 'x..x....x..x..x.', s: '....x.......x...', h: 'x.....x.....x...', t: 'x.xo..x.x.xo.ooo', b: [0, _, 0, _, _, 0, _, 2, 0, _, 0, _, _, 3, _, 1], v: 'flute', form: ['t', 'tb', 'dtbl', 'dtblg'], l: [[5, _, _, 7, _, _, 6, _, 5, _, _, _, 3, _, _, _, 5, _, _, 3, _, _, 2, _, 0, _, _, _, _, _, _, _]] },
  tower: { bpm: 126, key: -4, scale: HAR, prog: [0, 3, 5, 4], k: 'x.....x.x.....x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', t: 'o...o...o...o...', b: [0, _, 0, _, 4, _, 4, _, 7, _, 4, _, 2, _, 1, _], v: 'bell', follow: 1, form: ['tb', 'dbl', 'dbpl', 'dbplg'], l: [[7, 9, 11, 9, 7, 9, 11, 9, 7, 9, 11, 14, 11, 9, 8, 6]] },
  roof: { bpm: 128, key: -1, scale: DOR, prog: [0, 6, 3, 4], k: 'x...x...x...x...', s: '....x.......x...', h: '..o...o...o...o.', stab: '...x..x....x..x.', b: [0, _, 7, 0, _, 7, 0, _, 0, _, 7, 0, _, 5, _, 6], v: 'lead', form: ['db', 'dbg', 'dbgl', 'dbpl'], l: [[7, _, 7, _, 9, _, 10, _, 11, _, _, 9, _, _, 7, _, 6, _, 6, _, 7, _, 9, _, 7, _, _, _, 4, _, _, _]] },
  boss: { bpm: 150, key: -6, scale: HAR, prog: [0, 0, 5, 6], k: 'x.x...x.x.x...x.', s: '....x.......x.xx', h: 'x.x.x.x.x.x.x.x.', t: 'x..x..o.x..x.ooo', stab: 'x..x..x.x..x..x.', b: [0, 0, _, 0, 0, _, 0, _, 0, 0, _, 0, 1, _, 2, 1], v: 'lead', form: ['dtbg', 'dtbgp', 'dtbgpl', 'tpl', 'dtbgpl'], l: [[14, _, _, 13, _, _, 11, _, 12, _, _, 11, _, _, 9, _, 11, _, _, 9, _, _, 8, _, 7, _, _, _, 6, _, 7, _], [7, 8, 9, 11, _, 9, 8, 7, 9, 11, 13, 14, _, 13, 11, 9, 12, _, 11, _, 9, _, 8, _, 7, _, _, _, _, _, _, _]] },
  victory: { bpm: 104, key: -3, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 4, 5, 3], k: 'x.......x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', t: 'x...o.o.x...o...', b: [0, _, _, _, 0, _, _, _, 4, _, _, _, 2, _, _, _], v: 'bell', form: ['pl', 'pbl', 'dpbl', 'dpbl'], l: [[7, _, _, 8, 9, _, _, _, 11, _, 9, _, 8, _, _, _, 7, _, _, 6, 7, _, _, _, 4, _, _, _, _, _, _, _]] },
  doom: { bpm: 66, key: -10, scale: PHR, prog: [0, 1], k: 'x...............', s: '................', h: '................', t: 'x.......o..o....', fill: 0, b: [0, _, _, _, _, _, _, _, 1, _, _, _, _, _, _, _], v: 'flute', form: ['tpb'], l: [[_]] },
};
