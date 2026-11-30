// Run: node tests/knows.test.mjs — v0.11.299 (owner pick P67-A, WB + RM; `claude/p67-options.md`, `claude/p67-drafts-options.md`):
// the Archive's two folds (js/core/knows.js; Fable's words in js/story/knows_texts.js).
// A the data: 51 entries in 6 parts (41 in 5 before v0.11.300, P68-A LF-a), every scene real, every hub offers its entry (a choice leads
//   there, or a door menu of the hub does: the Long Forest's Go deep); 11 forks, every fork and
//   branch scene real, a branch belongs to one fork only and is reached from its fork in a few choices.
// B What James knows: nothing before a hub; a hub read shows its entries with "?" and the heard line; the place read shows the known
//   line; the counts; any Coil counts; any value present reads as read (a junk or 0 Coil: no Coil shown, RV-A L4); pure.
// C The roads taken: a fork shows once read (or a branch of it); a branch read is named with the Coil it was first read; the rest "?".
// D the real engine: `goTo` marks the scenes (story.js noteSeen), so the page follows play; a rewind of either kind keeps them
//   (coil.js keeps `seen`); a new game starts empty.
// E the texts (D1): every entry has a name, a heard and a known line, within the brief's lengths, no game terms, no canon-card tic;
//   a few pinned; the text lint's pool; What's new and the FAQ's Kept line.
// F the UI: the folds drawn after the Archive's lede and before the Insights, escaped, folded unless opened, their open state kept;
//   the files cached by the service worker; the styles.
// G (RV-A, the P67 cold review's TG1–TG8): every hub listed; no branch leads to another of its fork but the named stages; every
//   label pinned; each fold opened alone; the row markup; the CSS rule; the caps; the archive test's FAQ pin; H2, M1–M3, L1–L5.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from '../js/core/game.js';
import { endCoil, rewind } from '../js/core/coil.js';
import { goTo } from '../js/core/story.js';
import { SCENES } from '../js/story/prologue.js';
import { TASK_HUBS } from '../js/story/task_hubs.js';
import { KNOWS, KNOW_PARTS, ROUTES, KNOWS_UI, knowsView, routesView, knowsHtml } from '../js/core/knows.js';
import { KNOWS_TEXT } from '../js/story/knows_texts.js';
import { NOTES } from '../js/core/news.js';
import { FAQ } from '../js/core/faq.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => readFileSync(path.join(ROOT, p), 'utf8');
let pass = 0, fail = 0;
const assert = (c, l) => { if (c) { pass++; console.log('  PASS ', l); } else { fail++; console.error('  FAIL ', l); } };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const src = (v, seen = new Set()) => { // every string and function source inside a choice (its `to`, its fight's win and lose)
    if (v == null || seen.has(v)) return '';
    if (typeof v === 'function') return v.toString();
    if (typeof v === 'string') return `'${v}'`;
    if (typeof v === 'object') { seen.add(v); return Object.values(v).map((x) => src(x, seen)).join(' '); }
    return '';
};
const leadsTo = (from) => { const out = new Set(); for (const c of SCENES[from]?.choices || []) { const s = src(c); for (const id of s.match(/'([a-z][a-z0-9_]*)'/g) || []) { const k = id.slice(1, -1); if (SCENES[k]) out.add(k); } } return out; };
const g0 = (seen = {}) => ({ seen: { ...seen }, coil: { n: 3 } });

console.log('\nA the data');
assert(KNOWS.length === 51, `A: 51 entries (${KNOWS.length})`);
assert(KNOW_PARTS.length === 6 && KNOWS.every((e) => KNOW_PARTS.some((p) => p.k === e.p)), 'A: every entry in one of the 6 parts');
assert(KNOW_PARTS[5].k === 'forest' && KNOW_PARTS[5].name === 'The Long Forest' && KNOWS.filter((e) => e.p === 'forest').length === 10, 'A (P68-A, LF-a): the Long Forest last, with 10 entries');
assert(new Set(KNOWS.map((e) => e.s)).size === KNOWS.length, 'A: no place twice');
assert(KNOWS.every((e) => SCENES[e.s] && e.at.length && e.at.every((h) => SCENES[h])), 'A: every place and hub is a scene');
const viaDoor = (h, s) => Object.keys(TASK_HUBS[h]?.doorMenus || {}).some((dm) => leadsTo(dm).has(s)); // P68-A (LF-a): a door menu's door cards show on its hub's screen
const noOffer = KNOWS.filter((e) => !e.at.every((h) => h === e.s || leadsTo(h).has(e.s) || viaDoor(h, e.s))); // RV-A (P68 M2): the stag is its own hub (listed once seen)
assert(!noOffer.length, `A: every hub has a choice that leads to its entry (${noOffer.map((e) => e.s).join(', ') || 'all'})`);
assert(ROUTES.length === 11, `A: 11 forks (RF-s; ${ROUTES.length})`);
assert(ROUTES.reduce((a, f) => a + f.b.length, 0) === 47 && ROUTES.reduce((a, f) => a + f.b.filter((x) => !x[2]).length, 0) === 46, 'A: 47 branches, 46 for a new game (RV-A: Ya\'s talk out, the bluff called only once read)');
const allB = ROUTES.flatMap((f) => f.b.map(([s]) => s));
assert(new Set(allB).size === allB.length && !ROUTES.some((f) => allB.includes(f.at)), 'A: a branch scene belongs to one fork, and no fork scene is a branch');
assert(ROUTES.every((f) => SCENES[f.at] && f.b.every(([s, n]) => SCENES[s] && typeof n === 'string' && n.length)), 'A: every fork and branch is a scene, every branch named');
const near = (from, to, depth = 4) => { let front = new Set([from]); for (let i = 0; i < depth; i++) { const next = new Set(); for (const s of front) for (const t of leadsTo(s)) next.add(t); if (next.has(to)) return true; front = next; } return false; };
const far = ROUTES.flatMap((f) => f.b.filter(([s]) => !near(f.at, s)).map(([s]) => `${f.k}:${s}`));
assert(!far.length, `A: every branch is reached from its fork within four choices (${far.join(', ') || 'all'})`);

console.log('\nB What James knows');
let v = knowsView(g0());
assert(v.parts.length === 0 && v.known === 0 && v.heard === 0, 'B: a fresh game: nothing');
assert(knowsView(null).parts.length === 0 && knowsView({}).parts.length === 0, 'B: no game, no seen: nothing');
v = knowsView(g0({ ashfall: 2 }));
const ashfallLeads = KNOWS.filter((e) => e.at.includes('ashfall'));
assert(v.parts.length === 1 && v.parts[0].k === 'prologue' && v.heard === ashfallLeads.length && v.known === 0, `B: Ashfall's hub read: its ${ashfallLeads.length} entries heard of`);
assert(v.parts[0].rows.every((r) => !r.known && r.line === KNOWS_TEXT[r.s].h && r.name === KNOWS_TEXT[r.s].n), 'B: heard of: the name and the heard line');
v = knowsView(g0({ ashfall: 2, clinic: 3 }));
const cl = v.parts[0].rows.find((r) => r.s === 'clinic');
assert(cl.known && cl.line === KNOWS_TEXT.clinic.k && v.known === 1 && v.heard === ashfallLeads.length - 1, 'B: the place read: the known line, counted as known');
v = knowsView(g0({ clinic: 1 }));
assert(v.known === 1 && v.heard === 0 && v.parts[0].rows.length === 1, 'B: a place read without its hub (an old save): known all the same');
v = knowsView(g0({ ship_bridge: 1, rr_hub: 2, rt_arrive: 4 }));
assert(v.parts.map((p) => p.k).join() === 'blackroot,heart,return', 'B: the parts in the story\'s order, only those with an entry');
assert(v.parts.find((p) => p.k === 'heart').rows.map((r) => r.s).join() === 'ship_log', 'B: the bridge offers the log alone');
v = knowsView({ seen: { ashfall: 'x', clinic: null, heal: -1 } });
assert(v.heard === ashfallLeads.length - 1 && v.known === 1, 'B: junk values: any value present reads as read, null as not read');
assert(routesView({ seen: { tribute: 1, bluff_win: 'x' } }).forks[0].roads.find((x) => x.name === 'fought, and bluffed')?.c === 0, 'C: a junk Coil: read, its Coil not known (0)');
assert(routesView({ seen: { tribute: 1, bluff_win: 0 } }).forks[0].roads.find((x) => x.name === 'fought, and bluffed')?.c === 0, 'C: an old save\'s 0 (read before the record): read, no Coil (L4)');
const pure = g0({ ashfall: 1 }); const before = JSON.stringify(pure); knowsView(pure); routesView(pure); knowsHtml(pure, esc);
assert(JSON.stringify(pure) === before, 'B: pure: the save is unchanged');

console.log('\nC The roads taken');
let r = routesView(g0());
assert(r.forks.length === 0 && r.taken === 0 && r.of === 0, 'C: a fresh game: no forks');
r = routesView(g0({ tribute: 1, collectors_sent: 1, tribute_cores: 3 }));
assert(r.forks.length === 1 && r.forks[0].k === 'tribute' && r.taken === 2 && r.of === 5, 'C: the tribute read: 2 of its 5 roads');
const tr = r.forks[0].roads;
assert(tr[0].name === 'fought, and sent them home' && tr[0].c === 1 && tr[2].c === 3 && tr[1].name === null, 'C: a road taken named with the Coil first read; the rest unnamed');
r = routesView(g0({ rt_accord: 5 }));
assert(r.forks.length === 1 && r.forks[0].k === 'elder' && r.taken === 1, 'C: a branch read without its fork (an old save): the fork shows');
r = routesView(g0(Object.fromEntries([...ROUTES.map((f) => [f.at, 1]), ...allB.map((s) => [s, 2])])));
assert(r.forks.length === 11 && r.taken === 47 && r.of === 47, 'C: every road taken, the old one too: 47 of 47');

console.log('\nD the real engine');
let g = G.newGame(7);
goTo(g, SCENES, 'ashfall'); goTo(g, SCENES, 'clinic');
v = knowsView(g);
assert(v.known === 1 && v.heard === ashfallLeads.length - 1, 'D: goTo marks the scenes: Ashfall read, the clinic known');
goTo(g, SCENES, 'tribute'); goTo(g, SCENES, 'bluff_fail'); // an old way in (v0.11.250 and before)
r = routesView(g);
assert(r.forks.length === 1 && r.forks[0].roads.find((x) => x.name === 'bluffed, and called')?.c === (g.coil?.n || 1), 'D: the tribute\'s bluff called, in this Coil');
endCoil(g, 'tribute'); rewind(g, { to: 'act' });
assert(knowsView(g).known === 1 && routesView(g).taken === 1, 'D: a rewind keeps what was read');
G.startActCoil(g, 1); goTo(g, SCENES, 'fo_ashfall'); goTo(g, SCENES, 'fo_spy');
endCoil(g, 'shen'); rewind(g, { to: 'game' });
v = knowsView(g);
assert(v.known === 2 && v.parts.some((p) => p.k === 'fallout'), 'D: a whole-game rewind keeps the Fallout\'s too');
assert(knowsView(G.newGame(8)).parts.length === 0, 'D: a new game starts empty');

console.log('\nE the texts');
const words = (s) => String(s).trim().split(/\s+/).length;
const T = Object.entries(KNOWS_TEXT);
assert(T.length === 51 && KNOWS.every((e) => KNOWS_TEXT[e.s]), 'E: a text for every entry, and no other');
assert(T.every(([, x]) => [x.n, x.h, x.k].every((s) => typeof s === 'string' && s.trim() === s && s.length)), 'E: name, heard and known, trimmed');
assert(T.every(([, x]) => words(x.n) <= 4), 'E: names of at most 4 words');
assert(T.every(([, x]) => words(x.h) <= 18 && /[.?!]$/.test(x.h)), 'E: heard lines of at most 18 words, a sentence');
assert(T.every(([, x]) => words(x.k) <= 35 && /[.?!]$/.test(x.k)), 'E: known lines of at most 35 words (TG7)');
assert(!T.some(([, x]) => /\b(XP|check|card|familiarity|Coil)\b/.test(`${x.h} ${x.k}`)), 'E: no game terms');
const tics = ['something like', 'for a moment', 'in a way that', 'the way a', 'a long moment', 'a long time', 'the first time', 'a thousand years', 'a great deal', 'a good deal', 'the far side', 'since the lab'];
assert(!T.some(([, x]) => tics.some((t) => `${x.h} ${x.k}`.toLowerCase().includes(t))), 'E: none of the canon card\'s tics');
assert(KNOWS_TEXT.fo_spy.k.startsWith('The Sect sends a boy to count stakes') && KNOWS_TEXT.bone_field.h === 'White in a valley, seen from the rise; too much white to be stone.', 'E: D1 pinned (the watcher, the bone field)');
assert(KNOWS_TEXT.mire.h === 'The fowl come from it, and so does the smell; a bog, by every sign.' && KNOWS_TEXT.rt_grove.k.endsWith('the cleanest on this world; the children know it.'), 'E: Claude\'s cuts pinned (the mire, the grove)');
assert(/POOLS\.knows = /.test(read('tools/textlint.mjs')), 'E: the text lint reads them as the pool `knows`');
const note = NOTES.find(([ver]) => ver === '0.11.299');
assert(!!note && /What James knows/.test(note[1]) && /The roads taken/.test(note[1]), 'E: What\'s new 0.11.299 names both folds');
const kept = FAQ.find(([q]) => q === 'What carries over');
assert(!!kept && /what James knows, the roads taken/.test(kept[1]()), 'E: the FAQ\'s Kept line names them');

console.log('\nF the UI');
const main = read('js/main.js');
const lede = main.indexOf('${esc(T.lede)}</p>'), fold = main.indexOf('${knowsHtml(g, esc, archOpen)}'), ins = main.indexOf('${esc(T.insights(');
assert(lede > 0 && fold > lede && ins > fold, 'F: the folds after the Archive\'s lede and before the Insights');
assert(/d\.dataset\?\.arch && d\.isConnected\) \{ if \(d\.open\) archOpen\.add/.test(main), 'F: a fold opened stays open on a redraw');
assert(knowsHtml(g0(), esc) === '', 'F: nothing drawn before anything is known');
let h = knowsHtml(g0({ ashfall: 1, clinic: 1, tribute: 2, bluff_win: 2 }), esc);
assert(/data-arch="knows"/.test(h) && /data-arch="roads"/.test(h) && !/ open>/.test(h) && !/" open/.test(h), 'F: both folds, folded');
assert(h.includes(esc(KNOWS_UI.knows(1, ashfallLeads.length - 1))) && h.includes(esc(KNOWS_UI.roads(1, 5))), 'F: the folds\' headings with their counts');
assert(h.includes('<span>?</span>') && h.includes('Coil 2'), 'F: "?" for a place heard of, the Coil on a road');
h = knowsHtml(g0({ ashfall: 1, tribute: 1 }), esc, new Set(['knows', 'roads']));
assert((h.match(/ open>/g) || []).length === 2, 'F: drawn open when opened');
assert(knowsHtml(g0({ fo_ashfall: 1, fo_mother: 1 }), esc).includes('Mei Lin&#39;s mother') || knowsHtml(g0({ fo_ashfall: 1, fo_mother: 1 }), esc).includes("Mei Lin's mother"), 'F: the names drawn');
const esc2 = knowsHtml(g0({ ashfall: 1 }), (s) => `[${s}]`);
assert(esc2.includes(`[${KNOWS_TEXT.elder.h}]`) && esc2.includes(`[${KNOWS_UI.knowsNote}]`), 'F: every text through the page\'s escape');
const sw = read('sw.js');
assert(sw.includes("'js/core/knows.js'") && sw.includes("'js/story/knows_texts.js'"), 'F: both files cached by the service worker');
assert(/\.arch-fold summary/.test(read('css/style.css')), 'F: the folds\' styles');

console.log('\nG the review (RV-A)');
// TG1: every scene with a choice into an entry is one of its hubs, but self-loops and the named exceptions
const EXTRA = { elder: ['rt_elder', 'rt_parley_fail'], mire: ['mire_won'], lf_thunder_ridge: ['lf_storm'], lf_white_stag: ['lf_hub'] }; // P68-A: the ridge after its storm, as the mire after its fight; // 'elder' there is an id string (Shen Qiu's), not a way in; the mire after its fight
const missing = KNOWS.flatMap((e) => Object.keys(SCENES).filter((id) => id !== e.s && leadsTo(id).has(e.s) && !e.at.includes(id) && !(EXTRA[e.s] || []).includes(id)).map((id) => `${e.s}<-${id}`));
assert(!missing.length, `G TG1: every scene that offers a place is among its hubs (${missing.join(', ') || 'all'})`);
// TG2: no branch leads straight to another branch of its fork, but the named stages
const STAGES = new Set(['tribute:bluff_fail>collectors_lost', 'elder:rt_parley_fail>rt_duel_won', 'elder:rt_parley_fail>rt_duel_lost', 'elder:rt_parley_fail>rt_taken', 'elder:rt_duel_lost>rt_taken']);
const cross = ROUTES.flatMap((f) => { const bs = f.b.map(([s]) => s); return bs.flatMap((b) => [...leadsTo(b)].filter((t) => t !== b && bs.includes(t)).map((t) => `${f.k}:${b}>${t}`)); }).filter((x) => !STAGES.has(x));
assert(!cross.length, `G TG2: no branch leads to another of its fork but the named stages (${cross.join(', ') || 'none'})`);
assert(!ROUTES.find((f) => f.k === 'ya').b.some(([s]) => s === 'ya_talk'), 'G H2: Ya\'s talk is no road (both fights lead on to it)');
// TG3: every label pinned
const LABELS = {
    gao: 'The scream at dawn|gao_talked:Gao Feng talked down|gao_fled:Gao Feng sent off with a needle|gao_lost:beaten by Gao Feng|gao_dead:Gao Feng broken|gao_spared:Gao Feng spared|ridge_alone:left to it',
    eve: 'The night before the tribute|romance:with Mei Lin|tribute_dawn_talk:talking until dawn|tribute_dawn_sleep:asleep by the stove',
    tribute: 'The tribute|collectors_sent:fought, and sent them home|tribute_paid:fought, and paid in bone|tribute_cores:fought, and paid in cores|bluff_win:fought, and bluffed|bluff_fail:bluffed, and called|collectors_lost:lost',
    answer: 'The Sect\'s answer|fo_letter:a letter|fo_envoy:an envoy|fo_lu_han:Lu Han, alone',
    ya: 'Ya in the lane|ya_won:fought, and won|ya_lost:fought, and lost',
    farewell: 'The last night in Ashfall|fo_mei_night:with Mei Lin|fo_ya_night:with Ya|yk_night_fo:with Yuki',
    fire: 'Nights in the Blackroot|ya_romance:with Ya|mei_bond:Mei Lin, alone|mei_raft:the far end of the raft|friends_watch:the watch, all of us',
    guardian: 'The guardian|guardian_calmed:sung to rest|guardian_won:fought, and won|guardian_lost:fought, and thrown out|guardian_bypass:the long way round',
    brawl: 'Bao\'s brawl|rt_brawl_won:won|rt_brawl_lost:lost',
    night20: 'The night before Shen Qiu|rt_trio_night:the three of us|rt_mei_night:with Mei Lin|rt_ya_night:with Ya|yk_night_solo:with Yuki alone|yk_night_mei:with Yuki and Mei Lin|yk_night_ya:with Yuki and Ya|yk_night_all:all of us|rt_quiet_night:asleep by the stove',
    elder: 'Shen Qiu|rt_accord:an accord|rt_parley_fail:a parley refused|rt_truth_won:the truth, heard|rt_duel_won:a duel, won|rt_duel_lost:a duel, lost|rt_taken:taken',
};
assert(ROUTES.every((f) => LABELS[f.k] === [f.name, ...f.b.map(([s, n]) => `${s}:${n}`)].join('|')), 'G TG3: every fork\'s name and every road\'s label pinned (in order)');
// M2: the bluff called only for a save that read it
assert(routesView(g0({ tribute: 1 })).forks[0].roads.length === 5 && routesView(g0({ tribute: 1, bluff_fail: 2 })).forks[0].roads.length === 6, 'G M2: the tribute: 5 roads; 6 for a save that read the bluff called');
// TG4: each fold opened alone
h = knowsHtml(g0({ ashfall: 1, tribute: 1 }), esc, new Set(['knows']));
assert(/data-arch="knows" open>/.test(h) && /data-arch="roads">/.test(h), 'G TG4: What James knows opened alone');
h = knowsHtml(g0({ ashfall: 1, tribute: 1 }), esc, new Set(['roads']));
assert(/data-arch="knows">/.test(h) && /data-arch="roads" open>/.test(h), 'G TG4: The roads taken opened alone');
// TG5: the row markup
h = knowsHtml(g0({ ashfall: 1, clinic: 2 }), esc);
const clinicRow = h.split('<div class="row').find((x) => x.includes(esc(KNOWS_TEXT.clinic.k)));
const elderRow = h.split('<div class="row').find((x) => x.includes(esc(KNOWS_TEXT.elder.h)));
assert(!!clinicRow && clinicRow.startsWith(' knows"') && !clinicRow.includes('<span>?</span>'), 'G TG5: a known place: no "?", not dimmed');
assert(!!elderRow && elderRow.startsWith(' knows dim"') && elderRow.includes('<span>?</span>'), 'G TG5: a place heard of: "?", dimmed');
h = knowsHtml(g0({ tribute: 1, tribute_cores: 2 }), esc);
assert(!/data-arch="knows"/.test(h) && /data-arch="roads"/.test(h), 'G TG5: the roads fold alone, with no place known');
assert(/<div class="row dim"><span>\?<\/span><span><\/span><\/div>/.test(h) && /<div class="row"><span>Fought, and paid in cores<\/span><span>Coil 2<\/span><\/div>/.test(h), 'G TG5: a road not taken "?" and dimmed; a road taken capitalised with its Coil');
assert(/<div class="row"><span>Fought, and bluffed<\/span><span><\/span><\/div>/.test(knowsHtml(g0({ tribute: 1, bluff_win: 0 }), esc)), 'G L4: a road with no Coil known: no Coil drawn');
const wrap = knowsHtml(g0({ tribute: 1, tribute_cores: 1 }), (x) => `[${x}]`);
assert(wrap.includes('[The tribute]') && wrap.includes(`[${KNOWS_UI.roadsNote}]`) && wrap.includes('[Coil 1]'), 'G TG5: fork names, the note and the Coil through the page\'s escape');
assert(/A Coil can take more than one\./.test(KNOWS_UI.roadsNote), 'G L1: the note says a Coil can take more than one road');
// TG6: the CSS rules
const css = read('css/style.css');
assert(/\.arch-fold summary \{ display: list-item; cursor: pointer; \}/.test(css) && /\.arch-fold summary h2 \{ display: inline-block; \}/.test(css), 'G TG6: the folds keep their open / closed marker, the heading on its line');
// M3, L2, L5: the texts in the reviewer's words
assert(KNOWS_TEXT.rr_scout.k === 'Where the roots braid, a greener line of moss runs toward the forest\'s heart. Whatever walks it by night, Ya does not go in after it.', 'G M3: the scouting line true with or without the lights');
assert(KNOWS_TEXT.hot_spring.h === 'There is talk of a hot spring past the trunks.' && KNOWS_TEXT.fo_workshop.h === 'The smith has a bench he is not using.', 'G L2: the two heard lines that could run ahead');
// TG8: the archive test's pin of the FAQ's Kept line holds
assert(/the Archive \((what James knows, the roads taken, )?Insights, Coil marks, foes met, endings seen(, feats and memories)?[;)]/.test(kept[1]()) && /what James knows, the roads taken, \)\?Insights/.test(read('tests/archive.test.mjs')), 'G TG8: the archive test\'s FAQ pin reads the new Kept line');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
