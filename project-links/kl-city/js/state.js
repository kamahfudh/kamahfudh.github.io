import { user, klcGames, NEXT_KICKOFF, TODAY } from './data.js';

export const S = {
  theme: 'dark',            // 'dark' | 'light' | 'system'
  authed: false,
  guest: false,
  matchState: 'pre',        // 'pre' (real) | 'live' | 'post' (simulations of the real fixture)
  tab: 'home',
  follow: new Set(user.teams),
  followPlayers: new Set(user.players),
  watch: new Set(['next']),
  xp: user.xp,
  points: user.points,
  redeemed: [],
  read: new Set(['n6', 'n7', 'n8', 'n9']),
  level: user.level,
  bag: [],
  live: { min: 63, h: 1, a: 0, taps: 0 },
  notifMaster: true,
  notif: {},
  reminder: {},
  predictions: {},
  quickPick: null,
  quests: { q1: 0, q2: 0 },
  avatar: 'red',
  linked: { apple: true, google: false },
};

// The real "today" is 7 Oct 2026. Live/post simulate matchday (11 Oct).
export const today = () => (S.matchState === 'pre' ? TODAY : '2026-10-11');
export const nowTime = () => (S.matchState === 'pre' ? new Date('2026-10-07T12:00:00+08:00') : NEXT_KICKOFF);

// SIMULATION script for KL City v DPMM (used only in live/post prototype states; real squad names)
export const SIM_EVENTS = [
  { min: 17, side: 'home', type: 'yellow', who: 'Zhafri Yahya' },
  { min: 38, side: 'home', type: 'goal', who: 'Paulo Josué', assist: 'Reagy Ofosu' },
  { min: 52, side: 'away', type: 'yellow', who: 'DPMM player' },
  { min: 58, side: 'home', type: 'var', who: 'Penalty check: no penalty' },
  { min: 61, side: 'home', type: 'sub', who: 'Hazwan Bakri', out: 'Rafie Yaacob' },
];
export const SIM_POST = [
  { min: 74, side: 'away', type: 'goal', who: 'DPMM player' },
  { min: 88, side: 'home', type: 'goal', who: 'Reagy Ofosu', assist: 'Paulo Josué' },
];

export const nextGame = () => {
  const g = { ...klcGames.find((x) => x.id === 'next') };
  if (S.matchState === 'live') Object.assign(g, { status: 'LIVE', hs: S.live.h, as: S.live.a, min: S.live.min, sim: true });
  if (S.matchState === 'post') Object.assign(g, { status: 'FT', hs: 2, as: 1, sim: true });
  return g;
};

export const notifOn = (k) => S.notif[k] !== false;
export function fmtDate(iso, opts = { weekday: 'short', day: 'numeric', month: 'short' }) {
  return new Date(iso + 'T12:00:00+08:00').toLocaleDateString('en-GB', opts);
}
export const levelFor = (xp) => ({ level: 14 + Math.floor(Math.max(0, xp - 1240) / 260), into: xp % 260, need: 260 });
