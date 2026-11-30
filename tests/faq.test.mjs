// Run: node tests/faq.test.mjs — v0.11.83 (owner picks P1 + T1 + R1): the FAQ (js/core/faq.js), modelled on Selene's.
// The gates on real saves, the unfolding (fresh phone, new entries, seen), the storage text, search, the per-tab entries,
// and the answers' numbers against the game's own values (so a balance change can't leave the FAQ stale).
import { readFileSync } from 'node:fs';
import { FAQ, FAQ_TEST, FAQ_TAB, FAQ_KEY, faqState, faqText, faqCheck, faqList, faqHasNew, faqSeen, faqMatch } from '../js/core/faq.js';
import { newGame, ensureBars, deserialize, SATIETY_PER_HOUR, HUNGRY_AT, STARVE_HP_PER_HOUR, COIL_GROWTH, coilMult, fmtMult, breakAt, realmName, ITEM_CAP, USE_CAP, REL_MAX, bumpRel, inAct1 } from '../js/core/game.js';
import { FAM, FED_EXTRA_PER_HOUR, YUKI_CAP, YUKI_HOURS } from '../js/core/tasks.js';
import { PRIMARIES, COL_GROUPS } from '../js/story/meridians.js';
import { CONDENSE_SIT_COST, FAIL_XP_FRACTION } from '../js/core/formulas.js';
import { TARGETS, HEAD_START } from '../js/core/coil.js';
import { LONG_CAL, BL_SPAN, calMinutes } from '../js/core/calendar.js'; // v0.11.259 (owner pick OC-A, OC4)
import '../js/story/prologue.js'; // the scenes and the Coil hooks, as in the game

let pass = 0, fail = 0;
const assert = (c, l) => { if (c) { pass++; console.log('  PASS ', l); } else { fail++; console.error('  FAIL ', l); } };
const load = (f) => deserialize(readFileSync(new URL(`../saves/${f}`, import.meta.url), 'utf8'), { force: true });
const text = (q, g = {}) => { const e = FAQ.find(([x]) => x === q); return typeof e[1] === 'function' ? e[1](g) : e[1]; };
const plain = (s) => s.replace(/<[^>]+>/g, '');

// the list itself
const qs = FAQ.map(([q]) => q);
assert(FAQ.length === 27 && new Set(qs).size === qs.length, `27 entries, no question twice (v0.11.300: Words; v0.11.109: Flight; v0.11.150: The Android app; v0.11.289: Limits you have hit; v0.11.291: Bone-work; v0.11.296: Stances; v0.11.297: The Crimson Lotus) (${FAQ.length})`);
assert(FAQ.every(([, , gate]) => gate in FAQ_TEST), 'every entry has a known gate');
assert(Object.keys(FAQ_TEST).every((k) => FAQ.some(([, , gate]) => gate === k)), 'every gate opens at least one entry');
assert(Object.values(FAQ_TAB).every((q) => FAQ.find(([x]) => x === q)?.[2] === 'start'), 'every tab\'s entry exists and is there from a new game (the James tab\'s button finds its entry on Day 1)');
assert(FAQ_KEY === 'boneash.faq.v1', 'the phone key is boneash.faq.v1 (never renamed)');
const fresh = ensureBars(newGame(7, { closed: true }));
assert(FAQ.every(([q, a]) => !/undefined|NaN|\[object/.test(typeof a === 'function' ? a(fresh) : a) && !/undefined|NaN/.test(typeof a === 'function' ? a({}) : a)), 'no answer shows undefined or NaN (a game, and none)');
assert(FAQ.every(([, a]) => !/\bd6\b|🎲|a 6 always/.test(typeof a === 'function' ? a(fresh) : a)), 'no answer talks of dice');

// v0.11.150 (owner pick BL1, FQ-e; Fable's text): the Android app entry, there from the start, its link from update.js, and every
// button it names drawn by main.js or update.js (so a renamed button can't leave the FAQ stale)
{ const { APK_URL } = await import('../js/core/update.js');
  const app = text('The Android app'), main = ['../js/main.js', '../js/core/update.js'].map((f) => readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n'); // v0.11.187 (U1): the second button's label lives in update.js (goLabel)
  assert(FAQ.find(([q]) => q === 'The Android app')[2] === 'start' && app.includes(`<a href="${APK_URL}">${APK_URL}</a>`), 'FQ-e: the Android app entry is there from the start, with the APK link from update.js');
  const named = [...app.matchAll(/<b>([^<]+)<\/b>/g)].map((m) => m[1]).filter((x) => !['Saves', 'Settings'].includes(x));
  const missing = named.filter((x) => !main.includes(x.replace(/'/g, "\\'")) && !main.includes(x));
  assert(named.length >= 10 && !missing.length, `FQ-e: every button the entry names is drawn by main.js (${named.length} named; missing: ${missing.join(', ') || 'none'})`); }
// the numbers come from the game
const fed = plain(text('HP, Convergence and Fed'));
assert(fed.includes(`drops ${SATIETY_PER_HOUR} an hour (${SATIETY_PER_HOUR + FED_EXTRA_PER_HOUR} while working`) && fed.includes(`Below ${HUNGRY_AT}`) && fed.includes(`${STARVE_HP_PER_HOUR} HP an hour`), 'Fed: the rates, the hunger line and starving from game.js / tasks.js');
const fam = plain(text('Work cards and familiarity'));
assert([1, 2, 3].every((t) => fam.includes(`${FAM[t].name} at ${FAM[t].at}`) && fam.includes(`×${FAM[t].speed}`)) && fam.includes(`×${USE_CAP}`), 'familiarity: the three steps, their counts and speeds from FAM');
assert(fam.includes(`not towards ${FAM[3].name} (${FAM[1].name} · 5/${FAM[2].at} to ${FAM[2].name})`) && fam.includes(`the same steps of ${FAM[1].at}, ${FAM[2].at} and ${FAM[3].at}`) && !fam.includes('step and count') && fam.includes('to every work card on the screen'), 'familiarity (v0.11.155, FD1, D1): the count is to the next step, the same steps on every card, as the card line reads (tasks.js famLine); RV1 (FW): a drill shares to work cards only (tasks.js learn)');
const g2 = load('v0.11.7-long-forest-coil2.json');
const coil = plain(text('The Coil', g2));
assert(coil.includes(`1 + ${COIL_GROWTH} × earlier Coils`) && coil.includes(`×${fmtMult(coilMult(g2))} this Coil`) && g2.coil.n === 2 && coilMult(g2) === 1 + COIL_GROWTH, 'the Coil: the bonus from COIL_GROWTH, this Coil\'s from the save (Coil 2)');
assert(coil.includes('A Coil ended by choice (Bite the tail, or going round again at the end of Act 1) still raises the Coil number, but adds nothing to the faster learning, with one exception: at the end of an Act 1 James won') && coil.includes('An Act 1 that ended with James taken adds nothing.') && coil.includes('which starts the act he is in over') && coil.includes(`1 + ${COIL_GROWTH} × earlier Coils that count)`) && plain(text('Skills and checks', g2)).includes('Every earlier Coil that counts (see The Coil)'), 'v0.11.86 (#53, C1 + G1 + W1), v0.11.106 (RA1): the FAQ says a Coil ended by choice adds no bonus, except at the end of a won Act 1');
assert(plain(text('Skills and checks', g2)).includes(`×${fmtMult(coilMult(g2))}`) && plain(text('Skills and checks')).includes(`fail pays ${Math.round(FAIL_XP_FRACTION * 100)}%`), 'skills: the Coil bonus and the fail share');
assert(/costs sleep: at dawn only half/.test(plain(text('Days, sleep and the night'))) && /after a fight in the night, only half/.test(plain(text('HP, Convergence and Fed'))), 'the night: a fight in the night costs sleep, half back at dawn (v0.11.92, O1)');
assert(/01:00 and 02:00\. The hours he sleeps before it give HP and Convergence back as resting does, so an early bed meets it with more \(v0\.11\.143\)\. He sleeps on after it/.test(plain(text('Days, sleep and the night'))), 'the night: the hours asleep before the attack regenerate as resting (v0.11.143, NF1 / RN1 FQ-A, Fable\'s words)');
assert(plain(text('Days, sleep and the night')).includes('ends at midnight (00:00') && !/push|exhaust/i.test(plain(text('Days, sleep and the night'))) && !FAQ.some(([q, a]) => /push through|exhausted/i.test(typeof a === 'function' ? a(fresh) : a)), 'the night: midnight, no Push through the night or Exhaustion anywhere in the FAQ (v0.11.91)');
assert(plain(text('Meditation, Saturation and realms')).includes(`${CONDENSE_SIT_COST} Qi`) && plain(text('Meditation, Saturation and realms')).includes(`${breakAt()}%`) && plain(text('Meditation, Saturation and realms')).includes(realmName(1)), 'meditation: the sit\'s Qi, the breakthrough point, the realm names');
// v0.11.257 (owner pick P27-A, FQ; P26-A review M1's note): "every realm needs more sits than the last" was false (the long calendar
// 950 sits for every realm 6–13, the old calendar from realm 11); the claim now "at least as many", read against sitGain on both calendars
{ const { sitGain, MAX_REALM } = await import('../js/core/game.js'); const { LONG_CAL } = await import('../js/core/calendar.js');
  const ms = plain(text('Meditation, Saturation and realms'));
  const sits = (cal, r) => { const gn = sitGain(cal ? { cal, james: { realm: r } } : { james: { realm: r } }); return gn > 0 ? Math.ceil(95 / gn) : Infinity; };
  const rows = [0, LONG_CAL].map((cal) => Array.from({ length: MAX_REALM }, (_, r) => sits(cal, r)));
  const atLeast = rows.every((row) => row.every((n, r) => r === 0 || n >= row[r - 1]));
  const strict = rows.every((row) => row.every((n, r) => r === 0 || n > row[r - 1]));
  assert(ms.includes('each realm needs at least as many sits as the last') && !/more sits than the last/.test(ms) && atLeast && !strict && rows[1][6] === rows[1][13], `FQ (P27-A): the sits a realm never fall on either calendar, and "more than the last" is false (long ${rows[1].join(' / ')}; old ${rows[0].join(' / ')})`); }
assert(plain(text('What is the goal?')).includes(`Coil ${TARGETS[0]}`) && plain(text('What is the goal?')).includes(`Coil ${TARGETS[1]}`), 'the goal: the targets from coil.js');
assert(plain(text('What carries over')).includes(`${Math.round(HEAD_START * 100)}%`) && plain(text('The hammerspace')).includes(`${ITEM_CAP}`) && plain(text('Yuki\'s job')).includes(`×${YUKI_CAP}`), 'carry-over head start, the hammerspace cap and Yuki\'s cap from the game');
{ const { YUKI_BEST } = await import('../js/core/tasks.js'); const yj = plain(text('Yuki\'s job')); assert(yj.includes(`from ×1 up to ×${YUKI_CAP} at ${YUKI_BEST} practice`) && yj.includes('a haul with no catch counts half') && yj.includes('even one she eats herself for lack of room') && yj.includes('kept across Coils') && !yj.includes('(up to ×'), `FQ (v0.11.159, Fable's sentence): Yuki's job says her best at ${YUKI_BEST}, the half count and the carry-over (${yj.slice(-260)})`); }
// v0.11.118 (owner pick YK1; Fable's texts): the d8 haul as the game's table, and her Fight held at James's GU
{ const { YUKI_D8 } = await import('../js/core/tasks.js');
  assert(YUKI_D8.join() === '0,0,0.5,0.5,1,1,2,2' && plain(text('Yuki\'s job')).includes('Each haul is a d8: 1–2 nothing, 3–4 half the job\'s haul, 5–6 the haul, 7–8 double.'), 'YK1: Yuki\'s job tells the d8 the game rolls');
  assert(plain(text('Skills and checks')).includes('never past James\'s GU') && plain(text('Skills and checks')).includes('the lower of the two'), 'YK1: Skills and checks tells her Fight is held at his GU'); }
assert(plain(text('Skills and checks')).includes("Of the XP she can't keep, 10% goes through the bond to his GU; the rest is lost."), 'LX1 (Fable\'s text): Skills and checks tells a tenth of what she can\'t keep goes to his GU');
assert(plain(text('Yuki\'s job')).includes(`${String(YUKI_HOURS[0]).padStart(2, '0')}:00 and ${YUKI_HOURS[1]}:00`), 'Yuki\'s hours from tasks.js');
assert(plain(text('Meridians')).includes(`${PRIMARIES.length} primaries and their ${COL_GROUPS.reduce((n, c) => n + c.size, 0)} collaterals`) && PRIMARIES.length === 12, 'the meridian counts from meridians.js (12 and 66)');
{ const gr = ensureBars(newGame(7, { closed: true })); bumpRel(gr, 'Mei Lin', 999, -999); assert(gr.rel['Mei Lin'].f === REL_MAX && gr.rel['Mei Lin'].a === -REL_MAX && plain(text('People, friendship and affection')).includes(`−${REL_MAX} to ${REL_MAX}`), 'the relationship range: the game clamps at the number the FAQ names'); }
assert(plain(text('People, friendship and affection')).includes('the Village, after the people, has friendship only'), 'v0.11.137 (HV1, VD; Fable L6): the FAQ says the Village shows friendship only (v0.11.297, P65 RV-A L1: "after the people", the Crimson Lotus row now follows)');
{ // v0.11.259 (owner pick OC-A, OC4): on the long calendar, as every game since the flip: Act 1 from Day 44 (story day 8), its deadline Day 103 (story day 21)
  const a1 = { cal: LONG_CAL, calBl: BL_SPAN, flags: { ending: 'won' }, scene: 'fo_start', minutes: 0 }; a1.minutes = calMinutes(a1, 8, 6);
  assert(a1.minutes === 43 * 1440 + 6 * 60 && inAct1(a1) && !inAct1({ ...a1, minutes: a1.minutes - 1 }) && plain(text('Act 1', a1)).includes('runs from Day 44') && plain(text('Act 1', a1)).includes('on Day 103'), 'Act 1 starts on Day 44 (story day 8; inAct1), its deadline Day 103, as the FAQ says'); }
// v0.11.109 (owner pick FL1): the Flight entry's numbers from game.js, and its gate at Foundation
{ const { FLY_MIN, FLY_FROM_REALM, flightMinutes } = await import('../js/core/game.js');
  const gf = ensureBars(newGame(7, { closed: true })); gf.james.realm = FLY_FROM_REALM;
  assert(plain(text('Flight')).includes(`never less than ${FLY_MIN} minutes`) && plain(text('Flight')).includes(`a 40-minute walk is a ${flightMinutes(gf, 40)}-minute flight`) && FLY_FROM_REALM === 1, 'Flight: the floor and the 40-minute example from game.js');
  gf.james.realm = 2; assert(plain(text('Flight')).includes(`about ${flightMinutes(gf, 40)}`), 'Flight: one realm on, from game.js');
  const g0 = ensureBars(newGame(7, { closed: true })); assert(!FAQ_TEST.fly(g0) && FAQ_TEST.fly({ ...g0, james: { ...g0.james, realm: 1 } }), 'Flight unlocks at Foundation'); }
// numbers that live only in the UI's code (main.js imports the DOM, so it is read as text)
{ const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  const sizes = /TEXT_SIZES = \[([\d, ]+)\]/.exec(main)[1].split(',').map(Number);
  assert(plain(text('Saving and settings')).includes(`text size (${sizes[0]}–${sizes[sizes.length - 1]}%)`), 'text sizes from main.js');
  assert(/BAK = \{ '5m': 5 \* 60e3, '30m': 30 \* 60e3, '2h': 120 \* 60e3 \}/.test(main) && plain(text('Saving and settings')).includes('after 5 minutes, 30 minutes and 2 hours of play'), 'the backups\' times from main.js');
  assert(/HOLD_MS = 500\b/.test(main) && plain(text('How do I play?')).includes('Hold a card for half a second'), 'hold for half a second (HOLD_MS)');
  assert((main.match(/\$\{slot\(\d\)\}/g) || []).length === 3 && plain(text('Saving and settings')).includes('three slots'), 'three save slots'); }
// every bold label is a word the game uses (a button, a card, a tab), so the FAQ can't name a control that doesn't exist
{ const src = ['js/main.js', 'js/core/update.js', 'js/core/game.js', 'js/core/tasks.js', 'js/core/forms.js', 'js/core/meditate.js', 'js/core/coil.js', 'js/story/coil_scenes.js', 'js/story/prologue.js', 'js/story/longforest.js', 'js/story/again.js', 'js/core/replies.js', 'js/story/meridians.js', 'index.html'].map((f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')).join('\n').toLowerCase();
  const OWN = new Set(['kept:', 'back to the act\'s start:', /* v0.11.116 (WA2): the Fights entry's two headings */ 'the rhythm:', 'the song:', 'work', 'story', 'convergence', 'cycle', 'fed', 'hp', 'familiarity', 'check', 'spar', 'brawl', 'great root-kin', 'friendship', 'affection', 'bonesinger', 'saturation', 'coil', 'james green', 'act 1', 'hold a card', 'walks:', 'crossings:', 'with company:', /* v0.11.293 (P61-A): the Act 1 tier's pieces, named in story/crafting_texts.js */ 'antler edge', 'wyrm-scale coat', 'hull-shard charm']); // v0.11.109 (FL1): the Flight entry's two headings; v0.11.197 (C1): its third
  const missing = [];
  for (const [q, a] of FAQ) for (const m of (typeof a === 'function' ? a(fresh) : a).matchAll(/<b>(.+?)<\/b>/g)) { const t = m[1].toLowerCase().replace(/\s+/g, ' '); if (!OWN.has(t) && !src.includes(t)) missing.push(`${q}: ${m[1]}`); }
  assert(!missing.length, `every bold label is the game's own words (${missing.join('; ') || 'all found'})`); }

// the gates on real games
const on = (g, ctx) => Object.keys(FAQ_TEST).filter((k) => FAQ_TEST[k](g, ctx));
assert(on(fresh).join() === 'start', `a new game: only the start entries (${on(fresh)})`);
assert(on(fresh, { meditate: true }).join() === 'start,sit', 'the Meditate group on screen opens meditation');
const g1 = load('v0.8.5-day1-stream.json');
const g4 = load('v0.8.5-day4-mei-lin.json');
const a1 = load('v0.11.7-act1-coil2.json');
const lf0 = load('v0.8.5-long-forest-start.json');
assert(on(g2).includes('rewind') && on(g2).includes('coil') && on(g2).includes('work') && on(g2).includes('forest'), `the Long Forest on Coil 2: rewind, coil, work, forest (${on(g2)})`);
assert(on(a1).includes('act1') && !on(g1).includes('act1') && !on(g4).includes('act1'), `Act 1 only once in it (Act 1: ${on(a1)})`);
assert(!on(g1).includes('rewind') && !on(g1).includes('coil'), `Day 1, Coil 1: no Coil entries (${on(g1)})`);
assert(on(lf0).includes('forest') && !on(g1).includes('forest'), 'the Long Forest entry once reached');
const gf = ensureBars(newGame(7, { closed: true })); gf.combat = { enemies: [] };
assert(on(gf).includes('fight'), 'a fight on screen opens Fights');
const gp = ensureBars(newGame(7, { closed: true })); gp.rel = { Yuki: { f: 5, a: 0 }, Village: { f: 1, a: 0 } };
assert(!on(gp).includes('people'), 'Yuki and the Village alone are not people met');
gp.rel['Mei Lin'] = { f: 2, a: 0 }; gp.inventory = { hare_raw: 1 };
assert(on(gp).includes('people'), 'a person met opens People');
const gy = ensureBars(newGame(7, { closed: true })); gy.yuki.realm = 2;
assert(on(gy).includes('form'), 'Yuki at Core Formation (a second form) opens her forms');

// the unfolding (Selene's rules)
let st = faqState(null);
assert(st.fresh && st.u.start === 1, 'no state on the phone: a fresh one');
assert(faqState('{bad json').fresh && faqState('{"x":1}').fresh, 'junk on the phone: a fresh one');
faqCheck(st, g2);
assert(!faqHasNew(st) && faqList(st, g2).every((e) => !e.isNew) && faqList(st, g2).length > 7, 'first run on a phone: everything this save reached opens, none of it new');
st = faqState(faqText({ u: { start: 1 }, seen: {} }));
assert(!st.fresh, 'a kept state is not fresh');
faqCheck(st, fresh);
assert(!faqHasNew(st) && faqList(st, fresh).length === 10, 'the start entries (10) are never new');
const changed = faqCheck(st, g2);
const list = faqList(st, g2);
assert(changed && faqHasNew(st) && list.filter((e) => e.isNew).length === list.length - 10, `a later save on a phone that has the FAQ: its new entries are new (${list.filter((e) => e.isNew).map((e) => e.q)})`);
const first = list.find((e) => e.isNew).q;
assert(faqSeen(st, first) && !faqSeen(st, first) && !faqList(st, g2).find((e) => e.q === first).isNew, 'opening an entry marks it seen, once');
const back = faqState(faqText(st));
assert(!back.fresh && back.seen[first] === 1 && JSON.stringify(back.u) === JSON.stringify(st.u), 'the phone\'s text round-trips (unlocks and seen)');
assert(!faqCheck(back, g2), 'nothing new on the same save: no save to the phone');
faqCheck(back, g1);
assert(faqList(back, g1).length === faqList(back, g2).length, 'a new game keeps what the phone unlocked');
const order = faqList(back, g2).map((e) => e.q);
assert(order.join('|') === qs.filter((q) => order.includes(q)).join('|'), 'entries keep the FAQ\'s order');

// search
assert(faqMatch('Days, sleep and the night', text('Days, sleep and the night'), ['sleep', 'night']) && !faqMatch('Days, sleep and the night', text('Days, sleep and the night'), ['sleep', 'zebra']), 'search: every word must be in the question or answer');
assert(!faqMatch('X', '<b>bold</b>', ['b>']) && faqMatch('X', '<b>bold</b>', ['bold']), 'search reads the text, not the tags');

// v0.11.103 (BF1, Opus's review low 2): the browser test puts each name into a CSS selector `details[data-faq="…"]`
{ const bad = FAQ.map(([q]) => q).filter((q) => /["\\]/.test(q)); assert(bad.length === 0, `no FAQ question holds a double quote or a backslash (the browser test's selectors) (${JSON.stringify(bad)})`); }

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
