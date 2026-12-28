// App data. Football facts come from js/realdata.js (real, sourced snapshot).
// This file holds: news written from real reports (with source links), and
// clearly-labelled SAMPLE data for things no public source has (the user's
// account, fan comments, vote splits, prices, Tap-Tap counts).
export { META, clubs, tables, klcGames, globalMatches, squad, mslResults, mslScorers, playerStats } from './realdata.js';

export const TODAY = '2026-10-07';
export const NEXT_KICKOFF = new Date('2026-10-11T20:15:00+08:00'); // TheSportsDB: KL City v DPMM, Malaysia Cup

export const leagues = {
  msl: { id: 'msl', name: 'Liga Super', full: 'Malaysia Super League', short: 'MSL', country: 'Malaysia' },
  mc: { id: 'mc', name: 'Piala Malaysia', full: 'Malaysia Cup', short: 'CUP', country: 'Malaysia' },
  epl: { id: 'epl', name: 'Premier League', short: 'EPL', country: 'England' },
  lal: { id: 'lal', name: 'La Liga', short: 'LIGA', country: 'Spain' },
  sea: { id: 'sea', name: 'Serie A', short: 'SA', country: 'Italy' },
  bun: { id: 'bun', name: 'Bundesliga', short: 'BL', country: 'Germany' },
  l1: { id: 'l1', name: 'Ligue 1', short: 'L1', country: 'France' },
};

export const posName = { GK: 'Goalkeeper', DF: 'Defender', MF: 'Midfielder', FW: 'Forward' };
export const natName = { MAS: 'Malaysia', PHI: 'Philippines', AUS: 'Australia', GER: 'Germany', UKR: 'Ukraine' };

// News: headlines and summaries written from real reports; images are illustrative.
export const articles = [
  { id: 'k6', club: true, cat: 'Club', hot: true, img: 'assets/img/stadium-night.webp', date: '2026-10-07', ago: 'Today',
    title: 'Cup night in Cheras: KL City host DPMM on Sunday',
    dek: 'The Malaysia Cup tie kicks off at 8.15pm at Kuala Lumpur Stadium, six weeks after Paulo Josué’s stoppage-time winner against the same opponents.',
    body: ['KL City return to Cheras on Sunday 11 October for a Malaysia Cup meeting with DPMM. Kick-off is 8.15pm.', 'The sides met in the Super League on 29 August, when Paulo Josué scored in the 92nd minute to give a ten-man City their first win of the season.', 'Dollah Salleh’s side sit sixth in the league after five matches: two wins and three defeats.'],
    src: 'TheSportsDB fixture list', url: 'https://www.thesportsdb.com/team/139324-kuala-lumpur-city' },
  { id: 'k5', club: true, cat: 'Club', img: 'assets/img/training.webp', date: '2026-09-14', ago: '14 Sep',
    title: 'Dollah admits the gap to Selangor after 3–0 defeat at MBPJ',
    dek: 'The head coach switched to a 5-4-1 during the match after his first plan with Rafie Yaacob and Paulo Josué up front did not work.',
    body: ['KL City lost 3–0 to Selangor at MBPJ Stadium in their fifth league match of the season.', 'Head coach Dollah Salleh acknowledged the difference in level between the sides and changed shape to a 5-4-1 during the game.'],
    src: 'RTM Berita', url: 'https://berita.rtm.gov.my/?p=693682' },
  { id: 'k4', club: true, cat: 'Club', img: 'assets/img/celebration.webp', date: '2026-09-04', ago: '4 Sep',
    title: 'Josué double as KL City come from behind at Kelantan Red Warrior',
    dek: 'Adam Nor Azlin equalised after half-time and the captain scored twice to seal a 3–1 away win in Kota Bharu.',
    body: ['Kelantan Red Warrior led through P. D. Musa just before half-time at the Sultan Muhammad IV Stadium.', 'Adam Nor Azlin levelled on 51 minutes. Paulo Josué then scored on 57 and 89 minutes to complete the comeback.'],
    src: 'Molek FM', url: 'https://www.molekfm.audio/kl-city-bangkit-atasi-krw/' },
  { id: 'k3', club: true, cat: 'Club', img: 'assets/img/tifo-fans.webp', date: '2026-08-29', ago: '29 Aug',
    title: 'Josué strikes late as 10-man KL City beat DPMM',
    dek: 'Gary Steven Robbat was sent off in the 91st minute. A minute later the captain found the winner, City’s first of the season.',
    body: ['Paulo Josué scored in the 92nd minute at the KLFA Stadium in Cheras to give KL City a 1–0 win over DPMM.', 'Midfielder Gary Steven Robbat had been sent off a minute earlier. DPMM coach Jamie McAllister was also dismissed after the restart.', 'Coach Dollah Salleh compared the result to winning a trophy after a difficult start to the campaign.'],
    src: 'New Straits Times', url: 'https://www.nst.com.my/sports/football/2026/08/1521388/josue-strikes-late-10-man-kl-city-beat-dpmm' },
  { id: 'k2', club: true, cat: 'Club', img: 'assets/img/signing.webp', date: '2026-08-25', ago: '25 Aug',
    title: 'Player shortage ends in RM50,000 fine and 3–0 loss',
    dek: 'An influenza outbreak hit 13 players and two officials. City could not field a registered squad at Negeri Sembilan and were fined.',
    body: ['KL City were handed a 3–0 defeat and an RM50,000 fine after they were unable to field enough registered players for the opening match against Negeri Sembilan.', 'Days later they started the home game against Kuching City with ten players and one substitute, and lost 6–0.'],
    src: 'New Straits Times', url: 'https://www.nst.com.my/sports/football/2026/08/1518489/kl-citys-player-shortage-ends-rm50000-fine-and-3-0-loss' },
  // Global — written from real results (openfootball)
  { id: 'g1', cat: 'La Liga', hot: true, img: 'assets/img/euro-stadium.webp', date: '2026-09-20', ago: '20 Sep',
    title: 'Atlético edge Real Madrid 2–1 in the Madrid derby',
    dek: 'Barcelona won 3–1 at Sevilla and lead La Liga by five points after seven matches.', body: ['Atlético Madrid beat Real Madrid 2–1.', 'Barcelona have 21 points from seven matches. Atlético and Real Betis are on 16.'], src: 'Results: openfootball', url: 'https://github.com/openfootball/football.json' },
  { id: 'g2', cat: 'Premier League', img: 'assets/img/stadium-night.webp', date: '2026-09-20', ago: '20 Sep',
    title: 'Brighton stun Arsenal 3–0 as Man City go top',
    dek: 'City beat Sunderland 5–3 to move to 15 points from five matches. Arsenal are three behind.', body: ['Brighton & Hove Albion beat Arsenal 3–0 on Saturday.', 'Manchester City beat Sunderland 5–3 and lead the table on 15 points.'], src: 'Results: openfootball', url: 'https://github.com/openfootball/football.json' },
  { id: 'g3', cat: 'Ligue 1', img: 'assets/img/euro-stadium.webp', date: '2026-09-20', ago: '20 Sep',
    title: 'PSG win Le Classique 2–1 in Marseille',
    dek: 'Monaco still lead Ligue 1 on 13 points. Lyon thrashed Rennes 4–0.', body: ['Paris Saint-Germain won 2–1 at Olympique de Marseille.', 'Monaco top the table on 13 points after five matches.'], src: 'Results: openfootball', url: 'https://github.com/openfootball/football.json' },
  { id: 'g4', cat: 'Bundesliga', img: 'assets/img/stadium-night.webp', date: '2026-09-19', ago: '19 Sep',
    title: 'Dortmund win at Stuttgart to lead the Bundesliga',
    dek: 'BVB’s 1–0 win takes them to 12 points from four matches, two clear of Bayern.', body: ['Borussia Dortmund won 1–0 away at VfB Stuttgart.', 'They lead on 12 points. Bayern and Freiburg have 10.'], src: 'Results: openfootball', url: 'https://github.com/openfootball/football.json' },
  { id: 'g5', cat: 'Serie A', img: 'assets/img/euro-stadium.webp', date: '2026-09-19', ago: '19 Sep',
    title: 'Roma and Inter share four goals, Lazio join them on 13',
    dek: 'Three clubs are level at the top of Serie A after five rounds.', body: ['AS Roma and Inter drew 2–2.', 'Roma, Inter and Lazio all have 13 points.'], src: 'Results: openfootball', url: 'https://github.com/openfootball/football.json' },
];

// SAMPLE: fan-forum comments (user-generated content does not exist yet)
export const comments = [
  { who: 'cityboys_haikal', tier: 'Legend', ago: '1h', text: 'Josué again. Captain in every sense. See everyone in Cheras on Sunday.', likes: 214 },
  { who: 'nurul.klfc', tier: 'Senior', ago: '58m', text: 'After that August, any win feels like a final. Full house for DPMM please.', likes: 96 },
  { who: 'farid88', tier: 'Rookie', ago: '20m', text: 'First season following properly. This app is how I keep up!', likes: 12 },
];

// SAMPLE: the signed-in user
export const user = {
  name: 'Aiman Rahman', handle: 'aiman.klfc', email: 'aiman.rahman@example.com',
  level: 14, xp: 1240, xpNext: 1500, points: 2340, streak: 7, tier: 'Senior',
  teams: ['klc', 'sel', 'g-manchester-city-fc', 'g-fc-barcelona', 'g-borussia-dortmund'], players: [28, 10, 1],
};
export const TIER_ORDER = ['Rookie', 'Senior', 'Legend'];
export const tiers = [
  { id: 'Rookie', min: 0, max: 999, perks: ['Access to fan forums', 'Match prediction games'] },
  { id: 'Senior', min: 1000, max: 4999, perks: ['Priority ticket access', 'Exclusive news previews', 'Comment highlighting'] },
  { id: 'Legend', min: 5000, max: null, perks: ['Legend profile frame and badge', 'Early access to new merch drops', 'Entry to player meet-and-greet ballots'] },
];
export const earnRules = [
  { icon: 'comment', t: 'Comment on news articles', v: '+5 pts each' },
  { icon: 'users', t: 'Post in fan forums', v: '+10 pts each' },
  { icon: 'newsFill', t: 'Daily news read streak', v: '+15 pts/day' },
  { icon: 'target', t: 'Match prediction wins', v: '+10–60 pts' },
];
// SAMPLE: the user's picks. The matches and results are REAL (2026/27).
export const predictionHistory = [
  { match: 'sel-klc', pick: 'Correct result', got: 0, note: 'Picked a draw' },
  { match: 'krw-klc', pick: 'Correct result', got: 30, note: 'Picked KL City win' },
  { match: 'klc-dpm', pick: 'First to score', got: 20, note: 'Picked KL City' },
  { match: 'klc-kuc', pick: 'Both teams to score', got: 0, note: 'Picked yes' },
];
export const quests = [
  { id: 'q1', t: 'Predict Sunday’s cup tie', xp: 60, prog: 0, of: 1, act: 'predict' },
  { id: 'q2', t: 'Comment on a club story', xp: 10, prog: 0, of: 1, act: 'news' },
  { id: 'q3', t: 'Open the app 7 days in a row', xp: 50, prog: 7, of: 7, done: true },
];

// SAMPLE: commerce (prices are placeholders)
export const merch = [
  { id: 'home', name: 'Home Jersey 26/27', price: 189, kind: 'kit', fill: '#BC1F28', trim: '#FFFFFF', stripes: true },
  { id: 'away', name: 'Away Jersey 26/27', price: 189, kind: 'kit', fill: '#F6F8FA', trim: '#BC1F28' },
  { id: 'third', name: 'Third Jersey 26/27', price: 189, kind: 'kit', fill: '#1A1B25', trim: '#E45D65' },
  { id: 'scarf', name: 'City Boys Scarf', price: 49, kind: 'scarf' },
  { id: 'cap', name: 'Crest Cap', price: 59, kind: 'cap' },
  { id: 'train', name: 'Training Top', price: 129, kind: 'kit', fill: '#272835', trim: '#BC1F28' },
];
export const stands = [
  { id: 'N', name: 'North Stand', tag: 'Home end · loudest', price: 15, left: 412 },
  { id: 'W', name: 'West Grandstand', tag: 'Covered', price: 30, left: 96 },
  { id: 'E', name: 'East Stand', tag: 'Family zone', price: 20, left: 640 },
  { id: 'S', name: 'South Stand', tag: 'Away fans', price: 15, left: 0, soldOut: true },
];
export const devices = [
  { icon: 'phone', name: 'iPhone 15 Pro', where: 'Kuala Lumpur · This device', current: true },
  { icon: 'laptop', name: 'Safari on MacBook Air', where: 'Petaling Jaya · 2 days ago' },
];

// SAMPLE: rewards catalogue (partners, items and point costs to confirm before launch)
export const rewardCats = ['All', 'Food & drink', 'Merch', 'Tickets', 'Experiences'];
export const rewards = [
  { id: 'zus1', cat: 'Food & drink', partner: 'ZUS Coffee', name: 'Any regular coffee', cost: 300, icon: 'cup', valid: 30, terms: 'One regular-size drink at any ZUS Coffee outlet in Malaysia. Show the code at the counter.' },
  { id: 'zus2', cat: 'Food & drink', partner: 'ZUS Coffee', name: 'RM5 off your order', cost: 150, icon: 'cup', valid: 30, terms: 'Minimum spend RM15. One use per account.' },
  { id: 'store10', cat: 'Merch', partner: 'KLFC Store', name: 'RM10 store voucher', cost: 500, icon: 'voucher', valid: 60, terms: 'Use in the KLFC shop in this app or at the stadium store.' },
  { id: 'scarf', cat: 'Merch', partner: 'KLFC Store', name: 'City Boys Scarf', cost: 1200, merch: 'scarf', valid: 60, terms: 'Collect at the stadium store on any matchday.' },
  { id: 'jersey20', cat: 'Merch', partner: 'KLFC Store', name: '20% off Home Jersey 26/27', cost: 800, merch: 'home', valid: 60, terms: 'Applies to one adult or junior home jersey.' },
  { id: 'north', cat: 'Tickets', partner: 'KL City F.C.', name: 'North Stand ticket', cost: 600, icon: 'ticket', valid: 30, terms: 'One home league or cup match, subject to availability.' },
  { id: 'upgrade', cat: 'Tickets', partner: 'KL City F.C.', name: 'Grandstand upgrade', cost: 1000, icon: 'seat', valid: 30, terms: 'Upgrade an existing North or East Stand ticket to the West Grandstand.', tier: 'Senior' },
  { id: 'tour', cat: 'Experiences', partner: 'KL City F.C.', name: 'Stadium & dressing-room tour', cost: 2500, icon: 'tour', valid: 90, terms: 'Guided tour on a non-matchday for you and one guest.', tier: 'Senior' },
  { id: 'meet', cat: 'Experiences', partner: 'KL City F.C.', name: 'Meet-and-greet ballot entry', cost: 4000, icon: 'users', valid: 90, terms: 'One entry into the next player meet-and-greet ballot.', tier: 'Legend' },
];

// Notification inbox. Match/news items are built from REAL fixtures, results and reports;
// points/reward items are SAMPLE account activity.
export const inbox = [
  { id: 'n1', cat: 'Matches', ago: 'Today, 9:00', spotlight: true, icon: 'bellFill', title: 'Cup tie on Sunday', body: 'KL City v DPMM · Malaysia Cup · Sun 11 Oct, 20:15 at Kuala Lumpur Stadium.', match: 'next', to: ['match', { id: 'next' }] },
  { id: 'n4', cat: 'Matches', ago: '13 Sep', icon: 'whistle', title: 'Full time', body: 'Liga Super, MBPJ Stadium.', match: 'sel-klc', to: ['match', { id: 'sel-klc' }] },
  { id: 'n6', cat: 'Matches', ago: '4 Sep', icon: 'ball', title: 'Goal! Josué 89′', body: 'The captain’s second of the night.', match: 'krw-klc', to: ['match', { id: 'krw-klc', tab: 'timeline' }] },
  { id: 'n7', cat: 'Matches', ago: '29 Aug', icon: 'ball', title: 'Goal! Josué 90+2′', body: 'Ten-man City win it at the death.', match: 'klc-dpm', to: ['match', { id: 'klc-dpm', tab: 'timeline' }] },
  { id: 'n3', cat: 'News', ago: 'Today, 8:00', icon: 'newsFill', title: 'Cup night in Cheras', body: 'KL City host DPMM on Sunday.', article: 'k6', to: ['article', { id: 'k6' }] },
  { id: 'n8', cat: 'News', ago: '20 Sep', icon: 'newsFill', title: 'Barcelona lead La Liga by five', body: 'You follow Barcelona.', article: 'g1', to: ['article', { id: 'g1' }] },
  { id: 'n9', cat: 'News', ago: '20 Sep', icon: 'newsFill', title: 'Man City go top', body: 'You follow Man City.', article: 'g2', to: ['article', { id: 'g2' }] },
  { id: 'n2', cat: 'Rewards', ago: 'Today, 8:30', icon: 'gift', title: 'New reward unlocked', body: 'ZUS Coffee for 300 pts', reward: 'zus1', to: ['rewards', {}], sample: true },
  { id: 'n5', cat: 'Rewards', ago: '4 Sep', icon: 'target', title: '+30 pts', body: 'Prediction correct at Kelantan RW', to: ['badges', {}], sample: true },
];
