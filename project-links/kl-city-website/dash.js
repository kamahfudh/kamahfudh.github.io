// KL City F.C. club website. Shares the app's real data snapshot, crest, icons and merch art.
import {
  META, clubs, tables, klcGames, squad, mslScorers, posName, natName, articles, merch, stands, NEXT_KICKOFF,
} from './js/data.js';
import { icon } from './js/icons.js';
import { CATALOG, byId, art, bagAdd, bagRemove, bagCount, bagHTML } from './catalog.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const smooth = () => (RM.matches ? 'auto' : 'smooth');
const store = {
  get(k, d) { try { const v = localStorage.getItem('klc-web:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('klc-web:' + k, JSON.stringify(v)); } catch { /* storage blocked */ } },
};
const C = (id) => clubs[id] || { name: id, short: id.slice(0, 3).toUpperCase() };
const src = (p) => (p ? p : '');
const crestImg = (id, size = 28) => {
  const c = C(id);
  return c.badge ? `<img src="${src(c.badge)}" width="${size}" height="${size}" alt="" loading="lazy">`
    : `<span class="mono" style="width:${size}px;height:${size}px;display:inline-grid;place-items:center;border-radius:50%;background:var(--surface-2);font:italic 900 ${Math.round(size * .32)}px/1 var(--font)">${(c.short || c.name).slice(0, 3)}</span>`;
};
const fmt = (d, o) => new Date(d + 'T12:00:00+08:00').toLocaleDateString('en-GB', { timeZone: 'Asia/Kuala_Lumpur', ...o });
const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const rm = (n) => 'RM' + n.toLocaleString('en-MY');
$$('[data-ic]').forEach((el) => { el.outerHTML = icon(el.dataset.ic, 20); });

/* ---------- Clock: snapshot day (like the app) plus time on page ---------- */
const BOOT = Date.now();
const SIM_START = new Date('2026-10-07T12:00:00+08:00').getTime();
const now = () => SIM_START + (Date.now() - BOOT);

/* ---------- Derived club facts (real snapshot) ---------- */
const played = klcGames.filter((g) => g.status === 'FT');
const persp = (g) => {
  const home = g.home === 'klc';
  const f = home ? g.hs : g.as, a = home ? g.as : g.hs;
  return { home, opp: home ? g.away : g.home, f, a, r: f > a ? 'W' : f < a ? 'L' : 'D' };
};
const msl = tables.msl;
const klcRow = msl.find((r) => r.club === 'klc');
const klcPos = msl.indexOf(klcRow) + 1;
const suffix = (n) => (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const josue = squad.find((p) => /Josu/.test(p.name));
const topScorer = mslScorers.find((s) => s.club === 'klc');
const compName = { msl: 'Liga Super', mc: 'Malaysia Cup' };

/* ---------- Nav ---------- */
const SECTIONS = [['news', 'News'], ['matches', 'Matches'], ['table', 'Table'], ['squad', 'First team'], ['tickets', 'Tickets'], ['shop', 'Shop'], ['club', 'Club']];
$('#links').innerHTML = SECTIONS.map(([id, l]) => `<a href="#${id}" data-sec="${id}">${l}</a>`).join('');
$('#menuLinks').innerHTML = SECTIONS.map(([id, l], i) => `<a href="#${id}" style="--i:${i}">${l}</a>`).join('');

const nav = $('#nav');
new IntersectionObserver(([e]) => nav.classList.toggle('solid', !e.isIntersecting), { rootMargin: '-80px 0px 0px 0px' }).observe($('.poster-stk'));
const secObs = new IntersectionObserver((ents) => ents.forEach((e) => {
  if (!e.isIntersecting) return;
  $$('#links a').forEach((a) => { const on = a.dataset.sec === e.target.id; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
}), { rootMargin: '-40% 0px -55% 0px' });
SECTIONS.forEach(([id]) => secObs.observe(document.getElementById(id)));

const burger = $('#burger'), menu = $('#menu');
const setMenu = (open) => {
  menu.hidden = !open; burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  document.body.style.overflow = open ? 'hidden' : ''; nav.classList.toggle('solid', open || scrollY > 200);
};
burger.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });

/* ---------- Theme (Dark lead / Light / Auto), lives in the footer ---------- */
const sysDark = matchMedia('(prefers-color-scheme: dark)');
let themePref = store.get('theme', 'dark');
function applyTheme() {
  const dark = themePref === 'system' ? sysDark.matches : themePref === 'dark';
  for (const el of [document.documentElement, document.body]) { el.classList.toggle('theme-dark', dark); el.classList.toggle('theme-light', !dark); }
  $('meta[name="theme-color"]').content = dark ? '#0D0D12' : '#FFFFFF';
  $$('#themeSeg button').forEach((b) => b.setAttribute('aria-checked', b.dataset.theme === themePref));
  $('#themeBtn').innerHTML = icon(dark ? 'sun' : 'moon', 21);
  $('#themeBtn').setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
}
$$('#themeSeg button').forEach((b) => b.addEventListener('click', () => { themePref = b.dataset.theme; store.set('theme', themePref); applyTheme(); }));
sysDark.addEventListener('change', () => themePref === 'system' && applyTheme());
$('#themeBtn').addEventListener('click', () => { themePref = document.body.classList.contains('theme-dark') ? 'light' : 'dark'; store.set('theme', themePref); applyTheme(); });
applyTheme();

/* ---------- Toast + confetti ---------- */
let toastT;
function toast(msg, ic = 'checkCircle') {
  const t = $('#toast'); t.innerHTML = icon(ic, 19) + `<span>${msg}</span>`; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2800);
}
function confetti(x = innerWidth / 2, y = innerHeight / 2) {
  if (RM.matches) return;
  const cv = $('#confetti'), ctx = cv.getContext('2d'), dpr = devicePixelRatio || 1;
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cols = ['#BC1F28', '#E14750', '#E8737A', '#FFFFFF', '#D2232D'];
  const P = Array.from({ length: 90 }, () => ({ x, y, vx: (Math.random() - .5) * 14, vy: -Math.random() * 13 - 4, r: Math.random() * 360, vr: (Math.random() - .5) * 18, w: 6 + Math.random() * 6, h: 3 + Math.random() * 5, c: cols[Math.random() * cols.length | 0] }));
  let f = 0;
  (function loop() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    P.forEach((p) => { p.vy += .42; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r * Math.PI / 180); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); });
    if (++f < 130) requestAnimationFrame(loop); else ctx.clearRect(0, 0, innerWidth, innerHeight);
  })();
}

/* ---------- Countdown + calendar ---------- */
const cdEls = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
const pad = (n) => String(n).padStart(2, '0');
function tickCountdown() {
  const ms = Math.max(0, NEXT_KICKOFF.getTime() - now());
  const v = { d: String(Math.floor(ms / 864e5)), h: pad(Math.floor(ms / 36e5) % 24), m: pad(Math.floor(ms / 6e4) % 60), s: pad(Math.floor(ms / 1e3) % 60) };
  for (const k in v) {
    const el = cdEls[k];
    if (el.textContent !== v[k]) { el.textContent = v[k]; if (!RM.matches) { el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); } }
  }
  $('#count').setAttribute('aria-label', `Kick-off in ${v.d} days, ${+v.h} hours and ${+v.m} minutes`);
}
tickCountdown(); setInterval(tickCountdown, 1000);

const CAL_TXT = 'KL City v DPMM (Malaysia Cup)\nSunday 11 October 2026, 8.15pm MYT\nKuala Lumpur Stadium, Cheras';
$('#calBtn').addEventListener('click', () => openDrawer(`<header class="dh"><span class="stk sm" style="--r:-3deg">Malaysia Cup</span><h2 id="drawerTitle">Add to calendar</h2></header><div class="db">
  <p class="lede">Copy the match details into your calendar app.</p>
  <pre class="cal-txt" id="calTxt">${CAL_TXT}</pre>
  <button class="btn red" type="button" id="calCopy">${icon('check', 20)}Copy details</button>
  <p class="foot">Set a reminder for 7.15pm. Line-ups drop 1 hour before kick-off.</p></div>`));
document.addEventListener('click', async (e) => {
  if (!e.target.closest('#calCopy')) return;
  try { await navigator.clipboard.writeText(CAL_TXT); toast('Match details copied', 'clock'); }
  catch { const r = document.createRange(); r.selectNodeContents($('#calTxt')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); toast('Details selected. Copy them with your keyboard', 'clock'); }
});

/* ---------- Ticker ---------- */
const tickItems = [
  'KL City v DPMM', 'Sunday 11 October', '8.15pm', 'Kuala Lumpur Stadium',
  ...played.slice().reverse().slice(0, 4).map((g) => `${C(g.home).short} ${g.hs}–${g.as} ${C(g.away).short}`),
  `${klcPos}${suffix(klcPos)} in Liga Super`, `Josué ${topScorer?.g ?? 3} league goals`, 'See you in Cheras',
];
const tickHTML = tickItems.map((t) => `<span>${esc(t)}</span><i>✦</i>`).join('');
$('#ticker').innerHTML = tickHTML + tickHTML;

/* ---------- News ---------- */
let newsF = 'club';
$('#newsChips').innerHTML = [['club', 'Club'], ['world', 'World football'], ['all', 'All']].map(([k, l]) =>
  `<button class="chip" role="tab" data-news="${k}" aria-selected="${k === newsF}">${l}</button>`).join('');
function renderNews() {
  const list = articles.filter((a) => newsF === 'all' || (newsF === 'club' ? a.club : !a.club));
  const [f, ...rest] = list;
  $('#newsGrid').innerHTML = `<button class="feat" data-article="${f.id}"><img src="${src(f.img)}" alt="" loading="lazy">
    <span class="ft">${f.hot ? '<span class="stk red sm" style="--r:-3deg">Latest</span>' : `<span class="stk sm" style="--r:-3deg">${esc(f.cat)}</span>`}
    <h3>${esc(f.title)}</h3><p>${esc(f.dek)}</p><span class="src">${esc(f.ago)}. ${esc(f.src)}</span></span></button>
    <div class="nlist">${rest.slice(0, 4).map((a) => `<button class="nitem" data-article="${a.id}"><span class="ni-img"><img src="${src(a.img)}" alt="" loading="lazy"></span><span><small>${esc(a.club ? 'Club' : a.cat)}</small><b>${esc(a.title)}</b><span class="when">${esc(a.ago)}</span></span></button>`).join('')}</div>`;
}
$('#newsChips').addEventListener('click', (e) => {
  const b = e.target.closest('[data-news]'); if (!b) return;
  newsF = b.dataset.news; $$('#newsChips .chip').forEach((c) => c.setAttribute('aria-selected', c === b)); renderNews();
});
renderNews();

/* ---------- Fixtures & results ---------- */
let comp = 'all';
$('#compChips').innerHTML = [['all', 'All'], ['msl', 'Liga Super'], ['mc', 'Malaysia Cup']].map(([k, l]) =>
  `<button class="chip" role="tab" data-comp="${k}" aria-selected="${k === comp}">${l}</button>`).join('');
function renderResults() {
  const list = klcGames.filter((g) => comp === 'all' || g.comp === comp).slice().reverse();
  $('#results').innerHTML = list.map((g) => {
    const p = persp(g);
    const date = `<span class="rdate"><b>${fmt(g.date, { day: 'numeric' })}</b>${fmt(g.date, { month: 'short' })}</span>`;
    const tag = `<span class="comp ${g.comp}">${g.comp === 'mc' ? 'Cup' : 'MSL'}</span>`;
    const opp = `<span class="ropp">${crestImg(p.opp, 36)}<span><b>${p.home ? 'v' : 'at'} ${esc(C(p.opp).name)}</b><small>${g.note ? esc(g.note) : compName[g.comp] + (g.md ? `, round ${g.md}` : '')}</small></span></span>`;
    if (g.status === 'NS') return `<li><button class="rrow next" data-match="${g.id}">${date}${tag}${opp}<span class="rscore">${g.time}</span><span class="stk red sm" style="--r:-4deg">Next</span>${icon('chevR', 18)}</button></li>`;
    return `<li><button class="rrow" data-match="${g.id}" aria-label="${p.home ? 'v' : 'at'} ${esc(C(p.opp).name)}, ${p.f}–${p.a}, ${p.r === 'W' ? 'win' : p.r === 'L' ? 'loss' : 'draw'}">${date}${tag}${opp}<span class="rscore">${p.f}–${p.a}</span><i class="res ${p.r}">${p.r}</i>${icon('chevR', 18)}</button></li>`;
  }).join('');
}
$('#compChips').addEventListener('click', (e) => {
  const b = e.target.closest('[data-comp]'); if (!b) return;
  comp = b.dataset.comp; $$('#compChips .chip').forEach((c) => c.setAttribute('aria-selected', c === b)); renderResults();
});
renderResults();

/* ---------- Fan poll (split is SAMPLE) ---------- */
const VOTES = { klc: 61, draw: 17, dpm: 22 };
let pick = store.get('pick', null);
function paintPick() {
  $('.pick').classList.toggle('voted', !!pick);
  $$('.pick button').forEach((b) => {
    const k = b.dataset.pick, on = k === pick;
    b.setAttribute('aria-checked', on);
    const pct = pick ? VOTES[k] : 0;
    b.style.setProperty('--v', pct / 100);
    b.querySelector('.pct').textContent = pct + '%';
  });
  if (pick) $('#pickNote').textContent = `You picked ${pick === 'draw' ? 'a draw' : C(pick).name}. Vote split shown is sample data.`;
}
$$('.pick button').forEach((b) => b.addEventListener('click', () => {
  const first = !pick; pick = b.dataset.pick; store.set('pick', pick); paintPick();
  if (first) { const r = b.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height / 2); toast('Vote counted. Thanks!', 'target'); }
}));
paintPick();

/* ---------- Season numbers ---------- */
const form = played.map((g) => persp(g).r);
$('#season').innerHTML = `
  <div class="kpi"><span>League position</span><b><span data-count="${klcPos}">${klcPos}</span><sup>${suffix(klcPos)}</sup></b><small>${klcRow.pts} points from ${klcRow.p} games</small></div>
  <div class="kpi"><span>Form, all competitions</span><span class="wdl">${form.map((r) => `<i class="res ${r}">${r}</i>`).join('')}</span><small>Oldest to most recent</small></div>
  <div class="kpi"><span>League goals</span><b><span data-count="${klcRow.gf}">${klcRow.gf}</span><span class="of"> / ${klcRow.ga}</span></b><small>Scored / conceded</small></div>
  <div class="kpi"><span>Top scorer</span><b><span data-count="${topScorer?.g ?? 3}">${topScorer?.g ?? 3}</span></b><small>Paulo Josué, captain</small></div>`;
function countUp(el) {
  const to = +el.dataset.count; if (RM.matches || !to || document.hidden) return;
  const t0 = performance.now(), d = 900;
  setTimeout(() => { el.textContent = to; }, d + 150);
  (function step() { const k = Math.min(1, (performance.now() - t0) / d); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })();
}

/* ---------- Goals chart: scored above the line, conceded below ---------- */
function renderChart() {
  const narrow = $('#goalChart').clientWidth < 640;
  const W = narrow ? 560 : 1000, H = narrow ? 320 : 300, padL = 30, padR = 8, top = 26, bot = 46;
  const maxF = Math.max(3, ...played.map((g) => persp(g).f)), maxA = Math.max(3, ...played.map((g) => persp(g).a));
  const unit = (H - top - bot) / (maxF + maxA), base = top + maxF * unit;
  const cw = (W - padL - padR) / played.length, bw = Math.min(56, cw * .4);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Goals scored and conceded in each KL City game this season">`;
  for (let v = 2; v <= maxF; v += 2) s += `<line class="grid-l" x1="${padL}" x2="${W - padR}" y1="${base - v * unit}" y2="${base - v * unit}"/><text class="ax" x="${padL - 10}" y="${base - v * unit + 4}" text-anchor="end">${v}</text>`;
  for (let v = 2; v <= maxA; v += 2) s += `<line class="grid-l" x1="${padL}" x2="${W - padR}" y1="${base + v * unit}" y2="${base + v * unit}"/><text class="ax" x="${padL - 10}" y="${base + v * unit + 4}" text-anchor="end">${v}</text>`;
  played.forEach((g, i) => {
    const p = persp(g), cx = padL + cw * i + cw / 2, x = cx - bw / 2, hf = p.f * unit, ha = p.a * unit;
    s += `<g class="col" data-i="${i}" style="--i:${i}">`;
    if (p.f) s += `<path class="bar up bar-f" d="M${x} ${base - 1}V${base - hf + 4}a4 4 0 0 1 4-4h${bw - 8}a4 4 0 0 1 4 4V${base - 1}Z"/>`;
    if (p.a) s += `<path class="bar dn bar-a" d="M${x} ${base + 1}V${base + ha - 4}a4 4 0 0 0 4 4h${bw - 8}a4 4 0 0 0 4-4V${base + 1}Z"/>`;
    s += `<text class="val" x="${cx}" y="${base - hf - 9}" text-anchor="middle">${p.f}</text>`;
    s += `<text class="axo" x="${cx}" y="${H - 22}" text-anchor="middle">${p.home ? 'v' : 'at'} ${esc(C(p.opp).short)}</text><text class="ax" x="${cx}" y="${H - 6}" text-anchor="middle">${fmt(g.date, { day: 'numeric', month: 'short' })}</text>`;
    s += `<rect class="hit" x="${padL + cw * i}" y="0" width="${cw}" height="${H}"/></g>`;
  });
  s += `<line class="base" x1="${padL}" x2="${W - padR}" y1="${base}" y2="${base}"/></svg><div class="tip" id="tip"></div>`;
  const el = $('#goalChart'); el.innerHTML = s;
  const tip = $('#tip');
  const show = (col) => {
    const g = played[+col.dataset.i], p = persp(g);
    $$('.col', el).forEach((c) => c.classList.toggle('dim', c !== col));
    tip.innerHTML = `<b>${p.home ? 'v' : 'at'} ${esc(C(p.opp).name)}, ${p.f}–${p.a}</b><span><i style="background:var(--red-50)"></i>Scored ${p.f}</span><br><span><i style="background:var(--g-400)"></i>Conceded ${p.a}</span>`;
    const r = col.querySelector('.hit').getBoundingClientRect(), er = el.getBoundingClientRect();
    tip.style.left = Math.min(er.width - 90, Math.max(90, r.left - er.left + r.width / 2)) + 'px'; tip.style.top = '0px'; tip.classList.add('on');
  };
  $$('.col', el).forEach((col) => { col.addEventListener('pointerenter', () => show(col)); col.addEventListener('click', () => openMatch(played[+col.dataset.i].id)); });
  el.addEventListener('pointerleave', () => { tip.classList.remove('on'); $$('.col', el).forEach((c) => c.classList.remove('dim')); });
  const f = played.reduce((a, g) => a + persp(g).f, 0), a = played.reduce((a2, g) => a2 + persp(g).a, 0);
  $('#chartNote').textContent = `${f} scored and ${a} conceded in ${played.length} games, cup included. The opening 0–3 was awarded, not played. Select a bar to open the match.`;
}
renderChart();
let chartW = innerWidth < 640;
addEventListener('resize', () => { const n = innerWidth < 640; if (n !== chartW) { chartW = n; renderChart(); $('#goalChart').classList.add('in'); } });

/* ---------- Table + scorers ---------- */
let tblView = 'full';
function renderTable(anim) {
  $('#tbl tbody').innerHTML = msl.map((r, i) => {
    const gd = r.gf - r.ga, me = r.club === 'klc', near = Math.abs(i + 1 - klcPos) <= 2;
    return `<tr class="${me ? 'me' : ''} ${i < 2 ? 'zone' : ''} ${tblView === 'near' && !near ? 'hide' : ''}" style="--i:${i}">
      <td class="pos">${i + 1}</td><td class="l club"><span class="cl">${crestImg(r.club, 28)}<span>${esc(C(r.club).name)}</span></span></td>
      <td>${r.p}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td class="hide-s">${r.gf}</td><td class="hide-s">${r.ga}</td><td>${gd > 0 ? '+' : ''}${gd}</td><td class="pts">${r.pts}</td></tr>`;
  }).join('');
  const t = $('#tbl'); t.classList.remove('anim'); if (anim) { void t.offsetWidth; t.classList.add('anim'); }
}
$$('#tblSeg button').forEach((b) => b.addEventListener('click', () => {
  tblView = b.dataset.v; $$('#tblSeg button').forEach((x) => x.setAttribute('aria-checked', x === b)); renderTable(!RM.matches);
}));
renderTable(false);
const sc = mslScorers.slice(0, 7);
if (topScorer && !sc.includes(topScorer)) sc.push(topScorer);
$('#scorers').innerHTML = sc.map((s, i) => `<li class="${s.club === 'klc' ? 'me' : ''}" style="--i:${i}"><span class="rk">${mslScorers.indexOf(s) + 1}</span>${crestImg(s.club, 30)}<span class="nm"><b>${esc(s.name)}</b><small>${esc(C(s.club).name)}</small></span><span class="gl"><i class="gbar" style="--g:${s.g}"></i><span class="gn">${s.g}</span></span></li>`).join('');

/* ---------- First team: die-cut sticker cards ---------- */
let posF = 'all';
$('#posChips').innerHTML = [['all', 'All'], ['GK', 'Goalkeepers'], ['DF', 'Defenders'], ['MF', 'Midfielders'], ['FW', 'Forwards']].map(([k, l]) =>
  `<button class="chip" role="tab" data-pos="${k}" aria-selected="${k === posF}">${l}</button>`).join('');
const rail = $('#squadList');
rail.innerHTML = squad.map((p) => `<button class="pcard ${p.pos}" data-pos="${p.pos}" data-player="${p.n}" aria-label="${esc(p.name)}, number ${p.n}, ${posName[p.pos]}">
  <span class="stk ${p.pos === 'GK' ? '' : 'ink'} sm pos-t" style="--r:-3deg">${posName[p.pos]}</span>
  <span class="pcrest"><img src="assets/badges/msl-kuala-lumpur-city.png" alt=""></span>
  ${p === josue ? '<span class="stk sm capt" style="--r:5deg">Captain</span>' : ''}
  <span class="pn" aria-hidden="true">${p.n}</span>
  <span class="pname"><small>${esc(p.name.split(' ').slice(0, -1).join(' '))}</small><b class="${p.short.length >= 9 ? 'long' : ''}">${esc(p.short)}</b></span>
  <span class="pmeta"><span>#${p.n}</span><span>${natName[p.nat] || p.nat}</span></span></button>`).join('');
const railBtns = () => { $('.rail-btn.prev').disabled = rail.scrollLeft < 8; $('.rail-btn.next').disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8; };
rail.addEventListener('scroll', railBtns, { passive: true }); railBtns(); addEventListener('resize', railBtns);
$$('.rail-btn').forEach((b) => b.addEventListener('click', () => rail.scrollBy({ left: +b.dataset.rail * rail.clientWidth * .8, behavior: smooth() })));
$('#posChips').addEventListener('click', (e) => {
  const b = e.target.closest('[data-pos]'); if (!b) return;
  posF = b.dataset.pos; $$('#posChips .chip').forEach((c) => c.setAttribute('aria-selected', c === b));
  $$('.pcard', rail).forEach((c) => c.classList.toggle('out', posF !== 'all' && c.dataset.pos !== posF));
  rail.scrollLeft = 0; railBtns();
});
rail.addEventListener('click', (e) => { const c = e.target.closest('[data-player]'); if (c) openPlayer(+c.dataset.player); });

/* ---------- Tickets: stand picker (availability + prices are SAMPLE) ---------- */
const STAND_GEO = {
  N: { d: 'M70 20H430L400 70H100Z', tx: 250, ty: 44 },
  S: { d: 'M100 280H400L430 330H70Z', tx: 250, ty: 312 },
  W: { d: 'M20 60L80 90V260L20 290Z', tx: 48, ty: 172, rot: -90 },
  E: { d: 'M480 60L420 90V260L480 290Z', tx: 452, ty: 172, rot: 90 },
};
let stand = null, qty = 2;
$('#stadium').innerHTML = `<svg viewBox="0 0 500 350">
  <rect class="pitch-r" x="110" y="90" width="280" height="170" rx="6"/>
  <g class="pitch-l"><line x1="250" y1="90" x2="250" y2="260"/><circle cx="250" cy="175" r="26"/><rect x="110" y="135" width="36" height="80"/><rect x="354" y="135" width="36" height="80"/></g>
  ${stands.map((s) => { const g = STAND_GEO[s.id]; const t = g.rot ? `transform="rotate(${g.rot} ${g.tx} ${g.ty})"` : '';
    return `<g class="stand ${s.soldOut ? 'sold' : ''}" data-stand="${s.id}" role="radio" aria-checked="false" aria-disabled="${!!s.soldOut}" tabindex="${s.soldOut ? -1 : 0}" aria-label="${s.name}, ${s.soldOut ? 'sold out' : rm(s.price)}">
      <path d="${g.d}"/><text x="${g.tx}" y="${g.ty}" text-anchor="middle" ${t}>${s.name.split(' ')[0]}</text>
      <text class="sub" x="${g.tx}" y="${g.ty + 16}" text-anchor="middle" ${t}>${s.soldOut ? 'Sold out' : rm(s.price)}</text></g>`; }).join('')}
</svg>`;
function renderOrder() {
  const s = stands.find((x) => x.id === stand);
  const head = `<h3>Your tickets</h3><div class="o-fix">${crestImg('klc', 30)}${crestImg('dpm', 30)}<span>KL City v DPMM<br>Sun 11 Oct, 8.15pm</span></div>`;
  if (!s) { $('#order').innerHTML = head + `<p class="o-empty">Choose a stand on the map to see prices. The North Stand is the home end.</p><p class="foot">Prices and availability are samples.</p>`; return; }
  $('#order').innerHTML = head + `
    <div class="o-row"><span>${esc(s.name)}<small>${esc(s.tag)}. ${s.left} seats left</small></span><b>${rm(s.price)}</b></div>
    <div class="o-row"><span>Tickets</span><span class="qty"><button type="button" data-q="-1" aria-label="One fewer ticket" ${qty <= 1 ? 'disabled' : ''}>${icon('minus', 18)}</button><output aria-live="polite">${qty}</output><button type="button" data-q="1" aria-label="One more ticket" ${qty >= 8 ? 'disabled' : ''}>${icon('plus', 18)}</button></span></div>
    <div class="o-total"><span>Total</span><b>${rm(s.price * qty)}</b></div>
    <button class="btn red" type="button" id="checkout">${icon('ticket', 20)}Checkout</button>
    <p class="foot">Max 8 per order. Prices and availability are samples.</p>`;
}
function pickStand(id) {
  const s = stands.find((x) => x.id === id); if (!s || s.soldOut) { if (s) toast('The South Stand is for away fans and is sold out', 'info'); return; }
  stand = id; $$('.stand').forEach((g) => g.setAttribute('aria-checked', g.dataset.stand === id)); renderOrder();
}
$('#stadium').addEventListener('click', (e) => { const g = e.target.closest('[data-stand]'); if (g) pickStand(g.dataset.stand); });
$('#stadium').addEventListener('keydown', (e) => { const g = e.target.closest('[data-stand]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pickStand(g.dataset.stand); } });
$('#order').addEventListener('click', (e) => {
  const q = e.target.closest('[data-q]');
  if (q) { qty = Math.min(8, Math.max(1, qty + +q.dataset.q)); renderOrder(); return; }
  if (e.target.closest('#checkout')) {
    const s = stands.find((x) => x.id === stand);
    const r = e.target.closest('#checkout').getBoundingClientRect(); confetti(r.left + r.width / 2, r.top);
    toast(`${qty} × ${s.name} held for 10 minutes. Checkout is a demo`, 'ticket');
  }
});
renderOrder();

/* ---------- Shop + bag (prices are SAMPLE; catalogue + bag shared via catalog.js) ---------- */
function paintBag(bump) {
  const n = bagCount(), b = $('#bagN');
  b.textContent = n; b.hidden = !n; $('#bagBtn').setAttribute('aria-label', n ? `Your bag, ${n} item${n > 1 ? 's' : ''}` : 'Your bag, empty');
  if (bump && !RM.matches) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
}
const FEATURED = CATALOG.filter((p) => p.featured).sort((a, b) => a.featured - b.featured);
$('#shopGrid').innerHTML = FEATURED.map((m, i) => `<article class="prod">
  <a class="art" href="store.html#${m.id}" aria-label="${esc(m.name)} in the store">${i === 0 ? '<span class="stk sm" style="--r:-3deg">New season</span>' : ''}${art(m, 240)}</a>
  <div class="pi"><span><b>${esc(m.name)}</b><span class="pr">${rm(m.price)}</span></span><button class="add" type="button" data-add="${m.id}">${icon('plus', 17)}Add</button></div></article>`).join('');
$('#shopGrid').addEventListener('click', (e) => {
  const b = e.target.closest('[data-add]'); if (!b) return;
  const m = byId(b.dataset.add);
  bagAdd(m.id, m.sizes[0] === 'One size' ? null : 'M'); paintBag(true);
  b.classList.add('done'); b.innerHTML = icon('check', 17) + 'Added';
  setTimeout(() => { b.classList.remove('done'); b.innerHTML = icon('plus', 17) + 'Add'; }, 1600);
  toast(`${m.name}${m.sizes[0] === 'One size' ? '' : ', size M,'} added to your bag`, 'cart');
});
paintBag(false);
function openBag() { openDrawer(bagHTML()); }
$('#bagBtn').addEventListener('click', openBag);

/* ---------- Get the app ---------- */
$('#appFeats').innerHTML = [['bellFill', 'Kick-off and goal alerts'], ['tap', 'Tap-Tap from anywhere'], ['target', 'Predict and earn points'], ['ticket', 'Tickets on your phone']]
  .map(([ic, t]) => `<li><span class="ei">${icon(ic, 20)}</span>${t}</li>`).join('');
$$('[data-store]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); toast(`${a.dataset.store} link goes live at launch`, 'phone'); }));

/* ---------- Club facts (real snapshot) ---------- */
$('#facts').innerHTML = [
  ['Home ground', 'Kuala Lumpur Stadium'], ['Capacity', '18,000'], ['Head coach', 'Dollah Salleh'], ['Captain', 'Paulo Josué'],
  ['League', 'Liga Super'], ['Squad size', `${squad.length} players`],
].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');

/* ---------- Sources ---------- */
$('#srcBtn').addEventListener('click', () => openDrawer(`<header class="dh"><span class="stk sm" style="--r:-3deg">Data</span><h2 id="drawerTitle">Sources</h2></header><div class="db">
  <p class="lede">Football facts on this site are a public-source snapshot taken 7 Oct 2026.</p>
  <ul class="src-list" style="margin-top:14px">${META.sources.map((x) => `<li><a href="${x.url}" target="_blank" rel="noopener">${esc(x.label)}</a></li>`).join('')}</ul>
  <p class="foot">Fan poll split, ticket availability and shop prices are samples. Player cut-outs and news photos are illustrations.</p></div>`));
document.addEventListener('click', (e) => { const a = e.target.closest('[data-soon]'); if (!a) return; e.preventDefault(); toast(`${a.dataset.soon} is coming soon`, 'info'); });

/* ---------- Drawer ---------- */
let lastFocus;
function openDrawer(html) {
  lastFocus = document.activeElement;
  const d = $('#drawer');
  $('#drawerBody').innerHTML = html; d.classList.remove('out'); d.hidden = false; $('#scrim').hidden = false;
  d.scrollTop = 0; document.body.style.overflow = 'hidden';
  $('#drawerX').innerHTML = icon('close', 21); $('#drawerX').focus();
}
function closeDrawer() {
  const d = $('#drawer'); if (d.hidden) return;
  const done = () => { d.hidden = true; $('#scrim').hidden = true; document.body.style.overflow = ''; lastFocus?.focus?.({ preventScroll: true }); };
  if (RM.matches) return done();
  d.classList.add('out'); setTimeout(done, 300);
}
$('#drawerX').addEventListener('click', closeDrawer);
$('#scrim').addEventListener('click', closeDrawer);
$('#drawer').addEventListener('keydown', (e) => {
  if (e.key !== 'Tab') return;
  const f = $$('#drawer button, #drawer a[href]'); const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});
$('#drawer').addEventListener('click', (e) => {
  const r = e.target.closest('[data-rm]');
  if (r) { bagRemove(r.dataset.rm); paintBag(false); openBag(); return; }
  if (e.target.closest('#bagCheckout')) { toast('Checkout is a demo. Nothing was charged', 'cart'); return; }
  if (e.target.closest('[data-close]')) closeDrawer();
});

function openMatch(id) {
  const g = klcGames.find((x) => x.id === id); if (!g) return;
  const venue = C(g.home).stadium || '';
  const score = g.status === 'FT' ? `${g.hs}–${g.as}` : g.time;
  const head = `<header class="dh"><span class="stk ${g.status === 'NS' ? 'ink' : ''} sm" style="--r:-3deg">${compName[g.comp]}${g.md ? `, round ${g.md}` : ''}</span>
    <div class="dh-score"><span class="side-t"><span class="crest-lg">${crestImg(g.home, 48)}</span>${esc(C(g.home).name)}</span><span class="sc">${score}</span><span class="side-t"><span class="crest-lg">${crestImg(g.away, 48)}</span>${esc(C(g.away).name)}</span></div>
    <p class="dh-sub" id="drawerTitle">${fmt(g.date, { weekday: 'long', day: 'numeric', month: 'long' })}, ${g.time}. ${esc(venue)}</p></header>`;
  let body;
  if (g.status === 'NS') {
    body = `<p class="lede">Malaysia Cup tie in Cheras. City won the league meeting 1–0 on 29 August.</p>
      <h4>Team news</h4><p class="gap-note">Line-ups are announced 1 hour before kick-off.</p>
      <h4>Tickets</h4><p><a class="btn red sm" href="#tickets" data-close>${icon('ticket', 18)}Choose a stand</a></p>`;
  } else {
    const p = persp(g);
    body = `<p class="lede">${p.r === 'W' ? 'KL City won' : p.r === 'L' ? 'KL City lost' : 'KL City drew'} ${p.f}–${p.a} ${p.home ? 'at home to' : 'away at'} ${esc(C(p.opp).name)}.</p>${g.note ? `<p>${esc(g.note)}.</p>` : ''}
      <h4>Key moments</h4>${g.events?.length ? `<ol class="tl">${g.events.map((ev, i) => {
        const txt = `${ev.type === 'red' ? '<i class="card-r" role="img" aria-label="Red card"></i>' : icon('ball', 18)}<span>${esc(ev.who)}</span>`;
        return `<li style="--i:${i}"><span class="ev h">${ev.side === 'home' ? txt : ''}</span><span class="mn">${esc(ev.label || ev.min + '′')}</span><span class="ev">${ev.side === 'away' ? txt : ''}</span></li>`;
      }).join('')}</ol>` : '<p class="gap-note">Goal times for this match are not in our records yet.</p>'}
      ${g.src ? `<a class="srcl" href="${g.src}" target="_blank" rel="noopener">Read the match report ${icon('arrowUR', 16)}</a>` : ''}`;
  }
  openDrawer(head + `<div class="db">${body}</div>`);
}
function openArticle(id) {
  const a = articles.find((x) => x.id === id); if (!a) return;
  openDrawer(`<img class="dimg" src="${src(a.img)}" alt=""><div class="db"><span class="stk ${a.hot ? 'red' : ''} sm" style="--r:-3deg">${esc(a.club ? 'Club' : a.cat)}</span>
    <h2 id="drawerTitle" style="font:italic 900 32px/1.02 var(--font);text-transform:uppercase;margin:16px 0 12px;text-wrap:balance">${esc(a.title)}</h2>
    <p class="lede">${esc(a.dek)}</p>${a.body.map((p) => `<p>${esc(p)}</p>`).join('')}
    <a class="srcl" href="${a.url}" target="_blank" rel="noopener">Source: ${esc(a.src)} ${icon('arrowUR', 16)}</a>
    <p class="foot">${esc(a.ago)}. Photo is illustrative.</p></div>`);
}
function openPlayer(n) {
  const p = squad.find((x) => x.n === n); if (!p) return;
  const games = played.filter((g) => g.events?.some((e) => e.who === p.name));
  const goals = p === josue ? (topScorer?.g ?? 3) : p.g;
  openDrawer(`<header class="dh"><span class="bign" aria-hidden="true">${p.n}</span><span class="stk sm" style="--r:-3deg">${posName[p.pos]}</span>
    <h2 id="drawerTitle">${esc(p.name)}</h2><p class="dh-sub" style="text-align:left">#${p.n}. ${natName[p.nat] || p.nat}${p === josue ? '. Club captain' : ''}</p></header>
    <div class="db"><div class="pstat"><div><b>${p.n}</b><span>Shirt</span></div><div><b>${goals}</b><span>League goals</span></div><div><b>${p.pos}</b><span>Position</span></div></div>
    <h4>Moments this season</h4>${games.length ? `<div class="moments">${games.map((g) => { const e = g.events.filter((x) => x.who === p.name); const q = persp(g); return `<button class="h2h-row" data-match="${g.id}">${crestImg(q.opp, 28)}<b>${q.f}–${q.a}</b><span>${q.home ? 'v' : 'at'} ${esc(C(q.opp).name)}: ${e.map((x) => (x.type === 'red' ? 'red card ' : 'goal ') + (x.label || x.min + '′')).join(', ')}</span>${icon('chevR', 18)}</button>`; }).join('')}</div>`
      : '<p class="gap-note">No goals or cards recorded for this player yet this season.</p>'}
    <p class="foot">Squad as of 12 Sep 2026.</p></div>`);
}
document.addEventListener('click', (e) => {
  const m = e.target.closest('[data-match]'); if (m) return openMatch(m.dataset.match);
  const a = e.target.closest('[data-article]'); if (a) return openArticle(a.dataset.article);
});

/* ---------- Search ---------- */
const INDEX = [
  ...SECTIONS.map(([id, label]) => ({ kind: 'Pages', label, sub: 'Go to section', ic: 'chevR', go: () => document.getElementById(id).scrollIntoView({ behavior: smooth() }) })),
  ...squad.map((p) => ({ kind: 'Players', label: p.name, sub: `#${p.n}, ${posName[p.pos]}`, num: p.n, go: () => openPlayer(p.n) })),
  ...msl.map((r) => ({ kind: 'Liga Super clubs', label: C(r.club).name, sub: `${msl.indexOf(r) + 1}${suffix(msl.indexOf(r) + 1)} in the table, ${r.pts} pts`, img: src(C(r.club).badge), go: () => document.getElementById('table').scrollIntoView({ behavior: smooth() }) })),
  ...articles.map((a) => ({ kind: 'News', label: a.title, sub: a.ago, img: src(a.img), go: () => openArticle(a.id) })),
  ...CATALOG.map((m) => ({ kind: 'Store', label: m.name, sub: rm(m.price), ic: 'shirt', go: () => { location.href = 'store.html#' + m.id; } })),
];
const ov = $('#searchOv'), q = $('#q'), qres = $('#qres');
let hits = [], sel = 0;
function renderSearch() {
  const t = q.value.trim().toLowerCase();
  if (!t) { hits = []; qres.innerHTML = '<p class="hint">Try a player like Josué, a club like Selangor, or "jersey".</p>'; return; }
  hits = INDEX.filter((x) => x.label.toLowerCase().includes(t) || x.sub.toLowerCase().includes(t)).slice(0, 12); sel = 0;
  const groups = {}; hits.forEach((h, i) => (groups[h.kind] ||= []).push([h, i]));
  qres.innerHTML = hits.length ? Object.entries(groups).map(([k, arr]) => `<h5>${k}</h5>` + arr.map(([h, i]) =>
    `<button type="button" role="option" data-hit="${i}" aria-selected="${i === sel}">${h.num != null ? `<span class="num">${h.num}</span>` : h.img ? `<img src="${h.img}" alt="">` : `<span class="num">${icon(h.ic, 20)}</span>`}<span>${esc(h.label)}<small>${esc(h.sub)}</small></span></button>`).join('')).join('')
    : `<p class="empty">Nothing matches "${esc(q.value)}". Check the spelling or try a shorter word.</p>`;
}
const openSearch = () => { lastFocus = document.activeElement; ov.hidden = false; q.value = ''; renderSearch(); q.focus(); document.body.style.overflow = 'hidden'; };
const closeSearch = () => { ov.hidden = true; document.body.style.overflow = ''; lastFocus?.focus?.({ preventScroll: true }); };
function choose(i) { const h = hits[i]; if (!h) return; closeSearch(); h.go(); }
$('#searchBtn').addEventListener('click', openSearch);
ov.addEventListener('click', (e) => { if (e.target === ov) closeSearch(); const b = e.target.closest('[data-hit]'); if (b) choose(+b.dataset.hit); });
q.addEventListener('input', renderSearch);
q.addEventListener('keydown', (e) => {
  if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && hits.length) { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length; $$('[data-hit]', qres).forEach((b) => b.setAttribute('aria-selected', +b.dataset.hit === sel)); $(`[data-hit="${sel}"]`, qres)?.scrollIntoView({ block: 'nearest' }); }
  else if (e.key === 'Enter') { e.preventDefault(); choose(sel); }
});
document.addEventListener('keydown', (e) => {
  if (e.key === '/' && ov.hidden && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
  if (e.key === 'Escape') { if (!ov.hidden) closeSearch(); else if (!menu.hidden) setMenu(false); else closeDrawer(); }
});

/* ---------- Scroll reveal + data animations ---------- */
const revealTargets = $$('#newsGrid, #matches .split, .season, .chart-box, #table .split, .squad-rail, .band-grid > *, .shop .prod, .club > *, .app-copy, .phones');
revealTargets.forEach((el) => el.classList.add('reveal'));
const revObs = new IntersectionObserver((ents) => ents.forEach((e) => {
  if (!e.isIntersecting) return;
  const el = e.target; el.classList.add('in'); revObs.unobserve(el);
  $$('[data-count]', el).forEach(countUp);
  if (el.querySelector('#goalChart')) $('#goalChart').classList.add('in');
  if (el.querySelector('#scorers')) { $('#scorers').classList.add('in'); renderTable(!RM.matches); }
}), { threshold: .12 });
revealTargets.forEach((el, i) => { if (el.matches('.prod')) el.style.transitionDelay = (i % 3) * 80 + 'ms'; revObs.observe(el); });

/* ---------- Deep links from inner pages (#search, #bag) ---------- */
const deep = () => { if (location.hash === '#search') openSearch(); else if (location.hash === '#bag') openBag(); else return; history.replaceState(null, '', location.pathname); };
deep(); addEventListener('hashchange', deep);
