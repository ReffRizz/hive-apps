'use strict';
/* Salt Lantern online: two couriers on two devices, connected straight to each other.
   The host's device runs the night. The guest's device plays along at once and is corrected ten times a second,
   and always decides where its own courier is standing, so walking and dodging never feel late. */
{
  const N = LN.net, PRE = 'slq1-', PV = 's2', AZ = 'ABCDEFGHJKMNPQRSTUVWXYZ', HALL = 6, cfg = () => window.PEERCFG || {}, tag = h => `<div class="grow"></div>${h}<div class="grow"></div>`;
  let L = null; /* the link: {peer, c, code, host, st} */
  const code = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), b => AZ[b % AZ.length]).join(''), readCode = s => String(s || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5), put_ = (c, m) => { try { if (c && c.open) c.send(m); } catch (e) { } };
  const link = k => (/^https?:/.test(location.protocol) ? location.origin + location.pathname : 'https://reffrizz.github.io/hive-apps/salt-lantern/') + '#lantern=' + k;
  const close = (say) => { const q = L; if (!q) return; L = null; clearInterval(q.iv); clearTimeout(q.to); N.set(null); if (say) put_(q.c, { k: 'bye' }); setTimeout(() => { try { q.peer.destroy(); } catch (e) { } }, 250); };
  const msg = (h, b) => { const p = page(`<div class="top"><button class="btn" data-back>Back</button><h2>Play online</h2></div>` + tag(h)); backTo = () => { close(1); title(); }; p.onclick = e => { const q = e.target.closest('[data-n]'); if (q && b[q.dataset.n]) { AU.hit('ok'); b[q.dataset.n](); } }; return p; };
  const nb = (t, k, c = '') => `<button class="btn ${c}" data-n="${k}">${t}</button>`, P_ = s => `<p style="text-align:center;font-size:18px">${s}</p>`;
  const fail = s => { close(); msg(`<h2 style="text-align:center">${s[0]}</h2>` + P_(s[1]) + nb('Try again', 'a', 'hot'), { a: lobby }); };
  const BAD = ['Couldn’t connect', 'The two networks couldn’t reach each other. Other Wi-Fi or mobile data often helps.'];
  function lobby() {
    close(); if (!window.Peer || !window.RTCPeerConnection || window.claude) return msg(P_('Online play needs the web version, in an up-to-date browser.'), {});
    msg(P_('Two couriers, one light, wherever you both are.') + nb('Find a partner', 'f', 'hot') + nb('Invite a friend', 'h') + `<div class="row" style="justify-content:center;flex-wrap:nowrap"><input type="text" id="slcode" placeholder="Friend’s code" aria-label="Friend’s code" maxlength="7" autocomplete="off" autocapitalize="characters" style="flex:1 1 130px;min-width:0;font-size:22px;text-transform:uppercase">${nb('Join', 'j')}</div>` + `<p class="small" style="text-align:center">You connect straight to the other player’s device, so they could see your internet address, as in most peer-to-peer games.</p>`,
      { f: find_, h: () => host(code()), j: () => { const k = readCode($('#slcode').value); if (k.length < 5) return toast('A code is five letters.'); join(k); } });
  }
  const peer = (id, ok, no) => { const p = id ? new Peer(PRE + id, cfg()) : new Peer(cfg()); let d = 0; p.on('open', () => { if (!d) { d = 1; ok(p); } }); p.on('error', e => { if (!d) { d = 1; try { p.destroy(); } catch (x) { } no(e.type); } else if (p.slerr) p.slerr(e.type); }); p.on('disconnected', () => setTimeout(() => { if (!p.destroyed && L && L.peer === p) try { p.reconnect(); } catch (e) { } }, 1500)); return p; };
  /* open the door and wait */
  function host(k, hall) {
    close(); const q = L = { host: 1, code: k, hall }; msg(P_('Lighting up…'), {}); q.peer = peer(k, p => {
      if (L !== q) return p.destroy(); p.on('connection', c => { if (c.label === 'fast') { if (L === q && q.c && c.peer === q.c.peer) { q.f = c; c.on('data', m => hear(q, m)); } else c.on('open', () => c.close()); return; } if (L !== q || q.c) { c.on('open', () => { put_(c, { k: 'full' }); setTimeout(() => c.close(), 300); }); return; } if ((c.metadata || {}).v !== PV) { c.on('open', () => { put_(c, { k: 'old' }); setTimeout(() => c.close(), 300); }); return; } q.c = c; wire(q); c.on('open', () => meet(q)); });
      if (hall != null) msg(P_('Waiting for another courier…') + P_('<span class="small">You’re first at the crossroads. Leave this open, or invite someone.</span>') + nb('Invite a friend instead', 'h'), { h: () => host(code()) });
      else msg(P_('Your code') + `<h2 style="text-align:center;font-size:64px;letter-spacing:.14em;color:var(--gold);user-select:text;-webkit-user-select:text">${k}</h2>` + nb('Send the link', 's', 'hot') + P_('<span class="small">Waiting for them. Keep this open.</span>'), { s: async () => { const url = link(k); try { if (navigator.share) return await navigator.share({ title: 'Salt Lantern', text: 'Walk with me in Salt Lantern. Code ' + k, url }); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(url); toast('Link copied.'); } catch (e) { toast(url, 9000); } } });
    }, t => { if (L !== q) return; if (t === 'unavailable-id') return hall != null ? find_(hall + 1) : host(code()); fail(BAD); });
  }
  function join(k, hall) {
    if (hall == null) close(); const q = L = { host: 0, code: k, hall }; if (hall == null) msg(P_('Looking for ' + esc(k) + '…'), {});
    q.peer = peer(null, p => { if (L !== q) return p.destroy(); const no = () => { if (L !== q || q.met) return; if (hall != null) { clearTimeout(q.to); L = null; try { p.destroy(); } catch (e) { } return q.next(); } fail(['Nobody there', 'Check the code, and make sure they still have the game open.']); }; p.slerr = no; q.to = setTimeout(no, hall != null ? 4500 : 12000); q.c = p.connect(PRE + k, { label: 'ctl', metadata: { v: PV }, reliable: true, serialization: 'json' }); wire(q); q.c.on('open', () => { q.f = p.connect(PRE + k, { label: 'fast', metadata: { v: PV }, reliable: false, serialization: 'json' }); q.f.on('data', m => hear(q, m)); }); }, () => { if (L === q) fail(BAD); }); return q;
  }
  /* anybody: knock on each door in turn; the first empty one becomes yours */
  function find_(from) { close(); const i0 = typeof from === 'number' ? from : 0; msg(P_('Looking for another courier…'), {}); const go = i => { if (i >= HALL) return host('HALL' + AZ[i0 % HALL], i0 % HALL); const q = join('HALL' + AZ[i], i); q.next = () => i + 1 >= HALL ? host('HALL' + AZ[0], 0) : go(i + 1); }; go(i0 < HALL ? i0 : 0); }
  function wire(q) { q.c.on('data', m => hear(q, m)); q.c.on('close', () => { if (L === q) gone(q, 'left'); }); }
  function meet(q) { if (L !== q) return; q.met = 1; put_(q.c, { k: 'hi' }); AU.hit('secret'); pickNight(q); }
  function pickNight(q) { const T = SV.sl || {}; msg(`<h2 style="text-align:center;color:var(--gold)">Your partner’s here</h2>` + nb('Start from the first night', '0', 'hot') + nb('Endless', 'e') + (T.won ? nb('The second night', '1') : ''), { 0: () => begin(q, 0, 0), e: () => begin(q, 0, 1), 1: () => begin(q, 1, 0) }); }
  /* ---------- playing ---------- */
  const RP = () => ({ x: 0, y: 0, t: 0, h: {}, q: [], gp: null, ra: { x: 0, y: -1, on: 0 }, tick() { this.t++; this.q = this.q.filter(q => this.t - q.t < 20); }, clear() { this.q = []; }, press() { }, release() { } });
  function face(q) {
    q.rdy = [0, 0]; return { guest: !q.host, me: q.host ? 0 : 1, before: () => tick(q), shop: () => { q.shop = 1; q.rdy = [0, 0]; if (q.host) put_(q.c, { k: 'shop', s: N.pack() }); },
      label: nx => q.rdy[q.host ? 0 : 1] ? 'Waiting for your partner' : q.rdy[q.host ? 1 : 0] ? nx + ' (they’re ready)' : nx,
      hand: i => { if (q.host) { LN.S.p[0].cur = i; share(q); } else put_(q.c, { k: 'hand', i }); }, buy: k => { if (q.host) { AU.hit(N.buy(0, k) ? 'ok' : 'no'); share(q); } else put_(q.c, { k: 'buy', i: k }); },
      ready: () => { AU.hit('ok'); if (q.host) { q.rdy[0] = 1; both(q); } else { q.rdy[1] = 1; put_(q.c, { k: 'rdy' }); N.redraw(); } },
      over: o => { put_(q.c, { k: 'over', o }); }, after: (o, b) => after(q, o, b) };
  }
  const share = q => { put_(q.c, { k: 'mk', s: N.pack(), r: q.rdy }); N.redraw(); }, both = q => { if (q.rdy[0] && q.rdy[1]) { q.shop = 0; N.walkOn(); launch(q); } else share(q); };
  function begin(q, hard, end) { if (L !== q) return; q.hard = hard; q.end = end; N.set(null); q.rp = RP(); N.set(face(q)); N.fix(shape(q)); N.begin(hard, end, P1, q.rp); launch(q); }
  /* one playing field for two screens: halfway between their shapes */
  const shape = q => { const a = CV.width / CV.height, b = q.asp || a, r = clamp(Math.sqrt(a * b), .5, 2.2); return r >= 1 ? [Math.round(232 * r), 232] : [240, Math.min(470, Math.round(240 / r))]; };
  const launch = q => { q.fr = 0; q.heard = performance.now(); q.seq = 0; put_(q.c, { k: 'go', s: N.pack(), hard: q.hard, end: q.end }); };
  function after(q, o, b) { const who = q.host ? nb('Walk again', 'r', 'hot') : P_('<span class="small">Your partner can start another walk.</span>'); msg(`<h2 style="font-size:40px;text-align:center;color:var(--gold)">${o.won ? 'Morning' : o.end != null ? 'Watch ' + (o.end + 1) : 'Night ' + (o.lv + 1)}</h2>${o.won ? P_('You set the lantern down together at the top of the stair, and the sea goes quiet.') : ''}<h2 style="text-align:center;font-size:52px">${o.sc}</h2>${b}${who}`, { r: () => pickNight(q) }); }
  /* runs before every step. The guest holds still if the host goes silent */
  const KS = ['HP', 'LP', 'MP', 'LK', 'MK', 'HK', 'SP', 'TH']; let qn = 0, sent = [];
  function tick(q) {
    const S = LN.S, now = performance.now(); q.fr = (q.fr || 0) + 1; if (!S || !S.p[1]) return true;
    if (q.host) { const p = S.p[1], i = q.in; if (i && now - q.iat > 600) { q.in = null; q.rp.h = {}; q.rp.x = q.rp.y = 0; q.rp.ra.on = 0; } else if (i) { q.rp.x = i.x; q.rp.y = i.y; q.rp.h = { HP: i.f, LP: 0 }; q.rp.ra = { x: Math.cos(i.a), y: Math.sin(i.a), on: i.s }; if (!p.down && !p.out && S.ph !== 'card' && Math.hypot(i.px - p.x, i.py - p.y) < 90) { const [w, h] = N.size; p.x = clamp(i.px, 12, w - 12); p.y = clamp(i.py, 36, h - 12); } }
      if (q.fr % 6 === 0) { const s = N.pack(); put_(q.f && q.f.open ? q.f : q.c, { k: 's', n: ++q.seq, s }); } if (q.fr % 6 === 3) put_(q.f && q.f.open ? q.f : q.c, { k: 'b', n: q.seq, b: N.packB() });
      if (now - q.heard > 9000) { gone(q, 'lost'); return false; } return true; }
    for (const k of P1.q) if (!k.sn && KS.includes(k.k)) { k.sn = ++qn; sent.push([k.sn, k.k]); } if (sent.length > 10) sent = sent.slice(-10);
    if (q.fr % 2 === 0) { const p = S.p[1], g = P1.gp != null; put_(q.f && q.f.open ? q.f : q.c, { k: 'i', x: P1.x, y: P1.y, px: Math.round(p.x * 10) / 10, py: Math.round(p.y * 10) / 10, a: Math.round(p.aim * 100) / 100, s: p.stick || P1.h.LP ? 1 : 0, f: (g ? P1.h.MK : P1.h.HP) || p.stick ? 1 : 0, q: sent }); }
    if (now - q.heard > 9000) { gone(q, 'lost'); return false; } if (now - (q.snap || now) > 900) { S.say = { s: 'Waiting for your partner', t: 20 }; return false; } return true;
  }
  const num = v => typeof v === 'number' && isFinite(v);
  function hear(q, m) {
    if (L !== q || !m || typeof m !== 'object') return; q.heard = performance.now(); const S = LN.S;
    if (m.k === 'bye') return gone(q, 'left'); if (m.k === 'pz') return frozen(q, m.on); if (m.k === 'sz') { if (q.host && num(m.a) && m.a > .2 && m.a < 5) q.asp = m.a; return; }
    if (q.host) {
      if (m.k === 'i' && num(m.x) && num(m.y) && num(m.px) && num(m.py) && num(m.a)) { q.iat = performance.now(); q.in = { x: clamp(Math.round(m.x), -1, 1), y: clamp(Math.round(m.y), -1, 1), px: m.px, py: m.py, a: m.a, s: m.s ? 1 : 0, f: m.f ? 1 : 0 }; if (Array.isArray(m.q) && q.rp) for (const [n, k] of m.q.slice(0, 12)) if (num(n) && n > (q.qn || 0) && KS.includes(k)) { q.qn = n; q.rp.q.push({ k, t: q.rp.t }); } }
      if (q.shop) { if (m.k === 'buy' && typeof m.i === 'string') { const ok = N.buy(1, m.i); put_(q.c, { k: 'snd', s: ok ? 'ok' : 'no' }); share(q); } if (m.k === 'hand' && (m.i === 0 || m.i === 1)) { S.p[1].cur = m.i; share(q); } if (m.k === 'rdy') { q.rdy[1] = 1; both(q); } }
      return;
    }
    if (m.k === 'hi') { q.met = 1; clearTimeout(q.to); AU.hit('secret'); put_(q.c, { k: 'sz', a: CV.width / CV.height }); return msg(`<h2 style="text-align:center;color:var(--gold)">Found them</h2>` + P_('Your partner is choosing where to start.'), {}); }
    if (m.k === 'full' || m.k === 'old') { if (q.hall != null) { const nx = q.next; clearTimeout(q.to); L = null; try { q.peer.destroy(); } catch (e) { } return nx(); } return fail(m.k === 'full' ? ['Already walking', 'That lantern has two people on it.'] : ['Different version', 'Both refresh the page and try again.']); }
    if (m.k === 'go') { N.set(null); q.shop = 0; q.seq = 0; N.set(face(q)); N.begin(m.hard ? 1 : 0, m.end ? 1 : 0, RP(), P1); if (!N.unpack(m.s, 1)) return gone(q, 'left'); q.fr = 0; q.snap = 0; LN.S.ph = 'card'; LN.S.pt = 0; return; }
    if (!S || !S.p || !S.p[1]) return; if (m.k === 's' && MG && num(m.n) && m.n > q.seq) { q.seq = m.n; q.snap = performance.now(); N.unpack(m.s); return; } if (m.k === 'b' && MG) return N.unpackB(m.b);
    if (m.k === 'shop') { N.unpack(m.s, 1); q.rdy = [0, 0]; return N.shop(); } if (m.k === 'mk') { N.unpack(m.s, 1); if (Array.isArray(m.r)) q.rdy = [m.r[0] ? 1 : 0, m.r[1] ? 1 : 0]; return N.redraw(); } if (m.k === 'snd') return AU.hit(m.s === 'ok' ? 'ok' : 'no');
    if (m.k === 'over' && m.o && num(m.o.sc) && num(m.o.lv)) return N.ended({ won: m.o.won ? 1 : 0, sc: Math.round(m.o.sc), lv: clamp(m.o.lv | 0, 0, LN.LV.length - 1), end: num(m.o.end) ? m.o.end | 0 : null, hard: m.o.hard ? 1 : 0 });
  }
  /* your partner has gone: you keep the lantern and walk on alone */
  function gone(q, why) {
    const S = LN.S, mid = MG && MG.name === 'Salt Lantern' || q.shop, me = q.host ? 0 : 1; if (L !== q) return; if (!q.met && !mid) return fail(BAD); close(); if (!mid || !S || !S.p || !S.p[1]) { msg(`<h2 style="text-align:center">Your partner ${why === 'lost' ? 'lost connection' : 'left'}</h2>` + nb('Find someone else', 'a', 'hot'), { a: lobby }); return; }
    const p = S.p[me]; p.i = 0; p.pad = P1; S.p = [p]; S.two = 0; p.out = 0; p.lives = Math.max(1, p.lives); if (p.hp <= 0 && !p.down) p.hp = 1; S.b = S.b.filter(b => b.o === me); for (const b of S.b) b.o = 0; S.e = S.e || []; if (q.shop) LN.shop(); else S.say = { s: 'Your partner ' + (why === 'lost' ? 'lost connection' : 'left') + '. Keep walking', t: 240 }; AU.hit('gong');
  }
  /* one pauses, both pause */
  function frozen(q, on) { if (!MG) return; if (on && !paused) { mg0(); const h = $('#pause h2'); if (h) h.textContent = 'Your partner paused'; } if (!on && paused) { q.pz = 1; const b = $('#pause [data-a=mres]'); if (b) b.click(); q.pz = 0; } }
  const mg0 = mgPause; mgPause = () => { mg0(); if (L && MG) put_(L.c, { k: 'pz', on: 1 }); };
  $('#pause').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || !L) return; if (b.dataset.a === 'mres' && !L.pz) put_(L.c, { k: 'pz', on: 0 }); if (b.dataset.a === 'mquit') close(1); });
  /* while paused nothing is sent, so keep the line warm */
  setInterval(() => { if (L && L.c) { put_(L.c, { k: 'hb' }); if ((paused || L.shop) && performance.now() - (L.heard || 0) > 15000) gone(L, 'lost'); } }, 1000);
  window.saltOnline = lobby; window.SALTNET = { get L() { return L; }, host, join, find: find_ };
  const inv = /lantern=([A-Za-z]{5})/.exec(location.hash); if (inv) { const k = inv[1].toUpperCase(); history.replaceState(null, '', location.pathname); const t0 = title; let used = 0; title = s => { t0(s); if (!used && $('#boot').hidden) { used = 1; setTimeout(() => { if (!window.ALONE && LN.menu) LN.menu(); join(k); }, 60); } }; }
}
