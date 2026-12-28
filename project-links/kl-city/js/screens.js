import { icon } from './icons.js';
import { badge, kit, merchArt } from './marks.js';
import {
  META, clubs, tables, klcGames, globalMatches, squad, leagues, posName, natName, articles, comments, user, tiers, quests, earnRules, predictionHistory, rewards, rewardCats, TIER_ORDER, inbox,
  merch, stands, devices, mslResults, mslScorers, playerStats,
} from './data.js';
import { S, today, nextGame, notifOn, fmtDate, SIM_EVENTS, SIM_POST } from './state.js';
import { sampleMatches } from './sampledata.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const P = (o) => esc(JSON.stringify(o));
const go = (s, p = {}) => `data-a="push" data-s="${s}" data-p="${P(p)}"`;
const C = (id) => clubs[id] || { id, name: id, short: String(id).slice(0, 3).toUpperCase() };
const initials = (n) => n.split(/[\s._]+/).filter(Boolean).map((x) => x[0]).join('').slice(0, 2).toUpperCase();
const crest = (id, size = 38) => `<span class="crest">${badge(id, size)}</span>`;
const KLC_BADGE = clubs.klc.badge;
const stk = (txt, cls = '', r = null) => `<span class="stk ${cls}"${r != null ? ` style="--r:${r}deg"` : ''}>${txt}</span>`;
const sim = (t = 'Simulation') => `<span class="sim">${icon('info', 11)}${t}</span>`;
const ord = (n) => n + (['st', 'nd', 'rd'][((n + 90) % 100 - 10) % 10 - 1] || 'th');
const curTier = () => tiers.slice().reverse().find((t) => S.points >= t.min) || tiers[0];
const nextTier = () => tiers[tiers.indexOf(curTier()) + 1] || null;
const toNext = () => (nextTier() ? nextTier().min - S.points : 0);
const tierPct = () => { const c = curTier(), n = nextTier(); return n ? Math.min(100, ((S.points - c.min) / (n.min - c.min)) * 100) : 100; };
const lvl = () => ({ level: S.xp >= 1500 ? 15 : 14, pct: Math.min(100, ((S.xp - 1000) / 500) * 100), left: Math.max(0, 1500 - S.xp) });

/* ---------------- chrome ---------------- */
export const GH = () => `
  <div class="gh">
    <button class="search" data-a="push" data-s="search" aria-label="Search leagues, clubs and players">${icon('search')}<span>Search leagues, clubs, players</span></button>
    <button class="round" ${go('fantasy')} aria-label="Fantasy Football">${icon('trophy')}</button>
    <button class="me ${S.guest ? 'guest' : ''}" ${go('profile')} aria-label="Profile${S.guest ? '' : `, ${user.streak} day streak`}">${S.guest ? icon('user', 20) : `${initials(user.name)}<span class="flame">${icon('fireFill')}${user.streak}</span>`}</button>
  </div>`;
const unread = () => inbox.filter((n) => !S.read.has(n.id)).length;
const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
const GH_ME = () => {
  if (S.guest) return `<div class="mehead">
    <button class="me guest" ${go('profile')} aria-label="Profile">${icon('user', 20)}</button>
    <div class="mh-t"><span>${greet()}</span><b>Hi there, City fan</b></div>
    <button class="btn primary sm" data-a="gate">Log in</button>
    <button class="round" ${go('fantasy')} aria-label="Fantasy Football">${icon('trophy')}</button></div>
`;
  return `<div class="mehead">
    <button class="me av-${S.avatar || 'red'}" ${go('profile')} aria-label="Open your profile">${initials(user.name)}<span class="flame">${icon('fireFill')}${user.streak}</span></button>
    <button class="mh-t" ${go('profile')}><span>${greet()},</span><span class="mh-name"><b>${user.name.split(' ')[0]}</b><span class="stk ink sm" style="--r:-3deg">${curTier().id}</span></span></button>
    <button class="round" ${go('fantasy')} aria-label="Fantasy Football">${icon('trophy')}</button><button class="round bellbtn" ${go('inbox')} aria-label="Notifications${unread() ? `, ${unread()} unread` : ''}">${icon('bell')}${unread() ? `<span class="dot">${unread()}</span>` : ''}</button></div>`;
};;
const nav = ({ title = '', back = true, right = '', gh = false, me = false, clear = false, bare = false, large = false, sub = '' } = {}) => bare ? `<header class="navbar bare lt"><div class="nb-row"><div class="nb-l"><button class="nb-crest" data-a="scrolltop" aria-label="Back to top"><img src="${KLC_BADGE}" alt=""></button></div><div class="nb-title"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</div><div class="nb-r">${right}</div></div><i class="nb-edge" aria-hidden="true"></i></header>` : `
  <header class="navbar ${clear ? 'clear' : ''} ${me ? 'withme' : ''} ${large ? 'lt' : ''}">
    ${me ? GH_ME() : gh ? GH() : `<div class="nb-row">
      <div class="nb-l">${back ? `<button class="round" data-a="back" aria-label="Back">${icon('chevL')}</button>` : ''}</div>
      <div class="nb-title"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</div>
      <div class="nb-r">${right}</div></div>`}${me || gh ? '' : '<i class="nb-edge" aria-hidden="true"></i>'}
  </header>`;
const secH = (t, small = '', more = '', attrs = '') => `<div class="sec-h"><h2>${t}${small ? `<small>${small}</small>` : ''}</h2>${more ? `<button class="more" ${attrs}>${more}${icon('chevR')}</button>` : ''}</div>`;
const normq = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const hit = (q, ...fields) => fields.some((f) => normq(f).includes(q));
const searchBar = (L, ph) => `<div class="lsearch"><label class="search">${icon('search')}<input data-search value="${esc(L.q || '')}" placeholder="${ph}" aria-label="${ph}" autocomplete="off" enterkeyhint="search">${L.q ? `<button class="clr" data-a="local" data-k="q" data-v="" aria-label="Clear search">${icon('close', 16)}</button>` : ''}</label></div>`;
// Title row with a search toggle; the bar unrolls out of the button (animated only on the toggle, not on re-render).
const searchHead = (t, small, L, ph) => {
  const open = !!(L.searchOpen || L.q), anim = L.anim || '';
  return `<div class="sec-h ttl" style="margin-top:4px"><h2 style="font-size:44px">${t}${small ? `<small>${small}</small>` : ''}</h2>
    <button class="round stoggle ${open ? 'on' : ''} ${anim}" data-a="togglesearch" aria-expanded="${open}" aria-controls="sfold" aria-label="${open ? 'Close search' : ph}">${icon(open ? 'close' : 'search')}</button></div>
    ${open ? `<div class="sfold ${anim}" id="sfold">${searchBar(L, ph)}</div>` : ''}`;
};
const pageH = (t, small = '') => `<div class="sec-h" style="margin-top:4px"><h2 style="font-size:44px">${t}${small ? `<small>${small}</small>` : ''}</h2></div>`;
const followBtn = (id) => `<button class="round tint" data-a="follow" data-club="${id}" aria-pressed="${S.follow.has(id)}" aria-label="${S.follow.has(id) ? 'Unfollow' : 'Follow'} ${C(id).name}">${icon(S.follow.has(id) ? 'starFill' : 'star')}</button>`;

/* ---------------- match model (real data) ---------------- */
const allKlc = () => klcGames.map((g) => (g.id === 'next' ? nextGame() : g));
// Fixtures views also draw on the labelled 2026 sample schedule; club, league and favourites views stay real-only.
const fixturePool = () => [...allKlc(), ...globalMatches, ...sampleMatches];
export const matchesFor = (iso) => fixturePool().filter((m) => m.date === iso);
export const resetMatches = () => {};
export function getMatch(id) {
  if (id === 'next') return nextGame();
  return klcGames.find((g) => g.id === id) || globalMatches.find((m) => m.id === id) || sampleMatches.find((m) => m.id === id) || nextGame();
}
const isKlc = (m) => m.home === 'klc' || m.away === 'klc';
const awarded = (m) => m.note && m.note.startsWith('Awarded');
const resultFor = (m, club = 'klc') => {
  if (m.status !== 'FT') return '';
  const a = m.home === club ? m.hs : m.as, b = m.home === club ? m.as : m.hs;
  return a > b ? 'W' : a === b ? 'D' : 'L';
};
function mrow(m) {
  const live = m.status === 'LIVE', played = m.status === 'FT' || live;
  const hw = played && m.hs > m.as, aw = played && m.as > m.hs;
  return `<button class="mrow ${isKlc(m) ? 'klc' : ''}" ${go('match', { id: m.id })} aria-label="${C(m.home).name} ${played ? m.hs + ' ' + m.as : 'versus'} ${C(m.away).name}">
    <span class="t ${hw ? 'win' : aw ? 'lose' : ''}">${badge(m.home, 34)}<span>${C(m.home).name}</span></span>
    <span class="mid">${played ? `<span class="s">${m.hs}–${m.as}</span>` : `<span class="k">${m.time || 'TBC'}</span>`}<small class="${live ? 'live' : ''}">${live ? `● ${m.min}'` : played ? (m.sim ? 'FT · sim' : m.sample ? 'FT · sample' : awarded(m) ? 'Awarded' : 'Full time') : `${fmtDate(m.date, { weekday: 'short', day: 'numeric', month: 'short' })}${m.sample ? ' · sample' : ''}`}</small></span>
    <span class="t ${aw ? 'win' : hw ? 'lose' : ''}">${badge(m.away, 34)}<span>${C(m.away).name}</span></span>
  </button>`;
}
const newsRow = (a) => `<button class="nrow" ${go('article', { id: a.id })}><div><span class="k">${a.cat}</span><h3>${a.title}</h3><div class="nm">${a.src} · ${a.ago}</div></div><img src="${a.img}" alt="" loading="lazy"></button>`;
const ncard = (a, style = '') => `<button class="ncard" ${style ? `style="${style}"` : ''} ${go('article', { id: a.id })}><img src="${a.img}" alt="" loading="lazy"><span class="ov"></span>
  <span class="in">${a.hot ? stk(`${icon('fireFill')}Hot`, 'red', -4) : stk(a.cat, '', -3)}<h3>${a.title}</h3><div class="src">${a.src} · ${a.ago}</div></span></button>`;
function pcard(p, alt = false) {
  return `<button class="pcard ${alt ? 'alt' : ''} ${p.note === 'Captain' ? 'holo' : ''}" ${go('player', { n: p.n })} aria-label="${p.name}, number ${p.n}, ${posName[p.pos]}">
    <span class="n">${p.n}</span><span class="pos stk sm" style="--r:4deg">${p.pos}</span>
    ${p.note === 'Captain' ? `<span class="cap stk sm ink" style="--r:-6deg">${icon('crown')}C</span>` : ''}
    <span class="nm"><b>${p.short}</b><span>${p.name}${p.g ? ` · ${p.g} ${p.g > 1 ? 'goals' : 'goal'}` : ''}</span></span></button>`;
}
const tableFor = (lid) => (tables[lid] || []).map((r, i) => ({ ...r, pos: i + 1 }));
function tableBlock(rows, full = false, hi = ['klc']) {
  return `<div class="tbl ${full ? 'full' : ''}" role="table" aria-label="League table">
    <div class="tr th" role="row"><span>#</span><span class="cl">Club</span>${full ? '<span>W</span><span>D</span><span>L</span>' : ''}<span>P</span><span>GD</span><span>Pts</span></div>
    ${rows.map((r) => `<button class="tr ${hi.includes(r.club) ? 'mine' : ''}" role="row" ${go('club', { id: r.club })}>
      <span>${r.pos}</span><span class="cl">${badge(r.club, 24)}${C(r.club).name}</span>${full ? `<span>${r.w}</span><span>${r.d}</span><span>${r.l}</span>` : ''}
      <span>${r.p}</span><span>${r.gf - r.ga > 0 ? '+' : ''}${r.gf - r.ga}</span><span class="pts">${r.pts}</span></button>`).join('')}</div>`;
}

export const SCREENS = {};

/* =========================================================== HOME */
SCREENS.home = {
  render() {
    const g = nextGame(), st = S.matchState, L = lvl();
    const played = klcGames.filter((x) => x.status === 'FT').slice().reverse();
    const ticker = `KL City <i>✦</i> Piala Malaysia <i>✦</i> vs DPMM <i>✦</i> Sun 11 Oct · 20:15 <i>✦</i> Kuala Lumpur Stadium <i>✦</i> City Boys <i>✦</i> `;
    let kicker, big, cta;
    if (st === 'pre') {
      kicker = `${stk('Next up', 'ink', -4)}${stk(`${icon('trophy')}Malaysia Cup`, '', 3)}`;
      big = `<span class="l0">Kick-off in</span><span class="l1" data-cd-d>4D</span><span class="l2"><span data-cd-hm>08H 15M</span> <small data-cd-s style="font-size:22px;opacity:.75">00S</small></span>`;
      cta = `<button class="btn white" data-a="sheet" data-s="predict" data-p="${P({ id: 'next' })}" aria-label="${S.predictions.next ? 'Predict, locked in. Tap to edit' : 'Predict'}">${icon(S.predictions.next ? 'checkCircle' : 'target')}Predict</button>
        <button class="btn glass" data-a="remind" aria-pressed="${S.watch.has('next')}">${icon(S.watch.has('next') ? 'bellCheck' : 'bellPlus')}${S.watch.has('next') ? 'Reminded' : 'Reminder'}</button>`;
    } else if (st === 'live') {
      kicker = `${stk('Live', 'ink live', -4)}${stk(`<span data-live-min>${S.live.min}'</span>`, '', 3)}${sim()}`;
      big = `<span class="l0">KL City v DPMM</span><span class="score">${g.hs}<i>–</i>${g.as}</span>`;
      cta = `<button class="btn white" ${go('taptap')}>${icon('tap')}Tap-Tap</button><button class="btn glass" ${go('match', { id: 'next' })}>Match</button>`;
    } else {
      kicker = `${stk('Full time', 'ink', -4)}${stk('City win', '', 3)}${sim()}`;
      big = `<span class="l0">KL City v DPMM</span><span class="score">2<i>–</i>1</span>`;
      cta = `<button class="btn white" ${go('vr', { id: 'next' })}>${icon('vr')}VR</button><button class="btn glass" ${go('match', { id: 'next' })}>Report</button>`;
    }
    const pick = S.quickPick, votes = { H: 61, D: 18, A: 21 };
    return `${nav({ me: true })}
    <div class="scroll">


      <section class="hype" aria-label="Next KL City match">
        <img class="player diecut" src="assets/img/player-celebrate.webp" alt="">
        <div class="kicker">${kicker}</div>
        <div class="big">${big}</div>
        <div class="vsrow">${crest('klc')}<span class="vs">VS</span>${crest('dpm')}
          <span class="who">DPMM<small>Sun 11 Oct · 20:15<br>KL Stadium, Cheras</small></span></div>
        <div class="cta">${cta}</div>
      </section>
      <div class="ticker" aria-hidden="true"><div class="track"><span>${ticker}</span><span>${ticker}</span></div></div>

      ${st === 'pre' ? `<section class="predict" aria-label="Quick prediction">
        <h3>Who wins Sunday? ${stk('+30 XP', 'red sm', 4)}</h3>
        <p>${pick ? 'Locked in. Points land at full time.' : 'Tap your call. You can change it until kick-off.'}</p>
        <div class="picks">
          <button class="pick ${pick === 'H' ? 'on' : ''}" data-a="quickpick" data-v="H" style="--p:${pick ? votes.H / 100 : 0}" aria-pressed="${pick === 'H'}"><span class="pct"></span>${badge('klc', 30)}KL City<small>${pick ? votes.H + '%' : 'Win'}</small></button>
          <button class="pick ${pick === 'D' ? 'on' : ''}" data-a="quickpick" data-v="D" style="--p:${pick ? votes.D / 100 : 0}" aria-pressed="${pick === 'D'}"><span class="pct"></span><span style="font-size:26px;line-height:30px">=</span>Draw<small>${pick ? votes.D + '%' : '·'}</small></button>
          <button class="pick ${pick === 'A' ? 'on' : ''}" data-a="quickpick" data-v="A" style="--p:${pick ? votes.A / 100 : 0}" aria-pressed="${pick === 'A'}"><span class="pct"></span>${badge('dpm', 30)}DPMM<small>${pick ? votes.A + '%' : 'Win'}</small></button>
        </div>
        ${pick ? '<p style="margin-top:10px;font-size:12px">Fan vote split is sample data.</p>' : ''}
      </section>` : ''}

      <div class="sec">
        ${secH('Form', 'Liga Super & Malaysia Cup, 2026/27', 'Club', go('club', { id: 'klc' }))}
        <div class="hscroll formrow">${played.map((m) => {
          const opp = m.home === 'klc' ? m.away : m.home, r = resultFor(m);
          return `<button class="fcard" ${go('match', { id: m.id })}><span class="res stk sm ${r}" style="--r:6deg">${r}</span>
            <span class="op">${badge(opp, 30)}${m.home === 'klc' ? 'vs' : '@'} ${C(opp).name}</span>
            <div class="sc">${m.home === 'klc' ? m.hs : m.as}–${m.home === 'klc' ? m.as : m.hs}</div>
            <div class="dt">${fmtDate(m.date, { day: 'numeric', month: 'short' })} · ${m.comp === 'mc' ? 'Cup' : 'League'}${awarded(m) ? ' · awarded' : ''}</div></button>`;
        }).join('')}</div>
      </div>

      <div class="sec">
        ${secH('Club news', 'From NST, RTM and Molek FM', 'All', 'data-a="tab" data-t="news"')}
        <div class="hscroll">${articles.filter((a) => a.club).slice(0, 4).map((a) => ncard(a)).join('')}</div>
      </div>

      <div class="sec">
        ${secH('The squad', 'Head coach Dollah Salleh', `All ${squad.length}`, go('squad'))}
        <div class="hscroll">${[28, 10, 1, 9, 3, 7, 96, 30].map((n, i) => pcard(squad.find((p) => p.n === n), i % 2 === 1)).join('')}</div>
      </div>

      <div class="sec">
        ${secH('Liga Super', 'Table as of 13 Sep 2026', 'Full table', go('table', { lid: 'msl' }))}
        ${tableBlock(tableFor('msl').slice(3, 9))}
      </div>

      <div class="sec">
        ${secH('Daily quests', 'Earn XP, climb your tier')}
        <div class="list">${quests.map((q) => {
          const done = q.done || (q.id === 'q1' && (S.quickPick || S.predictions.next)) || (q.id === 'q2' && S.quests.q2);
          return `<button class="quest ${done ? 'done' : ''}" ${q.act === 'predict' ? `data-a="sheet" data-s="predict" data-p="${P({ id: 'next' })}"` : q.act === 'news' ? go('article', { id: 'k6' }) : ''}>
            <span class="qi">${icon(done ? 'check' : q.act === 'predict' ? 'target' : q.act === 'news' ? 'comment' : 'fire')}</span>
            <span class="qt"><b>${q.t}</b><span class="bar"><i style="width:${done ? 100 : (q.prog / q.of) * 100}%"></i></span></span>
            <span class="xpv">+${q.xp}</span></button>`;
        }).join('')}</div>
      </div>
      <p class="foot" style="text-align:center;margin-top:20px">Real football data, snapshot 7 Oct 2026 · <button data-a="sheet" data-s="sources" style="text-decoration:underline;font:inherit;color:inherit">Sources</button></p>
    </div>`;
  },
};

/* =========================================================== NEWS */
const CATS = [['All', 'All'], ['Club', 'KL City'], ['Premier League', 'Premier League'], ['La Liga', 'La Liga'], ['Serie A', 'Serie A'], ['Bundesliga', 'Bundesliga'], ['Ligue 1', 'Ligue 1'], ['Transfers', 'Transfers']];
const readMins = (a) => Math.max(2, Math.round([a.dek, ...a.body].join(' ').split(/\s+/).length / 180) + 1);
const dayLabel = (iso) => iso === today() ? 'Today' : fmtDate(iso, { weekday: 'short', day: 'numeric', month: 'short' });
// News: bento magazine grid. KL City block (photo-led) then World block (one photo, then typographic league tiles).
const LGCODE = { 'Premier League': 'epl', 'La Liga': 'lal', 'Serie A': 'sea', Bundesliga: 'bun', 'Ligue 1': 'l1' };
function bentoTile(a, kind) {
  const meta = `<span class="bt-meta">${a.src.replace('Results: ', '')} · ${dayLabel(a.date)}</span>`;
  const tag = `<span class="bt-tag">${a.club ? `${badge('klc', 14)}KL City` : a.cat}</span>`;
  const open = go('article', { id: a.id });
  if (kind === 'lead') return `<button class="bt bt-lead" ${open}><img src="${a.img}" alt="" loading="lazy"><span class="bt-shade"></span>${tag}
    <span class="bt-in"><b>${a.title}</b><span class="bt-dek">${a.dek}</span>${meta}</span></button>`;
  if (kind === 'wide') return `<button class="bt bt-wide" ${open}><span class="bt-ph"><img src="${a.img}" alt="" loading="lazy"></span>
    <span class="bt-body">${tag}<b>${a.title}</b>${meta}</span></button>`;
  if (kind === 'type') { const code = LGCODE[a.cat]; return `<button class="bt bt-type" ${open}><span class="bt-wm">${code ? leagues[code].short : 'NEWS'}</span>${tag}
    <b>${a.title}</b>${meta}</button>`; }
  return `<button class="bt bt-half" ${open}><span class="bt-ph"><img src="${a.img}" alt="" loading="lazy"></span><span class="bt-body">${tag}<b>${a.title}</b>${meta}</span></button>`;
}
const bento = (items, pattern) => `<div class="bento">${items.map((a, i) => bentoTile(a, pattern[i] || (i % 3 === 0 ? 'wide' : 'half'))).join('')}</div>`;
SCREENS.news = {
  render(p, L) {
    const f = L.f || 'All';
    const sorted = articles.slice().sort((x, y) => y.date.localeCompare(x.date));
    const club = sorted.filter((a) => a.club), world = sorted.filter((a) => !a.club);
    const g = nextGame();
    const matchTile = `<button class="bt bt-match" ${go('match', { id: 'next' })}><span class="bt-tag light">${icon('trophy', 13)}Malaysia Cup</span>
      <span class="bm-vs">${badge('klc', 34)}<i>v</i>${badge('dpm', 34)}</span><b>KL City v DPMM</b><span class="bt-meta">${fmtDate(g.date, { weekday: 'short', day: 'numeric', month: 'short' })} · ${g.time}</span></button>`;
    let body;
    if (f === 'All') {
      body = `<section class="nb-sec"><div class="nb-h"><h2>KL City</h2><span>${club.length} stories</span></div>
          ${bento(club.slice(0, 4), ['lead', 'half', 'half', 'wide'])}
          <div class="bento" style="margin-top:12px">${club[4] ? bentoTile(club[4], 'half') : ''}${matchTile}</div></section>
        <section class="nb-sec"><div class="nb-h"><h2>World football</h2><span>${world.length} stories</span></div>
          ${bento(world, ['wide', 'type', 'type', 'type', 'type'])}</section>`;
    } else {
      const list = sorted.filter((a) => a.cat === f);
      body = list.length ? `<section class="nb-sec">${bento(list, f === 'Club' ? ['lead', 'half', 'half', 'wide', 'half'] : ['lead', 'type', 'type', 'type'])}${f === 'Club' && list.length % 2 ? '' : ''}</section>`
        : `<div class="empty"><span class="big">Nothing yet</span><p>${f === 'Transfers' ? 'No verified transfer stories in this feed. We only show reported news.' : `No ${CATS.find((c) => c[0] === f)[1]} stories in this snapshot.`}</p><button class="btn secondary" data-a="local" data-k="f" data-v="All">Show all news</button></div>`;
    }
    return `${nav({ bare: true, title: 'News', sub: fmtDate(today(), { weekday: 'long', day: 'numeric', month: 'short' }) })}<div class="scroll nw">
      <div class="nw-head"><h1>News</h1><span>${fmtDate(today(), { weekday: 'long', day: 'numeric', month: 'long' })}</span></div>
      <div class="ul-tabs nw-tabs" role="tablist">${CATS.map(([k, l]) => `<button role="tab" aria-selected="${k === f}" class="${k === f ? 'on' : ''}" data-a="local" data-k="f" data-v="${k}">${l}</button>`).join('')}</div>
      ${body}
      <p class="foot nw-foot">Stories are written from the linked reports. Photos are illustrative.</p></div>`;
  },
};

SCREENS.article = {
  hideTabs: true,
  render(p, L) {
    const a = articles.find((x) => x.id === p.id) || articles[0];
    const all = [...(L.mine || []), ...comments];
    return `${nav({ clear: true, title: a.cat, sub: `${a.src} · ${a.ago}`, right: `<button class="round" data-a="share" data-title="${esc(a.title)}" aria-label="Share">${icon('share')}</button>` })}
    <div class="scroll" style="padding-bottom:110px">
      <div class="art-hero"><img src="${a.img}" alt=""><div class="in">${a.hot ? stk(`${icon('fireFill')}Hot`, 'red') : stk(a.cat)}<h1>${a.title}</h1></div></div>
      <article class="art">
        <div class="by"><span class="me" style="width:36px;height:36px;font-size:12px;box-shadow:none">${initials(a.src)}</span><div><b>${a.src}</b>${fmtDate(a.date, { day: 'numeric', month: 'long', year: 'numeric' })}</div></div>
        <p class="dek">${a.dek}</p>${a.body.map((t) => `<p class="body">${t}</p>`).join('')}
        <a class="btn secondary srcbtn" href="${a.url}" target="_blank" rel="noopener">${icon('external')}Full story</a>
      </article>
      <div class="forum-h"><h2>Fan forum</h2>${stk('+10 XP', 'red sm', 3)}</div>
      <div class="guest-banner" style="margin-top:0">${icon('comment', 22)}<p>${S.guest ? 'Log in to join the forum. Comments count toward your fan tier.' : `Every comment earns <b>+5 pts</b>. ${toNext().toLocaleString()} pts to ${nextTier()?.id || 'the top'}.`}</p></div>
      <div data-comments>${all.map(cm).join('')}</div>
      <p class="foot">Forum comments are sample content.</p>
    </div>
    <form class="composer" data-a-submit="comment">
      <label class="input"><input name="c" placeholder="${S.guest ? 'Log in to comment' : 'Say something, City Boy…'}" autocomplete="off" aria-label="Write a comment" ${S.guest ? 'readonly' : ''}></label>
      <button class="send" type="submit" aria-label="Post comment" disabled>${icon('send')}</button>
    </form>`;
  },
};
const cm = (c) => `<div class="cm ${c.isNew ? 'new' : ''}"><span class="av">${initials(c.who)}</span><div>
  <div class="who">${esc(c.who)}${stk(c.tier, `sm ${c.tier === 'Legend' ? 'red' : c.tier === 'Senior' ? 'ink' : ''}`, -3)}<span class="t">${c.ago}</span></div>
  <p>${esc(c.text)}</p><div class="acts"><button data-a="like">${icon('heart')}<span>${c.likes}</span></button><button>${icon('comment')}Reply</button></div></div></div>`;

/* =========================================================== MATCHES */
SCREENS.matches = {
  render(p, L) {
    const t = today(), lf = L.league || null;
    const inLg = (m) => !lf || m.comp === lf;
    const POOL = fixturePool().filter(inLg), DAYS = [...new Set(POOL.map((m) => m.date))].sort();
    const hasGames = (d) => DAYS.includes(d);
    const nextDay = DAYS.find((d) => d >= t);
    const lgPill = `<div class="lgfilter"><button class="lgf ${lf ? 'on' : ''}" ${go('leaguepick', { lid: lf || 'all', mode: 'filter' })} aria-label="League filter: ${lf ? leagues[lf].name : 'All leagues'}. Change">
        ${lf ? `<span class="lmark xs">${leagues[lf].short}</span>` : `<span class="lmark xs all">${icon('trophy', 14)}</span>`}<span>${lf ? leagues[lf].name : 'All leagues'}</span>${icon('chevD', 16)}</button>
        ${lf ? `<button class="lgf-info" ${go('table', { lid: lf })} aria-label="Open ${leagues[lf].name} league page">${icon('info', 16)}League info${icon('chevR', 16)}</button>` : ''}</div>`;
    const lastDay = DAYS.slice().reverse().find((d) => d <= t);
    const sel = L.d || (hasGames(t) ? t : nextDay || lastDay || t);
    const span = (d) => Math.round((new Date(d + 'T12:00:00') - new Date(t + 'T12:00:00')) / 864e5);
    const anchor = span(sel) < -18 || span(sel) > 11 ? sel : t, base = new Date(anchor + 'T12:00:00+08:00'), days = [];
    for (let i = anchor === t ? -18 : -14; i <= (anchor === t ? 11 : 14); i++) { const d = new Date(base); d.setDate(d.getDate() + i); days.push(d.toISOString().slice(0, 10)); }
    const list = matchesFor(sel).filter(inLg);
    const pinned = list.filter((m) => S.follow.has(m.home) || S.follow.has(m.away) || S.watch.has(m.id));
    const rest = list.filter((m) => !pinned.includes(m));
    const ORDER = ['mc', 'msl', 'epl', 'lal', 'sea', 'bun', 'l1'];
    const groups = {}; rest.forEach((m) => (groups[m.comp] = groups[m.comp] || []).push(m));
    const comps = Object.keys(groups).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
    const q = normq((L.q || '').trim());
    if (q) {
      const found = POOL.filter((m) => hit(q, C(m.home).name, C(m.away).name, C(m.home).short, C(m.away).short, leagues[m.comp]?.name, leagues[m.comp]?.full)).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
      const byDay = {}; found.forEach((m) => (byDay[m.date] = byDay[m.date] || []).push(m));
      return `${nav({ bare: true, title: 'Fixtures', sub: `${found.length} result${found.length === 1 ? '' : 's'}`, right: `<button class="round" data-a="searchtop" aria-label="Search">${icon('search')}</button>` })}<div class="scroll">${searchHead('Fixtures', `${found.length} result${found.length === 1 ? '' : 's'} for “${esc(L.q.trim())}”`, L, 'Search teams or competitions')}${lgPill}
        ${found.length ? Object.keys(byDay).map((d) => `<div class="comp-h"><span class="cb ${d === t ? 'red' : ''}">${d === t ? 'TODAY' : fmtDate(d, { day: 'numeric', month: 'short' }).toUpperCase()}</span><b>${fmtDate(d, { weekday: 'long' })}</b><span>${byDay[d].length} match${byDay[d].length > 1 ? 'es' : ''}</span></div><div class="list">${byDay[d].map(mrow).join('')}</div>`).join('')
          : `<div class="empty"><span class="big">No matches</span><p>Nothing for “${esc(L.q.trim())}” in 2026. Try a club name like Selangor, or a league like La Liga.</p><button class="btn secondary" data-a="local" data-k="q" data-v="">Clear search</button></div>`}
      </div>`;
    }
    return `${nav({ bare: true, title: 'Fixtures', sub: `${fmtDate(sel, { weekday: 'short', day: 'numeric', month: 'short' })} · ${lf ? leagues[lf].name : 'All leagues'}`, right: `<button class="round" data-a="searchtop" aria-label="Search">${icon('search')}</button>` })}<div class="scroll">${searchHead('Fixtures', fmtDate(sel, { weekday: 'long', day: 'numeric', month: 'long' }), L, 'Search teams or competitions')}${lgPill}
      <div class="dsrow"><button class="calbtn" ${go('datepick', { sel, lf })} aria-label="Pick a date from the calendar">${icon('matches', 22)}<span>Pick</span></button>
      <div class="datestrip" role="tablist" aria-label="Choose a date">${days.map((d) => {
        const dd = new Date(d + 'T12:00:00+08:00');
        const has = hasGames(d);
        return `<button class="day ${d === t ? 'today' : ''} ${d === sel ? 'on' : ''} ${has ? 'has' : ''}" role="tab" aria-selected="${d === sel}" data-a="local" data-k="d" data-v="${d}">
          <span>${d === t ? 'TODAY' : dd.toLocaleDateString('en-GB', { weekday: 'short' }).toUpperCase()}</span><b>${dd.getDate()}</b><i></i></button>`;
      }).join('')}</div></div>
      ${pinned.length ? `<div class="comp-h"><span class="cb red">${icon('starFill', 14)}</span><b>My teams</b><span>Pinned</span></div><div class="list">${pinned.map(mrow).join('')}</div>` : ''}
      ${comps.map((k) => `<button class="comp-h link" ${go('table', { lid: k })} aria-label="Open ${leagues[k].name} league page"><span class="cb">${leagues[k].short}</span><b>${leagues[k].name}</b><span>${leagues[k].country}</span>${icon('chevR', 16)}</button><div class="list">${groups[k].map(mrow).join('')}</div>`).join('')}
      ${!list.length ? `<div class="empty"><span class="big">No games</span><p>${lf ? `No ${leagues[lf].name} games on this day.` : 'Nothing in the feed for this day.'} Dots on the date strip mark matchdays.</p>${nextDay && nextDay !== sel ? `<button class="btn primary" data-a="local" data-k="d" data-v="${nextDay}">Next matchday · ${fmtDate(nextDay, { weekday: 'short', day: 'numeric', month: 'short' })}</button>` : ''}</div>` : ''}
      ${!L.d && sel !== t ? `<p class="foot" style="text-align:center">No games today. Showing the ${sel > t ? 'next' : 'latest'} ${lf ? leagues[lf].name + ' ' : ''}matchday.</p>` : ''}
      <p class="foot">Fixtures and results: openfootball (Europe, results to 20 Sep), TheSportsDB and Wikipedia (Malaysia).</p></div>`;
  },
};

/* =========================================================== MATCH DETAIL */
// Predicted XI from the real registered squad (4-4-2), labelled as a projection.
const XI = [[1, 50, 90], [29, 14, 72], [9, 38, 76], [96, 62, 76], [3, 86, 72], [7, 16, 46], [8, 39, 52], [30, 61, 52], [12, 84, 46], [28, 36, 20], [10, 64, 20]];
SCREENS.match = {
  hideTabs: true,
  render(p, L) {
    const m = getMatch(p.id);
    const tab = L.tab || p.tab || 'overview';
    const klcNext = m.id === 'next';
    const live = m.status === 'LIVE', ns = m.status === 'NS';
    const evs = klcNext ? (S.matchState === 'pre' ? [] : [...SIM_EVENTS.filter((e) => S.matchState === 'post' || e.min <= S.live.min), ...(S.matchState === 'post' ? SIM_POST : [])]) : (m.events || []);
    const scorers = (side) => evs.filter((e) => e.type === 'goal' && e.side === side).map((e) => `${e.who} ${e.label || e.min + "'"}`).join('<br>');
    const watching = S.watch.has(m.id);
    const tabs = ['overview', 'lineups', 'timeline', 'stats', 'table'];
    const names = { overview: ns ? 'Preview' : 'Overview', lineups: 'Lineups', timeline: 'Timeline', stats: 'Stats', table: 'Table' };
    const body = tab === 'overview' ? overview(m, klcNext) : tab === 'lineups' ? lineups(klcNext) : tab === 'timeline' ? timeline(m, evs) : tab === 'stats' ? stats(m, klcNext) : tablesTab(m);
    return `${nav({ clear: true, title: `${C(m.home).short} v ${C(m.away).short}`, sub: `${leagues[m.comp]?.name || ''} · ${fmtDate(m.date, { weekday: 'short', day: 'numeric', month: 'short' })}`, right: `<button class="round" data-a="watch" data-m="${m.id}" aria-pressed="${watching}" aria-label="${watching ? 'Remove from' : 'Add to'} My Matches">${icon(watching ? 'starFill' : 'star')}</button><button class="round" ${go('notif', { seg: 'matches' })} aria-label="Match alerts">${icon('bell')}</button>` })}
    <div class="scroll" style="padding-bottom:${klcNext && live ? 120 : 48}px">
      <section class="mhero">
        <div class="tagrow">${stk(leagues[m.comp]?.full || leagues[m.comp]?.name || '', 'ink', -3)}${m.md ? stk(`MD ${m.md}`, '', 3) : ''}${m.sample ? sim('Sample fixture') : ''}${live ? stk('Live', 'live red', -2) : ''}${m.sim ? sim() : ''}</div>
        <div class="teams">
          <button class="side" ${go('club', { id: m.home })}>${crest(m.home, 56)}${C(m.home).name}</button>
          <div class="center">${ns ? `<div class="ko">${m.time || 'TBC'}</div><small>${fmtDate(m.date)}</small>` : `<div class="sc">${m.hs}–${m.as}</div><small>${live ? `● <span data-live-min>${m.min}'</span>` : awarded(m) ? 'Awarded' : 'Full time'}</small>`}</div>
          <button class="side" ${go('club', { id: m.away })}>${crest(m.away, 56)}${C(m.away).name}</button>
        </div>
        ${evs.some((e) => e.type === 'goal') ? `<div class="scorers"><div>${scorers('home')}</div><div>${scorers('away')}</div></div>` : ''}
        ${C(m.home).stadium ? `<div class="venue">${icon('pin')}${C(m.home).stadium}</div>` : ''}
      </section>
      <div class="mtabs"><div class="pills" role="tablist">${tabs.map((t) => `<button role="tab" aria-selected="${t === tab}" class="${t === tab ? 'on' : ''}" data-a="local" data-k="tab" data-v="${t}">${names[t]}</button>`).join('')}</div></div>
      ${body}
    </div>
    ${klcNext && live ? `<button class="taptap-fab" ${go('taptap')} aria-label="Open Tap-Tap: raise the stadium volume"><span class="ring">${icon('tap', 26)}</span><span>Tap-Tap<small>Make Cheras louder</small></span></button>` : ''}`;
  },
};
function overview(m, klcNext) {
  if (!klcNext) {
    const notes = [];
    if (m.note) notes.push(m.note);
    if (m.src) notes.push(`<a href="${m.src}" target="_blank" rel="noopener" style="color:var(--tint-text);font-weight:800">Match report ↗</a>`);
    return `${m.status === 'FT' ? `<div class="card"><h4>Result</h4><p>${C(m.home).name} ${m.hs}–${m.as} ${C(m.away).name}, ${fmtDate(m.date, { day: 'numeric', month: 'long', year: 'numeric' })}.</p>${notes.length ? `<ul>${notes.map((n) => `<li>${n}</li>`).join('')}</ul>` : ''}</div>`
      : `<div class="card"><h4>Kick-off ${m.time || 'TBC'}</h4><p>${fmtDate(m.date, { weekday: 'long', day: 'numeric', month: 'long' })}, local time.</p></div>`}
      <div class="card"><h4>From the feed</h4><p style="color:var(--text-3)">${isKlc(m) ? 'Detailed stats and lineups for this match aren’t in the public feed.' : 'This feed carries fixtures and results. Lineups and stats appear once a live provider is connected.'}</p></div>`;
  }
  const st = S.matchState, pred = S.predictions.next;
  if (st === 'pre') {
    return `<div class="card ai"><h4><span class="ih">${icon('sparkle')}AI preview</span>${stk('Before', 'sm', 3)}</h4>
      <p>Paulo Josué has 3 of City’s 4 league goals this season, including the 92nd-minute winner the last time these sides met.</p>
      <ul><li>Last three: W 1–0 v DPMM, W 3–1 at Kelantan RW, D 0–0 v Perak (Cup)</li><li>City conceded 9 in the defeats to Kuching City and Selangor, so defensive shape is the question</li><li>DPMM have 6 points from 4 league games</li></ul>
      <p class="foot" style="padding:12px 0 0">Generated from the real results feed.</p></div>
      <div class="card"><h4>Last meeting</h4>${mrow(getMatch('klc-dpm')).replace('class="mrow klc"', 'class="mrow" style="padding:12px 0 0"')}</div>
      <div class="card"><h4>Your predictions ${stk('+60 XP', 'red sm', 3)}</h4>
        <p style="color:var(--text-3);font-size:14px">${pred ? 'Locked in. Points land at full time.' : 'Call the result, the first team to score, and whether both teams score.'}</p>
        <button class="btn ${pred ? 'secondary' : 'primary'} block" style="margin-top:14px" data-a="sheet" data-s="predict" data-p="${P({ id: 'next' })}">${pred ? 'Edit predictions' : 'Make predictions'}</button></div>`;
  }
  if (st === 'live') {
    const mom = [1, 2, 1, -1, -2, -1, 1, 2, 3, 2, 4, 3, 1, -1, -2, 1, 2, 3, 4, 3];
    return `<div class="card ai"><h4><span class="ih">${icon('sparkle')}AI live</span>${sim()}</h4>
      <p>City’s press is working: 5 turnovers in DPMM’s half since the break. Momentum is with the home side.</p>
      <div class="momentum" role="img" aria-label="Momentum chart: KL City on top">${mom.map((v) => `<span><b class="${v > 0 ? 'up' : 'dn'}" style="height:${Math.abs(v) * 7 + 2}px"></b></span>`).join('')}</div>
      <div class="momentum-axis"><span>0'</span><span>45'</span><span>${S.live.min}'</span></div></div>
      <div class="card"><h4>Win probability ${sim()}</h4><div class="probbar"><i style="width:68%;background:var(--grad-red)"></i><i style="width:20%;background:var(--g-500)"></i><i style="width:12%;background:var(--text-2)"></i></div>
      <div class="problg"><span>KLC 68%</span><span>Draw 20%</span><span>DPM 12%</span></div></div>`;
  }
  return `<div class="card ai"><h4><span class="ih">${icon('sparkle')}AI recap</span>${sim()}</h4><p>Josué’s fourth of the season and a late Ofosu winner send City through.</p>
      <ul><li>Player of the match: Paulo Josué</li><li>City finished with 61% possession</li></ul></div>
    <button class="card" style="display:flex;gap:14px;align-items:center;width:calc(100% - 32px);text-align:left" ${go('vr', { id: 'next' })}>
      <span style="width:52px;height:52px;border-radius:16px;background:var(--grad-red);color:#fff;display:grid;place-items:center;transform:rotate(-5deg);flex:none">${icon('vr', 28)}</span>
      <span style="flex:1"><h4>VR replays</h4><span style="font:600 13.5px/1.35 var(--font);color:var(--text-3)">Relive the goals in 360°, from the pitch or your seat</span></span>${icon('chevR', 20)}</button>`;
}
function lineups(klcNext) {
  if (!klcNext) return `<div class="empty"><span class="big">No lineups</span><p>Lineups for this match aren’t in the public feed.</p></div>`;
  const lines = `<svg class="lines" viewBox="0 0 68 64" preserveAspectRatio="none" fill="none" stroke="var(--pitch-line)" stroke-width=".4"><rect x="3" y="3" width="62" height="58" rx="1"/><circle cx="34" cy="3" r="8"/><rect x="17" y="47" width="34" height="14"/><rect x="25" y="56" width="18" height="5"/></svg>`;
  return `<div style="display:flex;justify-content:space-between;align-items:center;padding:14px 16px 8px"><b style="font:italic 900 16px/1 var(--font);text-transform:uppercase">KL City · 4-4-2</b>${stk('Predicted', 'sm', 3)}</div>
    <div class="pitch">${lines}${XI.map(([n, x, y]) => { const pl = squad.find((s) => s.n === n); return `<button class="pp" style="left:${x}%;top:${y}%" ${go('player', { n })}><i>${n}</i><span>${pl.short}</span></button>`; }).join('')}</div>
    <div class="list-h">Bench options</div>
    <div class="list">${[13, 11, 20, 37, 17].map((n) => { const s = squad.find((x) => x.n === n); return `<button class="row" ${go('player', { n })}><span class="ri red" style="font:italic 900 14px/1 var(--font)">${n}</span><span class="rt"><b>${s.name}</b><span>${posName[s.pos]}${s.note ? ` · ${s.note}` : ''}</span></span>${icon('chevR', 18, 'chev')}</button>`; }).join('')}</div>
    <div class="list-h">Managers</div>
    <div class="list"><div class="row"><span class="ri red">${icon('whistle', 18)}</span><span class="rt"><b>Dollah Salleh</b><span>KL City</span></span></div>
      <div class="row"><span class="ri">${icon('whistle', 18)}</span><span class="rt"><b>Jamie McAllister</b><span>DPMM</span></span></div></div>
    <p class="foot">Predicted XI from the registered squad (Wikipedia, 12 Sep). DPMM’s lineup is published an hour before kick-off.</p>`;
}
function timeline(m, evs) {
  if (m.status === 'NS') return `<div class="empty"><span class="big">Not started</span><p>Goals, cards, subs and VAR checks appear here live.</p><button class="btn secondary" ${go('notif', { seg: 'matches' })}>${icon('bell')}Set match alerts</button></div>`;
  if (!evs.length) return `<div class="empty"><span class="big">${m.hs}–${m.as}</span><p>${m.note || 'Minute-by-minute events for this match aren’t in the public feed.'}</p></div>`;
  const ico = (e) => e.type === 'goal' ? icon('ball') : e.type === 'yellow' ? '<span class="ycard"></span>' : e.type === 'red' ? '<span class="rcard"></span>' : e.type === 'var' ? '<span class="varb">VAR</span>' : icon('swap');
  const sub = (e) => e.type === 'goal' ? (e.assist ? `Assist: ${e.assist}` : 'Goal') : e.type === 'sub' ? `Off: ${e.out}` : e.type === 'var' ? 'VAR check' : e.type === 'red' ? 'Red card' : 'Yellow card';
  const row = (e) => {
    const d = `<div class="d ${e.side === 'home' ? 'l' : 'r'}">${e.side === 'home' ? `<div><b>${e.who}</b><span>${sub(e)}</span></div><span class="ei">${ico(e)}</span>` : `<span class="ei">${ico(e)}</span><div><b>${e.who}</b><span>${sub(e)}</span></div>`}</div>`;
    return `<div class="ev ${e.type}">${e.side === 'home' ? d : '<div></div>'}<span class="m">${e.label || e.min + "'"}</span>${e.side === 'away' ? d : '<div></div>'}</div>`;
  };
  return `<div class="timeline"><div class="ev-sep">${stk(m.status === 'FT' ? 'Full time' : `Live · ${m.min}'`, m.status === 'FT' ? 'ink' : 'red live', -2)}</div>
    ${[...evs].sort((a, b) => b.min - a.min).map(row).join('')}<div class="ev-sep">${stk('Kick-off', '', 2)}</div></div>${m.sim ? '<p class="foot" style="text-align:center">Simulated events for the prototype.</p>' : ''}`;
}
function stats(m, klcNext) {
  if (!klcNext || m.status === 'NS') return `<div class="empty"><span class="big">No stats yet</span><p>${klcNext ? 'Live stats switch on at kick-off.' : 'Possession, shots and other stats for this match aren’t in the public feed.'}</p></div>`;
  const rows = S.matchState === 'post' ? [['Possession', 61, 39, '%'], ['Shots', 16, 8], ['On target', 7, 3], ['Corners', 6, 2], ['Fouls', 11, 13]] : [['Possession', 58, 42, '%'], ['Shots', 9, 5], ['On target', 4, 1], ['Corners', 4, 2], ['Fouls', 7, 9]];
  return `<div style="padding:14px 16px 0;display:flex;justify-content:space-between;align-items:center">${stk('KL City', 'red sm', -3)}${sim()}${stk('DPMM', 'sm', 3)}</div>${rows.map(([k, h, a, u = '']) => { const t = h + a || 1; return `<div class="sbar"><div class="sl"><b>${h}${u}</b><span>${k}</span><b>${a}${u}</b></div><div class="bars"><i><b style="width:${(h / t) * 100}%"></b></i><i><b style="width:${(a / t) * 100}%"></b></i></div></div>`; }).join('')}`;
}
function tablesTab(m) {
  const lid = m.comp === 'mc' ? 'msl' : m.comp, rows = tableFor(lid);
  if (!rows.length) return `<div class="empty"><span class="big">No table</span><p>This competition has no league table.</p></div>`;
  return `${m.comp === 'mc' ? '<p class="foot">Cup tie: showing the Liga Super table.</p>' : ''}<div style="padding-top:10px">${tableBlock(rows, true, [m.home, m.away])}</div>`;
}

/* =========================================================== TAP-TAP */
SCREENS.taptap = {
  hideTabs: true,
  render() {
    const g = nextGame();
    return `<div class="tt">
      <div class="tt-top"><div class="nb-row"><div class="nb-l"><button class="round" data-a="back" aria-label="Close Tap-Tap">${icon('close')}</button></div><div class="nb-title">Tap-Tap</div><div class="nb-r">${stk('Live', 'red live sm', 3)}</div></div></div>
      <div class="sb">${crest('klc', 30)}<b>${g.hs ?? 1}–${g.as ?? 0}</b>${crest('dpm', 30)}</div>
      <div class="min">${stk(`<span data-tt-min>${S.live.min}'</span> · Kuala Lumpur Stadium`, 'ink sm', -2)}</div>
      <div class="fans"><b data-tt-fans>18,406</b><span>fans tapping now</span></div>
      <div class="meter" aria-hidden="true">${'<i></i>'.repeat(20)}</div>
      <div class="db" aria-live="polite">Stadium speakers <b data-tt-db>81 dB</b></div>
      <div class="tapzone"><span class="stk red combo" data-tt-combo hidden>x<b>1</b> combo</span>
        <button class="tapbtn" data-tt-btn aria-label="Tap to raise the stadium volume">Tap<br>Tap<small>KEEP GOING</small></button>
        <div class="mine">Your taps: <b data-tt-mine>${S.live.taps}</b> · ${sim('Simulated feed')}</div></div>
    </div>`;
  },
};

/* =========================================================== VR */
SCREENS.vr = {
  hideTabs: true,
  render(p, L) {
    const pov = L.pov || '360';
    const img = pov === 'seat' ? 'assets/img/tifo-fans.webp' : pov === 'pitch' ? 'assets/img/celebration.webp' : 'assets/img/stadium-night.webp';
    const clips = [["38'", 'Josué opens the scoring', 'assets/img/celebration.webp', '0:42'], ["74'", 'DPMM pull one back', 'assets/img/stadium-night.webp', '0:38'], ["88'", 'Ofosu wins it late', 'assets/img/tifo-fans.webp', '0:51']];
    return `${nav({ title: 'VR replays', large: true, sub: 'KL City 2–1 DPMM · simulated' })}<div class="scroll">${pageH('VR replays', 'KL City 2–1 DPMM · simulated full time')}
      <div class="vr360" data-vr style="background-image:url(${img})" role="img" aria-label="360 degree preview. Drag to look around."><span class="hint stk ink sm">${icon('rotate')}Drag to look around</span></div>
      <div class="pov" role="radiogroup">${[['360', '360°', 'rotate'], ['pitch', 'On-pitch', 'pitch'], ['seat', 'My seat', 'seat']].map(([k, l, ic]) => `<button role="radio" aria-checked="${pov === k}" class="${pov === k ? 'on' : ''}" data-a="local" data-k="pov" data-v="${k}">${icon(ic)}${l}</button>`).join('')}</div>
      <div class="sec">${secH('Highlights')}${clips.map(([min, t, im, len]) => `<button class="clip" data-a="sheet" data-s="vrlaunch" data-p="${P({ t })}"><span class="th" style="background-image:url(${im})">${icon('play')}</span><span><b>${min} · ${t}</b><span>${len}</span></span></button>`).join('')}</div>
      <div style="padding:20px 16px 0"><button class="btn primary block" data-a="sheet" data-s="vrlaunch" data-p="${P({ t: 'Full match' })}">${icon('vr')}Launch in headset</button></div></div>`;
  },
};

/* Calendar for Fixtures — "season wall". A red team header owns the month (big month name, prev/next,
   month record); the grid floats over it; home games are solid red crest tiles, away games ink.
   Below: the month's next match as a spotlight, then every fixture of the month. "All teams" = matchday dots. */
SCREENS.datepick = {
  hideTabs: true,
  render(p, L) {
    const t = today(), sel = p.sel || t, team = L.team === undefined ? 'klc' : L.team === 'all' ? '' : L.team;
    const pool = fixturePool();
    const scope = team ? pool.filter((m) => m.home === team || m.away === team) : pool.filter((m) => !p.lf || m.comp === p.lf);
    const per = {}; scope.forEach((m) => (per[m.date] = per[m.date] || []).push(m));
    const allDates = pool.map((m) => m.date).sort(), lo = allDates[0].slice(0, 7), hi = allDates[allDates.length - 1].slice(0, 7);
    const ym = L.ym || (team ? (Object.keys(per).sort().find((d) => d >= t) || Object.keys(per).sort().pop() || sel) : sel).slice(0, 7);
    const yy = +ym.slice(0, 4), mm = +ym.slice(5, 7) - 1, monthName = new Date(yy, mm, 1).toLocaleDateString('en-GB', { month: 'long' });
    const shift = (n) => { const d = new Date(yy, mm + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
    const prev = shift(-1), next = shift(1), iso = (d) => `${ym}-${String(d).padStart(2, '0')}`;
    const lead = (new Date(yy, mm, 1).getDay() + 6) % 7, n = new Date(yy, mm + 1, 0).getDate();
    const cells = [...Array(lead).fill(0), ...Array.from({ length: n }, (_, i) => i + 1)];
    while (cells.length % 7) cells.push(0);
    const inMonth = Object.keys(per).filter((d) => d.startsWith(ym)).sort();
    const games = inMonth.flatMap((d) => per[d]);
    const offSeason = !games.length && (mm === 5 || mm === 6);
    // month record for the team
    const rec = { W: 0, D: 0, L: 0 }, home = team ? games.filter((m) => m.home === team).length : 0;
    if (team) games.forEach((m) => { const r = resultFor(m, team); if (r) rec[r]++; });
    const played = rec.W + rec.D + rec.L;
    const opp = (m) => (m.home === team ? m.away : m.home);
    const cell = (d) => {
      if (!d) return '<span class="c2 blank"></span>';
      const k = iso(d), g = per[k], cls = `${k === t ? 'today' : ''} ${k === sel && !team ? 'on' : ''}`;
      const day = fmtDate(k, { weekday: 'long', day: 'numeric', month: 'long' });
      if (team && g) {
        const m = g[0], h = m.home === team, o = opp(m), r = resultFor(m, team);
        return `<button class="c2 fx2 ${h ? 'h' : 'a'} ${r ? 'played' : ''} ${cls}" ${go('match', { id: m.id })} aria-label="Open match. ${day}: ${h ? 'home to' : 'away at'} ${C(o).name}${r ? `, ${{ W: 'won', D: 'drew', L: 'lost' }[r]} ${h ? m.hs : m.as}–${h ? m.as : m.hs}` : `, ${m.time || 'time TBC'}`}">
          <span class="dn">${d}</span><span class="cr">${badge(o, 24)}</span><span class="ha">${h ? 'H' : 'A'}</span>${r ? `<span class="rs r${r}">${r}</span>` : ''}</button>`;
      }
      return `<button class="c2 ${g ? 'has' : ''} ${g?.some(isKlc) ? 'klc' : ''} ${cls}" data-a="pickdate" data-v="${k}" aria-label="${day}${g ? `, ${g.length} ${g.length === 1 ? 'match' : 'matches'}` : ', no matches'}">
        <b>${d}</b>${g ? `<i>${'<em></em>'.repeat(Math.min(3, g.length))}</i>` : ''}</button>`;
    };
    const upNext = team ? games.find((m) => m.status !== 'FT' && m.date >= t) : null;
    const days = (d) => Math.round((new Date(d + 'T12:00:00') - new Date(t + 'T12:00:00')) / 864e5);
    const row = (m) => {
      const h = m.home === team, o = opp(m), r = resultFor(m, team);
      return `<button class="crow ${h ? 'h' : 'a'}" ${go('match', { id: m.id })}>
        <span class="cw"><small>${fmtDate(m.date, { weekday: 'short' })}</small><b>${fmtDate(m.date, { day: 'numeric' })}</b></span>
        <span class="cr">${badge(o, 26)}</span>
        <span class="rt"><b>${h ? 'vs' : 'at'} ${C(o).name}</b><span>${leagues[m.comp]?.name || ''}${m.sample ? ' · sample' : ''}</span></span>
        ${r ? `<span class="sc"><b>${h ? m.hs : m.as}–${h ? m.as : m.hs}</b><i class="r${r}">${r}</i></span>` : `<span class="sc k"><b>${m.time || 'TBC'}</b><i class="${h ? 'hh' : 'aa'}">${h ? 'H' : 'A'}</i></span>`}</button>`;
    };
    const stats = team
      ? [[games.length, games.length === 1 ? 'Match' : 'Matches'], [home, 'Home'], [games.length - home, 'Away'], [played ? `${rec.W}-${rec.D}-${rec.L}` : '–', 'W-D-L']]
      : [[games.length, 'Matches'], [inMonth.length, 'Matchdays'], [new Set(games.map((m) => m.comp)).size, 'Leagues']];
    return `${nav({ clear: true, title: 'Calendar', sub: `${team ? C(team).name : 'All teams'} · ${monthName} ${yy}` })}<div class="scroll">
      <section class="calhero ${L.dir || ''}">
        ${team ? `<img class="wm" src="${C(team).badge || KLC_BADGE}" alt="">` : `<span class="wm ico">${icon('matches', 220)}</span>`}
        <button class="ch-team" data-a="sheet" data-s="teampick" data-p="${P({ team: team || 'all' })}" aria-label="Showing ${team ? C(team).name : 'all teams'}. Change team">
          <span class="disc ${team ? '' : 'all'}">${team ? badge(team, 32) : icon('matches', 20)}</span>
          <span class="rt"><small>Fixture calendar</small><b>${team ? C(team).name : 'All teams'}</b></span>
          <span class="chg">Change${icon('chevD', 15)}</span></button>
        <div class="ch-month">
          <button class="round" data-a="calmonth" data-v="${prev}" data-dir="back" aria-label="Previous month" ${prev < lo ? 'disabled' : ''}>${icon('chevL')}</button>
          <div class="mo"><b>${monthName}</b><span>${yy}${offSeason ? ' · off-season' : ''}</span></div>
          <button class="round" data-a="calmonth" data-v="${next}" data-dir="fwd" aria-label="Next month" ${next > hi ? 'disabled' : ''}>${icon('chevR')}</button>
        </div>
        <div class="ch-stats">${stats.map(([v, l]) => `<span><b>${v}</b><small>${l}</small></span>`).join('')}</div>
      </section>
      <section class="calwall ${team ? 'team' : ''} ${L.dir || ''}">
        <div class="cgrid">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((w, i) => `<span class="dow ${i > 4 ? 'we' : ''}">${w}</span>`).join('')}${cells.map(cell).join('')}</div>
        <div class="ckey">${team ? '<span><i class="kh">H</i>Home</span><span><i class="ka">A</i>Away</span><span><i class="kw">W</i><i class="kd">D</i><i class="kl">L</i>Result</span>' : '<span><i class="dot"></i>Matchday</span><span><i class="dot k"></i>KL City plays</span><span><i class="tdy"></i>Today</span>'}</div>
      </section>
      ${upNext ? `<button class="cnext" ${go('match', { id: upNext.id })}>
          <span class="cn-top">${stk(days(upNext.date) === 0 ? 'Today' : days(upNext.date) === 1 ? 'Tomorrow' : `In ${days(upNext.date)} days`, 'red', -4)}<span>${leagues[upNext.comp]?.name || ''}${upNext.sample ? ' · sample' : ''}</span></span>
          <span class="cn-vs"><span class="t">${badge(upNext.home, 46)}<b>${C(upNext.home).short}</b></span><span class="k"><b>${upNext.time || 'TBC'}</b><small>${fmtDate(upNext.date, { weekday: 'short', day: 'numeric', month: 'short' })}</small></span><span class="t">${badge(upNext.away, 46)}<b>${C(upNext.away).short}</b></span></span>
          <span class="cn-go">Match centre${icon('chevR', 16)}</span></button>` : ''}
      ${team ? `<div class="sec">${secH(`${monthName}`, `${C(team).name} · ${games.length ? `${games.length} ${games.length === 1 ? 'fixture' : 'fixtures'}` : 'no fixtures'}`)}
        ${games.length ? `<div class="crows">${games.map(row).join('')}</div>` : `<div class="empty" style="padding:20px 30px"><span class="big">${offSeason ? 'Off-season' : 'Free month'}</span><p>${offSeason ? 'No league football in June and July.' : `No ${C(team).name} matches this month.`}</p></div>`}</div>` : ''}
      <p class="foot" style="margin-top:16px">${team ? 'Tap a crest to open the match, or any other day for its fixtures.' : 'Tap a day to see its fixtures.'} Real results and fixtures cover 22 Aug to 18 Oct 2026; every other date shows labelled sample fixtures.</p></div>`;
  },
};

/* =========================================================== FAVORITES */
// Every fixture we hold for a club (KL City's own feed + the global feed), oldest first.
const clubGames = (id) => [...allKlc(), ...globalMatches].filter((m) => m.home === id || m.away === id).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
const daysTo = (iso) => Math.round((new Date(iso + 'T12:00:00') - new Date(today() + 'T12:00:00')) / 864e5);
const whenTag = (m) => { if (m.status === 'LIVE') return `● Live ${m.min}'`; const d = daysTo(m.date); return d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : `In ${d} days`; };
const ordS = (n) => `${n}<sup>${ord(n).slice(String(n).length)}</sup>`;
const dateStub = (iso) => `<span class="fstub"><small>${fmtDate(iso, { weekday: 'short' })}</small><b>${fmtDate(iso, { day: 'numeric' })}</b><small>${fmtDate(iso, { month: 'short' })}</small></span>`;
const vsOf = (m, id) => (m.home === id ? `v ${C(m.away).short}` : `@ ${C(m.home).short}`);

SCREENS.favorites = {
  render(p, L) {
    const seg = L.seg || 'teams';
    if (S.guest) return `${nav({ bare: true, title: 'Favorites', sub: `${S.follow.size} teams · ${S.followPlayers.size} players`, right: `<button class="round" data-a="searchtop" aria-label="Search">${icon('search')}</button>` })}<div class="scroll">${pageH('Favorites')}
      <div class="fguest"><div class="slots" aria-hidden="true"><span>${badge('klc', 40)}</span><span>${icon('plus', 22)}</span><span>${icon('plus', 22)}</span></div>
        <h3>Build your crew</h3><p>Follow clubs and players, star matches and get alerts the moment something happens.</p><button class="btn primary block" data-a="gate">Log in or sign up</button></div></div>`;
    const q = normq((L.q || '').trim());
    const PH = { teams: 'Search your teams', matches: 'Search your matches', players: 'Search your players' };
    const upcoming = [...S.follow].flatMap((id) => clubGames(id)).filter((m, i, a) => m.status !== 'FT' && m.date >= today() && a.findIndex((x) => x.id === m.id) === i)
      .sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
    const empty = (t) => `<div class="empty"><span class="big">No match</span><p>${t}</p><button class="btn secondary" data-a="local" data-k="q" data-v="">Clear search</button></div>`;
    const bell = (id) => `<button class="round fbell ${notifOn('team.' + id) ? 'tint' : ''}" ${go('notif', { seg: 'teams' })} aria-label="${C(id).name} alerts ${notifOn('team.' + id) ? 'on' : 'off'}">${icon(notifOn('team.' + id) ? 'bellFill' : 'bell', 20)}</button>`;

    // A followed club: identity + table position, then its last result and next fixture from the feeds.
    const clubCard = (id) => {
      const c = C(id), row = tableFor(c.league).find((r) => r.club === id), gs = clubGames(id);
      const last = gs.filter((m) => m.status === 'FT').pop(), next = gs.find((m) => m.status !== 'FT' && m.date >= today());
      const r = last && resultFor(last, id), mine = last && (last.home === id ? [last.hs, last.as] : [last.as, last.hs]);
      return `<div class="fclub">
        <button class="fc-main" ${go('club', { id })}><span class="disc">${badge(id, 34)}</span><span class="rt"><b>${c.name}</b><span>${leagues[c.league]?.name || ''}</span></span>
          ${row ? `<span class="fpos"><b>${ordS(row.pos)}</b><span>${row.pts} pts</span></span>` : ''}</button>
        <div class="fc-foot">
          ${last ? `<button class="fcell" ${go('match', { id: last.id })}><span class="lbl">Last</span><span class="stk sm flat ${r}">${r}</span><b>${mine[0]}–${mine[1]}</b><span class="o">${vsOf(last, id)}</span></button>` : '<span class="fcell gap"><span class="lbl">Last</span>Not in feed</span>'}
          ${next ? `<button class="fcell" ${go('match', { id: next.id })}><span class="lbl">Next</span><b>${fmtDate(next.date, { weekday: 'short', day: 'numeric' })}</b><span class="o">${vsOf(next, id)}</span></button>` : '<span class="fcell gap"><span class="lbl">Next</span>Not in feed</span>'}
          ${bell(id)}</div></div>`;
    };
    const discoverTeam = (c) => `<div class="row" style="--inset:66px"><button style="display:flex;gap:14px;align-items:center;flex:1;min-width:0;text-align:left;min-height:48px" ${go('club', { id: c.id })}>${badge(c.id, 38)}<span class="rt"><b>${c.name}</b><span>${leagues[c.league]?.name || ''}</span></span></button>
      <button class="btn sm primary" data-a="follow" data-club="${c.id}">${icon('plus')}Follow</button></div>`;

    // Starred match as a ticket stub.
    const ticket = (m) => {
      const live = m.status === 'LIVE', played = m.status === 'FT' || live, venue = m.venue || C(m.home).stadium;
      const line = (id, s, w) => `<span class="ftl ${played && !w ? 'dim' : ''}">${badge(id, 22)}<span>${C(id).name}</span>${played ? `<b>${s}</b>` : ''}</span>`;
      return `<div class="ftix ${isKlc(m) ? 'klc' : ''} ${live ? 'live' : ''}">
        <button class="ft-main" ${go('match', { id: m.id })} aria-label="${C(m.home).name} ${played ? m.hs + ' ' + m.as : 'versus'} ${C(m.away).name}, ${fmtDate(m.date)}">${dateStub(m.date)}
          <span class="ft-body"><span class="ft-comp">${leagues[m.comp]?.name || ''}${venue ? ` · ${venue}` : ''}</span>
            ${line(m.home, m.hs, m.hs >= m.as)}${line(m.away, m.as, m.as >= m.hs)}
            <span class="ft-k">${played ? (live ? `<i class="lv">● ${m.min}'</i>` : m.sim ? 'Full time · sim' : 'Full time') : `${m.time || 'TBC'} · ${whenTag(m)}`}</span></span></button>
        <button class="ft-star" data-a="watch" data-m="${m.id}" aria-pressed="true" aria-label="Remove from My Matches">${icon('starFill', 20)}</button></div>`;
    };

    let body = '';
    if (seg === 'teams') {
      const mine = [...S.follow].filter((id) => !q || hit(q, C(id).name, C(id).short, leagues[C(id).league]?.name));
      const more = q ? Object.values(clubs).filter((c) => !S.follow.has(c.id) && hit(q, c.name, c.short)).slice(0, 8) : [];
      if (q) body = `${mine.length ? `<div class="list-h">Following</div><div class="fclubs">${mine.map(clubCard).join('')}</div>` : ''}
           ${more.length ? `<div class="list-h">Follow more</div><div class="list">${more.map(discoverTeam).join('')}</div>` : ''}
           ${!mine.length && !more.length ? empty(`No clubs match “${esc(L.q.trim())}”.`) : ''}`;
      else {
        const home = S.follow.has('klc'), row = tableFor('msl').find((r) => r.club === 'klc'), ng = nextGame();
        const homeCard = home ? `<div class="fhome">
          <img class="wm" src="${KLC_BADGE}" alt="">
          <button class="fh-main" ${go('club', { id: 'klc' })}><span class="tagrow">${stk(`${icon('crown')}Home club`, '', -4)}</span><h3>KL City</h3>
            ${row ? `<span class="fh-stats"><span><b>${ordS(row.pos)}</b><small>Liga Super</small></span><span><b>${row.pts}</b><small>Points</small></span><span><b>${row.w}-${row.d}-${row.l}</b><small>W-D-L</small></span></span>` : ''}</button>
          <button class="fh-next" ${go('match', { id: 'next' })}>${dateStub(ng.date)}<span class="rt"><b>${ng.home === 'klc' ? 'vs' : 'at'} ${C(ng.home === 'klc' ? ng.away : ng.home).name}</b><span>${leagues[ng.comp]?.name} · ${ng.time}</span></span>${stk(whenTag(ng), 'ink sm', 3)}</button>
          ${bell('klc')}</div>` : '';
        const others = mine.filter((id) => id !== 'klc');
        body = `${homeCard}
          ${upcoming.length ? `<div class="sec">${secH('Up next', 'Across your clubs')}<div class="hscroll fnext">${upcoming.slice(0, 8).map((m) => `<button class="fx ${isKlc(m) ? 'klc' : ''}" ${go('match', { id: m.id })} aria-label="${C(m.home).name} versus ${C(m.away).name}, ${fmtDate(m.date)} ${m.time || ''}">
              <span class="fx-d"><b>${fmtDate(m.date, { weekday: 'short' })}</b> ${fmtDate(m.date, { day: 'numeric', month: 'short' })}${S.watch.has(m.id) ? icon('starFill', 14) : ''}</span>
              <span class="fx-c">${badge(m.home, 34)}${badge(m.away, 34)}</span><span class="fx-t">${C(m.home).short} <i>v</i> ${C(m.away).short}</span><span class="fx-k">${m.time || 'TBC'} · ${leagues[m.comp]?.short || ''}</span></button>`).join('')}</div></div>` : ''}
          <div class="sec">${secH('Following', `${others.length} ${others.length === 1 ? 'club' : 'clubs'}`)}<div class="fclubs">${others.map(clubCard).join('')}
            <button class="fadd" data-a="push" data-s="search"><span class="ri red">${icon('plus', 18)}</span><span class="rt"><b>Follow a team</b><span>Any club, any league</span></span></button></div></div>`;
      }
    } else if (seg === 'matches') {
      const ms = [...S.watch].map(getMatch).filter((m, i, a) => a.findIndex((x) => x.id === m.id) === i).filter((m) => !q || hit(q, C(m.home).name, C(m.away).name, leagues[m.comp]?.name))
        .sort((a, b) => a.date.localeCompare(b.date));
      const ahead = ms.filter((m) => m.status !== 'FT'), done = ms.filter((m) => m.status === 'FT').reverse();
      const sug = q ? [] : upcoming.filter((m) => !S.watch.has(m.id)).slice(0, 5);
      body = `${ahead.length ? `<div class="list-h">Coming up</div><div class="ftixes">${ahead.map(ticket).join('')}</div>` : ''}
        ${done.length ? `<div class="list-h">Results</div><div class="ftixes">${done.map(ticket).join('')}</div>` : ''}
        ${!ms.length ? (q ? empty(`None of your starred matches involve “${esc(L.q.trim())}”.`) : `<div class="empty"><span class="big">No tickets yet</span><p>Star a match to follow its timeline and get kick-off alerts.</p></div>`) : ''}
        ${sug.length ? `<div class="list-h">From your clubs</div><div class="list">${sug.map((m) => `<div class="row fsug"><button ${go('match', { id: m.id })}><span class="fsd"><b>${fmtDate(m.date, { day: 'numeric' })}</b>${fmtDate(m.date, { month: 'short' })}</span><span class="rt"><b>${C(m.home).name} v ${C(m.away).name}</b><span>${fmtDate(m.date, { weekday: 'short' })} · ${m.time || 'TBC'} · ${leagues[m.comp]?.name || ''}</span></span></button>
            <button class="round" data-a="watch" data-m="${m.id}" aria-pressed="false" aria-label="Star ${C(m.home).name} v ${C(m.away).name}">${icon('star', 20)}</button></div>`).join('')}</div>` : ''}
        ${!q ? `<div style="padding:16px 16px 0"><button class="btn secondary block" data-a="tab" data-t="matches">${icon('matches')}Browse all fixtures</button></div>` : ''}`;
    } else {
      const mine = [...S.followPlayers].map((n) => squad.find((x) => x.n === n)).filter((pl) => !q || hit(q, pl.name, pl.short, posName[pl.pos], '#' + pl.n));
      const more = q ? squad.filter((pl) => !S.followPlayers.has(pl.n) && hit(q, pl.name, pl.short, posName[pl.pos], '#' + pl.n)).slice(0, 8) : [];
      const quick = q ? [] : squad.filter((pl) => !S.followPlayers.has(pl.n)).sort((a, b) => (b.g || 0) - (a.g || 0) || (a.note === 'Captain' ? -1 : 0)).slice(0, 6);
      body = `${mine.length || !q ? `${q ? '<div class="list-h">Following</div>' : ''}<div class="grid2">${mine.map((pl, i) => pcard(pl, i % 2 === 1)).join('')}${!q ? `<button class="fadd-card" ${go('squad')}><span class="ri red">${icon('plus', 22)}</span><b>Add a player</b><span>From the KL City squad</span></button>` : ''}</div>` : ''}
        ${quick.length ? `<div class="sec">${secH('Quick add', 'KL City squad')}<div class="hscroll fquick">${quick.map((pl) => `<div class="fq"><button ${go('player', { n: pl.n })}><span class="n">${pl.n}</span><b>${pl.short}</b><span>${posName[pl.pos]}${pl.g ? ` · ${pl.g}G` : ''}</span></button><button class="fq-add" data-a="followPlayer" data-n="${pl.n}" aria-label="Follow ${pl.name}">${icon('plus', 18)}</button></div>`).join('')}</div></div>` : ''}
        ${more.length ? `<div class="list-h">Follow more</div><div class="list">${more.map((pl) => `<div class="row"><button style="display:flex;gap:12px;align-items:center;flex:1;min-width:0;text-align:left;min-height:48px" ${go('player', { n: pl.n })}><span class="ri red" style="font:italic 900 14px/1 var(--font)">${pl.n}</span><span class="rt"><b>${pl.name}</b><span>KL City · ${posName[pl.pos]}</span></span></button><button class="btn sm primary" data-a="followPlayer" data-n="${pl.n}">${icon('plus')}Follow</button></div>`).join('')}</div>` : ''}
        ${q && !mine.length && !more.length ? empty(`No KL City players match “${esc(L.q.trim())}”.`) : ''}`;
    }
    const nu = upcoming[0];
    const sub = nu ? `Next up · ${C(nu.home).short} v ${C(nu.away).short}, ${fmtDate(nu.date, { weekday: 'short', day: 'numeric', month: 'short' })}` : 'Your clubs, matches and players';
    return `${nav({ bare: true, title: 'Favorites', sub: `${S.follow.size} teams · ${S.followPlayers.size} players`, right: `<button class="round" data-a="searchtop" aria-label="Search">${icon('search')}</button>` })}<div class="scroll">${searchHead('Favorites', sub, L, PH[seg])}
      <div class="fseg" role="tablist">${[['teams', 'My Teams', S.follow.size], ['matches', 'My Matches', S.watch.size], ['players', 'My Players', S.followPlayers.size]].map(([k, l, n]) => `<button role="tab" class="${k === seg ? 'on' : ''}" data-a="local" data-k="seg" data-v="${k}" aria-selected="${k === seg}"><b>${n}</b><span>${l}</span></button>`).join('')}</div>
      ${body}</div>`;
  },
};

/* =========================================================== EDIT PROFILE */
const MY_STATES = ['Kuala Lumpur', 'Selangor', 'Putrajaya', 'Johor', 'Kedah', 'Kelantan', 'Labuan', 'Melaka', 'Negeri Sembilan', 'Pahang', 'Penang', 'Perak', 'Perlis', 'Sabah', 'Sarawak', 'Terengganu', 'Outside Malaysia'];
const AVATARS = [['red', 'Red'], ['ink', 'Ink'], ['stripe', 'Stripes'], ['holo', 'Holo', 'Legend']];
export const HANDLE_RE = /^[a-z0-9._]{3,20}$/;
const shirtArt = (f) => `<span class="pfshirt">${kit({ fill: '#FFFFFF', trim: '#BC1F28', num: f.num, size: 118, label: `Your shirt: ${f.shirt || 'no name'}, number ${f.num}` })}<span class="sn" data-live="shirt">${esc(f.shirt)}</span></span>`;

SCREENS.editprofile = {
  hideTabs: true,
  render(p, L) {
    if (S.guest) return `${nav({ title: 'Edit profile', large: true, sub: 'Guest' })}<div class="scroll">${pageH('Edit profile')}<div class="empty"><span class="big">Guest mode</span><p>Log in to set your name, username and shirt.</p><button class="btn primary" data-a="gate">Log in or sign up</button></div></div>`;
    const f = L.f || (L.f = { name: user.name, handle: user.handle, email: user.email, phone: user.phone || '', state: user.state || 'Kuala Lumpur', since: user.since || '', shirt: user.shirt || user.name.split(' ')[0].toUpperCase(), num: user.num || 7, av: S.avatar || 'red' });
    const legend = curTier().id === 'Legend', badHandle = !HANDLE_RE.test(f.handle);
    const field = (name, label, val, { ic = '', pre = '', type = 'text', ph = '', max = 60, extra = '', hint = '', err = '' } = {}) => `<div class="field pff"><label for="pf-${name}">${label}</label>
      <div class="input ${err ? 'err' : ''}">${ic ? icon(ic) : ''}${pre ? `<span class="pre">${pre}</span>` : ''}<input id="pf-${name}" name="${name}" data-field type="${type}" value="${esc(val)}" placeholder="${ph}" maxlength="${max}" autocomplete="off" ${type === 'text' ? 'autocapitalize="words"' : ''}>${extra}</div>
      <p class="err-msg" ${err ? 'style="display:block"' : ''} data-err="${name}">${err}</p>${hint ? `<p class="pf-hint">${hint}</p>` : ''}</div>`;
    const select = (name, label, opts, val) => `<div class="field pff"><label for="pf-${name}">${label}</label><div class="input sel"><select id="pf-${name}" name="${name}" data-field>${opts.map(([v, l]) => `<option value="${esc(v)}" ${v === val ? 'selected' : ''}>${l}</option>`).join('')}</select>${icon('chevD', 18)}</div></div>`;
    const years = [['', 'Not set'], ...Array.from({ length: 2026 - 1974 + 1 }, (_, i) => String(2026 - i)).map((y) => [y, y])];
    const linked = S.linked || { apple: true, google: false };
    return `${nav({ title: 'Edit profile', sub: `@${user.handle}` })}<div class="scroll">
      <section class="pfcard">
        <div class="pf-l"><span class="pfav av-${f.av}"><span>${initials(f.name || '?')}</span></span>
          <b data-live="name">${esc(f.name || 'Your name')}</b><span class="h">@<span data-live="handle">${esc(f.handle)}</span></span>
          <span class="tags">${stk(curTier().id, 'ink sm', -4)}${f.since ? stk(`Since ${f.since}`, 'sm', 3) : ''}</span></div>
        ${shirtArt(f)}
        <span class="pf-tag">Fan card preview</span></section>

      <div class="list-h">Avatar</div>
      <div class="pfavs" role="radiogroup" aria-label="Avatar style">${AVATARS.map(([k, l, lock]) => { const locked = lock && !legend; return `<button role="radio" aria-checked="${f.av === k}" class="${f.av === k ? 'on' : ''}" data-a="pfset" data-k="av" data-v="${k}" ${locked ? 'disabled' : ''}>
          <span class="pfav sm av-${k}"><span>${initials(f.name || '?')}</span>${locked ? `<i>${icon('lock', 14)}</i>` : ''}</span><span class="l">${l}</span>${locked ? `<span class="lk">${lock} only</span>` : ''}</button>`; }).join('')}</div>

      <div class="list-h">You</div>
      ${field('name', 'Display name', f.name, { ic: 'user', ph: 'Your name', max: 40, hint: 'Shown on your profile and next to your fan-forum comments.' })}
      ${field('handle', 'Username', f.handle, { pre: '@', ph: 'username', max: 20, err: badHandle ? '3–20 characters: lowercase letters, numbers, dots or underscores.' : '' })}
      ${select('state', 'Home state', MY_STATES.map((s) => [s, s]), f.state)}
      ${select('since', 'Supporting KL City since', years, f.since)}

      <div class="list-h">Your shirt</div>
      <div class="pfkit">
        ${field('shirt', 'Name on the back', f.shirt, { ph: 'NAME', max: 12 })}
        <div class="field pff"><label>Number</label><div class="pfnum">
          <button class="round" data-a="pfset" data-k="num" data-v="${Math.max(1, f.num - 1)}" aria-label="Lower number" ${f.num <= 1 ? 'disabled' : ''}>${icon('minus')}</button>
          <b aria-live="polite">${f.num}</b>
          <button class="round" data-a="pfset" data-k="num" data-v="${Math.min(99, f.num + 1)}" aria-label="Higher number" ${f.num >= 99 ? 'disabled' : ''}>${icon('plus')}</button></div></div>
      </div>
      <p class="pf-hint" style="margin:0 20px">Up to 12 letters, number 1–99. Shown on your fan card.</p>

      <div class="list-h">Sign-in & security</div>
      ${field('email', 'Email', f.email, { ic: 'mail', type: 'email', ph: 'you@example.com', max: 80, extra: `<span class="pf-ok">${icon('checkCircle', 16)}Verified</span>` })}
      ${field('phone', 'Phone (optional)', f.phone, { ic: 'phone', type: 'tel', ph: '+60 12-345 6789', max: 20, hint: 'Only used to recover your account.' })}
      <div class="list" style="margin-top:4px">
        <button class="row" data-a="pwreset"><span class="ri">${icon('lock', 18)}</span><span class="rt"><b>Change password</b><span>We’ll email you a secure link</span></span>${icon('chevR', 18, 'chev')}</button>
        ${[['apple', 'Apple'], ['google', 'Google']].map(([k, l]) => `<div class="row"><span class="ri">${icon(k, 18)}</span><span class="rt"><b>${l}</b><span>${linked[k] ? 'Connected for sign-in' : 'Not connected'}</span></span><button class="btn sm ${linked[k] ? 'secondary' : 'primary'}" data-a="link" data-k="${k}">${linked[k] ? 'Disconnect' : 'Connect'}</button></div>`).join('')}</div>

      <div class="list-h">Fan forums</div>
      <div class="list">
        <div class="row"><span class="rt"><b>Show my display name</b><span>Off: comments show @${esc(f.handle)} instead</span></span><button class="switch" role="switch" aria-checked="${notifOn('priv.name')}" aria-label="Show my display name" data-a="switch" data-k="priv.name"></button></div>
        <div class="row"><span class="rt"><b>Show my tier badge</b><span>${curTier().id} sticker beside your comments</span></span><button class="switch" role="switch" aria-checked="${notifOn('priv.tier')}" aria-label="Show my tier badge" data-a="switch" data-k="priv.tier"></button></div></div>
      <p class="foot">Your account details are sample data in this prototype.</p></div>
      <div class="bottombar pfbar"><div class="tot"><span data-dirty>${L.dirty ? 'Unsaved changes' : 'No changes yet'}</span><b>${L.dirty ? 'Ready to save' : 'All saved'}</b></div><button class="btn primary" data-a="saveprofile" data-save ${L.dirty && !badHandle ? '' : 'disabled'}>${icon('check')}Save</button></div>`;
  },
};

/* =========================================================== CLUB HUB */
SCREENS.club = {
  render(p) {
    const c = C(p.id), rows = tableFor(c.league), row = rows.find((r) => r.club === c.id);
    const games = c.id === 'klc' ? allKlc() : globalMatches.filter((m) => m.home === c.id || m.away === c.id);
    const start = Math.max(0, (row?.pos || 1) - 3);
    return `${nav({ clear: true, title: c.name, sub: leagues[c.league]?.name || '', right: followBtn(c.id) })}<div class="scroll">
      <section class="mhero" style="padding-bottom:28px">
        <div class="tagrow">${stk(leagues[c.league]?.name || 'Club', 'ink', -3)}</div>
        <div style="display:grid;place-items:center;margin-top:18px"><span style="width:104px;height:104px;border-radius:50%;background:#fff;display:grid;place-items:center;box-shadow:0 8px 0 rgba(0,0,0,.2)">${badge(c.id, 78)}</span></div>
        <h1 style="font:italic 900 38px/1 var(--font);text-transform:uppercase;margin-top:16px">${c.name}</h1>
        ${c.stadium ? `<div class="venue">${icon('pin')}${c.stadium}${c.city ? `, ${c.city}` : ''}</div>` : ''}
      </section>
      ${row ? `<div class="stats3"><div><b>${ord(row.pos)}</b><span>Position</span></div><div><b>${row.pts}</b><span>Points</span></div><div><b>${row.w}-${row.d}-${row.l}</b><span>W-D-L</span></div></div>` : ''}
      <div class="sec">${secH('Fixtures & results')}${games.length ? `<div class="list">${games.slice().reverse().slice(0, 7).map(mrow).join('')}</div>` : '<p class="foot">No fixtures for this club in the data window.</p>'}</div>
      ${c.id === 'klc' ? `<div class="sec">${secH('Squad', '', 'All', go('squad'))}<div class="hscroll">${squad.slice(0, 8).map((s, i) => pcard(s, i % 2 === 1)).join('')}</div></div>` : ''}
      ${rows.length ? `<div class="sec">${secH(leagues[c.league].name, '', 'Full table', go('table', { lid: c.league }))}${tableBlock(rows.slice(start, start + 5), false, [c.id])}</div>` : ''}
    </div>`;
  },
};

SCREENS.squad = {
  render(p, L) {
    const pos = L.pos || 'all', list = squad.filter((x) => pos === 'all' || x.pos === pos);
    return `${nav({ title: 'Squad', large: true, sub: `2026/27 · ${squad.length} players` })}<div class="scroll">${pageH('Squad', `2026/27 · ${squad.length} registered players`)}
      <div class="chips">${[['all', 'All'], ['GK', 'Keepers'], ['DF', 'Defenders'], ['MF', 'Midfield'], ['FW', 'Forwards']].map(([k, l]) => `<button class="chip ${pos === k ? 'on' : ''}" data-a="local" data-k="pos" data-v="${k}">${l}</button>`).join('')}</div>
      <div class="grid2" style="margin-top:6px">${list.map((s, i) => pcard(s, i % 2 === 1)).join('')}</div>
      <p class="foot" style="margin-top:14px">Squad as listed on Wikipedia, 12 Sep 2026.</p></div>`;
  },
};

SCREENS.player = {
  render(p) {
    const pl = squad.find((x) => x.n === +p.n) || squad[0], f = S.followPlayers.has(pl.n);
    const scored = klcGames.filter((g) => (g.events || []).some((e) => e.type === 'goal' && e.who === pl.name));
    return `${nav({ clear: true, title: pl.name, sub: `#${pl.n} · ${posName[pl.pos]}`, right: `<button class="round" data-a="followPlayer" data-n="${pl.n}" aria-pressed="${f}" aria-label="${f ? 'Unfollow' : 'Follow'} ${pl.name}">${icon(f ? 'starFill' : 'star')}</button>` })}<div class="scroll">
      <section class="plhero"><span class="n">${pl.n}</span>${kit({ num: pl.n, size: 130, stripes: true })}
        <div class="info">${stk(posName[pl.pos], 'ink', -3)} ${pl.note === 'Captain' ? stk(`${icon('crown')}Captain`, '', 4) : ''}<h1>${pl.name}</h1><p>KL City · #${pl.n} · ${natName[pl.nat] || pl.nat}</p></div></section>
      <div class="stats3"><div><b>${pl.g}</b><span>League goals</span></div><div><b>#${pl.n}</b><span>Shirt</span></div><div><b>${pl.nat}</b><span>Nation</span></div></div>
      ${pl.note && pl.note !== 'Captain' ? `<div class="guest-banner">${icon('info', 22)}<p>${pl.note}</p></div>` : ''}
      ${scored.length ? `<div class="sec">${secH('Goals this season')}<div class="list">${scored.map(mrow).join('')}</div></div>` : ''}
      <div class="sec">${secH('Next up')}<div class="list">${mrow(nextGame())}</div></div>
      <p class="foot">Appearances and minutes aren’t in the public data yet.</p></div>`;
  },
};

/* League hub: Overview · Matches · Table · Stats · Players for the selected league (all real data) */
const leagueGames = (lid) => {
  const dated = lid === 'msl' || lid === 'mc' ? allKlc().filter((g) => g.comp === lid) : globalMatches.filter((m) => m.comp === lid);
  return dated.slice().sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
};
function leagueStats(lid) {
  const rows = tableFor(lid);
  if (!rows.length) return null;
  const by = (k, dir = -1) => rows.slice().sort((a, b) => dir * (a[k] - b[k]) || (b.pts - a.pts))[0];
  const played = rows.reduce((n, r) => n + r.p, 0) / 2, goals = rows.reduce((n, r) => n + r.gf, 0);
  const results = lid === 'msl' ? mslResults : globalMatches.filter((m) => m.comp === lid && m.status === 'FT');
  const big = results.slice().sort((a, b) => Math.abs(b.hs - b.as) - Math.abs(a.hs - a.as) || (b.hs + b.as) - (a.hs + a.as))[0];
  const most = results.slice().sort((a, b) => (b.hs + b.as) - (a.hs + a.as))[0];
  return { rows, played, goals, gpg: played ? goals / played : 0, attack: by('gf'), defence: rows.filter((r) => r.p).sort((a, b) => a.ga / a.p - b.ga / b.p)[0], wins: by('w'), losses: by('l'), big, most, nres: results.length };
}
// SAMPLE leaderboards for categories the real sources don't publish (deterministic dummy numbers).
function sampleBoard(lid, kind) {
  const pool = [];
  const seen = new Set();
  Object.values(playerStats[lid] || {}).forEach((arr) => Array.isArray(arr) && arr.forEach((x) => { if (!seen.has(x.name)) { seen.add(x.name); pool.push(x); } }));
  if (lid === 'msl') squad.filter((p) => [28, 10, 8, 30, 20, 3].includes(p.n)).forEach((p) => { if (!seen.has(p.name)) { seen.add(p.name); pool.push({ name: p.name, nat: p.nat, club: 'klc', clubName: 'KL City' }); } });
  let seed = [...(lid + kind)].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const top = kind === 'assists' ? 5 : kind === 'yellow' ? 4 : 1;
  const n = kind === 'red' ? 5 : 8;
  const picked = pool.slice().sort(() => rnd() - .5).slice(0, n);
  return picked.map((x, i) => ({ ...x, v: Math.max(1, top - Math.floor(i * (kind === 'red' ? 0 : .6) + rnd() * .9)) })).sort((a, b) => b.v - a.v);
}
SCREENS.table = {
  render(p, L) {
    const lid = L.lid || p.lid || 'msl', tab = L.tab || p.tab || 'overview';
    const lg = leagues[lid], rows = tableFor(lid), st = leagueStats(lid), games = leagueGames(lid);
    const src = lid === 'msl' ? 'Table, results and scorers: Wikipedia (MFL/FAM), as of 13 Sep 2026' : lid === 'mc' ? 'KL City cup fixtures: TheSportsDB' : 'Fixtures and results: openfootball, results to 20 Sep 2026';
    const myId = lid === 'msl' ? 'klc' : [...S.follow].find((id) => C(id).league === lid);
    const myRow = myId && rows.find((r) => r.club === myId);
    const statCard = (label, val, sub, club) => `<div class="lstat">${club ? badge(club, 30) : ''}<span class="lv">${val}</span><b>${label}</b><span>${sub}</span></div>`;
    const resultRow = (r) => `<div class="mrow" style="pointer-events:none"><span class="t ${r.hs > r.as ? 'win' : r.hs < r.as ? 'lose' : ''}">${badge(r.home, 34)}<span>${C(r.home).name}</span></span><span class="mid"><span class="s">${r.hs}–${r.as}</span><small>Full time</small></span><span class="t ${r.as > r.hs ? 'win' : r.as < r.hs ? 'lose' : ''}">${badge(r.away, 34)}<span>${C(r.away).name}</span></span></div>`;
    let body = '';
    if (tab === 'overview') {
      const leader = rows[0];
      const recent = games.filter((m) => m.status === 'FT').slice(-3).reverse(), next = games.filter((m) => m.status === 'NS').slice(0, 3);
      body = `${leader ? `<button class="lleader" ${go('club', { id: leader.club })}><span class="stk ink sm" style="--r:-3deg">${icon('crown')}Top of the table</span>
          <span class="ll-row"><span class="crest">${badge(leader.club, 52)}</span><span class="ll-t"><b>${C(leader.club).name}</b><span>${leader.w}W ${leader.d}D ${leader.l}L · GD ${leader.gf - leader.ga > 0 ? '+' : ''}${leader.gf - leader.ga}</span></span><span class="ll-pts"><b>${leader.pts}</b><span>pts</span></span></span></button>` : ''}
        ${myRow ? `<button class="lmine" ${go('club', { id: myId })}>${badge(myId, 36)}<span class="rt"><b>${C(myId).name}</b><span>${ord(rows.indexOf(myRow) + 1)} · ${myRow.pts} pts · ${myRow.p} played</span></span><span class="stk red sm" style="--r:3deg">${myId === 'klc' ? 'Your club' : 'Following'}</span></button>` : ''}
        ${rows.length ? `<div class="sec">${secH('Top 5', '', 'Full table', `data-a="local" data-k="tab" data-v="table"`)}${tableBlock(rows.slice(0, 5), false, [myId])}</div>` : ''}
        ${lid === 'msl' ? `<div class="sec">${secH('Golden Boot', 'Top scorers', 'All', `data-a="local" data-k="tab" data-v="players"`)}<div class="list">${mslScorers.slice(0, 3).map((x, i) => `<div class="row lsc"><span class="rk">${i + 1}</span>${badge(x.club, 30)}<span class="rt"><b>${x.name}</b><span>${C(x.club).name}</span></span><span class="gl">${x.g}</span></div>`).join('')}</div></div>` : ''}
        ${recent.length ? `<div class="sec">${secH('Latest results', '', 'All', `data-a="local" data-k="tab" data-v="matches"`)}<div class="list">${recent.map(mrow).join('')}</div></div>` : ''}
        ${next.length ? `<div class="sec">${secH('Coming up')}<div class="list">${next.map(mrow).join('')}</div></div>` : ''}
        ${st ? `<div class="sec">${secH('Season in numbers', 'From the league table')}<div class="lstats">
          ${statCard('Goals per game', st.gpg.toFixed(2), `${st.goals} goals in ${Math.round(st.played)} games`)}
          ${statCard('Best attack', st.attack.gf, `${C(st.attack.club).name} · goals scored`, st.attack.club)}
          ${statCard('Best defence', st.defence.ga, `${C(st.defence.club).name} · conceded in ${st.defence.p}`, st.defence.club)}
          ${statCard('Most wins', st.wins.w, C(st.wins.club).name, st.wins.club)}</div>
          ${st.big ? `<div class="list" style="margin-top:12px"><div class="list-h" style="padding:14px 16px 0">Biggest win</div>${resultRow(st.big)}</div>` : ''}</div>` : ''}`;
    } else if (tab === 'matches') {
      const byDay = {}; games.forEach((m) => (byDay[m.date] = byDay[m.date] || []).push(m));
      body = `${Object.keys(byDay).map((d) => `<div class="comp-h"><span class="cb">${fmtDate(d, { day: 'numeric', month: 'short' }).toUpperCase()}</span><b>${fmtDate(d, { weekday: 'long' })}</b><span>${byDay[d].length} match${byDay[d].length > 1 ? 'es' : ''}</span></div><div class="list">${byDay[d].map(mrow).join('')}</div>`).join('')}
        ${lid === 'msl' ? `<div class="list-h">All results so far</div><p class="list-f" style="padding:0 32px 10px">The source lists these ${mslResults.length} results without dates.</p><div class="list">${mslResults.map(resultRow).join('')}</div>` : ''}
        ${!games.length && lid !== 'msl' ? '<div class="empty"><span class="big">No games</span><p>No fixtures in the data window.</p></div>' : ''}`;
    } else if (tab === 'table') {
      body = rows.length ? tableBlock(rows, true, ['klc', ...S.follow]) : `<div class="empty"><span class="big">Knockout</span><p>${lg.name} is a cup competition, so there’s no league table. See the Matches tab for ties and results.</p><button class="btn secondary" data-a="local" data-k="tab" data-v="matches">See matches</button></div>`;
    } else if (tab === 'stats') {
      const ps = playerStats[lid] || {};
      const kinds = [['goals', 'Goals'], ['assists', 'Assists'], ['yellow', 'Yellow cards'], ['red', 'Red cards']];
      const k = L.stat || 'goals', label = kinds.find((x) => x[0] === k)[1];
      const real = ps[k] && ps[k].length ? ps[k] : null, list = real || sampleBoard(lid, k), isSample = !real;
      const rank = (arr, i) => arr.findIndex((y) => y.v === arr[i].v) + 1;
      const ini = (n) => n.split(' ').filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
      const val = (x) => k === 'yellow' ? `<span class="cardv y">${x.v}</span>` : k === 'red' ? `<span class="cardv r">${x.v}</span>` : `<span class="gl">${x.v}</span>`;
      body = `<div class="ul-tabs stabs" role="tablist">${kinds.map(([kk, l]) => `<button role="tab" aria-selected="${kk === k}" class="${kk === k ? 'on' : ''}" data-a="local" data-k="stat" data-v="${kk}">${l}</button>`).join('')}</div>
        ${list && list.length ? `<div class="lb"><div class="lb-h"><span>Player</span>${isSample ? '<span class="sim">Sample data</span>' : ''}<span>${label}</span></div>
          ${list.map((x, i) => `<div class="lbrow ${x.club === 'klc' ? 'mine' : ''} ${rank(list, i) === 1 ? 'top' : ''}"><span class="rk">${rank(list, i)}</span>
            <span class="pav">${ini(x.name)}${x.nat ? `<i>${x.nat}</i>` : ''}</span>
            <span class="who"><b>${x.name}</b><span>${x.club ? badge(x.club, 18) : ''}${x.club ? C(x.club).name : x.clubName}</span></span>${val(x)}</div>`).join('')}</div>
          <p class="list-f">${isSample ? `Dummy ${label.toLowerCase()} for the prototype. Swap in a player-stats feed before launch.` : `${k === 'goals' ? 'Ties share a rank.' : `Players with the most ${label.toLowerCase()} so far.`}${ps.updated ? ` Updated ${ps.updated}.` : ''}`}</p>`
        : `<div class="empty"><span class="big">Not published</span><p>${k === 'assists' ? 'Assist leaderboards aren’t in the season sources this prototype uses. They’ll appear once a player-stats provider is connected.' : `The ${lg.name} season page doesn’t list ${label.toLowerCase()} for players yet.`}</p></div>`}`;
    } else {
      const ps = playerStats[lid] || {}, map = {};
      [['goals', 'goals'], ['assists', 'assists'], ['yellow', 'yellows'], ['red', 'reds']].forEach(([k, lab]) => ((ps[k] && ps[k].length ? ps[k] : sampleBoard(lid, k)) || []).forEach((x) => { const m = (map[x.name] = map[x.name] || { ...x, tags: [] }); m.tags.push(`${x.v} ${x.v === 1 ? lab.replace(/s$/, '') : lab}`); }));
      const players = Object.values(map);
      body = players.length ? `<div class="pgrid">${players.map((x) => `<div class="pmini ${x.club === 'klc' ? 'mine' : ''}">${x.club ? badge(x.club, 28) : ''}<b>${x.name}</b><span>${x.club ? C(x.club).name : x.clubName}${x.nat ? ` · ${x.nat}` : ''}</span><div class="tags">${x.tags.map((t) => `<em>${t}</em>`).join('')}</div></div>`).join('')}</div>
        ${lid === 'msl' ? `<div style="padding:16px"><button class="btn secondary block" ${go('squad')}>${icon('users')}KL City squad</button></div>` : ''}
        <p class="list-f">Players on this league’s leaderboards. Assists and some card counts are sample data.</p>`
        : `<div class="empty"><span class="big">No player data</span></div>`;
    }
    const tabs = [['overview', 'Overview'], ['matches', 'Matches'], ['table', 'Table'], ['stats', 'Stats'], ['players', 'Players']];
    return `${nav({ title: lg.name, large: true, sub: `${lg.country || ''} · 2026/27` })}<div class="scroll">
      <button class="lpick" ${go('leaguepick', { lid })} aria-label="${lg.name}. Change league">
        <span class="lmark">${lg.short}</span>
        <span class="lpick-t"><b class="${lg.name.length > 11 ? 'long' : ''}"><span class="ln">${lg.name}</span>${icon('chevD', 26)}</b><span>${lg.country} · 2026/27 · Tap to change</span></span></button>
      <div class="mtabs ltabs"><div class="pills" role="tablist">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${k === tab}" class="${k === tab ? 'on' : ''}" data-a="local" data-k="tab" data-v="${k}">${l}</button>`).join('')}</div></div>
      <div class="lbody">${body}</div>
      <p class="foot" style="margin-top:20px">${src}.</p></div>`;
  },
};

/* =========================================================== ALL LEAGUES (picker page) */
SCREENS.leaguepick = {
  hideTabs: true,
  render(p, L) {
    const filter = p.mode === 'filter';
    const q = normq((L.q || '').trim()), ids = filter ? ['msl', 'mc', 'epl', 'lal', 'sea', 'bun', 'l1'] : ['msl', 'epl', 'lal', 'sea', 'bun', 'l1'];
    const mine = new Set(['msl', 'mc', ...[...S.follow].map((id) => C(id).league)]);
    const match = (k) => !q || hit(q, leagues[k].name, leagues[k].full, leagues[k].country);
    const nGames = (k) => [...klcGames, ...globalMatches].filter((m) => m.comp === k).length;
    const card = (k) => {
      const rows = tableFor(k), top = rows[0], cur = k === p.lid;
      const myId = k === 'msl' ? 'klc' : [...S.follow].find((id) => C(id).league === k), my = myId && rows.find((r) => r.club === myId);
      return `<button class="lcard ${cur ? 'cur' : ''}" data-a="pickleague" data-v="${k}" aria-pressed="${cur}" aria-label="${leagues[k].name}${cur ? ', current' : ''}">
        <span class="lc-top"><span class="lmark">${leagues[k].short}</span><span class="lc-t"><b>${leagues[k].name}</b><span>${leagues[k].country} · ${filter ? `${nGames(k)} fixtures` : `${rows.length} clubs`}</span></span>
          ${cur ? `<span class="tick">${icon('check', 18)}</span>` : icon('chevR', 20, 'chev')}</span>
        ${top ? `<span class="lc-meta"><span class="lc-cell">${badge(top.club, 26)}<span><em>Leader</em><b>${C(top.club).name}</b></span><i>${top.pts}</i></span>
          ${my ? `<span class="lc-cell mine">${badge(myId, 26)}<span><em>${myId === 'klc' ? 'Your club' : 'Following'}</em><b>${C(myId).name}</b></span><i>${ord(rows.indexOf(my) + 1)}</i></span>` : ''}</span>` : ''}
      </button>`;
    };
    const groups = [['Following', ids.filter((k) => mine.has(k))], ['Malaysia', ids.filter((k) => !mine.has(k) && leagues[k].country === 'Malaysia')], ['Europe', ids.filter((k) => !mine.has(k) && leagues[k].country !== 'Malaysia')]]
      .map(([g, l]) => [g, l.filter(match)]).filter(([, l]) => l.length);
    const allCard = filter && !q ? `<button class="lcard ${p.lid === 'all' ? 'cur' : ''}" data-a="pickleague" data-v="all" aria-pressed="${p.lid === 'all'}"><span class="lc-top"><span class="lmark all">${icon('trophy', 22)}</span><span class="lc-t"><b>All leagues</b><span>Every fixture in the feed</span></span>${p.lid === 'all' ? `<span class="tick">${icon('check', 18)}</span>` : icon('chevR', 20, 'chev')}</span></button>` : '';
    return `${nav({ title: filter ? 'Filter fixtures' : 'All leagues', large: true, sub: `${ids.length} competitions` })}<div class="scroll">
      ${pageH(filter ? 'Filter fixtures' : 'All leagues', filter ? 'Show fixtures from one competition' : `${ids.length} competitions · tap one to open it`)}
      <div class="lsearch" style="padding:0 16px 4px"><label class="search">${icon('search')}<input data-search value="${esc(L.q || '')}" placeholder="Search leagues or countries" aria-label="Search leagues" autocomplete="off">${L.q ? `<button class="clr" data-a="local" data-k="q" data-v="" aria-label="Clear search">${icon('close', 16)}</button>` : ''}</label></div>
      ${allCard ? `<div class="lgroup" style="padding-top:20px">${allCard}</div>` : ''}
      ${groups.length ? groups.map(([g, l]) => `<div class="lgroup"><div class="list-h">${g}<span>${l.length}</span></div>${l.map(card).join('')}</div>`).join('')
        : `<div class="empty"><span class="big">No league</span><p>Nothing matches “${esc(L.q)}”. Try a country like Spain.</p><button class="btn secondary" data-a="local" data-k="q" data-v="">Clear search</button></div>`}
    </div>`;
  },
};

/* =========================================================== SEARCH */
const searchIndex = () => [
  ...Object.values(leagues).map((l) => ({ kind: 'League', id: l.id, label: l.full || l.name, sub: l.country })),
  ...Object.values(clubs).map((c) => ({ kind: 'Club', id: c.id, label: c.name, sub: leagues[c.league]?.name || '' })),
  ...squad.map((p) => ({ kind: 'Player', id: p.n, label: p.name, sub: `KL City · #${p.n}` })),
];
SCREENS.search = {
  hideTabs: true,
  render(p, L) {
    const q = (L.q || '').trim().toLowerCase();
    const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const res = q ? searchIndex().filter((x) => norm(x.label).includes(norm(q)) || norm(x.sub).includes(norm(q))).slice(0, 30) : [];
    const tgt = (x) => x.kind === 'Club' ? go('club', { id: x.id }) : x.kind === 'Player' ? go('player', { n: x.id }) : go('table', { lid: x.id === 'mc' ? 'msl' : x.id });
    const lead = (x) => x.kind === 'Club' ? badge(x.id, 32) : x.kind === 'Player' ? kit({ num: x.id, size: 32 }) : `<span class="ri red" style="font:italic 900 10px/1 var(--font)">${leagues[x.id].short}</span>`;
    return `<header class="navbar"><div class="gh" style="padding-right:6px"><label class="search" style="cursor:text">${icon('search')}<input data-search value="${esc(L.q || '')}" placeholder="Leagues, clubs, players" aria-label="Search" style="flex:1;background:none;border:0;outline:0;font:600 16px/1 var(--font);color:var(--text);min-width:0" autocomplete="off"></label><button class="btn ghost" data-a="back">Cancel</button></div></header>
    <div class="scroll">${!q ? `<div class="list-h" style="padding-left:16px">Trending</div>
      <div class="chips" style="flex-wrap:wrap">${['Liga Super', 'Premier League', 'La Liga', 'Bundesliga', 'Serie A', 'Ligue 1', 'Josue', 'Selangor', 'Johor', 'Barcelona'].map((t) => `<button class="chip" data-a="local" data-k="q" data-v="${t}">${t}</button>`).join('')}</div>`
      : res.length ? ['League', 'Club', 'Player'].map((g) => { const r = res.filter((x) => x.kind === g); return r.length ? `<div class="list-h">${g}s</div><div class="list">${r.map((x) => `<button class="row" style="--inset:62px" ${tgt(x)}>${lead(x)}<span class="rt"><b>${x.label}</b><span>${x.sub}</span></span>${icon('chevR', 18, 'chev')}</button>`).join('')}</div>` : ''; }).join('')
      : `<div class="empty"><span class="big">No match</span><p>Nothing for “${esc(L.q)}”. Try a league, club or player name.</p></div>`}</div>`;
  },
};

SCREENS.fantasy = {
  hideTabs: true,
  render() {
    return `${nav({ title: 'Fantasy', large: true, sub: 'Liga Super · sample' })}<div class="scroll">${pageH('Fantasy', 'Liga Super · placeholder hub')}
      <section class="hype" style="min-height:0;margin-top:8px;padding-bottom:20px"><div class="kicker">${stk('Gameweek 6', 'ink', -4)}${sim('Sample')}</div>
        <div class="big" style="max-width:none"><span class="l0">Your points</span><span class="l1" style="font-size:80px">412</span></div>
        <div class="cta" style="grid-template-columns:1fr"><button class="btn white" data-a="toast" data-msg="Team picker arrives with the Fantasy build">Pick your XI</button></div></section>
      <div class="list-h">Mini-leagues</div>
      <div class="list">${[['City Boys North Stand', '4th of 38'], ['Office League', '1st of 12']].map(([l, r]) => `<div class="row"><span class="ri red">${icon('trophy', 18)}</span><span class="rt"><b>${l}</b><span>${r}</span></span>${icon('chevR', 18, 'chev')}</div>`).join('')}</div>
      <p class="foot">The PRD links Fantasy from the header but doesn’t specify it yet. Numbers here are sample data.</p></div>`;
  },
};

/* =========================================================== PROFILE */
SCREENS.profile = {
  hideTabs: true,
  render() {
    const L = lvl();
    const right = '';
    if (S.guest) return `${nav({ clear: true, title: 'Profile', sub: 'Guest', right })}<div class="scroll">
      <section class="phero"><div class="who"><span class="av">${icon('user', 40)}</span><div><h1>Guest</h1><p>Browsing without an account</p></div></div></section>
      <div class="empty"><span class="big">Join the City Boys</span><p>Log in to earn XP and points, keep a streak and climb from Rookie to Legend.</p><button class="btn primary" data-a="logout">Log in or sign up</button></div>
      <div class="list-h">KLFC store</div>
      <div class="list"><button class="row" ${go('tickets')}><span class="ri red">${icon('ticket', 18)}</span><span class="rt"><b>Buy KLFC tickets</b></span>${icon('chevR', 18, 'chev')}</button><button class="row" ${go('shop')}><span class="ri red">${icon('shirt', 18)}</span><span class="rt"><b>Merchandise shop</b></span>${icon('chevR', 18, 'chev')}</button></div></div>`;
    return `${nav({ clear: true, title: 'Profile', sub: `@${user.handle} · ${curTier().id}`, right })}<div class="scroll">
      <section class="phero">
        <div class="who"><span class="av av-${S.avatar || 'red'}">${initials(user.name)}</span><div><h1>${user.name}</h1><p>@${user.handle}</p><button class="btn glass sm pf-edit" ${go('editprofile')}>${icon('user', 16)}Edit profile</button></div></div>
        <div class="lv"><span class="stk" style="--r:-4deg">LVL ${L.level}</span><span class="bar"><i style="width:${L.pct}%"></i></span><b class="num">${S.xp.toLocaleString()} XP</b></div>
      </section>
      <div class="stats3">
        <button ${go('badges')} aria-label="Points ${S.points}, see badge and rewards"><span class="i">${icon('chevR')}</span><b data-points>${S.points.toLocaleString()}</b><span>Points</span></button>
        <button data-a="favseg" data-v="teams"><b>${S.follow.size}</b><span>Fav teams</span></button>
        <button data-a="favseg" data-v="players"><b>${S.followPlayers.size}</b><span>Fav players</span></button>
      </div>
      <button class="tiercard" ${go('badges')} aria-label="Your badge: ${curTier().id}. Open badge and rewards"><span class="info">${icon('chevR')}</span>
        <span class="tierbadge ${curTier().id} holo">${icon(curTier().id === 'Legend' ? 'trophy' : 'crown')}</span>
        <span><h3>${curTier().id}</h3><p>${nextTier() ? `${toNext().toLocaleString()} pts to ${nextTier().id}` : 'Top tier reached'}</p><span class="bar"><i style="width:${tierPct()}%"></i></span></span></button>
      <div class="stats3" style="grid-template-columns:1fr 1fr">
        <div><b style="color:var(--red-25);display:flex;align-items:center;gap:6px">${icon('fireFill', 26)}${user.streak}</b><span>Day streak</span></div>
        <div><b>${tiers.indexOf(curTier()) + 1}/3</b><span>Tier progress</span></div>
      </div>
      <div class="list-h">KLFC store</div>
      <div class="list">
        <button class="row" ${go('tickets')}><span class="ri red">${icon('ticket', 18)}</span><span class="rt"><b>Buy KLFC tickets</b><span>Next: vs DPMM · Sun 11 Oct</span></span>${icon('chevR', 18, 'chev')}</button>
        <button class="row" ${go('shop')}><span class="ri red">${icon('shirt', 18)}</span><span class="rt"><b>Merchandise shop</b><span>Kits, scarves, caps</span></span>${icon('chevR', 18, 'chev')}</button>
      </div>
      <div class="list-h">Rewards</div>
      <div class="list"><button class="row" ${go('rewards')}><span class="ri red">${icon('gift', 18)}</span><span class="rt"><b>Redeem rewards</b><span>${S.points.toLocaleString()} pts to spend</span></span>${icon('chevR', 18, 'chev')}</button>
        <button class="row" ${go('badges')}><span class="ri">${icon('crown', 18)}</span><span class="rt"><b>Badge & tiers</b><span>${curTier().id} · ${nextTier() ? `${toNext().toLocaleString()} pts to ${nextTier().id}` : 'Top tier'}</span></span>${icon('chevR', 18, 'chev')}</button></div>
      <div class="list-h">Account</div>
      <div class="list"><button class="row" ${go('editprofile')}><span class="ri">${icon('user', 18)}</span><span class="rt"><b>Edit profile</b><span>Name, username, shirt, sign-in</span></span>${icon('chevR', 18, 'chev')}</button>
        <button class="row" ${go('notif')}><span class="ri">${icon('bell', 18)}</span><span class="rt"><b>Notifications</b></span>${icon('chevR', 18, 'chev')}</button>
        <button class="row" ${go('settings')}><span class="ri">${icon('gear', 18)}</span><span class="rt"><b>Settings</b></span>${icon('chevR', 18, 'chev')}</button></div>
      <p class="foot">Your account, XP, points and streak are sample data.</p></div>`;
  },
};

/* =========================================================== BADGE & REWARDS */
const medal = (id, size = 44) => `<span class="medal ${id}" style="width:${size}px;height:${size}px">${icon(id === 'Legend' ? 'trophy' : id === 'Senior' ? 'crown' : 'star', Math.round(size * .5))}</span>`;
SCREENS.badges = {
  hideTabs: true,
  render() {
    const c = curTier(), n = nextTier();
    return `${nav({ title: 'Badge', large: true, sub: `${curTier().id} · ${S.points.toLocaleString()} pts` })}<div class="scroll">
      ${pageH('Badge', 'Earn points, climb tiers, unlock perks')}
      <button class="reward" ${go('rewards')}>
        <span class="rwi">${icon('gift', 24)}</span><span class="rt"><b>Redeem rewards</b><span>ZUS Coffee, KLFC merch, vouchers & more</span></span>${icon('chevR', 20, 'chev')}</button>

      <section class="mybadge">
        <div class="top"><span class="tierbadge ${c.id} holo">${icon(c.id === 'Legend' ? 'trophy' : 'crown')}</span>
          <div class="who"><span>Your badge</span><b>${c.id}</b></div>
          ${n ? `<div class="nx"><span>Next</span><b>${n.id}</b></div>` : ''}</div>
        <div class="bar"><i style="width:${tierPct()}%"></i></div>
        <p>${n ? `<b class="num">${toNext().toLocaleString()}</b> pts to upgrade to <em>${n.id}</em>` : 'You’ve reached the top tier.'} · <span class="num">${S.points.toLocaleString()}</span> pts now</p>
      </section>

      <div class="sec">${secH('Badge tiers')}
        ${tiers.map((t) => { const cur = t.id === c.id, locked = S.points < t.min; return `<div class="tier ${cur ? 'cur' : ''} ${locked ? 'locked' : ''}">
          ${medal(t.id)}<div class="tb"><div class="tn"><b>${t.id}</b>${cur ? stk('Current', 'red sm', -3) : locked ? icon('lock', 18) : stk('Unlocked', 'sm', 3)}</div>
          <span class="rng num">${t.max == null ? `${t.min.toLocaleString()}+ pts` : `${t.min.toLocaleString()} – ${t.max.toLocaleString()} pts`}</span>
          <ul>${t.perks.map((p) => `<li>${icon('checkCircle', 18)}${p}</li>`).join('')}</ul></div></div>`; }).join('')}
      </div>

      <div class="sec">${secH('Ways to earn')}
        <div class="list">${earnRules.map((r) => `<div class="row earn"><span class="ri red">${icon(r.icon, 19)}</span><span class="rt"><b>${r.t}</b></span><span class="earnv">${r.v}</span></div>`).join('')}</div>
      </div>

      <div class="sec">${secH('Recent predictions', 'Real 2026/27 results · your picks are sample data')}
        <div class="list">${predictionHistory.map((h) => { const m = getMatch(h.match); return `<button class="row pred" ${go('match', { id: m.id })}>
          <span class="pb">${badge(m.home, 26)}${badge(m.away, 26)}</span>
          <span class="rt"><b>${C(m.home).short} ${m.hs}–${m.as} ${C(m.away).short}</b><span>${fmtDate(m.date, { day: 'numeric', month: 'short' })} · ${h.pick} · ${h.note}</span></span>
          <span class="pg ${h.got ? 'won' : ''}">${h.got ? `+${h.got}` : '0'}</span></button>`; }).join('')}</div>
      </div>
      <p class="foot">Rewards partners and perks are proposals to confirm before launch.</p>
    </div>`;
  },
};

/* =========================================================== REDEEM REWARDS */
const tierOk = (r) => !r.tier || TIER_ORDER.indexOf(curTier().id) >= TIER_ORDER.indexOf(r.tier);
const rewardArt = (r, size = 64) => r.merch ? merchArt(merch.find((m) => m.id === r.merch), size) : `<span class="rart">${icon(r.icon, Math.round(size * .55))}</span>`;
const voucher = (v) => `<div class="voucher">
  <div class="vt"><span class="vi">${rewardArt(rewards.find((x) => x.id === v.id), 46)}</span><div><b>${v.name}</b><span>${v.partner}</span></div></div>
  <div class="vc"><span>Code</span><b class="num">${v.code}</b></div>
  <div class="vbar"><i role="img" aria-label="Voucher barcode (sample)"></i></div>
  <div class="vf"><span>Redeemed ${v.when}</span><span>Valid ${v.valid} days</span></div></div>`;
SCREENS.rewards = {
  hideTabs: true,
  render(p, L) {
    const seg = L.seg || 'shop', cat = L.cat || 'All';
    const list = rewards.filter((r) => cat === 'All' || r.cat === cat);
    const card = (r) => {
      const locked = !tierOk(r), short = r.cost - S.points;
      return `<button class="rcard ${locked ? 'locked' : ''}" data-a="sheet" data-s="reward" data-p="${P({ id: r.id })}" aria-label="${r.name}, ${r.partner}, ${r.cost} points${locked ? `, ${r.tier} tier only` : ''}">
        <span class="ra">${rewardArt(r)}<span class="cost stk ${short > 0 || locked ? 'ink' : 'red'} sm" style="--r:-4deg">${r.cost.toLocaleString()} pts</span>
          ${locked ? `<span class="lk">${icon('lock', 18)}${r.tier} only</span>` : ''}</span>
        <span class="rp">${r.partner}</span><b>${r.name}</b>
        <span class="rs ${!locked && short <= 0 ? 'ok' : ''}">${locked ? `Reach ${r.tier} to unlock` : short > 0 ? `Need ${short.toLocaleString()} more` : 'Ready to redeem'}</span></button>`;
    };
    return `${nav({ title: 'Rewards', large: true, sub: `${S.points.toLocaleString()} pts to spend` })}<div class="scroll">
      ${pageH('Rewards', 'Spend your points with the club and partners')}
      <section class="pbal"><div><span>Your balance</span><b class="num" data-points>${S.points.toLocaleString()}</b><em>pts</em></div>
        <button class="btn glass sm" ${go('badges')}>${icon('crown')}${curTier().id}</button></section>
      <div class="seg" style="margin:16px 16px 6px">${[['shop', 'Catalogue'], ['mine', `My rewards${S.redeemed.length ? ` · ${S.redeemed.length}` : ''}`]].map(([k, l]) => `<button class="${seg === k ? 'on' : ''}" data-a="local" data-k="seg" data-v="${k}" aria-pressed="${seg === k}">${l}</button>`).join('')}</div>
      ${seg === 'shop' ? `<div class="chips" style="margin-top:8px">${rewardCats.map((c) => `<button class="chip ${c === cat ? 'on' : ''}" data-a="local" data-k="cat" data-v="${c}" aria-pressed="${c === cat}">${c}</button>`).join('')}</div>
        <div class="rgrid">${list.map(card).join('')}</div>`
        : S.redeemed.length ? `<div style="padding:8px 0 0">${S.redeemed.map(voucher).join('')}</div>`
        : `<div class="empty"><span class="big">Nothing yet</span><p>Rewards you redeem show up here with their codes.</p><button class="btn primary" data-a="local" data-k="seg" data-v="shop">Browse catalogue</button></div>`}
      <p class="foot">Rewards, partners and point costs are sample data to confirm before launch.</p></div>`;
  },
};

/* =========================================================== NOTIFICATIONS INBOX */
// Structure: one spotlight for the most important unread alert, then a row of tiles per alert type
// (each tile shows its content: crests + score, the story photo, the reward). "See all" turns a row into a list.
const ROWS = [['Matches', 'Matches', 'whistle'], ['News', 'News', 'newsFill'], ['Rewards', 'Points & rewards', 'gift']];
function noteTile(n) {
  const un = !S.read.has(n.id), tag = un ? '<span class="stk red sm newtag" style="--r:4deg">New</span>' : '';
  const open = `data-a="opennote" data-id="${n.id}"`;
  if (n.match) {
    const m = getMatch(n.match), played = m.status === 'FT';
    return `<button class="ntile nmatch ${un ? 'unread' : ''}" ${open}>${tag}
      <span class="nm-vs">${badge(m.home, 34)}<span class="nm-sc">${played ? `${m.hs}–${m.as}` : m.time}</span>${badge(m.away, 34)}</span>
      <b>${n.title}</b><span class="nb">${C(m.home).short} v ${C(m.away).short} · ${n.body}</span><em>${n.ago}</em></button>`;
  }
  if (n.article) {
    const a = articles.find((x) => x.id === n.article);
    return `<button class="ntile nnews ${un ? 'unread' : ''}" ${open}>${tag}<img src="${a.img}" alt="" loading="lazy"><span class="ov"></span>
      <span class="in"><b>${n.title}</b><span class="nb">${n.body}</span><em>${a.src} · ${n.ago}</em></span></button>`;
  }
  const r = n.reward && rewards.find((x) => x.id === n.reward);
  return `<button class="ntile nreward ${un ? 'unread' : ''}" ${open}>${tag}
    <span class="nr-art">${r ? rewardArt(r, 52) : `<span class="rart">${icon(n.icon, 28)}</span>`}</span>
    <b>${n.title}</b><span class="nb">${n.body}</span><em>${n.ago}${n.sample ? ' · sample' : ''}</em></button>`;
}
function noteRow(n) {
  const un = !S.read.has(n.id);
  const lead = n.match ? `<span class="pb">${badge(getMatch(n.match).home, 26)}${badge(getMatch(n.match).away, 26)}</span>` : n.article ? `<img class="nthumb" src="${articles.find((x) => x.id === n.article).img}" alt="">` : `<span class="ri red">${icon(n.icon, 18)}</span>`;
  return `<button class="row nrow2 ${un ? 'unread' : ''}" data-a="opennote" data-id="${n.id}">${lead}<span class="rt"><b>${n.title}</b><span>${n.body}</span></span><span class="nwhen">${n.ago.replace('Today, ', '')}${un ? '<i class="ud" aria-label="Unread"></i>' : ''}</span></button>`;
}
SCREENS.inbox = {
  hideTabs: true,
  render(p, L) {
    const spot = inbox.find((n) => n.spotlight);
    const m = spot && getMatch(spot.match);
    const days = Math.max(0, Math.round((new Date(m.date + 'T12:00:00+08:00') - new Date(today() + 'T12:00:00+08:00')) / 864e5));
    const open = L.expand;
    const rows = ROWS.map(([cat, label, ic]) => {
      const items = inbox.filter((n) => n.cat === cat && !n.spotlight);
      const un = items.filter((n) => !S.read.has(n.id)).length;
      const isOpen = open === cat;
      return `<section class="nsec">
        <div class="nsec-h"><span class="nsec-i">${icon(ic, 16)}</span><h3>${label}</h3>${un ? `<span class="ncount">${un} new</span>` : ''}
          <button class="more" data-a="local" data-k="expand" data-v="${isOpen ? '' : cat}" aria-expanded="${isOpen}">${isOpen ? 'Less' : 'See all'}${icon(isOpen ? 'chevD' : 'chevR')}</button></div>
        ${isOpen ? `<div class="list">${items.map(noteRow).join('')}</div>` : `<div class="hscroll nrail">${items.map(noteTile).join('')}</div>`}
      </section>`;
    }).join('');
    return `${nav({ title: 'Inbox', large: true, sub: unread() ? `${unread()} unread` : 'All caught up' })}<div class="scroll">
      <div class="nhead">
        <div><h1>Inbox</h1><p>${unread() ? `<b>${unread()}</b> unread` : 'You’re all caught up'}</p></div>
        <button class="btn sm ${unread() ? 'secondary' : 'ghost'}" data-a="readall" ${unread() ? '' : 'disabled'}>${icon('check')}Mark all read</button>
      </div>
      ${spot ? `<button class="nspot ${S.read.has(spot.id) ? '' : 'unread'}" data-a="opennote" data-id="${spot.id}">
        <span class="nspot-top">${stk(`${icon('bellFill')}Coming up`, 'ink sm', -3)}<em>${spot.ago}</em></span>
        <span class="nspot-vs"><span class="crest">${badge(m.home, 44)}</span><span class="nspot-ko"><b>${days ? `${days} days` : 'Today'}</b><span>${fmtDate(m.date, { weekday: 'short', day: 'numeric', month: 'short' })} · ${m.time}</span></span><span class="crest">${badge(m.away, 44)}</span></span>
        <span class="nspot-t"><b>${spot.title}</b><span>${spot.body}</span></span>
        <span class="nspot-cta">Match preview${icon('chevR', 18)}</span></button>` : ''}
      ${rows}
      <p class="foot nfoot">Match and news alerts come from real fixtures and reports. Points and reward alerts are sample account activity.</p></div>`;
  },
};

/* =========================================================== TICKETS */
SCREENS.tickets = {
  hideTabs: true,
  render(p, L) {
    const st = L.stand || 'N', qty = +(L.qty || 2), s = stands.find((x) => x.id === st);
    const blk = (id, d) => { const x = stands.find((y) => y.id === id); return `<path class="blk" d="${d}" ${x.soldOut ? 'aria-disabled="true" style="cursor:not-allowed"' : `data-a="local" data-k="stand" data-v="${id}"`} fill="${x.soldOut ? 'var(--surface-2)' : id === st ? 'url(#gr)' : 'var(--surface-3)'}" role="button" aria-label="${x.name}${x.soldOut ? ', sold out' : ''}"/>`; };
    return `${nav({ title: 'Tickets', large: true, sub: 'KL City v DPMM · Sun 11 Oct' })}<div class="scroll" style="padding-bottom:140px">${pageH('Tickets', 'KL City v DPMM · Malaysia Cup · Sun 11 Oct, 20:15')}
      <div class="stadium"><svg viewBox="0 0 320 220" aria-label="Kuala Lumpur Stadium seating map"><defs><linearGradient id="gr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E14750"/><stop offset="1" stop-color="#BC1F28"/></linearGradient></defs>
        ${blk('N', 'M40 8h240l-20 34H60z')}${blk('S', 'M60 178h200l20 34H40z')}${blk('W', 'M8 40l34 22v96l-34 22z')}${blk('E', 'M312 40l-34 22v96l34 22z')}
        <rect x="62" y="56" width="196" height="108" rx="6" fill="var(--surface-2)"/><path d="M160 56v108" stroke="var(--line-strong)" stroke-width="1.2"/><circle cx="160" cy="110" r="16" fill="none" stroke="var(--line-strong)" stroke-width="1.2"/>
        <text x="160" y="30" text-anchor="middle" font-family="Urbanist" font-style="italic" font-weight="900" font-size="12" fill="#fff" pointer-events="none">NORTH · HOME END</text>
        <text x="160" y="200" text-anchor="middle" font-family="Urbanist" font-weight="800" font-size="10.5" fill="var(--text-3)" pointer-events="none">SOUTH · AWAY (SOLD OUT)</text></svg></div>
      <div class="list" style="margin-top:12px">
        <div class="row"><span class="rt"><b>${s.name}</b><span>${s.tag} · ${s.left} left</span></span><span style="font:italic 900 20px/1 var(--font)">RM ${s.price}</span></div>
        <div class="row"><span class="rt"><b>Tickets</b><span>Max 4 per account</span></span><div class="stepper"><button data-a="local" data-k="qty" data-v="${Math.max(1, qty - 1)}" aria-label="Fewer">${icon('minus')}</button><b>${qty}</b><button data-a="local" data-k="qty" data-v="${Math.min(4, qty + 1)}" aria-label="More">${icon('plus')}</button></div></div>
      </div>
      <p class="list-f">Prices and availability are sample data. E-tickets go to your profile.</p></div>
    <div class="bottombar"><div class="tot"><span>${qty} × ${s.name}</span><b>RM ${(s.price * qty).toFixed(2)}</b></div><button class="btn primary" ${go('checkout', { kind: 'ticket', stand: st, qty, total: s.price * qty })}>Continue</button></div>`;
  },
};

SCREENS.shop = {
  hideTabs: true,
  render() {
    const n = S.bag.reduce((a, b) => a + b.qty, 0);
    return `${nav({ title: 'Shop', large: true, sub: n ? `${n} in your bag` : 'Official KLFC merch', right: `<button class="round" ${n ? go('checkout', { kind: 'shop' }) : 'data-a="toast" data-msg="Your bag is empty"'} aria-label="Bag, ${n} items">${icon('cart')}${n ? `<span class="dot">${n}</span>` : ''}</button>` })}<div class="scroll">${pageH('Shop', 'Official KLFC gear · sample prices')}
      <div class="grid2">${merch.map((m) => `<button class="merch" data-a="sheet" data-s="product" data-p="${P({ id: m.id })}"><span class="mi">${merchArt(m)}</span><b>${m.name}</b><span>RM ${m.price}</span></button>`).join('')}</div></div>`;
  },
};

SCREENS.checkout = {
  hideTabs: true,
  render(p, L) {
    if (L.done) return `${nav({ title: 'Confirmed', back: false, right: '<button class="btn ghost" data-a="home">Done</button>' })}<div class="scroll">
        <div style="text-align:center;padding:16px 24px 26px"><span class="stk red pop" style="--r:-4deg;font-size:20px;padding:12px 18px">${icon('check')}${p.kind === 'ticket' ? 'You’re in' : 'Order placed'}</span>
          <p class="muted" style="font:600 15px/1.45 var(--font);margin-top:20px">${p.kind === 'ticket' ? 'Your e-tickets are saved to your profile. See you in Cheras!' : 'We’ll email tracking when it ships.'}</p></div>
        ${p.kind === 'ticket' ? `<div class="eticket"><div class="top"><div class="side">${crest('klc', 40)}KL City</div><div class="ko">20:15<small>SUN 11 OCT</small></div><div class="side">${crest('dpm', 40)}DPMM</div></div>
          <div class="grid"><div><span>Stand</span><b>${p.stand}</b></div><div><span>Block</span><b>${p.stand}4</b></div><div><span>Row</span><b>F</b></div><div><span>Seats</span><b>${Array.from({ length: p.qty }, (_, i) => 21 + i).join('·')}</b></div></div>
          <div class="code"><i role="img" aria-label="Ticket barcode (sample)"></i></div></div>` : ''}
        <p class="foot" style="text-align:center;margin-top:16px">Prototype: no payment was taken.</p>
        <div style="padding:16px"><button class="btn secondary block" data-a="home">Back home</button></div></div>`;
    const items = p.kind === 'ticket' ? [[`${p.qty} × ${(stands.find((s) => s.id === p.stand) || {}).name}`, p.total]] : S.bag.map((b) => [`${b.qty} × ${b.name} (${b.size})`, b.price * b.qty]);
    const sub = items.reduce((a, [, v]) => a + v, 0), fee = p.kind === 'ticket' ? 1 * (p.qty || 1) : 12;
    return `${nav({ title: 'Checkout', large: true, sub: p.kind === 'ticket' ? 'Match tickets' : 'Merch order' })}<div class="scroll" style="padding-bottom:140px">${pageH('Checkout')}
      <div class="list" style="padding:12px 16px">${items.map(([k, v]) => `<div class="sumrow"><span>${k}</span><b>RM ${v.toFixed(2)}</b></div>`).join('')}
        <div class="sumrow"><span>${p.kind === 'ticket' ? 'Booking fee' : 'Delivery'}</span><b>RM ${fee.toFixed(2)}</b></div><div class="sumrow total"><span>Total</span><b>RM ${(sub + fee).toFixed(2)}</b></div></div>
      <div class="list-h">Pay with</div>
      <div class="list"><div class="row"><span class="ri" style="background:#000;color:#fff">${icon('apple', 18)}</span><span class="rt"><b>Apple Pay</b><span>Confirm with Face ID</span></span>${icon('check', 20)}</div></div>
      <p class="list-f">Sample prices. Prototype checkout, nothing is charged.</p></div>
    <div class="bottombar"><div class="tot"><span>Total</span><b>RM ${(sub + fee).toFixed(2)}</b></div><button class="btn primary" data-a="pay" style="min-width:130px">${icon('apple')}Pay</button></div>`;
  },
};

/* =========================================================== SETTINGS */
SCREENS.settingsTab = { render: (p, L) => SCREENS.settings.render({ ...p, root: true }, L) };
SCREENS.settings = {
  hideTabs: true,
  render(p = {}) {
    const sw = (k, on, label) => `<button class="switch" role="switch" aria-checked="${on}" aria-label="${label}" data-a="switch" data-k="${k}"></button>`;
    const chev = icon('chevR', 18, 'chev');
    const on = S.notifMaster;
    const account = S.guest
      ? `<div class="sacct guest"><span class="me guest">${icon('user', 22)}</span><span class="rt"><b>Playing as guest</b><span>Log in to save favourites, alerts and points.</span></span><button class="btn primary sm" data-a="gate">Log in</button></div>`
      : `<button class="sacct" ${go('editprofile')} aria-label="Edit your profile"><span class="me av-${S.avatar || 'red'}">${initials(user.name)}<span class="flame">${icon('fireFill')}${user.streak}</span></span>
          <span class="rt"><b>${user.name}</b><span>${user.email}</span><span class="tierl">${stk(curTier().id, 'ink sm', -4)}<span>@${user.handle}</span></span></span>${chev}</button>`;
    const themes = [['light', 'Light'], ['dark', 'Dark'], ['system', 'System']];
    return `${p.root ? nav({ bare: true, title: 'Settings', sub: S.guest ? 'Guest' : user.name }) : nav({ title: 'Settings', large: true, sub: S.guest ? 'Guest' : user.name })}<div class="scroll">${pageH('Settings')}
      ${account}

      <div class="list-h">Appearance</div>
      <div class="thpick" role="radiogroup" aria-label="Appearance">${themes.map(([k, l]) => `<button role="radio" aria-checked="${S.theme === k}" class="th ${S.theme === k ? 'on' : ''}" data-a="theme" data-v="${k}">
          <span class="mini m-${k}" aria-hidden="true"><i class="h"></i><i class="l1"></i><i class="l2"></i><i class="pill"></i></span>
          <span class="thl"><span class="tick">${icon('check', 14)}</span>${l}</span></button>`).join('')}</div>
      <p class="foot">${S.theme === 'system' ? 'Follows your iPhone’s Light/Dark setting.' : S.theme === 'dark' ? 'Dark is the matchday look, made for the stands at night.' : 'Light is easier to read in bright daylight.'}</p>

      <div class="list-h">Notifications</div>
      <div class="list snotif ${on ? '' : 'off'}">
        <div class="row master"><span class="ri ${on ? 'red' : ''}">${icon(on ? 'bellFill' : 'bell', 18)}</span><span class="rt"><b>Push notifications</b></span>${sw('master', on, 'Push notifications')}</div>
        <button class="row" ${go('notif')} ${on ? '' : 'aria-disabled="true"'}><span class="ri">${icon('filter', 18)}</span><span class="rt"><b>Manage notifications</b></span>${chev}</button></div>

      <div class="list-h">Signed-in devices</div>
      <div class="list">${devices.map((d) => `<button class="row" ${go('devices')}><span class="ri">${icon(d.icon, 18)}</span><span class="rt"><b>${d.name}</b><span>${d.where.replace(' · This device', '')}</span></span>${d.current ? stk('This device', 'red sm flat') : chev}</button>`).join('')}
        <button class="row" ${go('devices')}><span class="ri">${icon('shield', 18)}</span><span class="rt"><b>Manage sessions</b><span>Sign out of devices you don’t recognise</span></span>${chev}</button></div>

      <div class="list-h">Support & legal</div>
      <div class="list">${[['shield', 'Privacy Policy'], ['lock', 'Privacy concerns'], ['doc', 'Terms & Conditions']].map(([ic, t]) => `<button class="row" ${go('doc', { t })}><span class="ri">${icon(ic, 18)}</span><span class="rt"><b>${t}</b></span>${chev}</button>`).join('')}
        <button class="row" data-a="sheet" data-s="sources"><span class="ri">${icon('info', 18)}</span><span class="rt"><b>Data sources</b><span>Where the football data comes from</span></span>${chev}</button></div>

      ${S.guest ? '' : `<div class="list-h">Account</div>
      <div class="list"><button class="row" data-a="alert" data-s="logout"><span class="ri">${icon('logout', 18)}</span><span class="rt"><b>Log out</b><span>${user.email}</span></span></button>
        <button class="row danger" data-a="alert" data-s="delete"><span class="ri sdel">${icon('trash', 18)}</span><span class="rt"><b>Delete account</b><span>Removes your points, badges and favourites</span></span></button></div>`}

      <div class="sproto"><div class="sp-h">${stk(`${icon('sparkle')}Prototype only`, 'ink sm', -3)}<b>Matchday state</b></div>
        <p>Switch the whole app between today’s real snapshot and a simulated live or full-time KL City v DPMM.</p>
        <div class="seg">${[['pre', 'Real · 7 Oct'], ['live', 'Sim live'], ['post', 'Sim FT']].map(([k, l]) => `<button class="${S.matchState === k ? 'on' : ''}" data-a="matchState" data-v="${k}" aria-pressed="${S.matchState === k}">${l}</button>`).join('')}</div></div>

      <div class="sfoot">${badge('klc', 40)}<b>KL City</b><span>Version 2.0.0 · data snapshot 7 Oct 2026</span></div></div>`;
  },
};

// Reminder lead times; index 2 (1 hour, per the PRD) is the default.
const REMIND = [['Off', 'Off'], ['15m', '15 min'], ['1h', '1 hour'], ['3h', '3 hours'], ['1d', '1 day']];
SCREENS.notif = {
  hideTabs: true,
  render(p, L) {
    const seg = L.seg || p.seg || 'teams', dis = !S.notifMaster;
    const sw = (k, label) => `<button class="switch" role="switch" aria-checked="${notifOn(k)}" aria-label="${label}" data-a="switch" data-k="${k}" ${dis ? 'disabled' : ''}></button>`;
    // One alert type as a toggle tile; disabled while push or the parent alert is off.
    const tile = (k, ic, label, sub = '') => { const off = dis || !notifOn(k.split(':')[0]); return `<button class="ntog ${notifOn(k) ? 'on' : ''}" role="switch" aria-checked="${notifOn(k)}" data-a="switch" data-k="${k}" ${off ? 'disabled' : ''}>
      <span class="nt-i">${icon(ic, 20)}</span><span class="nt-t"><b>${label}</b>${sub ? `<span>${sub}</span>` : ''}</span><span class="nt-c">${icon('check', 13)}</span></button>`; };
    const count = (k, subs) => subs.filter((x) => notifOn(k + ':' + x)).length;
    // Collapsible card per club / match / player.
    const card = ({ id, k, mark, title, sub, types, extra = '' }) => {
      const open = (L['open_' + seg] ?? firstId) === id, on = notifOn(k), n = count(k, types.map((t) => t[0]));
      const summary = dis ? 'Paused with push' : on ? `${n} of ${types.length} alerts on${sub ? ` · ${sub}` : ''}` : 'All alerts off';
      return `<div class="ncard2 ${open ? 'open' : ''} ${on && !dis ? '' : 'mute'}">
        <div class="nc-h"><button class="nc-hit" data-a="local" data-k="open_${seg}" data-v="${open ? '-' : id}" aria-expanded="${open}">${mark}<span class="rt"><b>${title}</b><span>${summary}</span></span>${icon('chevD', 18, 'nc-chev')}</button>${sw(k, `All alerts for ${title}`)}</div>
        ${open ? `<div class="nc-b">${extra}<div class="ntogs">${types.map(([t, ic, l, s2]) => tile(k + ':' + t, ic, l, s2)).join('')}</div></div>` : ''}</div>`;
    };
    const teamTypes = [['ko', 'whistle', 'Kick-off'], ['goal', 'ball', 'Goals'], ['red', 'card', 'Red cards'], ['ft', 'clock', 'Full time'], ['tr', 'swap', 'Transfers'], ['news', 'news', 'Team news']];
    const matchTypes = [['lineups', 'shirt', 'Lineups'], ['goal', 'ball', 'Goals'], ['cards', 'card', 'Cards'], ['var', 'eye', 'VAR checks'], ['ht', 'clock', 'Half & full time']];
    const playerTypes = [['news', 'bolt', 'Breaking news'], ['inj', 'cross', 'Injury updates'], ['ms', 'trophy', 'Milestones', 'Hat-tricks, records']];
    let firstId, body;
    if (seg === 'teams') {
      const ids = [...S.follow]; firstId = ids[0];
      body = ids.map((id) => { const k = 'team.' + id, rem = S.reminder[id] ?? 2, off = dis || !notifOn(k);
        return card({ id, k, title: C(id).name, mark: `<span class="disc">${badge(id, 28)}</span>`, sub: rem ? `${REMIND[rem][1]} reminder` : 'no reminder', types: teamTypes,
          extra: `<div class="nrem"><span class="lbl">${icon('bell', 15)}Match reminder<small>before kick-off</small></span><div class="nrem-o" role="radiogroup" aria-label="Match reminder for ${C(id).name}">${REMIND.map(([s2], i) => `<button role="radio" aria-checked="${rem === i}" class="${rem === i ? 'on' : ''}" data-a="setremind" data-club="${id}" data-v="${i}" ${off ? 'disabled' : ''}>${s2}</button>`).join('')}</div></div>` }); }).join('');
    } else if (seg === 'matches') {
      const ms = [...S.watch].map(getMatch); firstId = ms[0]?.id;
      body = ms.map((m) => card({ id: m.id, k: 'match.' + m.id, title: `${C(m.home).short} v ${C(m.away).short}`, sub: fmtDate(m.date),
        mark: `<span class="nc-vs">${badge(m.home, 24)}${badge(m.away, 24)}</span>`, types: matchTypes })).join('')
        || `<div class="empty"><span class="big">No matches</span><p>Star a match to get its timeline as alerts.</p><button class="btn secondary" data-a="tab" data-t="matches">Browse fixtures</button></div>`;
    } else {
      const ps = [...S.followPlayers].map((n) => squad.find((x) => x.n === n)).filter(Boolean); firstId = ps[0] && 'p' + ps[0].n;
      body = ps.map((pl) => card({ id: 'p' + pl.n, k: 'player.' + pl.n, title: pl.name, mark: `<span class="nc-num">${pl.n}</span>`, types: playerTypes })).join('')
        || `<div class="empty"><span class="big">No players</span><p>Follow a player to get their news and milestones.</p></div>`;
    }
    const tabs = [['teams', 'Teams', S.follow.size], ['matches', 'Matches', S.watch.size], ['players', 'Players', S.followPlayers.size]];
    return `${nav({ title: 'Alerts', large: true, sub: S.notifMaster ? 'Push on' : 'Push paused' })}<div class="scroll">${pageH('Alerts', 'Choose what pings you, club by club')}
      <div class="npush ${dis ? 'off' : ''}"><span class="ri">${icon(dis ? 'bell' : 'bellFill', 20)}</span><span class="rt"><b>Push notifications</b><span>${dis ? 'Off. Nothing below will reach you' : 'On for this iPhone'}</span></span><button class="switch" role="switch" aria-checked="${!dis}" aria-label="Push notifications" data-a="switch" data-k="master"></button></div>
      <div class="fseg nsegs" role="tablist">${tabs.map(([k, l, n]) => `<button role="tab" class="${seg === k ? 'on' : ''}" data-a="local" data-k="seg" data-v="${k}" aria-selected="${seg === k}"><b>${n}</b><span>${l}</span></button>`).join('')}</div>
      <div class="ncards">${body}</div>
      <p class="foot" style="margin-top:12px">Turn a card’s switch off to mute everything for it. Your choices are kept for when you switch it back on.</p></div>`;
  },
};

SCREENS.devices = {
  hideTabs: true,
  render(p, L) {
    const gone = L.gone || [], list = devices.filter((d) => !gone.includes(d.name));
    return `${nav({ title: 'Devices', large: true, sub: `${devices.length} signed in` })}<div class="scroll">${pageH('Devices')}
      <div class="list">${list.map((d) => `<div class="row"><span class="ri">${icon(d.icon, 18)}</span><span class="rt"><b>${d.name}</b><span>${d.where}</span></span>${d.current ? stk('Active', 'red sm', 3) : `<button class="btn sm secondary" data-a="local" data-k="gone" data-v="${esc(JSON.stringify([...gone, d.name]))}" data-json>Sign out</button>`}</div>`).join('')}</div>
      ${list.length > 1 ? `<div style="padding:16px"><button class="btn outline block" data-a="local" data-k="gone" data-v="${esc(JSON.stringify(devices.filter((d) => !d.current).map((d) => d.name)))}" data-json>Sign out everywhere else</button></div>` : '<p class="list-f">Only this device is signed in.</p>'}</div>`;
  },
};
SCREENS.doc = {
  hideTabs: true,
  render(p) {
    return `${nav({ title: p.t, large: true, sub: 'KL City F.C.' })}<div class="scroll"><article class="art"><h1 style="font:italic 900 34px/1 var(--font);text-transform:uppercase">${p.t}</h1>
      <p class="body">Placeholder legal copy for the prototype. KL City F.C.’s legal team supplies the final text.</p>
      ${p.t === 'Privacy concerns' ? `<div style="margin-top:20px"><button class="btn primary block" data-a="toast" data-msg="Request sent. We reply within 5 working days.">Contact the privacy team</button></div>` : ''}</article></div>`;
  },
};

/* =========================================================== AUTH */
SCREENS.login = {
  hideTabs: true,
  render(p, L) {
    const up = L.mode === 'signup', e = L.err || {};
    return `<div class="scroll" style="padding-bottom:30px">
      <div class="auth-top"><span class="crest"><img src="${KLC_BADGE}" alt="KL City crest"></span><img class="player diecut" src="assets/img/player-strike.webp" alt=""><h1>${up ? 'Join the City Boys' : 'Welcome back'}</h1></div>
      <div class="auth"><p class="sub">${up ? 'Earn XP, keep your streak and climb from Rookie to Legend.' : 'Log in to follow KL City and every league you love.'}</p>
        <form data-a-submit="login" novalidate>
          ${up ? `<div class="field ${e.name ? 'has-err' : ''}"><label for="f-name">Name</label><div class="input ${e.name ? 'err' : ''}">${icon('user')}<input id="f-name" name="name" autocomplete="name" placeholder="Your name"></div><div class="err-msg">Enter your name as it should appear on tickets.</div></div>` : ''}
          <div class="field ${e.email ? 'has-err' : ''}"><label for="f-email">Email</label><div class="input ${e.email ? 'err' : ''}">${icon('mail')}<input id="f-email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="you@example.com" value="${esc(L.email || '')}"></div><div class="err-msg">That email doesn’t look right. Check for typos.</div></div>
          <div class="field ${e.pw ? 'has-err' : ''}"><label for="f-pw">Password</label><div class="input ${e.pw ? 'err' : ''}">${icon('lock')}<input id="f-pw" name="pw" type="password" autocomplete="${up ? 'new-password' : 'current-password'}" placeholder="${up ? 'At least 8 characters' : 'Your password'}"><button type="button" class="round" data-a="peek" aria-label="Show password" style="width:36px;height:36px;margin-right:-8px">${icon('eye', 20)}</button></div>${up ? '<div class="strength" data-strength><i></i><i></i><i></i><i></i></div>' : ''}<div class="err-msg">Passwords need at least 8 characters.</div></div>
          ${up ? '' : `<div style="display:flex;justify-content:flex-end;margin:-4px 8px 6px"><button type="button" class="btn ghost" data-a="sheet" data-s="forgot">Forgot password?</button></div>`}
          <div style="padding:0 16px"><button class="btn primary block" type="submit">${up ? 'Create account' : 'Log in'}</button></div>
        </form>
        <div class="or">or</div>
        <div style="display:grid;gap:10px;padding:0 16px"><button class="btn white block" data-a="social" data-v="Apple">${icon('apple')}Continue with Apple</button><button class="btn outline block" data-a="social" data-v="Google">${icon('google')}Continue with Google</button></div>
        <div class="auth-links"><button data-a="guest">Continue as guest</button><span style="align-self:center;color:var(--text-4)">·</span><button class="tint" data-a="local" data-k="mode" data-v="${up ? 'login' : 'signup'}">${up ? 'Log in' : 'Sign up'}</button></div>
      </div></div>`;
  },
};

/* =========================================================== SHEETS */
export const SHEETS = {
  // Team picker for the fixtures calendar: your clubs first, then every club by league, searchable.
  teampick(p, L) {
    const q = normq((L.q || '').trim()), cur = p.team || 'klc';
    const row = (id) => `<button class="tp-row ${cur === id ? 'on' : ''}" data-a="calteam" data-v="${id}" aria-pressed="${cur === id}"><span class="disc">${badge(id, 26)}</span><span class="rt"><b>${C(id).name}</b><span>${leagues[C(id).league]?.name || ''}</span></span>${cur === id ? icon('checkCircle', 20) : ''}</button>`;
    const mine = ['klc', ...[...S.follow].filter((id) => id !== 'klc')].filter((id) => !q || hit(q, C(id).name, C(id).short));
    const byLg = ['msl', 'epl', 'lal', 'sea', 'bun', 'l1'].map((lid) => [lid, (tables[lid] || []).map((r) => r.club).filter((id) => !mine.includes(id) && (!q || hit(q, C(id).name, C(id).short)))]).filter(([, ids]) => ids.length);
    return { title: 'Choose team', body: `<label class="search tp-search">${icon('search')}<input data-sheet-search value="${esc(L.q || '')}" placeholder="Search clubs" aria-label="Search clubs" autocomplete="off"></label>
      <div class="tp-list">${!q ? `<button class="tp-row ${cur === 'all' ? 'on' : ''}" data-a="calteam" data-v="all"><span class="disc all">${icon('matches', 18)}</span><span class="rt"><b>All teams</b><span>Every matchday, as dots</span></span>${cur === 'all' ? icon('checkCircle', 20) : ''}</button>` : ''}
        ${mine.length ? `<div class="tp-h">Your clubs</div>${mine.map(row).join('')}` : ''}
        ${byLg.map(([lid, ids]) => `<div class="tp-h">${leagues[lid].name}</div>${ids.map(row).join('')}`).join('')}
        ${q && !mine.length && !byLg.length ? `<p class="foot" style="text-align:center;padding:24px 0">No clubs match “${esc(L.q.trim())}”.</p>` : ''}</div>` };
  },
  points: () => ({ title: 'Points', body: `<div class="sh-pad"><h3>How to earn</h3><p class="lead">Predict any KL City match before kick-off. Points land at full time.</p>
    <div class="howto"><div><i>1</i><span><b>Final result</b><span>Win, draw or loss</span></span><em>+30</em></div><div><i>2</i><span><b>First to score</b><span>Or no goals at all</span></span><em>+20</em></div><div><i>3</i><span><b>Both teams score?</b><span>Yes or no (BTTS)</span></span><em>+10</em></div></div>
    <p class="foot" style="padding:14px 2px 0">Points are earned, never bought.</p></div>` }),
  predict: (p, L) => {
    const m = getMatch(p.id), v = L.v || S.predictions[p.id] || {};
    const opt = (k, val, label) => `<button class="${v[k] === val ? 'on' : ''}" data-a="pick" data-k="${k}" data-v="${val}" aria-pressed="${v[k] === val}">${label}</button>`;
    const n = ['result', 'first', 'btts'].filter((k) => v[k]).length;
    return { title: 'Predict', body: `<div class="sh-pad"><h3>${C(m.home).short} v ${C(m.away).short}</h3><p class="lead">Locks at kick-off. Up to +60 XP.</p></div>
      <div class="list-h">Result · +30</div><div class="pills">${opt('result', 'H', 'KL City')}${opt('result', 'D', 'Draw')}${opt('result', 'A', C(m.away).name)}</div>
      <div class="list-h">First to score · +20</div><div class="pills">${opt('first', 'H', 'KL City')}${opt('first', 'A', C(m.away).name)}${opt('first', 'N', 'No goals')}</div>
      <div class="list-h">Both score? · +10</div><div class="pills">${opt('btts', 'Y', 'Yes')}${opt('btts', 'N', 'No')}</div>
      <div class="sh-pad" style="margin-top:18px"><button class="btn primary block" data-a="lockpred" data-m="${m.id}" ${n ? '' : 'disabled'}>${n === 3 ? 'Lock in all 3' : n ? `Lock in ${n} of 3` : 'Pick at least one'}</button></div>` };
  },
  forgot: (p, L) => ({ title: 'Reset', body: L.sent
    ? `<div class="sh-pad" style="text-align:center"><span class="stk red pop">${icon('mail')}Check your inbox</span><p class="lead" style="margin-top:18px">If an account exists for that email, a reset link is on its way. It expires in 30 minutes.</p><button class="btn secondary block" style="margin-top:18px" data-a="closeSheet">Back to log in</button></div>`
    : `<div class="sh-pad"><h3>Forgot it?</h3><p class="lead">Enter your email and we’ll send a reset link.</p></div><form data-a-submit="forgot" style="margin-top:16px"><div class="field ${L.err ? 'has-err' : ''}"><div class="input ${L.err ? 'err' : ''}">${icon('mail')}<input name="email" type="email" placeholder="you@example.com" aria-label="Email"></div><div class="err-msg">Enter a valid email address.</div></div><div class="sh-pad"><button class="btn primary block">Send link</button></div></form>` }),
  gate: () => ({ title: '', body: `<div class="sh-pad" style="text-align:center"><span style="display:inline-grid;place-items:center;width:84px;height:84px;border-radius:50%;background:#fff;box-shadow:0 6px 0 rgba(0,0,0,.2)"><img src="${KLC_BADGE}" width="64" height="64" alt=""></span><h3 style="margin-top:16px">Join the City Boys</h3><p class="lead">Log in to follow clubs and players, set alerts, comment and earn XP.</p>
    <div style="display:grid;gap:10px;margin-top:20px"><button class="btn white block" data-a="social" data-v="Apple">${icon('apple')}Continue with Apple</button><button class="btn outline block" data-a="social" data-v="Google">${icon('google')}Continue with Google</button><button class="btn primary block" data-a="logout">Log in with email</button><button class="btn ghost" data-a="closeSheet">Not now</button></div></div>` }),
  product: (p, L) => {
    const m = merch.find((x) => x.id === p.id), sizes = m.kind === 'kit' ? ['S', 'M', 'L', 'XL', 'XXL'] : ['One size'];
    const sz = L.size || (sizes.length === 1 ? sizes[0] : '');
    return { title: '', body: `<div style="margin:0 20px;border-radius:26px;background:radial-gradient(circle at 50% 40%, rgba(225,71,80,.45), var(--surface-2) 70%);display:grid;place-items:center;height:230px">${merchArt(m, 200)}</div>
      <div class="sh-pad" style="margin-top:16px"><h3>${m.name}</h3><p class="lead" style="font:italic 900 22px/1 var(--font);color:var(--text)">RM ${m.price} <span class="sim">Sample price</span></p></div>
      <div class="list-h">Size</div><div class="pills">${sizes.map((s) => `<button class="${sz === s ? 'on' : ''}" data-a="local" data-k="size" data-v="${s}">${s}</button>`).join('')}</div>
      <div class="sh-pad" style="margin-top:16px"><button class="btn primary block" data-a="addbag" data-id="${m.id}" data-size="${sz}" ${sz ? '' : 'disabled'}>${sz ? 'Add to bag' : 'Choose a size'}</button></div>` };
  },
  reward: (p, L) => {
    const r = rewards.find((x) => x.id === p.id), locked = !tierOk(r), short = r.cost - S.points;
    if (L.done) return { title: 'Redeemed', body: `<div class="sh-pad" style="text-align:center"><span class="stk red pop" style="font-size:18px;padding:10px 16px">${icon('check')}Redeemed</span>
      <p class="lead" style="margin-top:16px">${r.terms}</p></div><div style="margin-top:16px">${voucher(L.done)}</div>
      <div class="sh-pad" style="margin-top:16px;display:grid;gap:10px"><button class="btn primary block" data-a="closeSheet">Done</button><button class="btn ghost" data-a="myrewards">See My rewards</button></div>` };
    return { title: r.partner, body: `<div class="rhero">${rewardArt(r, 150)}</div>
      <div class="sh-pad" style="margin-top:16px"><h3>${r.name}</h3><p class="lead">${r.terms}</p></div>
      <div class="list" style="margin-top:16px;padding:6px 16px">
        <div class="sumrow"><span>Cost</span><b class="num">${r.cost.toLocaleString()} pts</b></div>
        <div class="sumrow"><span>Your balance</span><b class="num">${S.points.toLocaleString()} pts</b></div>
        <div class="sumrow total"><span>After redeeming</span><b class="num" style="color:${short > 0 ? 'var(--loss)' : 'inherit'}">${(S.points - r.cost).toLocaleString()} pts</b></div>
        <div class="sumrow"><span>Valid for</span><b>${r.valid} days</b></div>${r.tier ? `<div class="sumrow"><span>Tier required</span><b>${r.tier}</b></div>` : ''}</div>
      <div class="sh-pad" style="margin-top:18px"><button class="btn primary block" data-a="redeem" data-id="${r.id}" ${locked || short > 0 ? 'disabled' : ''}>${locked ? `${icon('lock')}${r.tier} only` : short > 0 ? `Need ${short.toLocaleString()} more pts` : `${icon('gift')}Redeem for ${r.cost.toLocaleString()} pts`}</button>
      ${short > 0 && !locked ? `<button class="btn ghost block" style="margin-top:6px" data-a="push" data-s="badges" data-p="{}">How to earn points</button>` : ''}</div>` };
  },
  vrlaunch: (p) => ({ title: 'VR', body: `<div class="sh-pad" style="text-align:center"><span class="stk red pop">${icon('vr')}Headset ready</span><h3 style="margin-top:18px">Put it on</h3><p class="lead">“${esc(p.t)}” is ready on your paired headset.</p><button class="btn primary block" style="margin-top:18px" data-a="closeSheet">Done</button><p class="foot" style="padding:12px 0 0">Prototype: no headset connection.</p></div>` }),
  sources: () => ({ title: 'Data', body: `<div class="sh-pad"><h3>Real data</h3><p class="lead">Football facts in this prototype come from public sources (snapshot ${META.snapshot}). Where a source has no data, the app says so instead of making it up.</p></div>
    <div class="list" style="margin-top:16px">${META.sources.map((s) => `<a class="row" href="${s.url}" target="_blank" rel="noopener"><span class="ri red">${icon('external', 16)}</span><span class="rt"><b style="font-size:14.5px">${s.label}</b></span></a>`).join('')}</div>
    <p class="list-f">Sample only: your account, XP/points, fan votes, forum comments, prices, Tap-Tap counts and the live/full-time simulations.</p>` }),
};
export const ALERTS = {
  logout: { t: 'Log out?', m: 'Your XP, streak and favourites are saved to your account.', ok: 'Log out', act: 'logout' },
  delete: { t: 'Delete account?', m: 'This permanently removes your XP, tier, favourites and comments. It can’t be undone.', ok: 'Delete', act: 'deleted', destructive: true },
};
