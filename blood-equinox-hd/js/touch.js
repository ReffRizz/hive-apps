'use strict';
/* ---------- touch, rebuilt: every event re-reads all the fingers on the glass, so nothing can stay stuck ---------- */
Pad.prototype.press = function (k) { this.h[k] = 1; this.q.push({ k, t: this.t }); this.seq.push({ k, t: this.t }); this.last[k] = this.t; };
const TC = { st: null, on: {}, el: {}, n: 0, redo: 0 };
{
  const pad = $('#pad'), host = $('#bt'), stick = $('#stick'), nub = $('#nub'), live = () => !EDIT && document.body.classList.contains('fight');
  const centre = e => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, r: r.width / 2 }; };
  const buttonAt = (x, y) => { let b = null, m = 1e9; for (const e of host.children) { const c = centre(e), d = Math.hypot(x - c.x, y - c.y) - c.r; if (d < 13 && d < m) { m = d; b = e; } } return b; };
  const nubTo = (x, y) => { nub.style.transform = x || y ? `translate(${x}px,${y}px)` : ''; };
  const idle = () => { TS.x = TS.y = 0; nubTo(0, 0); TC.st = null; };
  /* the second stick: aim and shoot, every angle, not just eight */
  const s2 = document.createElement('div'); s2.id = 'stick2'; s2.innerHTML = '<i></i>'; pad.append(s2); const n2 = s2.firstChild, twin = () => document.body.classList.contains('twin'); { const c = document.createElement('style'); c.textContent = '#stick2{display:none;position:absolute;border-radius:50%;background:#3a1420;box-shadow:inset 0 0 0 5px #7a2632;touch-action:none;pointer-events:none;margin-right:env(safe-area-inset-right);margin-bottom:max(env(safe-area-inset-bottom),12px)}#stick2 i{position:absolute;left:29%;top:29%;width:42%;height:42%;border-radius:50%;background:#ff5a4a;box-shadow:0 5px 0 #a83226}body.twin #stick2{display:block}'; document.head.append(c); }
  const aim = (x, y) => { const s = TC.s2; let dx = x - s.x, dy = y - s.y; const d = Math.hypot(dx, dy), m = s.r * .62; if (d > s.r * 1.5) { s.x = x - dx * s.r * 1.5 / d; s.y = y - dy * s.r * 1.5 / d; } if (d > m) { dx *= m / d; dy *= m / d; } n2.style.transform = `translate(${dx}px,${dy}px)`; AIM.x = dx / m; AIM.y = dy / m; AIM.on = d > s.r * .16 ? 1 : 0; };
  const idle2 = () => { TC.s2 = null; AIM.x = AIM.y = AIM.on = 0; n2.style.transform = ''; };
  const steer = (x, y) => { const s = TC.st, R_ = s.r; let dx = x - s.x, dy = y - s.y; const d = Math.hypot(dx, dy), m = R_ * .62; if (d > m) { dx *= m / d; dy *= m / d; if (s.fl && d > R_ * 1.5) { s.x = x - (x - s.x) * R_ * 1.5 / d; s.y = y - (y - s.y) * R_ * 1.5 / d; } } nubTo(dx, dy); if (d < R_ * .22) { TS.x = TS.y = 0; return; } const a = Math.round(Math.atan2(-dy, dx) / (PI / 4)); TS.x = Math.round(Math.cos(a * PI / 4)); TS.y = Math.round(Math.sin(a * PI / 4)); };
  /* `T` is the whole list of fingers down right now */
  const read = (T, fresh) => {
    TC.n = T.length; if (!live()) { drop(); return; } const now = {};
    if (TC.st && !T.some(t => t.id === TC.st.id)) idle();
    if (TC.s2 && !T.some(t => t.id === TC.s2.id)) idle2();
    for (const t of T) {
      if (TC.s2 && TC.s2.id === t.id) { aim(t.x, t.y); continue; }
      if (TC.st && TC.st.id === t.id) { steer(t.x, t.y); continue; }
      const b = buttonAt(t.x, t.y); if (b) { now[b.dataset.k] = b; continue; }
      if (twin() && !TC.s2 && fresh && fresh.has(t.id)) { const c = centre(s2), r = pad.getBoundingClientRect(); if (Math.hypot(t.x - c.x, t.y - c.y) < c.r * 1.25) TC.s2 = { id: t.id, x: c.x, y: c.y, r: c.r }; else if (t.x > r.x + r.width * .58 && t.y > r.y + r.height * .3) TC.s2 = { id: t.id, x: t.x, y: t.y, r: c.r }; if (TC.s2) { P1.q.push({ k: 'HP', t: P1.t }); aim(t.x, t.y); continue; } }
      if (!TC.st && fresh && fresh.has(t.id)) { const c = centre(stick), d = Math.hypot(t.x - c.x, t.y - c.y), r = pad.getBoundingClientRect(); if (d < c.r * 1.25) TC.st = { id: t.id, x: c.x, y: c.y, r: c.r }; else if (t.x < r.x + r.width * .42 && t.y > r.y + r.height * .3) TC.st = { id: t.id, x: t.x, y: t.y, r: c.r, fl: 1 }; if (TC.st) steer(t.x, t.y); }
    }
    for (const k in TC.on) if (!now[k]) { P1.release(k); TC.on[k].classList.remove('dn'); delete TC.on[k]; } for (const k in now) if (!TC.on[k]) { P1.press(k); TC.on[k] = now[k]; now[k].classList.add('dn'); if (navigator.vibrate && SV.opt.rum !== 0) try { navigator.vibrate(8); } catch (x) { } }
    if (!T.length && TC.redo) { TC.redo = 0; renderPad(PADSET && PADSET.list, PADSET && PADSET.labels); }
  };
  const drop = () => { for (const k in TC.on) { P1.release(k); TC.on[k].classList.remove('dn'); } TC.on = {}; idle(); idle2(); };
  const list = e => [...e.touches].map(t => ({ id: t.identifier, x: t.clientX, y: t.clientY }));
  const mine = e => pad.contains(e.target);
  for (const n of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) document.addEventListener(n, e => { if (EDIT) return; if (mine(e) && live()) e.preventDefault(); if (!live()) { if (!e.touches.length) drop(); return; } read(list(e).filter(t => n !== 'touchstart' || true), n === 'touchstart' ? new Set([...e.changedTouches].filter(() => mine(e)).map(t => t.identifier)) : null); }, { passive: false, capture: true });
  /* a mouse works too */
  let ms = 0; pad.addEventListener('pointerdown', e => { if (EDIT || e.pointerType === 'touch') return; ms = 1; read([{ id: 'm', x: e.clientX, y: e.clientY }], new Set(['m'])); }); addEventListener('pointermove', e => { if (ms && e.pointerType !== 'touch') read([{ id: 'm', x: e.clientX, y: e.clientY }]); }); addEventListener('pointerup', e => { if (ms && e.pointerType !== 'touch') { ms = 0; read([]); } });
  addEventListener('blur', drop); document.addEventListener('visibilitychange', () => { if (document.hidden) { TC.n = 0; drop(); } });
  for (const n of ['gesturestart', 'contextmenu', 'selectstart']) document.addEventListener(n, e => { if (live()) e.preventDefault(); }, { passive: false });
  /* never rebuild the buttons under somebody's thumb */
  const r0 = renderPad; renderPad = (l, b) => { if (TC.n && live() && host.children.length) { PADSET = { list: l, labels: b }; TC.redo = 1; return; } r0(l, b); const L = lay(), k = padK(), z = L.st.s * k; s2.style.width = s2.style.height = z + 'px'; s2.style.right = L.st.x * k - z / 2 + 'px'; s2.style.bottom = L.st.y * k - z / 2 + 'px'; s2.style.opacity = OVL() ? L.o : 1; };
}
/* ---------- the whole screen ---------- */
const SAFE = { l: 0, r: 0, t: 0, b: 0 };
{
  const p = document.createElement('div'); p.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;top:0;left:0;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)'; document.body.append(p); const rd = () => { const c = getComputedStyle(p); SAFE.t = parseFloat(c.paddingTop) || 0; SAFE.r = parseFloat(c.paddingRight) || 0; SAFE.b = parseFloat(c.paddingBottom) || 0; SAFE.l = parseFloat(c.paddingLeft) || 0; }; rd(); addEventListener('resize', () => { rd(); setTimeout(() => { rd(); fit(); }, 250); });
  const h0 = drawHud; drawHud = (g, cw, ch) => { const s = Math.max(SAFE.l, SAFE.r) * CV.width / Math.max(1, CV.clientWidth), t = SAFE.t * CV.height / Math.max(1, CV.clientHeight); if (!s && !t) return h0(g, cw, ch); g.save(); g.translate(s, t); h0(g, cw - s * 2, ch - t); g.restore(); };
  const D = document, E = D.documentElement, can = () => D.fullscreenEnabled || D.webkitFullscreenEnabled, is = () => D.fullscreenElement || D.webkitFullscreenElement, app = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone, go = () => { try { const q = (E.requestFullscreen || E.webkitRequestFullscreen).call(E, { navigationUI: 'hide' }); if (q && q.catch) q.catch(() => { }); } catch (e) { } };
  window.fullScreen = () => { if (is()) { (D.exitFullscreen || D.webkitExitFullscreen).call(D); return; } if (can()) return go(); netBox(`<h3>Full screen on iPhone</h3><p style="text-align:left">Safari keeps its bars on for web pages, so add the game to your Home Screen:<br><br>1. Tap the <b>Share</b> button in Safari.<br>2. Tap <b>Add to Home Screen</b>, then <b>Add</b>.<br>3. Open <b>Blood Equinox</b> from your Home Screen.<br><br>It then fills the whole screen. It keeps its own saves, so back up an online account first if you have one.</p>`, [['Got it', () => { }, 'hot']]); };
  if (!app) { const t0 = title; title = s => { t0(s); $('#menu').insertAdjacentHTML('beforeend', B('Full screen', 'full')); }; ACT.full = () => fullScreen(); const sw = $('#sw'), b0 = sw.onclick; sw.onclick = e => { if (TOUCH && can() && !is()) go(); b0.call(sw, e); }; }
}
/* the painted foreground plants belonged to the old look */
{ const n = newWorld; newWorld = o => { const w = n(o); W.nofg = typeof R3 !== 'undefined' && R3.on; return w; }; }
