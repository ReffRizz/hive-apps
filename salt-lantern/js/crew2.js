'use strict';
/* ---------- the uninvited: traits, strings, homes and ties for the eight who turned up without a card ---------- */
{
  const like = { sumo: 'hung', hockey: 'boxing', savate: 'kickbox', stunt: 'capo', sambo: 'bjj', derby: 'wrestle', crane: 'muay', proto: 'wing' };
  for (const k in like) { const b = like[k]; for (const T of [STANCE, MED, THROWS, INTRO, WINP, RUNM]) if (!T[k] && T[b]) T[k] = T[b]; }
  Object.assign(INTRO, { sumo: 'bow', proto: 'armsx', derby: 'raise', crane: 'armsx' }); THROWS.sumo = 'slam'; THROWS.sambo = 'hip'; MED.sumo = ['palm', 'front'];
  Object.assign(TRAITS, {
    john: ['Third Pin', 'Every third hit he lands does 35% more.', 1, 'you like steady, honest fundamentals', 'LP, MP, HP, ↓ + SP'],
    steve: ['Third Period', 'Hits harder the longer the round goes on.', 1, 'you’re patient and want to finish strong', 'LP, HP, → + SP'],
    amy: ['Hang Time', 'Anything she lands from the air does 22% more.', 2, 'you’d rather not touch the floor', 'Jump HK, MK, → + SP'],
    myke: ['Variety', 'Never repeat yourself: each new move that lands fills his meter.', 2, 'you like using the whole move list', 'LP, MK, HP, → + SP'],
    katie: ['Momentum', 'The first hit out of a dash or a run does 30% more.', 1, 'you want to go straight through people', 'Run, HP, SP'],
    james: ['Long View', 'Catching someone mid-swing does 35% more.', 2, 'you keep people at the end of your arm', 'HK at full range, → + SP'],
    otis: ['Immovable', 'Light hits do half damage and barely move him.', 1, 'you’re in no hurry at all', 'THROW, then ↓ + SP'],
    cipheris: ['Adaptive', 'Every time you hit it with the same move, that move does less.', 3, 'you like being three steps ahead', 'LP, LK, HP, ↓ + SP'],
  });
  Object.assign(STRINGS, {
    john: [['Pick, Rake, Turn', 'LP MP HP', 'cross', 'b'], ['Back Door', 'LK MK HK', 'side', 'k'], ['Skeleton Key', 'LP LK MP HP', 'upper', 'u']],
    steve: [['Drop the Gloves', 'LP LP HP', 'hook', 'k'], ['Line Change', 'LK MP HP HP', 'upper', 'u'], ['Two Minutes for Roughing', 'MP MK HP', 'shoulder', 'b']],
    amy: [['Rolling', 'LK MK HK', 'spinheel', 'k'], ['Speed', 'LP LK MK HK', 'martelo', 'b'], ['Action', 'MP MK HP', 'upper', 'u']],
    myke: [['First Draft', 'LP MP HP', 'overhandq', 'b'], ['Second Draft', 'LK MK HP', 'chop', 'o'], ['Final Final Draft', 'LP MP MK HP HK', 'knee', 'u']],
    katie: [['Whistle', 'LP MP HP', 'lariat', 'k'], ['Inside Lane', 'LK MK HK', 'sweep', 'l'], ['Grand Slam', 'MP HP HP', 'shoulder', 'b']],
    james: [['Look Out Below', 'LP HP HK', 'axe', 'o'], ['Long Division', 'LK MK HK', 'mid', 'b'], ['Stretch', 'MP MK HP', 'upper', 'u']],
    otis: [['Good Morning', 'LP MP HP', 'dpalm', 'b'], ['Good Afternoon', 'MP HP HP', 'chop', 'o'], ['Good Night', 'LK MP HP', 'upper', 'u']],
    cipheris: [['If', 'LP LP MP', 'dpalm', 'b'], ['Then', 'LK MK HK', 'spinheel', 'k'], ['Else', 'LP LP MK HP', 'upper', 'u']],
  });
  Object.assign(ST_ALIAS, { john: 'gym', steve: 'snow', amy: 'roof', myke: 'quarry', katie: 'ring', james: 'pier', otis: 'dojo', cipheris: 'tower' });
  LINKS.push(['amy', 'michelle', 'Sisters. One stayed at the dojo, one jumped off a roof.'], ['amy', 'cameron', 'He taught her how to land.'], ['john', 'al', 'Somebody in a good coat paid for the chain.'], ['john', 'sean', 'He cut the spare keys to the gym.'], ['steve', 'kyle', 'They’ve pulled each other out of a ditch. Twice.'], ['myke', 'mark', 'They have argued about one letter for six years.'], ['katie', 'freddy', 'He DJs the league’s home games.'], ['james', 'rai', 'His light, her coast.'], ['otis', 'dan', 'Tea and bread, every second Sunday.'], ['cipheris', 'seth', 'It wants to know about the nine minutes.'], ['cipheris', 'reff', 'It was built to replace him.']);
  Object.assign(CLUES, { john: 'The chain was ordered before the fight was announced.', steve: 'His passenger left no footprints in the snow.', amy: 'Michelle’s last message was sent from the referee’s room.', myke: 'There were twenty cards at the printer’s. One had no name.', katie: 'The ballroom floor has a second floor underneath it.', james: 'The lamp wasn’t broken. It had been asked to stop.', otis: 'The messenger left without opening the door.', cipheris: 'It found one final missing from the archive.' });
  const r0 = ritesOf; ritesOf = d => { const L = r0(d); if (d.sigN && L[2]) L[2].name = d.sigN; return L; };
  const ah = applyHit; applyHit = (A, D, h) => {
    const a = trOf(A.def), d = trOf(D.def), fresh = !['hit', 'launch'].includes(D.st); let k = 1; h = { ...h }; const key = A.mv ? A.mv.key : 'x';
    if (a === 'john' && (A.pin || 0) >= 2) k *= 1.35; if (a === 'steve' && !W.rule.notime) k *= 1 + .3 * clamp((99 * 60 - W.clock) / 3600, 0, 1); if (a === 'amy' && A.y > 6) k *= 1.22; if (a === 'katie' && fresh && W.t - (A.rolled || -999) < 48) k *= 1.3; if (a === 'james' && D.st === 'atk' && D.f < 14) k *= 1.35;
    if (d === 'otis' && !h.heavy && !h.med && !h.sup) { k *= .5; h.kb = (h.kb || 5) * .35; } if (d === 'cipheris') k *= Math.max(.58, 1 - .1 * (D['sn_' + key] || 0));
    h.dmg *= k; const r = ah(A, D, h);
    if (r === 'hit') { if (a === 'john') { if ((A.pin || 0) >= 2) { A.pin = 0; ring(h.x, h.y, A.FX.c2, 60); } else A.pin = (A.pin || 0) + 1; } if (a === 'myke' && key !== A.lastK) A.meter = Math.min(300, A.meter + 7); if (a === 'katie' && k > 1.2) { A.rolled = -999; ring(D.x, -90, A.FX.c1, 90); } if (d === 'cipheris') { const q = 'sn_' + key; D[q] = Math.min(5, (D[q] || 0) + 1); } A.lastK = key; }
    return r;
  };
  const u0 = Fighter.prototype.update; Fighter.prototype.update = function () { if (this.st === 'dash' || this.st === 'run') this.rolled = W.t; return u0.call(this); };
}
/* the painted editions only show the newcomers whose paintings are finished */
function uninvited(done) { for (const k of ['john', 'steve', 'amy', 'myke', 'katie', 'james', 'otis', 'cipheris']) if (!done.includes(k)) { byId(k).hide = 1; for (let i = LINKS.length; i--;) if (LINKS[i].includes(k)) LINKS.splice(i, 1); } }
