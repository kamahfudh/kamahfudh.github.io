// SAMPLE fixtures for 2026 (January to December) that fill the gaps around the real feed.
// Deterministic (seeded), flagged `sample: true`, and never placed inside the real data windows:
//   Liga Super / Malaysia Cup: real KL City games 22 Aug to 11 Oct 2026
//   European leagues: real openfootball fixtures 19 Sep to 18 Oct 2026
// June and July are left empty (off-season and the 2026 World Cup).
import { tables } from './realdata.js';

const TODAY = '2026-10-07';
const REAL = { msl: ['2026-08-22', '2026-10-11'], eu: ['2026-09-19', '2026-10-18'] };
const SEASONS = [['2026-01-02', '2026-05-24'], ['2026-08-01', '2026-12-20']];

function rng(seed) { // mulberry32
  return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const iso = (d) => d.toISOString().slice(0, 10);
const addDays = (s, n) => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const inRange = (d, [a, b]) => d >= a && d <= b;

// Circle-method round robin: every club plays once per round, home/away alternating.
function rounds(clubs) {
  const list = clubs.length % 2 ? [...clubs, null] : [...clubs], n = list.length, out = [];
  for (let r = 0; r < n - 1; r++) {
    const pairs = [];
    for (let i = 0; i < n / 2; i++) {
      const a = list[i], b = list[n - 1 - i];
      if (a && b) pairs.push(r % 2 ? [b, a] : [a, b]);
    }
    out.push(pairs);
    list.splice(1, 0, list.pop());
  }
  return [...out, ...out.map((rd) => rd.map(([h, a]) => [a, h]))]; // second half reversed
}

// Weekly matchdays: the given weekday of every week inside the season windows, minus the real window.
function matchdays(weekday, real) {
  const days = [];
  for (const [a, b] of SEASONS) {
    let d = a; while (new Date(d + 'T12:00:00Z').getUTCDay() !== weekday) d = addDays(d, 1);
    for (; d <= b; d = addDays(d, 7)) if (!inRange(d, real)) days.push(d);
  }
  return days;
}

const goals = (r) => { const x = r(); return x < .28 ? 0 : x < .6 ? 1 : x < .82 ? 2 : x < .94 ? 3 : 4; };

const LEAGUES = [
  // comp, (unused), first day (0 Sun … 6 Sat), kick-off times — every club plays every matchday
  ['msl', 6, 5, ['20:00', '20:15', '21:00']],
  ['epl', 5, 6, ['12:30', '15:00', '17:30']],
  ['lal', 5, 6, ['14:00', '16:15', '18:30', '21:00']],
  ['sea', 5, 6, ['15:00', '18:00', '20:45']],
  ['bun', 5, 6, ['15:30', '18:30']],
  ['l1', 5, 6, ['17:00', '19:00', '21:05']],
];

export const sampleMatches = [];
LEAGUES.forEach(([comp, perDay, weekday, times], li) => {
  const clubs = (tables[comp] || []).map((r) => r.club);
  if (clubs.length < 2) return;
  const r = rng(2026 + li * 101), rr = rounds(clubs);
  matchdays(weekday, comp === 'msl' ? REAL.msl : REAL.eu).forEach((day, k) => {
    let pairs = rr[k % rr.length];
    pairs.forEach(([home, away], i) => {
      const date = comp === 'msl' ? day : addDays(day, i % 2); // Europe splits Sat / Sun
      const m = { id: `s-${comp}-${date}-${i}`, comp, date, time: times[i % times.length], home, away, md: (k % rr.length) + 1, sample: true, status: date < TODAY ? 'FT' : 'NS' };
      if (m.status === 'FT') { m.hs = goals(r); m.as = goals(r); }
      sampleMatches.push(m);
    });
  });
});
sampleMatches.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
