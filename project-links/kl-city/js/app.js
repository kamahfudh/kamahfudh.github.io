import { icon } from './icons.js';
import { S, nowTime, nextGame, fmtDate } from './state.js';
import { NEXT_KICKOFF, merch, user, clubs, rewards, inbox } from './data.js';
import { SCREENS, SHEETS, ALERTS, HANDLE_RE } from './screens.js';

const app = document.querySelector('.app');
const stackEl = app.querySelector('.stack');
const tabbar = app.querySelector('.tabbar');
const statusbar = app.querySelector('.statusbar');
const TABS = ['news', 'matches', 'home', 'favorites', 'settingsTab'];
const ROOTS = {}, STACKS = {};
let AUTH = null, sheet = null;
const TABLABEL = { home: 'Home', news: 'News', matches: 'Fixtures', favorites: 'Favorites', settingsTab: 'Settings' };
const TABICON = { home: ['home', 'homeFill'], news: ['news', 'newsFill'], matches: ['matches', 'matchesFill'], favorites: ['star', 'starFill'], settingsTab: ['gear', 'gear'] };
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- theme ---------------- */
const mq = matchMedia('(prefers-color-scheme: light)');
function applyTheme() {
  app.dataset.theme = S.theme === 'system' ? (mq.matches ? 'light' : 'dark') : S.theme;
  document.querySelectorAll('[data-rail-theme] button').forEach((b) => b.classList.toggle('on', b.dataset.v === S.theme));
}
mq.addEventListener('change', applyTheme);

/* ---------------- render ---------------- */
const build = (e) => SCREENS[e.id].render(e.p, e.L);
function makeScreen(e) {
  const el = document.createElement('section');
  el.className = 'screen' + (SCREENS[e.id].hideTabs ? ' no-tabs' : '');
  el.setAttribute('aria-label', e.id);
  el.innerHTML = build(e);
  e.el = el;
  return el;
}
function mount(e, re = false) {
  e.cleanup?.();
  e.cleanup = MOUNTS[e.id]?.(e.el, e.p, e.L, re) || null;
  wireScroll(e.el);
}
function refresh(e = top()) {
  if (!e) return;
  const sc = e.el.querySelector('.scroll'), y = sc ? sc.scrollTop : 0;
  const hs = [...e.el.querySelectorAll('.hscroll, .datestrip, .chips, .pills')].map((h) => h.scrollLeft);
  e.cleanup?.();
  e.el.innerHTML = build(e);
  const sc2 = e.el.querySelector('.scroll'); if (sc2) sc2.scrollTop = y;
  e.el.querySelectorAll('.hscroll, .datestrip, .chips, .pills').forEach((h, i) => { if (hs[i] != null) h.scrollLeft = hs[i]; });
  mount(e, true);
}
const refreshAll = () => Object.values(STACKS).flat().forEach((e) => refresh(e));
function wireScroll(el) {
  const sc = el.querySelector('.scroll'), nb = el.querySelector('.navbar');
  if (!sc || !nb) return;
  const on = () => { nb.classList.toggle('scrolled', sc.scrollTop > (nb.classList.contains('clear') ? 180 : 2)); nb.classList.toggle('showt', sc.scrollTop > 64); };
  sc.addEventListener('scroll', on, { passive: true }); on();
  // floating bars: sticky content (match tabs) parks just under the bar, whatever height it has collapsed to
  if (nb.classList.contains('clear') && 'ResizeObserver' in window) new ResizeObserver(() => sc.style.setProperty('--nbh', nb.offsetHeight + 'px')).observe(nb);
}
const top = (tab = S.tab) => { const s = STACKS[tab]; return s && s[s.length - 1]; };
function syncChrome() {
  const t = top();
  tabbar.classList.toggle('hidden', !!(AUTH || (t && SCREENS[t.id].hideTabs)));
  tabbar.querySelectorAll('.tab').forEach((b) => {
    const on = b.dataset.t === S.tab;
    b.classList.toggle('on', on); b.setAttribute('aria-selected', on);
    if (b.dataset.t !== 'home') b.querySelector('.ic-wrap').innerHTML = icon(TABICON[b.dataset.t][on ? 1 : 0], 26);
  });
  tabbar.querySelector('.live')?.toggleAttribute('hidden', S.matchState !== 'live');
}
function push(id, p = {}, { animate = true } = {}) {
  const stack = STACKS[S.tab], prev = stack[stack.length - 1];
  const e = { id, p, L: {} };
  ROOTS[S.tab].appendChild(makeScreen(e));
  stack.push(e);
  deal(e.el);
  if (animate) {
    e.el.classList.add('enter'); prev?.el.classList.add('under');
    setTimeout(() => { e.el.classList.remove('enter'); prev?.el.classList.remove('under'); if (prev) prev.el.hidden = true; }, 430);
  } else if (prev) prev.el.hidden = true;
  mount(e); syncChrome();
}
function pop() {
  if (sheet) return closeSheet();
  const stack = STACKS[S.tab]; if (stack.length < 2) return;
  const cur = stack.pop(), prev = stack[stack.length - 1];
  prev.el.hidden = false; refresh(prev);
  cur.el.classList.add('leave'); prev.el.classList.add('reveal'); cur.cleanup?.();
  setTimeout(() => { cur.el.remove(); prev.el.classList.remove('reveal'); }, 430);
  syncChrome();
}
function switchTab(t) {
  if (S.tab === t) {
    const s = STACKS[t];
    while (s.length > 1) { const e = s.pop(); e.cleanup?.(); e.el.remove(); }
    s[0].el.hidden = false; refresh(s[0]); s[0].el.querySelector('.scroll')?.scrollTo({ top: 0, behavior: 'smooth' });
    return syncChrome();
  }
  ROOTS[S.tab].hidden = true; S.tab = t; ROOTS[t].hidden = false;
  refresh(top()); deal(top().el);
  syncChrome();
}
function resetTo(tab, chain = []) {
  closeSheet(true);
  for (const t of TABS) {
    STACKS[t].slice(1).forEach((e) => { e.cleanup?.(); e.el.remove(); });
    STACKS[t].length = 1; STACKS[t][0].el.hidden = false; ROOTS[t].hidden = t !== tab;
  }
  S.tab = tab; refresh(top());
  chain.forEach(([id, p]) => push(id, p, { animate: false }));
  syncChrome();
}
function initShell() {
  for (const t of TABS) {
    const root = document.createElement('div'); root.className = 'tabroot'; root.hidden = t !== 'home';
    stackEl.appendChild(root); ROOTS[t] = root; STACKS[t] = [];
    const e = { id: t, p: {}, L: {} }; root.appendChild(makeScreen(e)); STACKS[t].push(e);
  }
  tabbar.innerHTML = TABS.map((t) => `<button class="tab ${t === 'home' ? 'tab-home' : ''}" role="tab" data-a="tab" data-t="${t}" aria-label="${TABLABEL[t]}"><span class="ic-wrap">${t === 'home' ? `<img class="tabcrest" src="${clubs.klc.badge}" alt="">` : ''}</span>${t === 'matches' ? '<span class="live" hidden></span>' : ''}</button>`).join('');
}
function startApp() {
  AUTH?.el.remove(); AUTH = null;
  resetTo('home'); TABS.forEach((t) => mount(STACKS[t][0])); deal(top().el); syncChrome();
}
function showLogin(mode = 'login') {
  closeSheet(true); S.authed = false; AUTH?.el.remove();
  const e = { id: 'login', p: {}, L: { mode } };
  const el = makeScreen(e); el.style.zIndex = 45; el.classList.add('fade');
  stackEl.appendChild(el); AUTH = { el, entry: e }; mount(e);
  tabbar.classList.add('hidden');
}

/* ---------------- sheets / alerts / toasts / confetti ---------------- */
function openSheet(name, p = {}) {
  closeSheet(true);
  const scrim = document.createElement('div'); scrim.className = 'scrim'; scrim.dataset.a = 'closeSheet';
  const el = document.createElement('div'); el.className = 'sheet'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  app.append(scrim, el);
  sheet = { name, p, L: {}, el, scrim };
  renderSheet(); dragToDismiss(el);
}
function renderSheet() {
  const { name, p, L, el } = sheet, s = SHEETS[name](p, L);
  el.setAttribute('aria-label', s.title || name);
  el.innerHTML = `<div class="grab" aria-hidden="true"></div><div class="sh-h"><span></span><b>${s.title || ''}</b><button class="btn ghost r" data-a="closeSheet">Close</button></div><div class="sh-b">${s.body}</div>`;
}
function closeSheet(instant = false) {
  if (!sheet) return;
  const { el, scrim } = sheet; sheet = null;
  if (instant) { el.remove(); scrim.remove(); return; }
  el.classList.add('out'); scrim.classList.add('out'); setTimeout(() => { el.remove(); scrim.remove(); }, 260);
}
function dragToDismiss(el) {
  let y0 = null, dy = 0;
  el.addEventListener('pointerdown', (e) => {
    const b = el.querySelector('.sh-b');
    if (e.target.closest('button, input, a, .pills') || (b && b.scrollTop > 0 && b.contains(e.target))) return;
    y0 = e.clientY; dy = 0; el.style.transition = 'none';
  });
  el.addEventListener('pointermove', (e) => { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); el.style.transform = `translateY(${dy}px)`; });
  const end = () => { if (y0 == null) return; y0 = null; el.style.transition = 'transform 260ms var(--ease-ios)'; if (dy > 110) closeSheet(); else el.style.transform = ''; };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
}
function alertBox(key) {
  const a = ALERTS[key];
  const scrim = document.createElement('div'); scrim.className = 'scrim'; scrim.style.zIndex = 89;
  const el = document.createElement('div'); el.className = 'alert'; el.setAttribute('role', 'alertdialog');
  el.innerHTML = `<div class="ab"><b>${a.t}</b><p>${a.m}</p></div><div class="aa"><button data-x>Cancel</button><button class="${a.destructive ? 'destructive' : ''}" data-ok>${a.ok}</button></div>`;
  app.append(scrim, el);
  const close = () => { el.remove(); scrim.remove(); };
  el.querySelector('[data-x]').onclick = close; scrim.onclick = close;
  el.querySelector('[data-ok]').onclick = () => { close(); ACT[a.act]?.(); };
  el.querySelector('[data-x]').focus();
}
let toastT;
function toast(msg, ic = 'check', xp = 0) {
  app.querySelector('.toast')?.remove();
  const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status');
  el.innerHTML = `<span class="ti">${icon(ic)}</span><span>${msg}</span>${xp ? `<span class="xpg">+${xp} pts</span>` : ''}`;
  app.appendChild(el); clearTimeout(toastT);
  toastT = setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 260); }, 2600);
}
function confetti(originEl) {
  if (REDUCED) return;
  const c = document.createElement('canvas'); c.className = 'confetti'; app.appendChild(c);
  const r = app.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  c.width = r.width * dpr; c.height = r.height * dpr;
  const ctx = c.getContext('2d'); ctx.scale(dpr, dpr);
  let ox = r.width / 2, oy = r.height / 2;
  if (originEl) { const o = originEl.getBoundingClientRect(); ox = o.left - r.left + o.width / 2; oy = o.top - r.top + o.height / 2; }
  const cols = ['#BC1F28', '#E14750', '#FFFFFF', '#E8737A', '#D2232D'];
  const ps = Array.from({ length: 90 }, () => ({ x: ox, y: oy, vx: (Math.random() - .5) * 13, vy: -Math.random() * 13 - 4, w: 5 + Math.random() * 7, h: 3 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - .5) * .5, c: cols[Math.floor(Math.random() * cols.length)] }));
  const t0 = performance.now();
  (function frame(t) {
    ctx.clearRect(0, 0, r.width, r.height);
    const life = (t - t0) / 1600;
    for (const p of ps) { p.vy += .42; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - life); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); }
    if (life < 1) requestAnimationFrame(frame); else c.remove();
  })(t0);
}
function deal(el) {
  if (!el || REDUCED) return;
  el.classList.remove('deal'); void el.offsetWidth; el.classList.add('deal');
  clearTimeout(el._dealT); el._dealT = setTimeout(() => el.classList.remove('deal'), 1100);
  countUp(el);
}
function countUp(el) {
  el.querySelectorAll('.pbal b, .stats3 b, .lstat .lv, .ll-pts b, .nspot-ko b, .fans b, .gm .pts b, .mybadge p b').forEach((n) => {
    const txt = n.textContent.trim(), m = txt.match(/^([^0-9]*)([\d,]+(?:\.\d+)?)(.*)$/);
    if (!m || n.querySelector('*')) return;
    const target = parseFloat(m[2].replace(/,/g, '')), dec = (m[2].split('.')[1] || '').length, comma = m[2].includes(',');
    if (!isFinite(target) || target === 0) return;
    const t0 = performance.now(), dur = 700;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3), v = target * e;
      const s = dec ? v.toFixed(dec) : Math.round(v).toString(); n.textContent = m[1] + (comma ? Number(s).toLocaleString() : s) + m[3];
      if (k < 1) requestAnimationFrame(step); else n.textContent = txt; };
    requestAnimationFrame(step);
  });
}
const gainXP = (n) => { S.xp += n; S.points += n; };

/* ---------------- actions ---------------- */
const needAuth = () => { if (S.guest) { openSheet('gate'); return true; } return false; };
const entryOf = (el) => (AUTH && AUTH.el.contains(el) ? AUTH.entry : Object.values(STACKS).flat().find((e) => e.el.contains(el)));
const ACT = {
  push: (el) => { closeSheet(true); push(el.dataset.s, JSON.parse(el.dataset.p || '{}')); },
  back: () => pop(),
  tab: (el) => { closeSheet(true); switchTab(el.dataset.t); },
  home: () => resetTo('home'),
  local: (el) => {
    let v = el.dataset.v; if (el.hasAttribute('data-json')) v = JSON.parse(v);
    if (sheet && sheet.el.contains(el)) { sheet.L[el.dataset.k] = v; return renderSheet(); }
    const e = entryOf(el); if (!e) return;
    e.L[el.dataset.k] = v; if (el.dataset.k === 'seg' && e.id === 'favorites') delete e.L.q; if (el.dataset.k === 'league' && !v) { delete e.L.league; delete e.L.d; } refresh(e); if (el.dataset.k === 'league') centerDate(e.el, true);
    if (el.dataset.k === 'd') centerDate(e.el, true);
  },
  follow: (el) => { if (needAuth()) return; const id = el.dataset.club; S.follow.has(id) ? S.follow.delete(id) : S.follow.add(id); toast(S.follow.has(id) ? `Following ${clubs[id]?.name}` : `Unfollowed ${clubs[id]?.name}`, 'starFill'); refresh(); },
  followPlayer: (el) => { if (needAuth()) return; const n = +el.dataset.n; S.followPlayers.has(n) ? S.followPlayers.delete(n) : S.followPlayers.add(n); toast(S.followPlayers.has(n) ? 'Added to My Players' : 'Removed from My Players', 'starFill'); refresh(); },
  watch: (el) => { if (needAuth()) return; const id = el.dataset.m; S.watch.has(id) ? S.watch.delete(id) : S.watch.add(id); toast(S.watch.has(id) ? 'Added to My Matches' : 'Removed from My Matches', 'starFill'); refresh(); },
  remind: (el) => { if (needAuth()) return; const on = !S.watch.has('next'); on ? S.watch.add('next') : S.watch.delete('next'); toast(on ? 'We’ll ping you 1 hour before kick-off' : 'Reminder off', 'bellFill'); refresh(); },
  quickpick: (el) => {
    if (needAuth()) return;
    const first = !S.quickPick; S.quickPick = el.dataset.v;
    if (first) { gainXP(30); confetti(el); toast('Prediction locked', 'target', 30); }
    refresh();
  },
  favseg: (el) => { resetTo('favorites'); STACKS.favorites[0].L.seg = el.dataset.v; refresh(); },
  sheet: (el) => { if (el.dataset.s === 'predict' && needAuth()) return; openSheet(el.dataset.s, JSON.parse(el.dataset.p || '{}')); },
  closeSheet: () => closeSheet(),
  gate: () => openSheet('gate'),
  alert: (el) => alertBox(el.dataset.s),
  toast: (el) => toast(el.dataset.msg, 'info'),
  theme: (el) => { S.theme = el.dataset.v; applyTheme(); refreshAll(); },
  matchState: (el) => setMatchState(el.dataset.v),
  switch: (el) => {
    if (el.disabled) return;
    const k = el.dataset.k;
    if (k === 'master') { S.notifMaster = !S.notifMaster; toast(S.notifMaster ? 'Notifications on' : 'All notifications paused', 'bell'); return refreshAll(); }
    if (needAuth()) return;
    S.notif[k] = !(S.notif[k] !== false); refresh();
  },
  pfset: (el) => { const e = top(); if (!e?.L.f || el.disabled) return; const k = el.dataset.k; e.L.f[k] = k === 'num' ? +el.dataset.v : el.dataset.v; e.L.dirty = true; refresh(e); },
  pwreset: () => toast(`Reset link sent to ${user.email}`, 'mail'),
  link: (el) => { const k = el.dataset.k, name = k === 'apple' ? 'Apple' : 'Google'; S.linked[k] = !S.linked[k]; toast(S.linked[k] ? `${name} connected` : `${name} disconnected`, 'check'); refresh(); },
  saveprofile: () => {
    const e = top(), f = e?.L.f; if (!f) return;
    if (!HANDLE_RE.test(f.handle) || !f.name.trim()) return toast('Check the highlighted fields', 'info');
    Object.assign(user, { name: f.name.trim(), handle: f.handle, email: f.email.trim(), phone: f.phone.trim(), state: f.state, since: f.since, shirt: f.shirt.trim().toUpperCase(), num: f.num });
    S.avatar = f.av; e.L.dirty = false; refreshAll(); toast('Profile saved', 'checkCircle'); pop();
  },
  setremind: (el) => { if (el.disabled || needAuth()) return; S.reminder[el.dataset.club] = +el.dataset.v; refresh(); },
  pick: (el) => { sheet.L.v = { ...(sheet.L.v || S.predictions[sheet.p.id] || {}), [el.dataset.k]: el.dataset.v }; renderSheet(); },
  lockpred: (el) => {
    const first = !S.predictions[el.dataset.m]; S.predictions[el.dataset.m] = sheet.L.v || {};
    const btn = el; closeSheet();
    if (first) { gainXP(60); confetti(btn); toast('Predictions locked in', 'sparkle', 60); } else toast('Predictions updated', 'sparkle');
    refreshAll();
  },
  redeem: (el) => {
    if (needAuth()) return;
    const r = rewards.find((x) => x.id === el.dataset.id);
    if (S.points < r.cost) return;
    el.classList.add('loading'); el.disabled = true;
    setTimeout(() => {
      S.points -= r.cost;
      const code = `KLC-${r.id.slice(0, 3).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      const v = { id: r.id, name: r.name, partner: r.partner, code, valid: r.valid, when: new Date('2026-10-07T12:00:00+08:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) };
      S.redeemed.unshift(v); sheet.L.done = v; renderSheet(); confetti(sheet.el); refreshAll();
    }, 800);
  },
  // search button in the collapsed tab bar: glide back to the top, then open (or focus) the page search
  scrolltop: (el) => { const sc = entryOf(el)?.el.querySelector('.scroll'); sc?.scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' }); },
  searchtop: (el) => {
    const e = entryOf(el); if (!e) return;
    const sc = e.el.querySelector('.scroll'); sc.scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' });
    setTimeout(() => {
      if (e.L.searchOpen || e.L.q) return e.el.querySelector('.sfold [data-search]')?.focus({ preventScroll: true });
      const t = e.el.querySelector('.stoggle'); if (t) ACT.togglesearch(t);
    }, REDUCED ? 0 : 320);
  },
  togglesearch: (el) => {
    const e = entryOf(el); if (!e) return;
    const open = !!(e.L.searchOpen || e.L.q);
    if (!open) {
      e.L.searchOpen = true; e.L.anim = 'in'; refresh(e); delete e.L.anim;
      const i = e.el.querySelector('.sfold [data-search]');
      setTimeout(() => i?.focus({ preventScroll: true }), REDUCED ? 0 : 140);
      return;
    }
    // play the fold-away on the live nodes, then commit the closed state
    const fold = e.el.querySelector('.sfold');
    document.activeElement?.blur?.();
    fold?.classList.remove('in'); el.classList.remove('in');
    void fold?.offsetWidth; // restart: closing uses its own keyframes
    fold?.classList.add('out'); el.classList.add('out');
    setTimeout(() => { e.L.searchOpen = false; delete e.L.q; refresh(e); }, REDUCED ? 0 : 560);
  },
  opennote: (el) => { const n = inbox.find((x) => x.id === el.dataset.id); S.read.add(n.id); push(n.to[0], n.to[1]); },
  readall: () => { inbox.forEach((n) => S.read.add(n.id)); toast('All caught up', 'check'); refreshAll(); },
  calmonth: (el) => { if (el.disabled) return; const e = entryOf(el); e.L.ym = el.dataset.v; e.L.dir = el.dataset.dir; refresh(e); delete e.L.dir; },
  calteam: (el) => { const e = top(); if (sheet) closeSheet(); if (!e || e.id !== 'datepick') return; e.L.team = el.dataset.v; delete e.L.ym; e.L.dir = 'swap'; refresh(e); delete e.L.dir; },
  pickdate: (el) => {
    const st = STACKS[S.tab], prev = st[st.length - 2], v = el.dataset.v;
    if (!prev || prev.id !== 'matches') return;
    prev.L.d = v; pop();
    setTimeout(() => { refresh(prev); const sc = prev.el.querySelector('.scroll'); if (sc) sc.scrollTop = 0; centerDate(prev.el, true); }, 0);
  },
  pickleague: (el) => {
    const v = el.dataset.v, st = STACKS[S.tab], prev = st[st.length - 2];
    if (prev && prev.id === 'matches') {
      if (v === 'all') delete prev.L.league; else prev.L.league = v;
      delete prev.L.d; pop();
      setTimeout(() => { const sc = prev.el.querySelector('.scroll'); if (sc) sc.scrollTop = 0; centerDate(prev.el, true); }, 0);
      return;
    }
    if (prev && prev.id === 'table') {
      const changed = prev.L.lid !== v; prev.L.lid = v; pop();
      if (changed) setTimeout(() => { const sc = prev.el.querySelector('.scroll'); if (sc) sc.scrollTop = 0; }, 0);
    } else { pop(); push('table', { lid: v }); }
  },
  myrewards: () => { closeSheet(); const e = top(); if (e && e.id === 'rewards') { e.L.seg = 'mine'; refresh(e); } },
  addbag: (el) => {
    const m = merch.find((x) => x.id === el.dataset.id), ex = S.bag.find((b) => b.id === m.id && b.size === el.dataset.size);
    ex ? ex.qty++ : S.bag.push({ id: m.id, name: m.name, price: m.price, size: el.dataset.size, qty: 1 });
    closeSheet(); toast(`${m.name} added to bag`, 'cart'); refresh();
  },
  pay: (el) => { el.classList.add('loading'); el.disabled = true; setTimeout(() => { const e = top(); e.L.done = true; if (e.p.kind === 'shop') S.bag = []; refresh(e); confetti(); }, 1100); },
  share: async (el) => { try { if (navigator.share) { await navigator.share({ title: el.dataset.title }); return; } } catch (_) { return; } toast('Link copied', 'share'); },
  like: (el) => { const s = el.querySelector('span'); s.textContent = +s.textContent + 1; el.style.color = 'var(--tint-text)'; el.disabled = true; },
  peek: (el) => { const i = el.parentElement.querySelector('input'), show = i.type === 'password'; i.type = show ? 'text' : 'password'; el.innerHTML = icon(show ? 'eyeOff' : 'eye', 20); el.setAttribute('aria-label', show ? 'Hide password' : 'Show password'); },
  social: (el) => { el.classList.add('loading'); setTimeout(() => { S.guest = false; S.authed = true; closeSheet(true); startApp(); toast(`Signed in with ${el.dataset.v}`, 'check'); }, 900); },
  guest: () => { S.guest = true; S.authed = true; startApp(); toast('Browsing as a guest', 'user'); },
  logout: () => { S.guest = false; showLogin(); },
  deleted: () => { S.guest = false; showLogin('signup'); toast('Account deleted', 'trash'); },
};
const SUBMIT = {
  login(form) {
    const e = AUTH.entry, f = new FormData(form);
    const email = (f.get('email') || '').trim(), pw = f.get('pw') || '', name = (f.get('name') || '').trim(), err = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) err.email = 1;
    if (pw.length < 8) err.pw = 1;
    if (e.L.mode === 'signup' && name.length < 2) err.name = 1;
    e.L.err = err; e.L.email = email;
    if (Object.keys(err).length) { refresh(e); e.el.querySelector('.has-err input')?.focus(); return; }
    form.querySelector('[type="submit"]').classList.add('loading');
    setTimeout(() => { S.guest = false; S.authed = true; startApp(); toast(e.L.mode === 'signup' ? 'Welcome, Rookie!' : `Welcome back, ${user.name.split(' ')[0]}`, 'fireFill'); }, 900);
  },
  forgot(form) {
    const v = new FormData(form).get('email') || '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { sheet.L.err = 1; return renderSheet(); }
    sheet.L.sent = 1; renderSheet();
  },
  comment(form) {
    if (needAuth()) return;
    const i = form.querySelector('input'), t = i.value.trim(); if (!t) return;
    const e = top();
    e.L.mine = [{ who: user.handle, tier: user.tier, ago: 'now', text: t, likes: 0, isNew: true }, ...(e.L.mine || []).map((c) => ({ ...c, isNew: false }))];
    const firstQuest = !S.quests.q2; S.quests.q2 = 1; S.xp += 5; S.points += 5;
    refresh(e);
    toast('Comment posted', 'comment', 5);
    if (firstQuest) confetti(e.el.querySelector('.composer'));
    e.el.querySelector('[data-comments]')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },
};
app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-a]');
  if (!el || !app.contains(el) || !el.dataset.a) return;
  if (el.tagName === 'A') return;
  ev.preventDefault(); ACT[el.dataset.a]?.(el, ev);
});
app.addEventListener('submit', (ev) => { const f = ev.target.closest('[data-a-submit]'); if (!f) return; ev.preventDefault(); SUBMIT[f.dataset.aSubmit]?.(f); });
app.addEventListener('input', (ev) => {
  const t = ev.target;
  if (t.matches('[data-sheet-search]') && sheet) { sheet.L.q = t.value; const pos = t.selectionStart; renderSheet(); const i = sheet.el.querySelector('[data-sheet-search]'); i.focus(); i.setSelectionRange(pos, pos); return; }
  if (t.matches('[data-search]')) { const e = top(); e.L.q = t.value; const pos = t.selectionStart; refresh(e); const i = e.el.querySelector('[data-search]'); i.focus(); i.setSelectionRange(pos, pos); }
  if (t.matches('[data-field]')) {
    const e = top(), sc = e.el;
    let v = t.value; if (t.name === 'shirt') { v = v.toUpperCase().replace(/[^A-Z .'-]/g, ''); t.value = v; } if (t.name === 'handle') { v = v.toLowerCase(); t.value = v; }
    e.L.f[t.name] = v; e.L.dirty = true;
    const live = (k, txt) => sc.querySelectorAll(`[data-live="${k}"]`).forEach((n) => { n.textContent = txt; });
    if (t.name === 'name') { live('name', v || 'Your name'); sc.querySelectorAll('.pfav > span').forEach((n) => { n.textContent = (v.split(/\s+/).filter(Boolean).map((x) => x[0]).join('').slice(0, 2) || '?').toUpperCase(); }); }
    if (t.name === 'handle') live('handle', v);
    if (t.name === 'shirt') live('shirt', v);
    const bad = !HANDLE_RE.test(e.L.f.handle) || !e.L.f.name.trim(), hb = !HANDLE_RE.test(e.L.f.handle);
    const hi = sc.querySelector('#pf-handle')?.closest('.input'), hm = sc.querySelector('[data-err="handle"]');
    if (hi) { hi.classList.toggle('err', hb); hm.textContent = hb ? '3–20 characters: lowercase letters, numbers, dots or underscores.' : ''; hm.style.display = hb ? 'block' : 'none'; }
    const sv = sc.querySelector('[data-save]'); if (sv) sv.disabled = bad;
    const d = sc.querySelector('[data-dirty]'); if (d) { d.textContent = 'Unsaved changes'; d.nextElementSibling.textContent = bad ? 'Fix to save' : 'Ready to save'; }
  }
  if (t.closest('.composer')) t.closest('.composer').querySelector('.send').disabled = !t.value.trim();
  if (t.name === 'pw' && AUTH?.entry.L.mode === 'signup') { const v = t.value, sc = (v.length >= 8) + /[A-Z]/.test(v) + /\d/.test(v) + /[^A-Za-z0-9]/.test(v); AUTH.el.querySelectorAll('[data-strength] i').forEach((i, k) => i.classList.toggle('on', k < sc)); }
});
app.addEventListener('focusin', (ev) => { if (ev.target.closest('.composer input') && S.guest) { ev.target.blur(); openSheet('gate'); } });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (sheet) closeSheet(); else pop(); } });

/* edge-swipe back */
(function edgeSwipe() {
  let x0 = null, cur = null, prev = null, dx = 0;
  stackEl.addEventListener('pointerdown', (e) => {
    const r = stackEl.getBoundingClientRect();
    if (!e.isTrusted || e.clientX - r.left > 22 || sheet || AUTH) return;
    const s = STACKS[S.tab]; if (s.length < 2) return;
    cur = s[s.length - 1].el; prev = s[s.length - 2].el; x0 = e.clientX; dx = 0;
    prev.hidden = false; prev.style.transform = 'translateX(-30%)'; prev.style.filter = 'brightness(.6)';
    cur.style.transition = prev.style.transition = 'none';
    try { stackEl.setPointerCapture(e.pointerId); } catch (_) { /* released */ }
  });
  stackEl.addEventListener('pointermove', (e) => { if (x0 == null) return; dx = Math.max(0, e.clientX - x0); const w = stackEl.clientWidth; cur.style.transform = `translateX(${dx}px)`; prev.style.transform = `translateX(${-30 + (dx / w) * 30}%)`; });
  const end = () => {
    if (x0 == null) return; x0 = null;
    const go = dx > stackEl.clientWidth * .33;
    cur.style.transition = prev.style.transition = 'transform 300ms var(--ease-ios), filter 300ms';
    cur.style.transform = go ? 'translateX(100%)' : ''; prev.style.transform = go ? '' : 'translateX(-30%)'; prev.style.filter = '';
    setTimeout(() => { [cur, prev].forEach((x) => { x.style.transition = x.style.transform = x.style.filter = ''; });
      if (go) { const s = STACKS[S.tab], c = s.pop(); c.cleanup?.(); c.el.remove(); refresh(s[s.length - 1]); syncChrome(); } else prev.hidden = true; }, 310);
  };
  stackEl.addEventListener('pointerup', end); stackEl.addEventListener('pointercancel', end);
})();
function centerDate(el, force = false) { // manual centring: scrollIntoView would also scroll the clipped app container
  const strip = el.querySelector('.datestrip'), d = el.querySelector('.day.on');
  if (!strip || !d || (!force && strip.scrollLeft > 0)) return;
  strip.scrollLeft = d.offsetLeft - strip.clientWidth / 2 + d.offsetWidth / 2;
}

/* ---------------- matchday clock (simulation of the real fixture) ---------------- */
let liveTimer;
function setMatchState(v) {
  S.matchState = v;
  if (v === 'live') S.live = { ...S.live, min: 63, h: 1, a: 0 };
  clearInterval(liveTimer);
  if (v === 'live') liveTimer = setInterval(() => {
    S.live.min = Math.min(90, S.live.min + 1);
    document.querySelectorAll('[data-live-min], [data-tt-min]').forEach((n) => (n.textContent = S.live.min + "'"));
  }, 20000);
  document.querySelectorAll('[data-rail-state] button').forEach((b) => b.classList.toggle('on', b.dataset.v === v));
  if (AUTH) return;
  refreshAll(); syncChrome();
}

/* ---------------- per-screen behaviour ---------------- */
const BOOT = Date.now();
const MOUNTS = {
  home(el) {
    const d = el.querySelector('[data-cd-d]'), hm = el.querySelector('[data-cd-hm]'), ss = el.querySelector('[data-cd-s]');
    let t;
    if (d) {
      const tick = () => {
        const ms = Math.max(0, NEXT_KICKOFF - nowTime() - (Date.now() - BOOT));
        const D = Math.floor(ms / 864e5), H = Math.floor(ms / 36e5) % 24, M = Math.floor(ms / 6e4) % 60, Sx = Math.floor(ms / 1e3) % 60;
        d.textContent = `${D}D`; const hmT = `${String(H).padStart(2, '0')}H ${String(M).padStart(2, '0')}M`; if (hm.textContent !== hmT) { hm.textContent = hmT; } ss.textContent = `${String(Sx).padStart(2, '0')}S`; if (!REDUCED) { ss.classList.remove('tickfx'); void ss.offsetWidth; ss.classList.add('tickfx'); }
        d.parentElement.parentElement.setAttribute('aria-label', `Kick-off in ${D} days ${H} hours ${M} minutes`);
      };
      tick(); t = setInterval(tick, 1000);
    }
    return () => clearInterval(t);
  },
  matches(el) { requestAnimationFrame(() => centerDate(el)); },
  taptap(el) {
    const fansEl = el.querySelector('[data-tt-fans]'), dbEl = el.querySelector('[data-tt-db]'), mineEl = el.querySelector('[data-tt-mine]');
    const bars = [...el.querySelectorAll('.meter i')], btn = el.querySelector('[data-tt-btn]'), zone = el.querySelector('.tapzone'), combo = el.querySelector('[data-tt-combo]'), tt = el.querySelector('.tt');
    let fans = 18406, heat = .45, mine = S.live.taps, streak = 0, lastTap = 0;
    const draw = () => {
      const n = Math.round(heat * bars.length);
      bars.forEach((b, i) => { b.className = i < n ? (i >= bars.length - 2 ? 'peak' : 'on') : ''; b.style.transform = `scaleY(${(18 + (i < n ? 30 + Math.sin(i * 1.7 + performance.now() / 180) * 20 + heat * 30 : 0)) / 100})`; });
      dbEl.textContent = `${Math.round(66 + heat * 38)} dB`; tt.style.setProperty('--heat', heat.toFixed(2));
    };
    const crowd = setInterval(() => {
      fans += Math.round((Math.random() - .42) * 60); fansEl.textContent = fans.toLocaleString();
      heat = Math.max(.25, heat - .012 + Math.random() * .01);
      if (performance.now() - lastTap > 1200 && streak) { streak = 0; combo.hidden = true; }
      draw();
    }, 140);
    const tap = () => {
      mine++; S.live.taps = mine; mineEl.textContent = mine.toLocaleString();
      heat = Math.min(1, heat + .035); lastTap = performance.now(); streak++;
      if (streak >= 3) { combo.hidden = false; combo.querySelector('b').textContent = streak; combo.classList.remove('pop'); void combo.offsetWidth; combo.classList.add('pop'); }
      const r = document.createElement('span'); r.className = 'ripple'; zone.appendChild(r); setTimeout(() => r.remove(), 700);
      if (!REDUCED) { const f = document.createElement('span'); f.className = 'float'; f.style.left = `${40 + Math.random() * 20}%`; f.style.top = '55%'; f.style.setProperty('--dx', `${(Math.random() - .5) * 120}px`); f.style.setProperty('--rot', `${(Math.random() - .5) * 60}deg`); f.innerHTML = icon(Math.random() > .5 ? 'fireFill' : 'heart'); zone.appendChild(f); setTimeout(() => f.remove(), 1400); }
      btn.classList.add('hit'); setTimeout(() => btn.classList.remove('hit'), 90);
      if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(8); draw();
    };
    btn.addEventListener('pointerdown', tap);
    btn.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); tap(); } });
    statusbar.classList.add('on-red'); draw();
    return () => { clearInterval(crowd); statusbar.classList.remove('on-red'); };
  },
  vr(el) {
    const v = el.querySelector('[data-vr]'); if (!v) return;
    let x0 = null, pos = 0, auto = 0;
    v.addEventListener('pointerdown', (e) => { x0 = e.clientX; try { v.setPointerCapture(e.pointerId); } catch (_) {} v.style.cursor = 'grabbing'; });
    v.addEventListener('pointermove', (e) => { if (x0 == null) return; pos += e.clientX - x0; x0 = e.clientX; v.style.backgroundPosition = `${pos - auto}px center`; });
    v.addEventListener('pointerup', () => { x0 = null; v.style.cursor = ''; });
    const iv = REDUCED ? 0 : setInterval(() => { if (x0 == null) { auto += .4; v.style.backgroundPosition = `${pos - auto}px center`; } }, 30);
    return () => clearInterval(iv);
  },
};

/* ---------------- splash: "floodlights on" ----------------
   Dark stadium washed red → two floodlight beams sweep on → crossed ticker bands → the crest stamps down
   with a shockwave → KL CITY sets → the loader counts to 100 → the screen irises into the crest. */
async function splash(hold = false) {
  const g = nextGame(), opp = clubs[g.home === 'klc' ? g.away : g.home]?.name || '';
  const band = (t) => `<span>${Array(6).fill(t).join('')}</span>`;
  const sp = document.createElement('div'); sp.className = 'splash'; sp.setAttribute('role', 'status'); sp.setAttribute('aria-label', 'KL City is loading');
  sp.innerHTML = `<div class="sp-photo" aria-hidden="true"></div><i class="beam l" aria-hidden="true"></i><i class="beam r" aria-hidden="true"></i>
    <div class="sp-core"><div class="band a" aria-hidden="true">${band('KL CITY <b>✦</b> CITY BOYS <b>✦</b> ')}</div>
      <div class="band b" aria-hidden="true">${band('KUALA LUMPUR <b>✦</b> CHERAS <b>✦</b> ')}</div><span class="ring" aria-hidden="true"></span><span class="ring two" aria-hidden="true"></span>
      <span class="crest"><img src="${clubs.klc.badge}" alt="KL City crest"></span>
      <h1><span>KL</span> <span>CITY</span></h1><p>Kuala Lumpur City F.C.</p></div>
    <div class="sp-foot"><div class="sp-next"><span class="lv"></span>Next · KL City v ${opp} · ${fmtDate(g.date, { weekday: 'short', day: 'numeric', month: 'short' })}, ${g.time}</div>
      <div class="sp-ver">Version 2.0.0</div></div>`;
  app.appendChild(sp); statusbar.classList.add('on-red');
  await new Promise((r) => setTimeout(r, REDUCED ? 600 : 2500));
  await new Promise((r) => setTimeout(r, REDUCED ? 0 : 220));
  if (hold) return;
  sp.classList.add('out'); statusbar.classList.remove('on-red');
  setTimeout(() => sp.remove(), REDUCED ? 200 : 700);
}

/* ---------------- presentation rail ---------------- */
const FLOW = [
  ['Onboarding', [['Splash', () => boot(true)], ['Log in', () => showLogin()], ['Sign up', () => showLogin('signup')]]],
  ['Home · KL City hub', [['Home', () => go('home')], ['Squad', () => go('home', [['squad']])], ['Player · Paulo Josué', () => go('home', [['player', { n: 28 }]])], ['Tables', () => go('home', [['table', { lid: 'msl' }]])], ['All leagues', () => go('home', [['table', { lid: 'msl' }], ['leaguepick', { lid: 'msl' }]])]]],
  ['Global header', [['Search', () => go('home', [['search']])], ['Fantasy', () => go('home', [['fantasy']])], ['Profile', () => go('home', [['profile']])]]],
  ['News', [['News feed', () => go('news')], ['Article + fan forum', () => go('news', [['article', { id: 'k3' }]])]]],
  ['Fixtures', [['Fixtures', () => go('matches')], ['KLC v DPMM · preview', () => { setMatchState('pre'); go('matches', [['match', { id: 'next' }]]); }], ['Real result · KRW 1–3 KLC', () => go('matches', [['match', { id: 'krw-klc', tab: 'timeline' }]])], ['Lineups (predicted)', () => go('matches', [['match', { id: 'next', tab: 'lineups' }]])], ['Live (sim)', () => { setMatchState('live'); go('matches', [['match', { id: 'next' }]]); }], ['Tap-Tap (sim)', () => { setMatchState('live'); go('matches', [['match', { id: 'next' }], ['taptap']]); }], ['VR replays (sim)', () => { setMatchState('post'); go('matches', [['match', { id: 'next' }], ['vr', { id: 'next' }]]); }]]],
  ['Favorites', [['My Teams', () => go('favorites')], ['Club hub · Selangor', () => go('favorites', [['club', { id: 'sel' }]])]]],
  ['Profile & commerce', [['Profile', () => go('home', [['profile']])], ['Notifications inbox', () => go('home', [['inbox']])], ['Badge & rewards', () => go('home', [['profile'], ['badges']])], ['Redeem rewards', () => go('home', [['profile'], ['badges'], ['rewards']])], ['Tickets', () => go('home', [['profile'], ['tickets']])], ['Shop', () => go('home', [['profile'], ['shop']])]]],
  ['Settings', [['Settings', () => go('home', [['profile'], ['settings']])], ['Notifications', () => go('home', [['profile'], ['notif']])], ['Devices', () => go('home', [['profile'], ['settings'], ['devices']])]]],
];
function go(tab, chain = []) { if (!S.authed || AUTH) { S.authed = true; startApp(); } resetTo(tab, chain); }
function initRail() {
  const flow = document.querySelector('.flow'); if (!flow) return;
  flow.innerHTML = FLOW.map(([g, items], gi) => `<div class="grp">${g}</div>${items.map(([l], i) => `<button data-g="${gi}" data-i="${i}">${l}</button>`).join('')}`).join('');
  flow.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; FLOW[b.dataset.g][1][b.dataset.i][1](); flow.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); });
  document.querySelectorAll('[data-rail-state] button').forEach((b) => b.addEventListener('click', () => setMatchState(b.dataset.v)));
  document.querySelectorAll('[data-rail-theme] button').forEach((b) => b.addEventListener('click', () => { S.theme = b.dataset.v; applyTheme(); refreshAll(); }));
  const g = document.querySelector('[data-rail-guest]');
  g?.addEventListener('click', () => { S.guest = !S.guest; g.setAttribute('aria-checked', S.guest); if (!AUTH) refreshAll(); });
}

async function boot(replay = false) {
  if (replay) closeSheet(true);
  if (!replay && new URLSearchParams(location.search).get('skip')) { S.authed = true; startApp(); return; }
  // ?splash=1 — splash only, replaying on a loop (for review); ?splash=once plays it once and holds on the last frame
  const sp = new URLSearchParams(location.search).get('splash');
  if (!replay && sp) { for (;;) { await splash(sp === 'once'); if (sp === 'once') return; await new Promise((r) => setTimeout(r, 900)); } }
  await splash(); showLogin();
}
applyTheme(); initShell(); TABS.forEach((t) => mount(STACKS[t][0])); initRail(); boot();
window.KLC = { S, go, setMatchState };
