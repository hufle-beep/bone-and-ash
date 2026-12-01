// Run: node tests/archive.test.mjs — v0.11.287 (owner pick P55-A: CM-5 + IN-13 + AR-t + SV): the Archive (js/core/archive.js).
// A the Coil marks (CM-5): Fed's drain with the marks (awake, a card's extra untouched, asleep half), set by the arcs' scenes from the
// game's start (not only after a won Act 1), the Blackroot's regions, not by a rewind's own first scene, kept by every rewind; the Fed
// bar's lines. B the Insights (IN-13): 13, each with its words, the Coil remembers the three new ones, the view shows found ones (kept
// or this Coil's). C the endings (`stats.ends`) and the old save's fill (SV, game.js archiveFill). D foes met: every fight named.
// E the tab's wiring (read as text: index.html, main.js, sw.js, the CSS, the key). F the FAQ and What's new.
// H (v0.11.288, owner pick P56-A: MP + WH-n + LV-15 + UI-p + SV): Insights' power: the mapping, from the next Coil (the rewind, not
// endCoil; "Not yet" keeps none), each kind's hook (a foe's blow, a sit, Fed with the marks' cap, skill XP), the Archive, the Fed bar,
// the Coil screen, the FAQ and What's new.
// P (v0.11.289, owner pick P57-A: DL + FT + MM-k + LH): the deadline line (prologue and Act 1, its progress, where it shows none),
// feats (12, no power; the Coil each came on, an old save's fill 0, kept by the rewind, noted on a scene entered), limits (7, the
// FAQ's "Limits you have hit" with the game's numbers), memories (the keys, one memory a tap, the words as shown, none for an old
// save, kept by the rewind), the Archive's two sections and main.js's wiring (read as text).
// Mutation: tools/mutate.mjs on archive.js and game.js's marks.
// Q (v0.11.290, owner pick P58-A: MT-j + SC-g + L7-c): the Mastery list (masteryView: work and door cards only, by place, a shared menu
// once, the tiers, the words), the second open copy (mayAutosave and its wiring in autosave), the threads' picker CSS, the FAQ, What's new.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCENES } from '../js/story/prologue.js';
import * as G from '../js/core/game.js';
import * as A from '../js/core/archive.js';
import * as CAL from '../js/core/calendar.js'; // v0.11.289 (P57-A, DL)
import { ARCS, ARC_AT } from '../js/core/threads.js';
import { rewind, endCoil, REMEMBER, KNOW_TEXT, KEEP_FLAGS, coilReport, remember } from '../js/core/coil.js';
import { goTo, enterHook, choose, sceneView } from '../js/core/story.js';
import { landParts } from '../js/core/replies.js'; // v0.11.289 (P57 review, TG3)
import { tabWhy, histEnsure } from '../js/core/coil.js';
import * as T from '../js/core/tasks.js';
import { mayAutosave, COPY_TEXT } from '../js/core/app.js'; // v0.11.290 (P58-A, SC-g)
import { TASK_HUBS } from '../js/story/task_hubs.js'; // v0.11.290 (P58-A, MT-j)
import { NO_DICE_TUNE } from '../js/story/nodice_tune.js';
import { FIGHTS as LF_FIGHTS } from '../js/story/longforest.js';
import { rootGain, ROOT_SAT } from '../js/story/act1_blackroot.js'; // v0.11.288 (P56 review, M1-u)
import { FAQ, faqList, faqState } from '../js/core/faq.js';
import { FAQ_YUKI } from '../js/story/faq_yuki_texts.js'; // v0.11.292 (P60-A, YV)
import { LORE_TEXT } from '../js/story/lore_texts.js'; // v0.11.292 (P60-A, LB)
import { STOMP } from '../js/story/power.js'; // v0.11.302 (P70-A, TX-b): the two fight openings
import { createHash } from 'node:crypto'; // v0.11.302 (RV-A, TG1): the boxes' pins
import { whyText, lessonLine, shortOf, LOST_FIGHTS, TRIED_AT, wayNow } from '../js/story/coil_scenes.js'; // v0.11.303 (P71-A + D1 + SF-a)
import { LESSONS, LESSON_ACT1, SHORT_FROM, COIL_SHORT } from '../js/story/coil_texts.js';
const faqText = (q, g) => FAQ.find(([x]) => x === q)[1](g);
import { NOTES } from '../js/core/news.js';
import { FED_EXTRA_PER_HOUR } from '../js/core/tasks.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => readFileSync(path.join(ROOT, p), 'utf8');
let pass = 0, fail = 0;
const assert = (c, l) => { if (c) { pass++; console.log('  PASS ', l); } else { fail++; console.error('  FAIL ', l); } };
const near = (a, b) => Math.abs(a - b) < 1e-9;
const game = (seed = 5) => G.newGame(seed, { closed: true });

// A: the Coil marks
{
    assert(G.MARK_DRAIN === 0.05 && G.MARK_COUNT === 9 && ARCS.length === 9, 'A: −5% a mark, 9 marks, 9 arcs');
    const g = game();
    assert(g.stats.marks === 0 && Array.isArray(g.stats.ends) && g.stats.ends.length === 0, 'A: a new game: no marks, no endings');
    assert(G.marksHeld(g) === 0 && near(G.fedPerHour(g), 3), 'A: no marks: Fed 3 an hour');
    g.stats.marks = 0b101; assert(G.marksHeld(g) === 2 && near(G.fedPerHour(g), 2.7), 'A: 2 marks: 2.7 an hour');
    g.stats.marks = 511; assert(G.marksHeld(g) === 9 && near(G.fedPerHour(g), 1.65), 'A: all 9: 1.65 an hour (−45%)');
    g.stats.marks = 4095; assert(G.marksHeld(g) === 9, 'A: bits past the 9th are not marks');
    g.stats.marks = 'junk'; assert(G.marksHeld(g) === 0 && near(G.fedPerHour(g), 3), 'A: junk reads as no marks');
    // awake: advance
    const a = game(); a.stats.marks = 511; a.james.satiety = 80; G.advance(a, 60);
    const b = game(); b.james.satiety = 80; G.advance(b, 60);
    assert(near(80 - a.james.satiety, 1.65) && near(80 - b.james.satiety, 3), `A: an hour awake: −1.65 with 9 marks, −3 without (${(80 - a.james.satiety).toFixed(3)}, ${(80 - b.james.satiety).toFixed(3)})`);
    // starving: the minutes past empty counted at the marked rate
    const s = game(); s.stats.marks = 511; s.james.satiety = 1.65 / 2; s.james.hp = 50; G.advance(s, 60);
    assert(s.james.satiety === 0 && near(s.starveCarry, 30), `A: Fed for half an hour at the marked rate: 30 starving minutes (${s.starveCarry.toFixed(3)})`);
    // asleep: sleepUntil and nightTo, half the marked rate
    const n = game(); n.stats.marks = 511; n.minutes = 22 * 60; n.james.satiety = 80; G.sleepUntil(n, 6);
    const m = game(); m.minutes = 22 * 60; m.james.satiety = 80; G.sleepUntil(m, 6);
    assert(near(80 - n.james.satiety, 1.65 * 8 / 2) && near(80 - m.james.satiety, 3 * 8 / 2), 'A: a night asleep: half the marked rate');
    const t = game(); t.stats.marks = 511; t.minutes = 22 * 60; t.james.satiety = 80; G.nightTo(t, 60);
    assert(near(80 - t.james.satiety, 1.65 * 3 / 2), `A: asleep to 01:00: half the marked rate (${(80 - t.james.satiety).toFixed(3)})`);
    // the bar's lines
    const f = game(); f.stats.marks = 0b111; f.james.satiety = 51;
    const L = G.barLines(f, 'fed');
    assert(L[0] === `Fed falls 2.55 an hour awake (${2.55 + FED_EXTRA_PER_HOUR} working), half that asleep.` && L[1] === 'Coil marks: 3 of 9, 15% slower.' && L[2] === 'About 20 h awake resting, 14 h working.', `A: the Fed bar's lines with 3 marks (${L.join(' | ')})`);
    assert(G.barLines(game(), 'fed').length === 2 && !G.barLines(game(), 'fed').some((x) => /Coil marks/.test(x)), 'A: no marks: no marks line');
    // set by the arcs' scenes, from the game's start (no won Act 1 needed)
    assert(enterHook.archive === A.archiveAt, 'A: the hook is wired');
    const w = game(); w.stats.clears = 0;
    goTo(w, SCENES, 'village');
    assert(w.stats.marks === 1 && (w.tasks.threads?.arcs || 0) === 0, 'A: the Wilds finished: a mark before any won Act 1 (the threads count nothing yet)');
    goTo(w, SCENES, 'ht_start');
    assert(w.stats.marks === (1 | 16 | 32 | 64), 'A: the Heart reached: the Root Road, the Drowned Wood and the Ashen Hills');
    goTo(w, SCENES, 'village'); assert(G.marksHeld(w) === 4, 'A: an arc finished again adds nothing');
    const r = game(); r.flags.bl_region = 'ah'; goTo(r, SCENES, 'wilds');
    assert(r.stats.marks === (16 | 32), 'A: a Blackroot region reached marks the arcs before it (REGION_DONE)');
    const k = game(); k.coil.skipEnter = true; goTo(k, SCENES, 'fo_start');
    assert(k.stats.marks === 0, 'A: not on a rewind\'s own first scene');
    assert(Object.values(ARC_AT).flat().every((i) => i >= 0 && i < 9) && new Set(Object.values(ARC_AT).flat()).size === 9, 'A: every arc has its scene');
    // kept by every rewind
    const c = game(); goTo(c, SCENES, 'village'); goTo(c, SCENES, 'tribute'); c.coil.why = 'death'; rewind(c);
    assert(c.stats.marks === 3, 'A: a rewind keeps the marks');
    // a played Coil: the marks slow its Fed in the game itself
    const p = game(); goTo(p, SCENES, 'village'); p.james.satiety = 50; G.advance(p, 120);
    assert(near(50 - p.james.satiety, 2 * 2.85), 'A: one mark: two hours awake −5.7');
}

// B: the Insights (IN-13)
{
    assert(A.INSIGHTS.length === 18 && new Set(A.INSIGHTS.map((x) => x.f)).size === 18 && A.INSIGHTS.every((x) => x.name), 'B: 18 Insights, each once, each named (13 + P60-A\'s 4 + P64-A\'s stances)');
    assert(A.INSIGHTS.every((x) => typeof (REMEMBER[x.f] || KNOW_TEXT[x.f]) === 'string'), 'B: each has its words on the Coil screen');
    assert(Object.keys(REMEMBER).concat(Object.keys(KNOW_TEXT)).every((f) => A.INSIGHTS.some((x) => x.f === f)), 'B: everything the Coil remembers is an Insight');
    assert(['bl_tracker', 'told_hearth', 'grove'].every((f) => f in REMEMBER && !KEEP_FLAGS.includes(f)), 'B: the three new ones are remembered, not kept as flags');
    const g = game(); g.coil.known = ['stances']; g.flags.bl_tracker = true; g.flags.grove = 'gentle'; g.flags.roots = true; endCoil(g, 'choice'); // v0.11.296 (P64-A + SA-C): the stances known, so the first Coil end gives nothing more
    const rep = coilReport(g); // v0.11.288 (P56-A, WH-n): endCoil no longer adds them; the Coil screen shows them, the rewind keeps them
    assert(Array.isArray(rep.known) && rep.known.length === 4, `B (P56 review, TG5): the Coil screen lists the three finds and the stances known (${rep.known?.length})`);
    assert([REMEMBER.bl_tracker, REMEMBER.grove, REMEMBER.roots].every((x) => rep.known.includes(x)) && !rep.known.includes(REMEMBER.told_hearth) && rep.fresh === 3 && g.coil.known.length === 1, 'B: the Coil screen remembers what was found; the rewind keeps it');
    rewind(g);
    assert(['bl_tracker', 'grove', 'roots'].every((f) => g.coil.known.includes(f)), 'B (P56 review, TG5): the rewind keeps all three');
    assert(!g.flags.bl_tracker && g.coil.known.includes('bl_tracker'), 'B: after the rewind: the flag gone, the Insight kept');
    g.flags.lore_realms = true;
    const v = A.archiveView(g);
    assert(v.insightsOf === 18 && v.insights.length === 5 && v.insights.map((x) => x.name).join() === 'Roots,Realms lore,Ya\'s tracks,The singing grove,Old footing', `B: the view: kept and this Coil's, in the story's order (${v.insights.map((x) => x.name).join()})`);
    assert(v.insights[2].line === REMEMBER.bl_tracker, 'B: each with its words');
    assert(A.archiveView(game()).insights.length === 0, 'B: a new game: none');
}

// C: the endings and the old save's fill (SV)
{
    assert(A.ENDINGS.length === 9 && new Set(A.ENDINGS.map((x) => x.k)).size === 9, 'C: 9 endings (t:cores, P66-A)');
    const g = game(); g.flags.ending = 'bluff'; goTo(g, SCENES, 'epilogue');
    assert(g.stats.ends.join() === 't:bluff', 'C: the tribute\'s ending noted at the next scene');
    g.flags.a1_outcome = 'accord'; goTo(g, SCENES, 'a1_end'); goTo(g, SCENES, 'a1_end');
    assert(g.stats.ends.join() === 't:bluff,a:accord', 'C: Act 1\'s, once');
    g.coil.why = 'clear'; rewind(g);
    assert(g.stats.ends.join() === 't:bluff,a:accord', 'C: kept by a rewind');
    const v = A.archiveView(g);
    assert(v.endings.join() === 'The tribute: the bluff,Act 1: the accord' && v.endingsOf === 9 && !v.wonOld, 'C: the view');
    const n = game(); n.flags.ending = 'lost';
    assert(A.archiveView(n).endings.join() === 'The tribute: lost', 'C: the view shows one the flags show before it is noted');
    // the fill
    const fill = (fn) => { const o = game(); delete o.stats.marks; delete o.stats.ends; fn(o); return G.archiveFill(o); };
    const p0 = fill(() => {});
    assert(p0.stats.marks === 0 && p0.stats.ends.length === 0, 'C: an old prologue save: no marks, no endings');
    const p1 = fill((o) => { o.coil.act = 1; o.flags.ending = 'fought'; });
    assert(p1.stats.marks === 7 && p1.stats.ends.join() === 't:fought', 'C: an old Act 1 save: the prologue\'s 3 marks, its tribute');
    const p2 = fill((o) => { o.coil.act = 1; o.stats.clears = 2; o.flags.ending = 'paid'; });
    assert(p2.stats.marks === 511 && p2.stats.ends.join() === 't:paid,a:won', 'C: a won clear: all 9, "a won Act 1"');
    assert(A.archiveView(p2).wonOld && A.archiveView(p2).endings.length === 1, 'C: shown apart, not counted');
    const p3 = fill((o) => { o.coil.act = 1; o.stats.clears = 1; o.flags.a1_outcome = 'victory'; });
    assert(p3.stats.ends.join() === 'a:victory', 'C: a won clear with its outcome on the save: that one, no "a won Act 1"');
    const p4 = fill((o) => { o.tasks.threads = { lanes: [], arcs: 0b110000000, hand: [] }; });
    assert(p4.stats.marks === 0b110000000, 'C: the threads\' arcs count');
    // TG3 (the review; the owner 2026-11-27 17:29: old saves are irrelevant, the fill as picked, M1-p): a prologue save past the
    // village and the tribute gets no marks; an Act 1 save whose scenes seen show the later arcs gets the prologue's 3 only
    const q1 = fill((o) => { o.seen = { village: 1, tribute: 1 }; o.scene = 'ashfall'; });
    const q2 = fill((o) => { o.coil.act = 1; o.seen = { bl_start: 1, ht_start: 1, rt_start: 1 }; });
    assert(q1.stats.marks === 0 && q2.stats.marks === 7, 'C (TG3): the fill as picked: by where the save stands, not by the scenes seen');
    const keep = game(); keep.stats.marks = 2; keep.stats.ends = ['t:lost']; keep.coil.act = 1; keep.stats.clears = 1; G.archiveFill(keep);
    assert(keep.stats.marks === 2 && keep.stats.ends.join() === 't:lost', 'C: the fill fills a missing field only');
    const s = game(); delete s.stats.marks; delete s.stats.ends; s.coil.act = 1;
    const back = G.deserialize(G.serialize ? G.serialize(s) : JSON.stringify(s));
    assert(back.stats.marks === 7 && Array.isArray(back.stats.ends), 'C: a load runs the fill');
}

// D: foes met
{
    const ids = [...Object.keys(NO_DICE_TUNE), ...Object.keys(LF_FIGHTS)];
    assert(ids.length === 41 && ids.every((id) => !!A.FOE_NAMES[id]), `D: every fight named (${ids.filter((id) => !A.FOE_NAMES[id]).join() || 41})`);
    assert(Object.keys(A.FOE_NAMES).every((id) => ids.includes(id)), 'D: no name for a fight that isn\'t there');
    assert(A.foeName('some_new') === 'some new', 'D: an unnamed id reads spaced');
    const g = game(); G.meetFoe(g, 'boar'); G.meetFoe(g, 'boar'); G.meetFoe(g, 'jackals'); g.stats.foes.wolves = 0;
    const v = A.archiveView(g);
    assert(v.foes.map((f) => `${f.name} ${f.n}`).join() === 'Ashfang jackals 1,Ironhide boar 2', `D: met ones, by name, with the count (${v.foes.map((f) => `${f.name} ${f.n}`).join()})`);
}

// E: the tab's wiring (read as text)
{
    const html = read('index.html'), main = read('js/main.js'), sw = read('sw.js'), css = read('css/style.css'), app = read('js/core/app.js');
    assert(/<button data-tab="journal">Journal<\/button>\s*<button data-tab="archive">Archive<\/button>/.test(html), 'E: the Archive button after the Journal');
    assert((html.match(/data-tab="/g) || []).length === 7 && /repeat\(7, auto\)/.test(css), 'E: seven tabs, seven columns');
    assert(/archive: renderArchive/.test(main) && /function renderArchive\(\)/.test(main) && /archiveView\(g\)/.test(main), 'E: main.js draws it');
    assert(/'js\/core\/archive\.js'/.test(sw), 'E: the offline cache holds archive.js');
    assert(/key: 'a', show: 'A', does: 'Archive', tab: 'archive'/.test(app), 'E: key A');
    const T = A.ARCHIVE_TEXT;
    assert(T.marks(0, 9, 0) === 'Coil marks: 0 of 9' && T.marks(3, 9, 15) === 'Coil marks: 3 of 9 · −15% Fed\'s drain' && T.insights(4, 13) === 'Insights: 4 of 13', 'E: the headings');
}

// F: the FAQ and What's new
{
    const fed = faqText('HP, Convergence and Fed', game());
    assert(/Every <b>Coil mark<\/b>.*5% slower, up to 45% with all 9/.test(fed), 'F: the FAQ: the marks\' drain');
    assert(/the Archive \((what James knows, the roads taken, )?Insights, Coil marks, foes met, endings seen(, feats and memories)?[;)]/.test(faqText('What carries over', game())), 'F: the FAQ: what carries over');
    const note = NOTES.find(([v]) => v === '0.11.287');
    assert(!!note && /Archive/.test(note[1]) && /5% slower, up to 45%/.test(note[1]), 'F: What\'s new');
}

// G: the review's test gaps (P55 review, Opus: TG1, TG2, TG4; PG)
{
    // TG1: the real ending paths: the bite at a lost tribute, the James tab's bite at rt_taken, "Accept it. Walk." to a1_end
    const g = game(); goTo(g, SCENES, 'collectors_lost');
    const bi = sceneView(g, SCENES).choices.find((c) => /^Bite the tail\. \(Wake at the first dawn/.test(c.label));
    if (bi) choose(g, SCENES, bi.index);
    assert(!!bi && g.scene === 'coil_end' && g.stats.ends.includes('t:lost'), `TG1: the bite at a lost tribute keeps 't:lost' (${g.scene}, ${g.stats.ends})`);
    rewind(g); assert(g.stats.ends.includes('t:lost') && !g.flags.ending, 'TG1: kept by the rewind, the flag gone');
    const a = game(); a.coil.act = 1; goTo(a, SCENES, 'rt_taken');
    endCoil(a, tabWhy(a), a.scene); goTo(a, SCENES, 'coil_end');
    assert(a.stats.ends.includes('a:taken'), `TG1: the James tab's bite at rt_taken keeps 'a:taken' (${a.stats.ends})`);
    const w = sceneView(a, SCENES).choices.find((c) => c.label === 'Accept it. Walk.');
    if (w) choose(a, SCENES, w.index);
    assert(!!w && a.scene === 'a1_end' && a.stats.ends.filter((k) => k === 'a:taken').length === 1, `TG1: "Accept it. Walk." to a1_end, the ending once (${a.scene})`);
    // TG2: a card's extra Fed stays 1 an hour with 9 marks (only Fed's own drain is marked)
    for (const marks of [0, 511]) {
        const c = game(); c.scene = 'wilds'; c.minutes = 2 * 1440 + 7 * 60; c.stats.marks = marks; c.james.satiety = 95;
        const card = T.taskCards(c, SCENES).find((x) => x.kind === 'work' && x.status === 'open' && !/^wilds:6$/.test(x.id));
        const s0 = c.james.satiety, m0 = c.minutes; if (card) T.runTask(c, SCENES, card.id);
        const hrs = (c.minutes - m0) / 60, want = (G.fedPerHour(c) + FED_EXTRA_PER_HOUR) * hrs;
        assert(!!card && hrs > 0 && Math.abs((s0 - c.james.satiety) - want) < 1e-6, `TG2: a work card with ${marks ? 9 : 0} marks: Fed −(${Math.round(G.fedPerHour(c) * 100) / 100} + ${FED_EXTRA_PER_HOUR}) an hour (${card?.id}, ${hrs.toFixed(2)} h, −${(s0 - c.james.satiety).toFixed(3)} for −${want.toFixed(3)})`);
    }
    // TG4: the starving boundary inside one span: Fed 0.1, 3 marks (2.55 an hour), 15 minutes
    const b = game(); b.stats.marks = 0b111; b.james.satiety = 0.1; b.starveCarry = 0; G.advance(b, 15);
    assert(b.james.satiety === 0 && near(b.starveCarry, 15 - (0.1 * 60) / 2.55), `TG4: Fed 0.1 lasts ${(0.1 * 60 / 2.55).toFixed(3)} min at 3 marks; the rest starving (${b.starveCarry.toFixed(4)})`);
}

// H: Insights' power (v0.11.288, owner pick P56-A)
{
    assert(G.INSIGHT_STEP === 0.15 && G.FED_CUT_MAX === 0.5, 'H: 15% an Insight; Fed cut at most 50%');
    const kinds = Object.values(G.INSIGHT_KIND), cnt = (k) => kinds.filter((x) => x === k).length;
    assert(Object.keys(G.INSIGHT_KIND).sort().join() === A.INSIGHTS.map((x) => x.f).filter((f) => f !== 'stances').sort().join(), 'H: every Insight has a kind, and only Insights (v0.11.296: but the stances, whose power is the stances)');
    assert(cnt('blow') === 6 && cnt('sit') === 6 && cnt('fed') === 3 && cnt('xp') === 2 && G.INSIGHT_KINDS.join() === 'blow,sit,fed,xp', 'H: the mapping: 6 blow, 6 sit, 3 Fed, 2 XP (P60-A, KM-bs: +2 blow, +2 sit)');
    assert(['lore1', 'bone_sung', 'bl_tracker', 'log_heard'].every((f) => G.INSIGHT_KIND[f] === 'blow') && ['lore_realms', 'lore_tree', 'saw_lights', 'grove'].every((f) => G.INSIGHT_KIND[f] === 'sit') && ['fungus', 'gills', 'roots'].every((f) => G.INSIGHT_KIND[f] === 'fed') && ['told_hearth', 'ship_found'].every((f) => G.INSIGHT_KIND[f] === 'xp'), 'H: the mapping as picked (MP)');
    const g0 = game();
    assert(G.INSIGHT_KINDS.every((k) => G.insightPart(g0, k) === 0) && near(G.fedPerHour(g0), 3), 'H: a new game: no part, Fed 3 an hour');
    // WH-n: a find counts from the next Coil; endCoil and "Not yet" keep it out
    const w = game(); w.flags.lore1 = true; w.flags.bone_sung = true; w.flags.fungus = true; w.flags.lore_realms = true; w.flags.told_hearth = true;
    assert(G.INSIGHT_KINDS.every((k) => G.insightPart(w, k) === 0), 'H: found this Coil: no power yet');
    goTo(w, SCENES, 'wilds'); endCoil(w, 'choice', 'wilds'); goTo(w, SCENES, 'coil_end');
    assert(G.insightPart(w, 'blow') === 0 && w.coil.known.length === 0, 'H: on the Coil screen: still none');
    const ny = sceneView(w, SCENES).choices.find((c) => c.label === 'Not yet.');
    if (ny) choose(w, SCENES, ny.index);
    assert(!!ny && w.scene === 'wilds' && G.insightPart(w, 'blow') === 0 && G.insightPart(w, 'fed') === 0, `H: "Not yet": back in the same Coil, still none (${w.scene})`);
    rewind(w);
    assert(near(G.insightPart(w, 'blow'), 0.3) && near(G.insightPart(w, 'sit'), 0.15) && near(G.insightPart(w, 'fed'), 0.15) && near(G.insightPart(w, 'xp'), 0.15), 'H: after the rewind: blow 30%, sit 15%, Fed 15%, XP 15%');
    rewind(w); assert(G.insightsHeld(w, 'blow') === 2, 'H: kept by every rewind, counted once');
    // old saves: no known list
    const o = game(); delete o.coil.known; assert(G.insightPart(o, 'blow') === 0, 'H: no known list: no part'); o.flags.roots = true; remember(o); assert(o.coil.known.join() === 'roots', 'H: remember makes the list');
    const nc = game(); nc.coil = null; assert(G.insightPart(nc, 'fed') === 0 && near(G.fedPerHour(nc), 3), 'H: no Coil: no part');
    // blow
    const b = game(); b.coil.known = ['lore1', 'bone_sung'];
    assert(G.insightBlow(b, 10) === 7 && G.insightBlow(b, 0) === 0 && G.insightBlow(b, 3) === 2.1, 'H: two blow Insights: 10 → 7, 3 → 2.1, 0 stays');
    b.coil.known = ['lore1', 'bone_sung', 'bl_tracker', 'log_heard', 'lore1']; assert(G.insightBlow(b, 10) === 4, 'H: all four: −60% (a repeated entry counts once)');
    assert(G.insightBlow(game(), 7) === 7, 'H: none: the blow unchanged');
    const src = read('js/core/game.js');
    assert(/let dmg = Math\.max\(0, insightBlow\(g, hitDamage\(e\.dmg,/.test(src) && /const dmg = Math\.max\(0, insightBlow\(g, hitDamage\(biter\.dmg,/.test(src), 'H: the fight round and a failed run use it');
    // sit
    const s0 = game(), s1 = game(); s1.coil.known = ['lore_realms', 'lore_tree', 'saw_lights', 'grove'];
    const raw = 100 / G.SAT_HOURS(0) / G.satDiv(s0);
    assert(near(G.sitGain(s1), Math.round(raw * 1.6 * 10) / 10) && G.sitGain(s1) > G.sitGain(s0), `H: four sit Insights: a sit gives ×1.6 (${G.sitGain(s0)} → ${G.sitGain(s1)})`);
    // fed: with the marks, capped
    const f = game(); f.coil.known = ['fungus', 'gills', 'roots'];
    assert(near(G.fedPerHour(f), 1.65) && near(G.fedCut(f), 0.45), 'H: three Fed Insights: 1.65 an hour (−45%)');
    f.stats.marks = 511; assert(near(G.fedPerHour(f), 1.5) && near(G.fedCut(f), 0.5), 'H: with all 9 marks: capped at −50% (1.5 an hour)');
    f.stats.marks = 0b1; f.coil.known = ['fungus']; assert(near(G.fedPerHour(f), 3 * 0.8), 'H: 1 mark and 1 Fed Insight: −20%');
    const fa = game(); fa.coil.known = ['fungus', 'gills', 'roots']; fa.stats.marks = 511; fa.james.satiety = 80; G.advance(fa, 60);
    assert(near(80 - fa.james.satiety, 1.5), `H: an hour awake at the cap: −1.5 (${(80 - fa.james.satiety).toFixed(3)})`);
    // xp
    const x0 = game(), x1 = game(); x1.coil.known = ['told_hearth', 'ship_found'];
    const xp = (g) => { const before = JSON.stringify(g.james.gu); G.awardXp(g, 'GU', 'standard'); return { before, after: g.james.gu }; };
    const r0 = xp(x0), r1 = xp(x1);
    const tot = (n) => n.tier * 1e6 + n.level * 1e3 + n.xp;
    assert(tot(r1.after) > tot(r0.after), `H: two XP Insights: more GU XP (${JSON.stringify(r0.after)} vs ${JSON.stringify(r1.after)})`);
    assert(/pool \* \(\(100 \+ insightPct\(g, 'xp'\)\) \/ 100\) \* coilMult\(g\)/.test(src), 'H: awardXp\'s pool takes the XP part');
    // the Archive (UI-p)
    const v = game(); v.coil.known = ['lore1', 'fungus']; v.flags.lore1 = true; v.flags.bone_sung = true;
    const av = A.archiveView(v);
    assert(av.insights.map((x) => `${x.name}:${x.kind}:${x.held}`).join() === 'The bracket fungus:fed:true,Bone song:blow:false,The tribute:blow:true', `H: the view: kind and whether it counts this Coil (${av.insights.map((x) => `${x.name}:${x.kind}:${x.held}`).join()})`);
    assert(av.power.map((p) => `${p.kind}${p.pct}`).join() === 'blow15,fed15' && av.step === 15 && av.fedAll === 15, 'H: the view: what counts this Coil');
    const AT = A.ARCHIVE_TEXT;
    assert(AT.gives('blow', 15) === '−15% a foe\'s blow' && AT.gives('sit', 15) === '+15% Saturation a sit' && AT.gives('fed', 30) === '−30% Fed\'s drain' && AT.gives('xp', 15) === '+15% skill XP (Yuki\'s share too)', 'H: the words for each kind');
    assert(AT.power(av.power, av.fedAll, av.held, av.fedCapped) === 'This Coil: −15% a foe\'s blow, −15% Fed\'s drain.' && AT.power([], 0) === 'None counts yet: each Insight counts from the Coil after the one that found it, and those of a kind add up.', `H: the power line, no marks: no total (the review's L2) (${AT.power(av.power, av.fedAll, av.held, av.fedCapped)})`);
    // the review's TG4: with marks, the total; the cap only when reached
    v.stats.marks = 0b11; const av2 = A.archiveView(v);
    assert(AT.power(av2.power, av2.fedAll, av2.held, av2.fedCapped) === 'This Coil: −15% a foe\'s blow, −15% Fed\'s drain. With the Coil marks, Fed drains 25% slower.' && !av2.fedCapped, `H (TG4): with 2 marks: the total, no cap (${AT.power(av2.power, av2.fedAll, av2.held, av2.fedCapped)})`);
    v.stats.marks = 511; v.coil.known = ['fungus', 'gills']; const av3 = A.archiveView(v);
    assert(av3.fedCapped && av3.fedAll === 50 && AT.power(av3.power, av3.fedAll, av3.held, av3.fedCapped) === 'This Coil: −30% Fed\'s drain. With the Coil marks, Fed drains 50% slower (50% at most).', `H (TG4): past the cap (${AT.power(av3.power, av3.fedAll, av3.held, av3.fedCapped)})`);
    v.stats.marks = 0b1; v.coil.known = ['fungus', 'gills', 'roots']; const av4 = A.archiveView(v);
    assert(av4.fedAll === 50 && !av4.fedCapped && /Fed drains 50% slower\.$/.test(AT.power(av4.power, av4.fedAll, av4.held, av4.fedCapped)), 'H (TG4): exactly at 50%: no cap note');
    assert(G.fedInsightLine(1, 3) === 'Coil marks: 1 of 9 (−5%), Insights: −45%. Fed drains 50% slower.', `H (TG4): the Fed bar exactly at 50% (${G.fedInsightLine(1, 3)})`);
    assert(AT.kind.xp === 'skill XP (Yuki\'s share too)', 'H (the review\'s L1): the XP kind names Yuki\'s share');
    assert(/T\.power\(a\.power, a\.fedAll, a\.held, a\.fedCapped\)\)\}\$\{a\.power\.length \? /.test(read('js/main.js')), 'H (L2): the tab passes the marks and the cap, the rule note only with a part held');
    const main = read('js/main.js');
    assert(/T\.power\(a\.power, a\.fedAll, a\.held, a\.fedCapped\)/.test(main) && /T\.gives\(x\.kind, a\.step\)/.test(main) && /x\.held \? '' : ' dim'/.test(main) && /T\.next/.test(main), 'H: the tab draws the power line, each row\'s gift, this Coil\'s finds dimmed');
    // the Fed bar
    const fb = game(); fb.coil.known = ['fungus', 'gills']; fb.stats.marks = 0b11;
    const fl = G.barLines(fb, 'fed');
    assert(fl.includes('Coil marks: 2 of 9 (−10%), Insights: −30%. Fed drains 40% slower.'), `H: the Fed bar: marks and Insights (${fl.join(' | ')})`);
    fb.coil.known = ['fungus', 'gills', 'roots']; fb.stats.marks = 511;
    assert(G.barLines(fb, 'fed').includes('Coil marks: 9 of 9 (−45%), Insights: −45%. Fed drains 50% slower (50% at most).'), 'H: the Fed bar at the cap');
    fb.coil.known = []; assert(G.barLines(fb, 'fed').includes('Coil marks: 9 of 9, 45% slower.'), 'H: the Fed bar: marks alone, as before');
    // the Coil screen
    const cs = game(); cs.coil.known = ['lore1', 'stances']; cs.flags.lore1 = true; cs.flags.roots = true; cs.flags.gills = true; endCoil(cs, 'choice', 'wilds'); goTo(cs, SCENES, 'coil_end');
    const ct = sceneView(cs, SCENES).text;
    assert(coilReport(cs).fresh === 2 && /2 of these are new this Coil: their power starts with the next Coil \(the Archive\)\./.test(ct), 'H: the Coil screen: this Coil\'s finds, from the next Coil');
    const c1 = game(); c1.coil.known = ['stances']; c1.flags.roots = true; endCoil(c1, 'choice', 'wilds'); goTo(c1, SCENES, 'coil_end');
    assert(/One of these is new this Coil: its power starts/.test(sceneView(c1, SCENES).text), 'H: the Coil screen: one find');
    const c0 = game(); c0.coil.known = ['roots', 'stances']; c0.flags.roots = true; endCoil(c0, 'choice', 'wilds'); goTo(c0, SCENES, 'coil_end');
    assert(!/(is|are) new this Coil/.test(sceneView(c0, SCENES).text) && /Nothing new this Coil: the way the moss smells\./.test(sceneView(c0, SCENES).text), 'H: the Coil screen: nothing new, no note (the P64 review\'s L3: the moss line instead)');
    // FAQ and What's new
    assert(/each Fed Insight \(the bracket fungus, Ghost-gill, Roots\) 15% more, from the Coil after it is found; together at most 50%/.test(faqText('HP, Convergence and Fed', game())), 'H: the FAQ: Fed');
    assert(/each Insight gives one thing from the Coil after it is found: 15% off a foe's blow, 15% more Saturation a sit, 15% off Fed's drain or 15% more skill XP \(Yuki's bond share too\)/.test(faqText('What carries over', game())), 'H: the FAQ: what carries over, with the direction (the review\'s L3)');
    const n288 = NOTES.find(([ver]) => ver === '0.11.288');
    assert(!!n288 && /From the Coil after one is found, each gives 15%/.test(n288[1]) && /50% at most/.test(n288[1]) && /Yuki\\'s share|Yuki's share/.test(n288[1]), 'H: What\'s new');
}

// H2: the P56 review's test gaps (Opus; PG): TG1 real fight rounds, TG2 the act crossing and an old filled list, TG3 exact XP and sits, L4
{
    // TG1: a real fight: the round, a big blow, a failed run; two blow Insights: ×0.7 (3 → 2.1, the big blow 6 → 4.2)
    const fight = (known, act, rounds) => { const g = game(); G.ensureBars(g); g.coil.known = known;
        G.startCombat(g, { id: 'test_p56', intro: 'In.', band: 'standard', enemies: [{ name: 'Brute', hp: 999, dc: 99, atk: 99, dmg: 4, heavy: true }], win: 'stream', lose: 'stream', flee: 'stream' });
        const out = []; for (let r = 0; r < rounds; r++) { const h0 = g.james.hp; const o = act === 'flee' ? G.combatFlee(g) : G.combatStep(g, act); out.push(Math.round((h0 - g.james.hp) * 10) / 10); if (o?.done) break; }
        return { out, hp: g.james.hp };
    };
    const f0 = fight([], 'blade', 4), f2 = fight(['lore1', 'bone_sung'], 'blade', 4);
    assert(f0.out.join() === '3,3,6,3' && f2.out.join() === '2.1,2.1,4.2,2.1', `TG1: blade rounds, the third a big blow: ${f0.out.join()} without, ${f2.out.join()} with two blow Insights`);
    assert(Math.round(f2.hp * 10) === f2.hp * 10, `TG1 (L4): James's HP stays in tenths (${f2.hp})`);
    const r0 = fight([], 'flee', 1), r2 = fight(['lore1', 'bone_sung'], 'flee', 1);
    assert(r0.out.join() === '3' && r2.out.join() === '2.1', `TG1: a failed run's bite: ${r0.out.join()} → ${r2.out.join()}`);
    const fy = fight(['told_hearth', 'ship_found', 'fungus', 'lore_realms'], 'blade', 4);
    assert(fy.out.join() === '3,3,6,3', 'TG1: other kinds leave the blow alone');
    // L4: exact percent arithmetic
    const b = game(); b.coil.known = ['lore1'];
    assert(G.insightBlow(b, 13) === 11.1 && G.insightBlow(b, 7) === 6, `L4: 13 → 11.1 (exact 11.05), 7 → 6 (5.95) (${G.insightBlow(b, 13)}, ${G.insightBlow(b, 7)})`);
    let off = 0; for (let d = 0; d <= 200; d++) if (G.insightBlow(b, d) !== Math.round(d * 85 / 10) / 10) off++;
    assert(off === 0, `L4: every blow 0–200 exact with one Insight (${off} off)`);
    // TG2: the act crossing keeps what is remembered
    const a = game(); a.coil.known = ['lore1', 'roots', 'told_hearth']; G.startActCoil(a, 1);
    assert(a.coil.act === 1 && G.insightsHeld(a, 'blow') === 1 && G.insightsHeld(a, 'fed') === 1 && G.insightsHeld(a, 'xp') === 1, 'TG2: into Act 1 with every Insight remembered');
    a.flags.ship_found = true; rewind(a);
    assert(a.coil.act === 1 && G.insightsHeld(a, 'xp') === 2, 'TG2: an Act 1 rewind adds its find');
    // TG2 / L5: an old save on the Coil screen whose list the old endCoil already filled: it counts for that one Coil, nothing new is claimed
    const o = game(); o.flags.roots = true; o.coil.known = ['roots', 'stances']; endCoil(o, 'choice', 'wilds');
    assert(G.insightsHeld(o, 'fed') === 1 && coilReport(o).fresh === 0, 'TG2 (L5): an old filled list counts as it is; the Coil screen claims nothing new');
    // TG3: XP exactly ×1.3 with two XP Insights (the pool before the skill's own steps), and Yuki's share from it (L1)
    const pool = (known) => { const g = game(); g.coil.known = known; const before = JSON.parse(JSON.stringify(g)); const lines = G.awardXp(g, 'GU', 'standard'); return { lines, g, before }; };
    const x0 = pool([]), x2 = pool(['told_hearth', 'ship_found']);
    const num = (ls) => ls.map((l) => Number((String(l).match(/\+(\d+) XP/) || [])[1] || 0)).reduce((p, q) => p + q, 0);
    const n0 = num(x0.lines.filter((l) => /^GU /.test(l))), n2 = num(x2.lines.filter((l) => /^GU /.test(l))), y2 = x2.lines.filter((l) => /^Yuki \(bond\)/.test(l)).map((l) => Number((String(l).match(/\+(\d+)/) || [])[1] || 0)).reduce((p, q) => p + q, 0);
    assert(n0 > 0 && n2 >= Math.floor(n0 * 1.3) && n2 <= Math.floor((n0 + 1) * 1.3), `TG3: two XP Insights: James's XP ×1.3 (${n0} → ${n2}; ${x2.lines.join(' | ')})`);
    assert(y2 === Math.floor(n2 / 2), `TG3 (L1): Yuki's bond share is half the raised pool (${y2} of ${n2})`);
    // TG3: sits: two at once (the grove, the hollow), and the long calendar's floor untouched
    const s0 = game(), s1 = game(); s1.coil.known = ['lore_realms'];
    const exact = (sits, pct) => Math.round(((sits * (100 + pct)) / G.SAT_HOURS(0) / G.satDiv(s0)) * 10) / 10;
    assert(G.sitGain(s1, 2) === exact(2, 15) && G.sitGain(s1, 2) > G.sitGain(s0, 2), `TG3: two sits with one sit Insight: ${G.sitGain(s0, 2)} → ${G.sitGain(s1, 2)} (exact ${exact(2, 15)})`);
    const hi = game(); hi.james.realm = 12; const hi1 = game(); hi1.james.realm = 12; hi1.coil.known = ['lore_realms', 'lore_tree', 'saw_lights', 'grove'];
    assert(G.sitGain(hi1) >= G.sitGain(hi) && G.sitGain(hi) >= G.LONG_SIT_MIN, `TG3: high realms keep the floor (${G.sitGain(hi)} → ${G.sitGain(hi1)})`);
}

// H3: M1-u (the owner 2026-11-27 21:01): the root and the seclusion take the sit Insights too
{
    const r0 = game(), r4 = game(); r4.coil.known = ['lore_realms', 'lore_tree', 'saw_lights', 'grove'];
    assert(ROOT_SAT === 12 && rootGain(r0) === Math.round((12 / G.satDiv(r0)) * 10) / 10 && rootGain(r4) === Math.round((12 * 1.6 / G.satDiv(r4)) * 10) / 10 && rootGain(r4) > rootGain(r0), `M1-u: the root ×1.6 with four sit Insights (${rootGain(r0)} → ${rootGain(r4)})`);
    const sec = (known) => { const g = game(); G.ensureBars(g); g.coil.known = known; g.james.saturation = 0; SCENES.lf_seclusion.enter(g); return g.james.saturation; };
    const z0 = sec([]), z1 = sec(['lore_realms']);
    assert(z0 > 0 && Math.abs(z1 - Math.round(z0 * 1.15 * 10) / 10) <= 0.1 && z1 > z0, `M1-u: a season of seclusion ×1.15 with one sit Insight (${z0} → ${z1})`);
    assert(sec(['fungus', 'told_hearth', 'lore1']) === z0, 'M1-u: other kinds leave the seclusion alone');
}

// P: v0.11.289 (owner pick P57-A): the deadline line, feats, memories, limits
{
    // DL
    const g = game(); g.james.primaries = 7;
    assert(A.deadlineLine(g) === 'Tribute ahead · 7 of 12 primaries', `P DL: Day 1, before the first night: no count (${A.deadlineLine(g)})`);
    g.flags.long = true;
    assert(A.deadlineLine(g) === 'Tribute 21 days after the village · 7 of 12 primaries', `P DL: the long road before the village (${A.deadlineLine(g)})`);
    g.flags.vday = 1; g.flags.cal_night = 0;
    assert(CAL.tributeLeft(g) === 21 && A.deadlineLine(g) === 'Tribute in 21 days · 7 of 12 primaries', `P DL: the village's count (${A.deadlineLine(g)})`);
    g.flags.vday = 3; g.flags.cal_night = 6;
    assert(A.deadlineLine(g) === 'Tribute tomorrow · 7 of 12 primaries', `P DL: tomorrow (${A.deadlineLine(g)})`);
    g.james.primaries = 12;
    assert(A.deadlineLine(g) === 'Tribute tomorrow', 'P DL: all 12 primaries open: the deadline alone');
    g.minutes = CAL.calMinutes(g, 7, 10);
    assert(CAL.storyDay(g) === 7 && A.deadlineLine(g) === 'Tribute today', `P DL: the tribute's day (${A.deadlineLine(g)})`);
    g.flags.ending = 'fought';
    assert(A.deadlineLine(g) === '', 'P DL: none after the tribute');
    // the review's M1 (RV-A, M1-f) on real paths (TG1): the short road, then the tribute itself; a long road left early
    const sr = game(); goTo(sr, SCENES, 'mei_lin');
    choose(sr, SCENES, SCENES.mei_lin.choices.findIndex((c) => /roof and food/.test(String(typeof c.text === 'function' ? c.text(sr) : c.text))));
    const srAt = sr.scene, srLine = A.deadlineLine(sr); goTo(sr, SCENES, 'elder');
    assert(srAt === 'village' && /^Tribute tomorrow/.test(srLine) && /^Tribute tomorrow/.test(A.deadlineLine(sr)) && /Tomorrow, the collectors come/.test(sceneView(sr, SCENES).text), `P DL (TG1): the short road: tomorrow, as the elder says (${srLine})`);
    goTo(sr, SCENES, 'tribute');
    assert(/^Tribute today/.test(A.deadlineLine(sr)) && CAL.storyDay(sr) < 7, `P DL (TG1): the short road's tribute: today (${A.deadlineLine(sr)}, story day ${CAL.storyDay(sr)})`);
    const ex = game(); ex.flags.long = true; ex.minutes = 8 * 1440 + 10 * 60; goTo(ex, SCENES, 'village'); ex.flags.vday = 3; ex.flags.cal_night = 6; ex.minutes = 29 * 1440 + 20 * 60;
    goTo(ex, SCENES, 'tribute_dawn_sleep'); const eve = A.deadlineLine(ex); choose(ex, SCENES, 0);
    assert(/^Tribute tomorrow/.test(eve) && ex.scene === 'tribute' && /^Tribute today/.test(A.deadlineLine(ex)) && CAL.storyDay(ex) < 7, `P DL (TG1): a long road left early: tomorrow on the eve, today at the tribute (${eve}; ${A.deadlineLine(ex)})`);
    assert([...A.TRIBUTE_SCENES].every((id) => SCENES[id]), 'P DL: the tribute\'s scenes exist');
    // TG8 (the review's L3): 00:30, one clock for both acts: the story's day turns at 05:00
    const n0 = game(); n0.flags.long = true; n0.flags.vday = 3; n0.flags.cal_night = 6; n0.james.primaries = 12; n0.minutes = CAL.calMinutes(n0, 7, 0, 30);
    const n1 = game(); n1.coil.act = 1; n1.minutes = CAL.calMinutes(n1, 21, 0, 30);
    assert(A.deadlineLine(n0) === 'Tribute tomorrow' && /^Shen Qiu tomorrow/.test(A.deadlineLine(n1)), `P DL (TG8): 00:30 reads tomorrow in both acts (${A.deadlineLine(n0)}; ${A.deadlineLine(n1)})`);
    const lf = game(); lf.flags.lf_active = true;
    assert(A.deadlineLine(lf) === '', 'P DL: none in the Long Forest');
    const a = game(); a.coil.act = 1;
    const at = (d, r) => { a.minutes = CAL.calMinutes(a, d, 10); if (r) a.flags.bl_region = r; else delete a.flags.bl_region; return A.deadlineLine(a); };
    const left9 = CAL.calStart(a, 21) - CAL.calStart(a, 9);
    assert(at(9) === `Shen Qiu in ${left9} days · 0 of 6 arcs` && left9 > 1, `P DL: Act 1, the Fallout (${at(9)})`);
    // the review's M3 (RV-A, M3-s): an arc counts once he has left it, by the scenes of the game's own marks shown this Coil (TG2)
    const walk = (id, d, r) => { goTo(a, SCENES, id); a.minutes = CAL.calMinutes(a, d, 10); if (r) a.flags.bl_region = r; return A.act1Arcs(a); };
    const arcs = [walk('bl_start', 11, 'rr') === 1, walk('dw_enter', 12, 'dw') === 2, walk('ah_enter', 14, 'ah') === 3, (a.minutes = CAL.calMinutes(a, 16, 10), A.act1Arcs(a)) === 3,
        walk('ht_start', 16) === 4, walk('heart_hub', 19) === 4, walk('rt_start', 19) === 5, walk('rt_camp', 20) === 5];
    assert(arcs.every(Boolean), `P DL (TG2): the arcs he has left: the Fallout at bl_start, the Root Road and the Drowned Wood by the region, the Ashen Hills still 3 on Day 16 until ht_start, the Heart still 4 in its hub on Day 19 until rt_start (${arcs})`);
    a.minutes = CAL.calMinutes(a, 21, 10);
    assert(A.deadlineLine(a) === 'Shen Qiu today · 5 of 6 arcs', `P DL: Shen Qiu's day: the Return ends with the duel (${A.deadlineLine(a)})`);
    const other = game(); other.coil.act = 1; other.coil.n = 2; other.lines = { ...a.lines };
    assert(A.act1Arcs(other) === 0, 'P DL: another Coil\'s record counts nothing');
    a.flags.a1_outcome = 'accord';
    assert(A.deadlineLine(a) === '', 'P DL: none after Act 1');
    const main = read('js/main.js'), css = read('css/style.css');
    assert(/<div class="clock">[^\n]*\$\{deadlineHtml\(\)\}<\/div>`;/.test(main) && /function deadlineHtml\(\) \{\n    const d = deadlineLine\(g\);/.test(main), 'P DL: the status bar draws it under the clock');
    assert(/\.deadline \{ grid-column: 1 \/ -1;/.test(css), 'P DL: across the bar');

    // FT
    assert(A.FEATS.length === 12 && new Set(A.FEATS.map((f) => f.k)).size === 12 && A.FEATS.every((f) => f.name && typeof f.ok === 'function'), 'P FT: 12 feats, each once');
    const f = game();
    assert(JSON.stringify(f.stats.feats) === '{}' && JSON.stringify(f.stats.limits) === '{}' && Array.isArray(f.stats.mem) && !f.stats.mem.length, 'P: a new game starts the three empty');
    A.noteRecords(f);
    assert(!Object.keys(f.stats.feats).length && !Object.keys(f.stats.limits).length, 'P FT: a new game has none');
    f.coil.n = 3; f.stats.kills = 100; f.stats.meals = 99; A.noteRecords(f);
    assert(f.stats.feats.kills_100 === 3 && f.stats.feats.meals_100 == null, 'P FT: a hundred kills, noted with its Coil; 99 meals not yet');
    f.stats.meals = 100; f.coil.n = 4; A.noteRecords(f);
    assert(f.stats.feats.meals_100 === 4 && f.stats.feats.kills_100 === 3, 'P FT: a later one with its own Coil, the first unchanged');
    const t = game(); t.flags.ending = 'bluff'; A.noteRecords(t);
    assert(t.stats.feats.tribute_c1 === 1, 'P FT: the tribute won on Coil 1');
    const t2 = game(); t2.coil.n = 2; t2.flags.ending = 'bluff'; A.noteRecords(t2);
    const t3 = game(); t3.flags.ending = 'lost'; A.noteRecords(t3);
    assert(t2.stats.feats.tribute_c1 == null && t3.stats.feats.tribute_c1 == null, 'P FT: not on Coil 2, not a lost tribute');
    const e = game(); e.stats.ends = ['t:fought', 't:bluff']; A.noteRecords(e);
    assert(e.stats.feats.tribute_3 == null, 'P FT: two ways of three: not yet');
    e.stats.ends.push('t:paid'); e.stats.ends.push('a:victory', 'a:accord'); A.noteRecords(e);
    assert(e.stats.feats.tribute_3 === 1 && e.stats.feats.act1_won === 1 && e.stats.feats.act1_3 == null && e.stats.feats.ends_all == null, 'P FT: the tribute all three ways; Act 1 won, not yet all three');
    e.stats.ends.push('a:revelation', 't:lost', 'a:taken'); A.noteRecords(e);
    assert(e.stats.feats.act1_3 === 1 && e.stats.feats.ends_all == null, 'P FT: Act 1 all three ways; every ending but the cores: not yet (P66-A)');
    e.stats.ends.push('t:cores'); A.noteRecords(e);
    assert(e.stats.feats.ends_all === 1, 'P FT: every ending, the cores too (P66-A)');
    { const c = game(); c.flags.ending = 'cores'; A.noteRecords(c); const f = game(); f.stats.ends = ['t:fought', 't:bluff', 't:cores']; A.noteRecords(f);
      assert(c.stats.feats.tribute_c1 === 1 && f.stats.feats.tribute_3 == null, 'P FT (P66-A, AR-k): the cores win the tribute on Coil 1; the three ways stay the three named'); }
    const o = game(); o.stats.ends = ['a:won']; A.noteRecords(o);
    assert(o.stats.feats.act1_won === 1, 'P FT: an old save\'s "Act 1 won" counts');
    const m = game(); m.stats.marks = 255; A.noteRecords(m);
    assert(m.stats.feats.marks_all == null, 'P FT: 8 marks: not yet'); m.stats.marks = 511; A.noteRecords(m);
    assert(m.stats.feats.marks_all === 1 && m.stats.limits.marks === 1, 'P FT + LH: all nine marks (a feat and a limit)');
    const ins = game(); ins.coil.known = A.INSIGHTS.slice(0, -1).map((x) => x.f); A.noteRecords(ins);
    assert(ins.stats.feats.insights_all == null, 'P FT: all but one: not yet'); ins.flags[A.INSIGHTS[A.INSIGHTS.length - 1].f] = true; A.noteRecords(ins);
    assert(ins.stats.feats.insights_all === 1, 'P FT: every Insight (remembered, or found this Coil)');
    const fo = game(); fo.stats.foes = Object.fromEntries(Object.keys(A.FOE_NAMES).slice(0, 20).map((k, i) => [k, i ? 1 : 0])); A.noteRecords(fo);
    assert(fo.stats.feats.foes_20 == null, 'P FT: 19 met (one at 0): not yet'); fo.stats.foes[Object.keys(A.FOE_NAMES)[0]] = 2; A.noteRecords(fo);
    assert(fo.stats.feats.foes_20 === 1, 'P FT: twenty kinds of foe');
    const r = game(); r.james.realm = 1; r.flags.longforest = true; A.noteRecords(r);
    assert(r.stats.feats.foundation === 1 && r.stats.feats.long_forest === 1, 'P FT: Foundation, the Long Forest');
    const old = game(); delete old.stats.feats; delete old.stats.limits; old.coil.n = 6; old.stats.kills = 300; old.inventory.hare_raw = 99; A.noteRecords(old);
    assert(old.stats.feats.kills_100 === 0 && old.stats.limits.item === 0, 'P FT + LH: an old save\'s first check: 0, before the record');
    old.stats.meals = 100; A.noteRecords(old);
    assert(old.stats.feats.meals_100 === 6, 'P FT: after the fill, its Coil');
    const ld = game(); delete ld.stats.feats; delete ld.stats.limits; ld.stats.kills = 120; G.migrate(ld);
    assert(ld.stats.feats.kills_100 === 0 && ld.stats.limits && typeof ld.stats.limits === 'object', 'P FT (the review\'s L5): an old save\'s feats filled at load, before its first tap');
    const kept = game(); kept.stats.kills = 100; goTo(kept, SCENES, 'village');
    assert(kept.stats.feats.kills_100 === 1, 'P FT: noted on a scene entered (archiveAt: the bots\' games too)');
    kept.james.realm = 1; A.noteRecords(kept); rewind(kept);
    assert(kept.stats.feats.kills_100 === 1 && kept.stats.feats.foundation === 1 && kept.james.realm === 0, 'P FT: kept by the rewind, the realm gone');
    const vw = A.archiveView(kept);
    assert(vw.featsOf === 12 && vw.feats.length === 12 && vw.feats.filter((x) => x.got).map((x) => x.name).join() === 'Foundation reached,A hundred kills' && vw.feats.find((x) => x.got).c === 1, `P FT: the view, in order (${vw.feats.filter((x) => x.got).map((x) => x.name)})`);
    assert(A.ARCHIVE_TEXT.onCoil(0) === 'before the record' && A.ARCHIVE_TEXT.onCoil(4) === 'Coil 4' && A.ARCHIVE_TEXT.feats(2, 12) === 'Feats: 2 of 12', 'P FT: the words');
    const sl = (x) => { const g2 = game(); g2.stats.feats = { [x]: 1 }; return JSON.stringify(g2); };
    assert(sl('kills_100').length < JSON.stringify(game()).length + 40, 'P FT: a feat costs a few bytes');

    // LH
    assert(A.LIMITS.length === 7 && new Set(A.LIMITS.map((x) => x.k)).size === 7, 'P LH: 7 limits');
    const L = (fn) => { const g2 = game(); fn(g2); A.noteRecords(g2); return Object.keys(g2.stats.limits).sort().join(); };
    assert(L(() => {}) === '', 'P LH: a new game: none');
    assert(L((x) => { x.inventory.hare_raw = 98; x.inventory.beast_core = 998; }) === '', 'P LH: one short of each cap: none');
    assert(L((x) => { x.inventory.hare_raw = 99; }) === 'item' && L((x) => { x.inventory.beast_core = 999; }) === 'stock' && L((x) => { x.inventory.beast_core = 99; }) === '', 'P LH: 99 of an item; 999 cores (99 cores is no limit)');
    assert(L((x) => { x.james.gu = { tier: 10, level: 10, xp: 0 }; }) === 'skill' && L((x) => { x.james.skills['Convergence Use'] = { tier: 10, level: 10, xp: 0 }; }) === 'skill' && L((x) => { x.james.gu = { tier: 10, level: 9, xp: 0 }; }) === '', 'P LH: a skill at T10 L10 (not L9)');
    assert(L((x) => { x.james.saturation = 100; }) === 'sat' && L((x) => { x.james.saturation = 99.9; }) === '', 'P LH: Saturation at 100%');
    assert(L((x) => { x.stats.clears = 9; }) === 'threads' && L((x) => { x.stats.clears = 8; }) === '', 'P LH: 9 threads (8: not yet)');
    assert(L((x) => { x.stats.marks = 127; x.coil.known = ['fungus']; }) === '' && L((x) => { x.stats.marks = 127; x.coil.known = ['fungus', 'gills']; }) === 'fed', 'P LH: Fed\'s cap: 35% + 15% = 50% is no hit, 35% + 30% is');
    assert(L((x) => { x.stats.marks = 511; x.coil.known = ['fungus']; }) === 'fed,marks', 'P LH: 45% + 15%: the marks and the cap');
    const lim = game(); lim.inventory.hare_raw = 99; lim.james.saturation = 100; lim.stats.clears = 9; A.noteRecords(lim);
    const lines = A.limitsHit(lim);
    assert(lines[1].includes(`from ${G.breakAt()}%`), 'P LH (TG7): the breakthrough\'s threshold read from the game');
    assert(lines.length === 3 && /takes 99 of anything/.test(lines[0]) && /stops at 100%/.test(lines[1]) && /9 awake, no more/.test(lines[2]), `P LH: the FAQ's lines, in the list's order, with the game's numbers (${lines.length})`);
    const all = game(); all.stats.limits = Object.fromEntries(A.LIMITS.map((x) => [x.k, 1]));
    const allL = A.limitsHit(all).join(' ');
    assert(/999 of each/.test(allL) && /T10 L10/.test(allL) && /at most 45% slower/.test(allL) && /by 50% at most/.test(allL), 'P LH: the caps\' own numbers');
    const lq = FAQ.find(([q]) => q === 'Limits you have hit');
    assert(lq && lq[2] === 'limits' && /None yet\./.test(lq[1](game())) && lq[1](lim).includes(lines[1]), 'P LH: the FAQ entry (its gate, none yet, the lines)');
    lim.inventory.hare_raw = 3; A.noteRecords(lim);
    assert(lim.stats.limits.item === 1, 'P LH: a limit hit stays on the list after the pile shrinks');

    // MM-k
    const k0 = game();
    assert(A.memKeys(k0).size === 0, 'P MM: a new game: no keys');
    k0.stats.marks = 1; k0.flags.ending = 'fought'; k0.flags.gills = true; k0.coil.known = ['roots'];
    assert([...A.memKeys(k0)].sort().join() === 'e:t:fought,i:gills,i:roots,m:0', `P MM: a mark, an ending, an Insight found or remembered (${[...A.memKeys(k0)]})`);
    const mm = game(); mm.coil.n = 2; const b0 = A.memKeys(mm); mm.flags.gills = true;
    const m1 = A.noteMemory(mm, b0, { title: 'The Hollow', text: 'Scene text.', reply: ['First.', 'Second.'], moved: false });
    assert(m1 && m1.k.join() === 'i:gills' && m1.c === 2 && m1.t === 'The Hollow' && m1.x === 'First.\n\nSecond.' && mm.stats.mem.length === 1, 'P MM: a find on the same screen: the reply');
    assert(A.noteMemory(mm, b0, { title: 'x', text: 'y', reply: ['z'] }) === null && mm.stats.mem.length === 1, 'P MM: kept once');
    const b1 = A.memKeys(mm); mm.stats.marks = 1;
    const m2 = A.noteMemory(mm, b1, { title: 'Ashfall', text: 'The village.', reply: ['The walk.'], moved: true });
    assert(m2.x === 'The village.' && m2.k.join() === 'm:0', 'P MM: a mark on a new screen: its text');
    // the review's H1 (RV-A, H1-k): an Insight found in a reply that moves on keeps the reply; with a mark too, the reply then the screen
    const hb = A.memKeys(mm); mm.flags.fungus = true;
    assert(A.noteMemory(mm, hb, { title: 'Blackwater', text: 'The stream.', reply: ['Spore print.'], moved: true }).x === 'Spore print.', 'P MM (H1-k): an Insight on a new screen: the reply');
    const hb2 = A.memKeys(mm); mm.flags.bl_tracker = true; mm.stats.marks = 1 | 8;
    assert(A.noteMemory(mm, hb2, { title: 'Into the Blackroot', text: 'The road.', reply: ['Tracks.'], moved: true }).x === 'Tracks.\n\nThe road.', 'P MM (H1-k): an Insight and a mark in one tap: the reply, then the screen');
    const b2 = A.memKeys(mm); mm.flags.lore1 = true;
    assert(A.noteMemory(mm, b2, { title: 'T', text: 'Only text.', reply: [], moved: false }).x === 'Only text.', 'P MM: no reply: the scene\'s text');
    const b3 = A.memKeys(mm); mm.flags.a1_outcome = 'victory'; mm.stats.marks = 3 | 8;
    const m4 = A.noteMemory(mm, b3, { title: 'End', text: 'E.', moved: true });
    assert(m4.k.sort().join() === 'e:a:victory,m:1' && mm.stats.mem.length === 6, 'P MM: two keys at once: one memory');
    // TG3: the real forage → stream: the fungus's memory holds the find, not the stream's text
    let fz = null;
    for (let seed = 1; seed < 60 && !fz; seed++) {
        const fg = game(seed); goTo(fg, SCENES, 'forage'); const fb2 = A.memKeys(fg), s0 = fg.scene;
        const r0 = choose(fg, SCENES, 0); if (!fg.flags.fungus) continue;
        const pr = landParts(r0.lines); const fv = sceneView(fg, SCENES);
        fz = { m: A.noteMemory(fg, fb2, { title: fv.title, text: fv.text, reply: pr.reply, moved: fg.scene !== s0 }), scene: fg.scene, text: fv.text };
    }
    assert(fz && fz.scene === 'stream' && /Spore print/.test(fz.m.x) && fz.m.x !== fz.text && fz.m.k.join() === 'i:fungus', `P MM (TG3): the fungus, forage → stream: the find kept (${fz && fz.m.x.slice(0, 40)})`);
    // TG6 (the review's L7): a broken entry can't break the view
    const bk = game(); bk.stats.mem = [null, 5, { k: 'i:gills' }, { k: [7, 'i:gills'], c: 'x', t: null, x: 3 }];
    let bv = null; try { bv = A.archiveView(bk); } catch { bv = null; }
    assert(bv && bv.mems.length === 1 && bv.mems[0].what.join() === 'Insight: Ghost-gill' && bv.mems[0].c === 0 && bv.mems[0].text === '3', 'P MM (TG6): broken entries left out, no throw');
    const bb = A.memKeys(bk); bk.flags.gills = true;
    assert(A.noteMemory(bk, bb, { text: 'x' }) === null, 'P MM: a key in a broken entry still counts as kept');
    assert(A.noteMemory(mm, A.memKeys(mm), { text: 'n' }) === null, 'P MM: nothing new: none');
    const om = game(); delete om.stats.mem; const ob = A.memKeys(om); om.flags.gills = true;
    const om1 = A.noteMemory(om, ob, { text: 'x' });
    assert(om1 && om.stats.mem.length === 1 && om1.k.join() === 'i:gills', 'P MM: an old save starts its list with its next first');
    const op = game(); delete op.stats.mem; op.flags.gills = true; const opb = A.memKeys(op);
    assert(A.noteMemory(op, opb, { text: 'x' }) === null && op.stats.mem === undefined, 'P MM: what an old save reached before is no memory');
    assert(A.memLabel('m:0') === 'Coil mark: the Wilds' && A.memLabel('e:t:fought') === 'The tribute: Lu Han beaten' && A.memLabel('i:gills') === 'Insight: Ghost-gill' && A.memLabel('i:nope') === '' && A.memLabel('m:9') === '', 'P MM: the labels');
    // the real path: a mark brought by entering the village, the words as the screen shows them
    const rp = game(); const rb = A.memKeys(rp); goTo(rp, SCENES, 'village'); const v = sceneView(rp, SCENES);
    const rm = A.noteMemory(rp, rb, { title: v.title, text: v.text, reply: ['The road.'], moved: true });
    assert(rm && rm.k.join() === 'm:0' && rm.x === v.text && v.text.length > 100 && rm.t === v.title, 'P MM: the village: the mark, its words as shown');
    rewind(rp);
    assert(rp.stats.mem.length === 1 && rp.stats.mem[0].x === v.text, 'P MM: kept by the rewind');
    const mv = A.archiveView(rp);
    assert(mv.mems.length === 1 && mv.mems[0].what.join() === 'Coil mark: the Wilds' && mv.mems[0].c === 1 && mv.mems[0].text === v.text, 'P MM: the view');
    const full = game(); const fb = A.memKeys(full); full.stats.marks = 511; full.stats.ends = A.ENDINGS.map((x) => x.k); full.coil.known = A.INSIGHTS.map((x) => x.f);
    assert(A.memKeys(full).size === 36 && A.noteMemory(full, fb, { text: 'x' }).k.length === 36, 'P MM: 36 keys at most (9 marks, 9 endings, 18 Insights)');
    // TG4 (the review's M2, RV-A, M2-s): Act 1's snapshot holds no second copy
    const sn = game(); for (let i = 0; i < 12; i++) sn.stats.mem.push({ k: [`i:x${i}`], c: 1, t: 'T', x: 'x'.repeat(800) }); sn.stats.feats.kills_100 = 1; sn.stats.limits.item = 1;
    const sb = JSON.stringify(sn).length; G.startActCoil(sn, 1);
    assert(!('mem' in sn.coil.snap.stats) && !('feats' in sn.coil.snap.stats) && !('limits' in sn.coil.snap.stats) && sn.stats.mem.length === 12 && JSON.stringify(sn).length < sb + 3000, `P MM (TG4): the snapshot leaves the records out (${sb} → ${JSON.stringify(sn).length})`);
    sn.coil.why = 'choice'; rewind(sn);
    assert(sn.stats.mem.length === 12 && sn.stats.feats.kills_100 === 1 && !('mem' in sn.coil.snap.stats), 'P MM (TG4): an Act 1 rewind keeps the game\'s own');
    const KEY_SCREENS = ['village', 'tribute', 'fo_start', 'bl_start', 'dw_enter', 'ah_enter', 'ht_start', 'rt_start', 'a1_end', 'bluff_win', 'tribute_paid', 'collectors_won', 'collectors_lost', 'tribute_cores' /* the P66 review's TG5 */, 'rt_truth_won', 'rt_accord', 'rt_duel_won', 'rt_taken'];
    const ks = KEY_SCREENS.reduce((n, id) => { const t0 = SCENES[id].text; return n + String(typeof t0 === 'function' ? t0(game()) : t0).length; }, 0);
    assert(ks < 17000, `P MM (TG4): the 9 marks' and 9 endings' screens, all kept: ${ks} characters (the Insights' replies add about 4–5 KB more)`);
    const avg = Object.keys(SCENES).reduce((n, id) => { try { const t0 = SCENES[id].text; return n + String(typeof t0 === 'function' ? t0(game()) : t0 || '').length; } catch { return n; } }, 0) / Object.keys(SCENES).length;
    assert(avg * 30 < 20000, `P MM: 30 scenes at the average length stay under 20 KB (${Math.round(avg * 30)})`);

    // the wiring (main.js as text)
    assert(/const relSnap = \(\) => \(\{[^\n]*mem: g \? memKeys\(g\) : null, scene: g\?\.scene \}\)/.test(main), 'P MM: every action\'s snapshot holds the keys and the scene');
    assert(/noteRecords\(g\);\n[^\n]*\n\s*if \(snap0\.mem && \[\.\.\.memKeys\(g\)\]\.some\(\(k\) => !snap0\.mem\.has\(k\)\)\) \{ const v = sceneView\(g, SCENES\); noteMemory\(g, snap0\.mem, \{ title: v\.title, text: v\.text, reply: p\.reply, moved: g\.scene !== snap0\.scene, scene: g\.scene \}\); \}\n\s*\} catch[^\n]*\n\s*p\.reply = landReply\(/.test(main), 'P MM + FT: land() notes the records, and the memory (the screen read only for a new key: L8), before the repeat filter');
    assert(/\$\{esc\(T\.feats\(a\.feats\.filter\(\(f\) => f\.got\)\.length, a\.featsOf\)\)\}/.test(main) && /<details class="memory-row"><summary>/.test(main) && /paras\(m\.text\)/.test(main), 'P: the Archive draws the feats and the memories');
    assert(/\.memory-row summary \{ display: list-item;/.test(css), 'P MM (L6): the memory keeps its open marker');
    // TG5: the view and the markup carry a feat's and a memory's own Coil and a memory's title
    const t5 = game(); t5.coil.n = 4; t5.stats.feats = { kills_100: 0, meals_100: 3 }; t5.stats.mem = [{ k: ['m:0'], c: 2, t: 'Ashfall', x: 'Words.' }];
    const v5 = A.archiveView(t5);
    assert(v5.feats.find((x) => x.name === 'A hundred kills').c === 0 && v5.feats.find((x) => x.name === 'A hundred meals').c === 3 && v5.mems[0].c === 2 && v5.mems[0].title === 'Ashfall', 'P (TG5): the view keeps each one\'s Coil and the title');
    assert(/<span>\$\{f\.got \? esc\(T\.onCoil\(f\.c\)\) : ''\}<\/span>/.test(main) && /<span>\$\{esc\(m\.title \|\| m\.what\[0\] \|\| ''\)\}<\/span><span class="sub">\$\{esc\(\[\.\.\.m\.what, T\.onCoil\(m\.c\)\]\.join\(' · '\)\)\}<\/span>/.test(main), 'P (TG5): the markup draws them');
    const n289 = NOTES.find(([ver]) => ver === '0.11.289');
    assert(n289 && /deadline/i.test(n289[1]) && /feats/i.test(n289[1]) && /memor/i.test(n289[1]) && /limits/i.test(n289[1]), 'P: What\'s new');
}

// Q: v0.11.290 (owner pick P58-A): the Mastery list, the second open copy, the threads' picker
{
    // MT-j: the view
    const g = game();
    assert(T.masteryView(g, SCENES).length === 0, 'Q MT: a new game: no cards known, no list');
    g.tasks = g.tasks || {};
    g.tasks.fam = { 'wild_forage:0': 42.4, 'wild_forage:1': 1, 'wild_hunt:2': 8, 'wild_explore:0': 11.9, 'wilds:5': 253, 'wilds:7': 9, 'yuki:wilds': 52.5, 'bl_train:0': 58.6, 'bl_train:1': 3, 'clinic:0': 13.6, 'village:3': 8, 'ashfall:21': 16, 'wild_hunt:9': 5, 'nope:0': 4, 'wild_train:0': 0 };
    const v = T.masteryView(g, SCENES);
    const rows = v.flatMap((p) => p.rows), ids = rows.map((r) => r.id);
    assert(v.map((p) => p.place).join('|') === 'The Blackroot (prologue)|Ashfall (prologue)|The Root Road', `Q MT: the places in the hubs' order (${v.map((p) => p.place).join('|')})`);
    assert(['wild_forage:0', 'wild_forage:1', 'wild_hunt:2', 'wild_explore:0', 'bl_train:0', 'bl_train:1', 'clinic:0', 'village:3', 'ashfall:21'].every((x) => ids.includes(x)), 'Q MT: every work and door card with familiarity is listed');
    assert(!ids.includes('wilds:5') && !ids.includes('wilds:7') && !ids.includes('yuki:wilds') && !ids.includes('wild_hunt:9') && !ids.includes('nope:0') && !ids.includes('wild_train:0'), 'Q MT: no sit, no Eat chore, no Yuki practice, no missing card, no 0');
    assert(new Set(ids).size === ids.length && ids.filter((x) => x.startsWith('bl_train:')).length === 2, 'Q MT: a menu three hubs share is listed once');
    assert(v.find((p) => p.place === 'The Root Road').rows.every((r) => r.id.startsWith('bl_train:')), 'Q MT: the Blackroot camps\' Practice under the first hub that has it (the Root Road)');
    const r0 = rows.find((r) => r.id === 'wild_forage:0'), r1 = rows.find((r) => r.id === 'wild_forage:1'), r2 = rows.find((r) => r.id === 'clinic:0');
    assert(r0.tier === 3 && r0.next === null && r0.toNext === '' && r0.line === 'Mastered', 'Q MT: Mastered: at the top, no count');
    assert(r1.tier === 0 && r1.toNext === '1/2 to Practised' && r2.tier === 2 && r2.toNext === '13.6/18 to Mastered', `Q MT: the count to the next step, as the card's (${r1.toNext}; ${r2.toNext})`);
    assert(r2.line === T.famLine({ tier: 2, fam: 13.6, next: 18 }) && r2.group === 'Clinic', 'Q MT: the line and the group as the card face');
    assert(r0.label === 'The mushroom ring under the black oaks' && !/\.$/.test(r0.label), 'Q MT: the card\'s own words, no full stop');
    const bl = v.find((p) => p.place === 'The Blackroot (prologue)');
    assert(bl.tiers.join(',') === '1,0,2,1', `Q MT: the place's tiers (${bl.tiers.join(',')})`);
    assert(T.MASTERY_TEXT.tiers([1, 0, 2, 1]) === '1 New · 2 Skilled · 1 Mastered' && T.MASTERY_TEXT.total(1, [0, 0, 0, 1]) === '1 card: 1 Mastered.' && T.MASTERY_TEXT.total(9, [1, 2, 3, 3]) === '9 cards: 1 New · 2 Practised · 3 Skilled · 3 Mastered.', 'Q MT: the counts\' words (zeros left out, one card)');
    assert(/Practised at 2 completions, Skilled at 8, Mastered at 18/.test(T.MASTERY_TEXT.lede), 'Q MT: the lede names the steps from FAM');
    assert(Object.keys(TASK_HUBS).every((h) => T.MASTERY_PLACES[h]) && Object.keys(T.MASTERY_PLACES).every((h) => TASK_HUBS[h]), 'Q MT: every task hub has a place, and every place a hub');
    const junk = game(); junk.tasks = { fam: 'junk' };
    assert(T.masteryView(junk, SCENES).length === 0 && T.masteryView(null, SCENES).length === 0, 'Q MT: junk or no game: no list');
    // MT-j: the James tab
    const main = read('js/main.js'), css = read('css/style.css');
    assert(/\$\{masteryHtml\(masteryView\(g, SCENES\), esc\)\}\n\$\{g\.coil \? `<h2>The Coil<\/h2>/.test(main), 'Q MT: the James tab draws the list before the Coil');
    // RV-A (TG2): the part itself (pure): nothing without cards; the total counts cards; each place folded; each row its count to the next
    const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    assert(T.masteryHtml([], esc) === '' && T.masteryHtml(null, esc) === '', 'Q MT (TG2): no cards, no part');
    const h = T.masteryHtml(v, esc);
    assert(h.includes(`<p class="note">${T.MASTERY_TEXT.total(rows.length, [0, 1, 2, 3].map((t) => rows.filter((r) => r.tier === t).length))}</p>`) && new RegExp(`${rows.length} cards: `).test(h), `Q MT (TG2): the total counts the cards (${rows.length}), not the places (${v.length})`);
    assert((h.match(/<details class="memory-row mastery">/g) || []).length === v.length && (h.match(/<div class="row">/g) || []).length === rows.length, 'Q MT (TG2): a fold a place, a row a card');
    assert(h.includes('<span class="sub">Clinic · 13.6/18 to Mastered</span>') && h.includes('<span>Skilled</span>') && h.includes('<span class="sub">Forage</span>'), 'Q MT (TG2): each row its step, group and the count to the next (none at the top)');
    assert(T.masteryHtml([{ place: 'A<b>', tiers: [1, 0, 0, 0], rows: [{ label: 'x<i>', tier: 0, group: 'G', toNext: '1/2 to Practised' }] }], esc).includes('A&lt;b>') && !T.masteryHtml([{ place: 'A', tiers: [1, 0, 0, 0], rows: [{ label: 'x<i>', tier: 0, group: 'G', toNext: '' }] }], esc).includes('<i>'), 'Q MT (TG2): the words escaped');
    // RV-A (TG3): only the last full stop goes
    const hare = rows.find((r) => r.id === 'wild_hunt:2');
    const t3 = game(); t3.tasks = { fam: { 'wild_hunt:0': 3 } };
    assert(T.masteryView(t3, SCENES)[0].rows[0].label === 'Glassback hare. A dart from cover' && !!hare, 'Q MT (TG3): a label keeps its inner full stops');
    // RV-A (M1-f, TG1): Yuki's own card is never listed; every menu row passes the screen's filters, on a full map and after real runs
    const t1 = game(); t1.tasks = { fam: { 'wild_hunt:3': 25.4, 'wild_hunt:0': 3 } };
    assert(!T.masteryView(t1, SCENES).flatMap((p) => p.rows).some((r) => r.id === 'wild_hunt:3'), 'Q MT (M1-f, TG1): "Let Yuki hunt on her own" (the Wilds\' notJames) is not listed');
    const every = game(); every.tasks = { fam: {} };
    for (const [hid, cfg] of Object.entries(TASK_HUBS)) for (const sc of [hid, ...Object.keys(cfg.menus || {}), ...Object.keys(cfg.doorMenus || {})]) (SCENES[sc]?.choices || []).forEach((_, i) => { every.tasks.fam[`${sc}:${i}`] = 5; });
    const ev = T.masteryView(every, SCENES).flatMap((p) => p.rows);
    const bad = ev.filter((r) => { const sc = r.id.slice(0, r.id.lastIndexOf(':')), c = SCENES[sc].choices[Number(r.id.split(':').pop())];
        const hub = Object.entries(TASK_HUBS).find(([hid, cfg]) => hid === sc || (cfg.menus || {})[sc] || (cfg.doorMenus || {})[sc]);
        const [hid, cfg] = hub; if (hid === sc) return false;
        const door = !!(cfg.doorMenus || {})[sc];
        return (door ? (typeof c.to !== 'string' || c.to === hid) : !(!c.combat && !!(c.do || c.check || c.time || c.qi))) || (cfg.notJames && cfg.notJames(c)); });
    assert(ev.length > 100 && bad.length === 0, `Q MT (M1-f, TG1): every card at 5: ${ev.length} rows, ${bad.length} a hub would not draw (${bad.map((r) => r.id).slice(0, 4).join(', ')})`);
    const dr = game(); dr.scene = 'ashfall';
    T.learn(dr, SCENES, 'ashfall', T.cardOf(SCENES, 'ashfall', 'drill:0'), 'drill:0', 1);
    for (const hid of ['wilds']) { const c0 = T.cardOf(SCENES, hid, 'wild_hunt:0'); T.learn(dr, SCENES, hid, c0, 'wild_hunt:0', 1); }
    const drIds = T.masteryView(dr, SCENES).flatMap((p) => p.rows).map((r) => r.id);
    assert(drIds.includes('drill:0') && drIds.includes('wild_hunt:0') && !drIds.includes('wild_hunt:3') && drIds.every((x) => !ev.length || ev.some((r) => r.id === x)), `Q MT (TG1): after real runs (a drill, a hunt) every row is one the screen draws, Yuki's card not among them (${drIds.length} rows)`);
    // SC-g: the second open copy
    assert(mayAutosave('a', 'a', false) && mayAutosave(null, 'a', false) && mayAutosave(null, null, false) && mayAutosave('a', 'a', false), 'Q SC: the copy\'s own save, or none stored: write');
    assert(!mayAutosave('b', 'a', false) && !mayAutosave('b', null, false) && !mayAutosave('a', 'a', true) && !mayAutosave(null, null, true), 'Q SC: another copy\'s save, or found stale before: no write');
    assert(/Reload/.test(COPY_TEXT) && /was opened in another tab or window/.test(COPY_TEXT) && /download/.test(COPY_TEXT), 'Q SC (L2): the words say why and what to do');
    assert(/function staleStop\(\) \{\n\s*if \(mayAutosave\(store\.get\(AUTO\), lastWritten, staleCopy\)\) return false;\n\s*staleCopy = true; showNotice\(COPY_TEXT, true, true\);\n\s*return true;\n\}/.test(main), 'Q SC (L2): a copy left behind says so in the notebar, with Download now and Reload');
    assert(/function autosave\(\) \{\n\s*if \(!g\) return;\n\s*if \(staleStop\(\)\) return;/.test(main), 'Q SC: autosave checks before anything else is written');
    // RV-A (TG4): a page load takes the stored save as this copy's (else every reopened game would stop saving at its first tap)
    assert(/function load\(\) \{\n\s*const raw = store\.get\(AUTO\);\n\s*lastWritten = raw;/.test(main), 'Q SC (TG4): load() takes the stored save as this copy\'s');
    // RV-A (M2-r, TG7): every action that writes a game asks first, before any backup or slot is written
    for (const [what, re] of [['a backup restored', /if \(staleStop\(\)\) return; \/\/ RV-A \(M2-r\)\n\s*backupBefore\('restoring a backup'\);/], ['a file loaded with a game on', /if \(staleStop\(\)\) return; \/\/ RV-A \(M2-r\)\n\s*backupBefore\('loading a save file'\);\n\s*g = p\.next;/],
        ['a file loaded with no game', /if \(staleStop\(\)\) return; \/\/ RV-A \(M2-r\)\n\s*backupBefore\('loading a save file'\);\n\s*g = next; autosave\(\);/], ['restore all', /if \(staleStop\(\)\) return;[^\n]*\n\s*try \{ restoreAll\(p\); \}/],
        ['a new game', /if \(staleStop\(\)\) return; \/\/ RV-A \(M2-r\)\n\s*backupBefore\('a new game'\);/], ['a slot loaded', /if \(staleStop\(\)\) return; \/\/ RV-A \(M2-r\)\n\s*backupBefore\(`loading slot/],
        ['a slot saved', /if \(staleStop\(\)\) return;[^\n]*\n\s*writeKey\(SLOT\(n\), serialize\(g\)\);/], ['the recovery screen', /function leaveRecovery\(next\) \{\n\s*if \(staleStop\(\)\) return;[^\n]*\n\s*store\.set\(BROKEN/], ['any backup', /function backupBefore\(label\) \{\n\s*if \(!g \|\| staleStop\(\)\) return;/]])
        assert(re.test(main), `Q SC (M2-r, TG7): ${what}: a copy left behind writes nothing`);
    assert((main.match(/backupBefore\(/g) || []).length === 9 && (main.match(/writeKey\(SLOT\(/g) || []).length === 2, 'Q SC (TG7): no backup or slot write the pins above miss (8 calls + the function; Save here and restore all)');
    assert(/if \(writeKey\(AUTO, s\)\) lastWritten = s;/.test(main) && /function writeKey\(k, s\) \{ const ok = store\.set\(k, s\);[^\n]*return ok; \}/.test(main) && !/\n\s*lastWritten = s;\n/.test(main), 'Q SC: only a written save becomes this copy\'s');
    assert((main.match(/writeKey\(AUTO,/g) || []).length === 1 && (main.match(/store\.set\(AUTO/g) || []).length === 0, 'Q SC: autosave is the only writer of the save');
    // L7-c: the picker's look
    assert(/\n\.thread-pick \{[^}]*display: grid; grid-template-columns: repeat\(auto-fill, minmax\(9rem, 1fr\)\);/.test(css) && /\n\.thread-pick \.card \{/.test(css) && /\n\.thread-pick \.card \{/.test(css) && /\n\.thread-lane \{/.test(css) && /\n\.thread-pick > \.note \{/.test(css), 'Q L7: the picker and the lanes have rules of their own');
    assert(css.indexOf('\n.thread-lane {') > css.indexOf('\n.yuki-lane {'), 'Q L7: the lane rule after Yuki\'s (it wins)');
    // the FAQ and What's new
    const fq = FAQ.find((e) => e[0] === 'Work cards and familiarity');
    assert(fq && /<b>Mastery<\/b>/.test(fq[1](game())), 'Q: the FAQ names the Mastery list');
    const n290 = NOTES.find(([ver]) => ver === '0.11.290');
    assert(n290 && /Mastery/.test(n290[1]) && /every card James knows/.test(n290[1]) && /two tabs/.test(n290[1]) && /threads/i.test(n290[1]), 'Q: What\'s new');
    assert(/every card James knows/.test(fq[1](game())) && /Every card James knows/.test(T.MASTERY_TEXT.lede), 'Q (M1-f): the words say "knows" (a share is familiarity too)');
}

// R: v0.11.292 (owner pick P60-A, KM-bs + YV + LB + UI/SV; D1): the 4 Insights with a scene, Yuki's FAQ asides, the Journal's lore boxes
{
    const NEW = { root_memory: ['meditate1', 'sit', 'Root memory'], wyrm_lore: ['rr_end', 'blow', 'Wyrm lore'], drowned_rites: ['dw_after', 'sit', 'Drowned rites'], cinder_lore: ['ah_ridge_end', 'blow', 'Cinder lore'] };
    for (const [f, [scene, kind, name]] of Object.entries(NEW)) {
        assert(G.INSIGHT_KIND[f] === kind && A.INSIGHTS.find((x) => x.f === f)?.name === name && typeof REMEMBER[f] === 'string' && REMEMBER[f].length > 10 && !KNOW_TEXT[f], `R KM: ${f}: ${kind}, named, a remember line`);
        const g = game(); assert(!g.flags[f], `R KM: ${f} not known at the start`);
        goTo(g, SCENES, scene);
        assert(g.flags[f] === true && g.scene === scene, `R KM: entering ${scene} finds ${f}`);
        assert(G.insightsHeld(g, kind) === 0, `R KM: ${f}: no power the Coil it is found (WH-n)`);
        const was = G.insightsHeld(g, kind); remember(g);
        assert(g.coil.known.includes(f) && G.insightsHeld(g, kind) === was + 1, `R KM: ${f}: remembered at the rewind, +1 ${kind}`);
        assert(coilReport(game()).known.length === 0, 'R KM: a fresh game remembers none');
    }
    const g = game(); g.coil.known = A.INSIGHTS.map((x) => x.f);
    assert(G.insightPct(g, 'blow') === 90 && G.insightPct(g, 'sit') === 90 && G.insightBlow(g, 10) === 1, `R KM: all 17: a blow −90% (10 → 1), a sit +90% (${G.insightPct(g, 'blow')}, ${G.insightBlow(g, 10)})`);
    // the texts in their scenes, after the paragraph the pick placed them
    const text = (id) => { const w = game(); goTo(w, SCENES, id); return sceneView(w, SCENES).text; };
    assert(/never|kind, once/i.test(text('meditate1')) && /reach down for it/.test(text('meditate1')) && text('meditate1').indexOf('reach down') > text('meditate1').indexOf('falls short'), 'R KM: meditate1 carries Root memory after ¶3');
    assert(/Go loose/.test(text('rr_end')) && text('rr_end').indexOf('Go loose') > text('rr_end').indexOf('Antlers first') && text('rr_end').indexOf('Go loose') < text('rr_end').indexOf('something moves'), 'R KM: rr_end carries Wyrm lore after ¶3');
    assert(/a breath for each one/.test(text('dw_after')) && text('dw_after').indexOf('a breath for each one') < text('dw_after').indexOf('"Hold still,"'), 'R KM: dw_after carries Drowned rites before "Hold still"');
    assert(/Hill rule/.test(text('ah_ridge_end')) && text('ah_ridge_end').indexOf('Hill rule') < text('ah_ridge_end').indexOf('I have meat'), 'R KM: ah_ridge_end carries Cinder lore, then the plan (v0.11.302, P70-A TX-d: the plan above its label)');
    // YV: one aside an entry, drawn by faqList
    assert(FAQ.every(([q]) => typeof FAQ_YUKI[q] === 'string' && FAQ_YUKI[q].length > 10) && Object.keys(FAQ_YUKI).length === FAQ.length, `R YV: an aside for every FAQ entry, no stray (${Object.keys(FAQ_YUKI).length} / ${FAQ.length})`);
    assert(Object.values(FAQ_YUKI).every((y) => !/\d/.test(y) && !/[<>]/.test(y) && y.split(/\s+/).length <= 24), 'R YV: no digits, no markup, short');
    const st = faqState(null); for (const [, , gate] of FAQ) st.u[gate] = 1;
    const fl = faqList(st, game());
    assert(fl.length === FAQ.length && fl.every((e) => e.y === FAQ_YUKI[e.q]), 'R YV: faqList gives each entry its aside');
    const main = readFileSync(path.join(ROOT, 'js/main.js'), 'utf8'), css = readFileSync(path.join(ROOT, 'css/style.css'), 'utf8');
    assert(/<p class="faq-yuki"><b>Yuki:<\/b> <i>\$\{esc\(e\.y\)\}<\/i><\/p>/.test(main) && /\n\.faq-yuki \{/.test(css), 'R YV: drawn as "Yuki:" and the line in italics, escaped');
    // LB: the lore boxes
    assert(A.LORE_ARCS.length === 11 && A.LORE_ARCS.every((a) => typeof LORE_TEXT[a.k] === 'string' && LORE_TEXT[a.k].split(/\s+/).length >= 30 && LORE_TEXT[a.k].split(/\s+/).length <= 75) && Object.keys(LORE_TEXT).length === 11, 'R LB: 11 boxes, each with its text (30–75 words)');
    const names = (w) => A.loreBoxes(w).map((b) => b.k).join();
    const w = game();
    assert(names(w) === 'clearing,wilds', `R LB: a new game: the Clearing and the Wilds (${names(w)})`);
    w.stats.marks = 1; assert(names(w) === 'clearing,wilds,ashfall', 'R LB: the village reached (mark 0): Ashfall');
    w.stats.marks = 0b111111; assert(names(w) === 'clearing,wilds,ashfall,tribute,fallout,root_road,drowned_wood,ashen_hills', `R LB: six marks: up to the Ashen Hills (${names(w)})`);
    for (const a of A.LORE_ARCS.filter((x) => x.mark >= 0 && !x.find && !x.ended)) { // TG (planted F6): each box at its own arc's mark, not one before
        const v = game(); v.stats.marks = (1 << a.mark) - 1; const before = A.loreBoxes(v).some((b) => b.k === a.k);
        v.stats.marks = (1 << (a.mark + 1)) - 1; assert(!before && A.loreBoxes(v).some((b) => b.k === a.k), `R LB: ${a.k} shows with mark ${a.mark} (${ARCS[a.mark]} finished), not before`);
    }
    assert(A.LORE_ARCS.map((a) => a.mark).join() === '-1,-1,0,1,2,3,4,5,6,7,7', 'R LB: the marks as placed (reaching an arc is finishing the one before it)');
    w.stats.marks = 511; assert(!/heart|return|shen_qiu/.test(names(w)), 'R LB (LG-f): every mark, but no ship, log or ending: the last three wait');
    w.flags.ship_found = true; assert(/heart/.test(names(w)) && !/return/.test(names(w)), 'R LB (LG-f): the ship found this Coil: the Heart');
    w.flags.ship_found = false; w.coil.known = ['ship_found', 'log_heard']; assert(/heart,return/.test(names(w)) && !/shen_qiu/.test(names(w)), 'R LB (LG-f): remembered finds count');
    w.stats.ends = ['t:fought']; assert(!/shen_qiu/.test(names(w)), 'R LB (LG-f): a prologue ending is not Shen Qiu\'s');
    w.stats.ends = ['t:fought', 'a:accord']; assert(names(w).split(',').length === 11, 'R LB (LG-f): an Act 1 ending: all 11');
    w.stats.marks = 0b1111111; assert(!/return/.test(names(w)), 'R LB: the log known but the Return not reached: no box');
    assert(A.loreBoxes({}).length === 2 && A.loreBoxes({ stats: { marks: 'x' } }).length === 2, 'R LB: junk or no stats: the two from the start');
    const h = A.loreHtml([{ k: 'a"b', name: '<x>', text: 'm & n' }], (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));
    assert(h === '<h2>Lore</h2><details class="lore-box"><summary>&lt;x&gt;</summary><p>m &amp; n</p></details>' && A.loreHtml([], String) === '', 'R LB: loreHtml escapes, and is empty with no box');
    assert(/\$\{loreHtml\(loreBoxes\(g\), esc\)\}/.test(main) && /\n\.lore-box \{/.test(css), 'R LB: the Journal draws them');
    const sw = readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
    assert(sw.includes("'js/story/lore_texts.js'") && sw.includes("'js/story/faq_yuki_texts.js'"), 'R: both text files offline');
    const fqj = FAQ.find((e) => e[0] === 'Results and the Journal'), n292 = NOTES.find(([ver]) => ver === '0.11.292');
    assert(fqj && /<b>Lore<\/b>/.test(fqj[1](game())) && n292 && /Insights/.test(n292[1]) && /Yuki/.test(n292[1]) && /Lore/.test(n292[1]), 'R: the FAQ names Lore; What\'s new');
}

// S: v0.11.292, the P60 review's fixes (RV under PG): M1 (an Insight found by a screen's `enter` keeps that screen), the cuts (M2, M3,
// L1–L3), L6's ceiling, and its test gaps TG1–TG10
{
    // TG1 (M1): the real tap path into each find, with the walks' reply lines (realm 1, the party along), and realm 0
    const tap = (from, pick, realm, prep) => {
        const g = game(); G.startActCoil(g, 1); g.james.realm = realm; g.flags.mei_party = true; g.flags.ya_party = true; g.flags.ending = 'fought';
        if (prep) prep(g);
        goTo(g, SCENES, from);
        const i = typeof pick === 'number' ? pick : SCENES[from].choices.findIndex((c) => pick.test(typeof c.text === 'function' ? c.text(g) : c.text));
        const before = A.memKeys(g), rel0 = JSON.parse(JSON.stringify(g.rel));
        const lines = choose(g, SCENES, i).lines; const p = landParts(lines, rel0, g.rel, {}); const v = sceneView(g, SCENES);
        return { g, m: A.noteMemory(g, before, { title: v.title, text: v.text, reply: p.reply, moved: true, scene: g.scene }), reply: p.reply };
    };
    for (const [from, realm] of [['dw_drowned_won', 1], ['dw_drowned_lost', 1], ['dw_drowned_won', 0]]) {
        const { g, m } = tap(from, 0, realm);
        assert(g.scene === 'dw_after' && m && m.k.includes('i:drowned_rites') && /a breath for each one/.test(m.x) && !/Yuki weighs|min\./.test(m.x), `S TG1 (M1): ${from} at realm ${realm}: Drowned rites keeps the rite, not the walk line (${String(m?.x).slice(0, 60)})`);
    }
    const me = tap('clearing', 1, 0);
    assert(me.g.scene === 'meditate1' && me.m?.k.includes('i:root_memory') && /reach down for it/.test(me.m.x), 'S TG1: the clearing\'s sit finds Root memory and keeps the screen');
    const ma = A.noteMemory(game(), new Set(), { title: 't', text: 'screen', reply: ['said'], moved: true, scene: 'rr_end' });
    assert(ma === null, 'S TG1: no new key, no memory');
    const mx = game(); mx.flags.bone_sung = true; mx.flags.wyrm_lore = true;
    const mm = A.noteMemory(mx, new Set(), { title: 't', text: 'screen', reply: ['said'], moved: true, scene: 'rr_end' });
    assert(mm && mm.x === 'said', 'S TG1: a tap that also finds an Insight of the reply keeps the reply (H1-k unchanged)');
    const my = game(); my.flags.wyrm_lore = true;
    assert(A.noteMemory(my, new Set(), { text: 'screen', reply: ['said'], moved: true, scene: 'rr_end' }).x === 'screen' && A.noteMemory(game(), new Set(), { text: 's', reply: [], moved: true }) === null, 'S TG1: a screen\'s own find keeps the screen');
    const mz = game(); mz.flags.wyrm_lore = true;
    assert(A.noteMemory(mz, new Set(), { text: 'screen', reply: ['said'], moved: true, scene: 'dw_after' }).x === 'said', 'S TG1: found elsewhere than its screen: the reply, as before');
    assert(/noteMemory\(g, snap0\.mem, \{ title: v\.title, text: v\.text, reply: p\.reply, moved: g\.scene !== snap0\.scene, scene: g\.scene \}\)/.test(readFileSync(path.join(ROOT, 'js/main.js'), 'utf8')), 'S TG1: main.js passes the scene');
    // TG2 (M2): what each box may not hold before its scene
    const NOT = { tribute: /seal/i, ashen_hills: /rot-ape|mother/i, drowned_wood: /hot spring|corrupt/i, shen_qiu: /fly|flies|master/i, heart: /Selene|Wren|founder|murder/i, root_road: /ship/i,
        // v0.11.302 (owner picks P70-A, D1; TX-a): the four boxes M2 left, each to the screen it first shows on (the clearing and the wilds from
        // `arrival`, the Fallout from `fo_start`, the Root Road from `bl_start`)
        clearing: /grief|old blood|composts|out of nowhere/i, wilds: /honey|mushroom|mire|hollow|wolves|bones|cress|stream/i,
        fallout: /\bYa\b|council|Shen Qiu|deadline|Outer Elder|gong|scroll|canopy|silk|rider|tube|Lu Han|hairpin|\blie\b|kneel/i /* RV-A (H1): and no route's own morning */, root_road_later: /\bsings\b|\bsong\b|bone-elk|\bcamp/i };
    NOT.root_road = new RegExp(`${NOT.root_road.source}|${NOT.root_road_later.source}`, 'i'); delete NOT.root_road_later;
    for (const [k, re] of Object.entries(NOT)) assert(!re.test(LORE_TEXT[k]), `S TG2 (M2): the ${k} box holds nothing of a later scene (${re})`);
    // TG4: each box's opening words
    const OPEN = { clearing: 'Field note one.', wilds: 'Black bark, grey moss,', ashfall: 'People, at last,', tribute: "The Sect's collectors", fallout: 'The morning after the tribute.' /* v0.11.302 (P70-A, RV-A H1) */, root_road: 'Ashfall saw us off' /* v0.11.302 */, drowned_wood: 'Black still water', ashen_hills: 'Past the drowned wood', heart: 'We are inside the dead tree.', return: 'The log was plain.', shen_qiu: 'Shen Qiu has come to Ashfall' };
    assert(Object.entries(OPEN).every(([k, o]) => LORE_TEXT[k].startsWith(o)), 'S TG4: each box opens as drafted');
    // TG3: each aside pinned to its entry by its opening words
    const YOPEN = { 'James and Yuki': 'The doctorate was', 'What is the goal?': 'Survive, then', 'How do I play?': 'Hold a card', 'HP, Convergence and Fed': 'Hungry, he is', 'Days, sleep and the night': 'Whatever comes in the dark', 'Results and the Journal': 'The Journal keeps', 'Saving and settings': 'Download a copy.', 'The Android app': 'The app and the browser', 'Work cards and familiarity': 'What he does badly', 'Skills and checks': 'My Fight may not pass', "Yuki's job": 'I hunt while he works.', 'Fights': 'When a foe draws up', Stances: 'Nobody taught him', 'Flight': 'The locals stare', 'Meditation, Saturation and realms': 'He sits still', 'Meridians': 'Mine open as his do', 'The Coil': 'Ending a Coil by choice', 'What carries over': 'The realm goes back', 'People, friendship and affection': 'Everyone gets two numbers.', 'The Crimson Lotus': 'They form a new', 'The hammerspace': 'Folded space with a ceiling.', 'Bone-work': 'A rewind takes the pieces', "Yuki's forms": 'I gain forms', 'Act 1': 'Another act, another deadline.', 'Limits you have hit': 'The ceilings stay', 'The Long Forest': 'Climb as far as you like.', 'Words': 'He writes a note' };
    assert(Object.keys(YOPEN).length === FAQ.length && FAQ.every(([q]) => FAQ_YUKI[q]?.startsWith(YOPEN[q])), 'S TG3: each aside under its own entry');
    // TG5: the remember lines
    assert(REMEMBER.root_memory === 'what the clearing\'s roots remember' && REMEMBER.wyrm_lore === 'how the root-wyrm swings its head' && REMEMBER.drowned_rites === 'how to sit the drowned to rest' && REMEMBER.cinder_lore === 'how the ashen hills teach you to fall', 'S TG5: the four remember lines');
    // TG6: dw_after's gains around the new flag
    const d = game(); G.startActCoil(d, 1); const r0 = JSON.parse(JSON.stringify(d.rel)); goTo(d, SCENES, 'dw_after');
    const dr = (n, k) => (d.rel?.[n]?.[k] || 0) - (r0?.[n]?.[k] || 0);
    assert(d.flags.drowned_rites === true && dr('Mei Lin', 'a') === 2 && dr('Ya', 'a') === 2 && dr('Mei Lin', 'f') === 0 && dr('Ya', 'f') === 0, `S TG6: dw_after: Mei Lin and Ya +2 affection each, as before (${JSON.stringify(d.rel)})`);
    // TG7: the 17 in the story's order
    assert(A.INSIGHTS.map((x) => x.f).join() === 'root_memory,saw_lights,fungus,roots,bone_sung,gills,lore1,lore_realms,lore_tree,bl_tracker,told_hearth,wyrm_lore,drowned_rites,cinder_lore,ship_found,log_heard,grove,stances', 'S TG7: the 18 in order (v0.11.296: the stances last, from a rewind)');
    // TG8: each paragraph whole, both ends, and the cuts (M3, L1, L2)
    const scr = (id) => { const w = game(); G.startActCoil(w, 1); goTo(w, SCENES, id); return sceneView(w, SCENES).text; };
    assert(/Under the angry ghosts[^\n]*the longer you sit\./.test(scr('meditate1')), 'S TG8: Root memory whole');
    assert(/"It doesn't bite to kill\.[^\n]*hold still\."/.test(scr('rr_end')) && !/brace/i.test(scr('rr_end')), 'S TG8 + M3: Wyrm lore whole, no "brace" before the wyrm');
    {   // v0.11.302 (owner picks P70-A, D1; TX-b, the P60 review's M3 rest): the openings after the lessons go loose, never plant or set their feet
        const w = game(); G.startActCoil(w, 1); const wy = [0, 1, 2, 3].map((d) => STOMP.root_wyrm.posture(w, d)).join('\n'), ap = [0, 1, 2, 3].map((d) => STOMP.rot_ape.posture(w, d)).join('\n');
        assert(/Ya drops low and loose, the way she told you\./.test(wy) /* RV-A (L1): the reviewer's words */ && !/plants? (her|your) feet/.test(wy) && /You keep your knees loose\. This will hurt\./.test(ap) && !/set your feet|plant/.test(ap), 'TX-b: the wyrm and the ape open loose (D1)');
    }
    {   // RV-A (the P70 review's TG1): each box's whole text pinned (a short sha-256 each), so a leak in other words is caught; the ban-lists above keep the intent
        const PIN = {"clearing":"1e7a371254191a51","wilds":"153906d9113d2e30","ashfall":"3a3c8f572989c21e","tribute":"7f618660c4483a05","fallout":"9ee9f95edecddeb8","root_road":"6ec4583bd7082af9","drowned_wood":"e11c640053de0345","ashen_hills":"3e28986125ea9304","heart":"8e43876b046cb8b6","return":"8880cddb3b53b318","shen_qiu":"68cf8c5c2d17dce5"};
        const off = Object.keys(LORE_TEXT).filter((k) => createHash('sha256').update(LORE_TEXT[k]).digest('hex').slice(0, 16) !== PIN[k]);
        assert(!off.length && Object.keys(PIN).length === Object.keys(LORE_TEXT).length, `TG1: the 11 boxes as drafted and picked, word for word (${off.join(', ')})`);
    }
    {   // RV-A (the P70 review's TG2, H1): the Fallout box against the Fallout's first screen on every tribute ending: it shows, and names none of any route's own morning
        const ROUTE = /gong|scroll|canopy|silk|rider|tube|letter|Lu Han|hairpin|\blie\b|kneel|cores|boot/i;
        for (const [ending, lu] of [['fought', 1], ['bluff', 1], ['paid', 1], ['paid', 0], ['cores', 3], ['lost', 0]]) {
            const w = game(); G.startActCoil(w, 1); Object.assign(w.flags, { ending, lu_won: lu }); goTo(w, SCENES, 'fo_start');
            const box = A.loreBoxes(w).find((b) => b.k === 'fallout');
            assert(box && !ROUTE.test(box.text) && /tribute/.test(sceneView(w, SCENES).text + box.text), `TG2: ${ending}${ending === 'paid' ? ` (lu_won ${lu})` : ''}: the Fallout box shows at fo_start and is true on this route`);
        }
    }
    assert(/The drowned get the most of it\.[^\n]*the subject of hands\./.test(scr('dw_after')) && (scr('dw_after').match(/afterwards/gi) || []).length === 1, 'S TG8 + L1: Drowned rites whole; "afterwards" once');
    assert(/"Hill rule," Ya says, very low\.[^\n]*you roll\."\n\n"I have meat," she adds\.[^\n]*while it eats\."$/.test(scr('ah_ridge_end')) /* v0.11.302 (P70-A, TX-d): the plan last, right above its label */ && !/plant|mother planted|sending you/.test(scr('ah_ridge_end')) && (scr('ah_ridge_end').match(/mother/g) || []).length === 1, 'S TG8 + M3 + L2: Cinder lore whole; no feet planted, Ya\'s mother once on the screen');
    // TG9 (L6): the blow's ceiling
    const all = game(); all.coil.known = A.INSIGHTS.map((x) => x.f);
    assert(G.insightPct(all, 'blow') <= 90 && G.insightBlow(all, 10) === 1 && G.insightBlow(all, 0.5) >= 0, 'S TG9 (L6): every Insight: −90% at most, never a heal');
    assert(/const pct = Math\.min\(90, insightPct\(g, 'blow'\)\)/.test(readFileSync(path.join(ROOT, 'js/core/game.js'), 'utf8')), 'S TG9: the ceiling in insightBlow');
}

// U (v0.11.303, owner picks P71-A + D1 + SF-a): the Coil screen. Yuki's lesson N (#105 + #109) once in a save, 9–11 on an Act 1
// screen only, none past 12, by form; each ending short from the fourth Coil screen (#51's rest); "Short of:" after a lost tribute or
// Shen Qiu (#131) from `coil.lost` (the lost fight's foes, written by the Coil's lose hook, deleted by the rewind) and the save's own state.
{
    const screen = (n, why = 'choice', act1 = false, form = null) => {
        const w = game(); if (act1) G.startActCoil(w, 1); w.coil.n = n;
        if (form) { w.yuki.realm = form === 'human' ? 7 : 2; w.yuki.form = form; }
        endCoil(w, why, w.scene); goTo(w, SCENES, 'coil_end'); return { w, t: sceneView(w, SCENES).text };
    };
    assert(LESSONS.length === 12 && LESSONS.every((l) => l.split(/\s+/).length >= 12 && l.split(/\s+/).length <= 25), 'U: 12 lessons, 12–25 words each');
    assert(/a fight first/.test(LESSONS[4]) && !/more than one answer|pay, bluff/.test(LESSONS[4]) && /needs only 12 Qi/.test(LESSONS[10]) && !/and a strong grove/.test(LESSONS[10]), 'U RV-A (M3, L2, LD1): lesson 5 the fight first; lesson 11 only the Qi gates');
    assert(!/Expect to hear it quoted/.test(readFileSync(path.join(ROOT, 'js/story/coil_scenes.js'), 'utf8')), 'U: the fixed Yuki line gone');
    for (let n = 1; n <= 13; n++) {
        const pro = screen(n).t, a1 = screen(n, 'choice', true).t;
        const want = LESSONS[n - 1];
        if (!want) assert(!/Yuki's lesson/.test(pro + a1), `U: Coil ${n}: no lesson past 12`);
        else if (LESSON_ACT1.has(n)) assert(!/Yuki's lesson/.test(pro) && a1.includes(`**Yuki's lesson ${n}:** *${want}*`), `U D1: lesson ${n} only on an Act 1 screen`);
        else assert(pro.includes(`**Yuki's lesson ${n}:** *${want}*`) && (pro.match(/Yuki's lesson/g) || []).length === 1, `U: lesson ${n} on the screen ending Coil ${n}, once`);
    }
    assert(screen(2, 'choice', false, 'tiger').t.includes(`*${LESSONS[1]}*`) && screen(2, 'choice', false, 'human').t.includes(`"${LESSONS[1]}"`) && !screen(2, 'choice', false, 'human').t.includes(`*${LESSONS[1]}*`), 'U: through the bond in italics, aloud in quotes in human form');
    {   // the Coil number only goes up, so no lesson twice in a save: three rewinds, three lessons
        const w = game(); const seen = [];
        for (let i = 0; i < 3; i++) { endCoil(w, 'choice', w.scene); goTo(w, SCENES, 'coil_end'); seen.push((sceneView(w, SCENES).text.match(/Yuki's lesson (\d+)/) || [])[1]); rewind(w, { to: 'act' }); }
        assert(seen.join() === '1,2,3', `U #109: three Coils, lessons 1, 2, 3 (${seen})`);
    }
    // RV-A (TG1): the picked numbers as literals, not the module's own constants
    assert(SHORT_FROM === 4 && [...LESSON_ACT1].join() === '9,10,11', 'U TG1: short from the fourth Coil screen; lessons 9, 10, 11 Act 1 only');
    for (const why of ['collapse', 'tribute', 'beast', 'shen', 'clear', 'choice']) {
        const w3 = screen(3, why).w, w4 = screen(4, why).w; histEnsure(w3); histEnsure(w4);   // a Coil history with no rows yet
        assert(whyText(w3, why) !== COIL_SHORT[why] && whyText(w4, why) !== COIL_SHORT[why], `U L3-h: ${why}: long on Coil 3, and on Coil 4 while the history has no ${why} yet`);
        w4.stats.hist.list = [{ n: 2, why }];
        assert(whyText(w4, why) === COIL_SHORT[why] && sceneView(w4, SCENES).text.startsWith(COIL_SHORT[why]), `U #51 + L3-h: ${why}: short from Coil 4 once it is in the Coil history`);
        w3.stats.hist.list = [{ n: 2, why }];
        assert(whyText(w3, why) !== COIL_SHORT[why], `U #51: ${why}: never short before Coil 4`);
        delete w4.stats.hist;
        assert(whyText(w4, why) === COIL_SHORT[why], `U L3-h: ${why}: a save with no Coil history goes by the count`);
    }
    { const w = screen(5, 'clear').w; histEnsure(w); w.stats.hist.list = [{ n: 2, why: 'beast' }, { n: 3, why: 'tribute' }]; assert(whyText(w, 'clear') !== COIL_SHORT.clear, 'U L3-h: the first won Act 1 reads long, whatever else is in the history'); }
    { const w = screen(5).w; delete w.stats.hist; assert(whyText(w, 'nonsense') === COIL_SHORT.choice, 'U: an unknown cause reads as the choice'); }
    // RV-A (TG5): lessons over real rewinds: the prologue to Coil 12, then Act 1 after a whole-game rewind; 9–11 skipped in the prologue
    {
        const w = game(); const got = [];
        for (let i = 0; i < 12; i++) { endCoil(w, 'choice', w.scene); goTo(w, SCENES, 'coil_end'); got.push((sceneView(w, SCENES).text.match(/Yuki's lesson (\d+)/) || [])[1] || '-'); rewind(w, { to: 'act' }); }
        assert(got.join() === '1,2,3,4,5,6,7,8,-,-,-,12', `U TG5: 12 prologue Coils, each its own lesson, 9–11 skipped (${got})`);
        const a = game(); for (let i = 0; i < 8; i++) rewind(a, { to: 'act' }); G.startActCoil(a, 1); endCoil(a, 'choice', a.scene); goTo(a, SCENES, 'coil_end');
        const t9 = sceneView(a, SCENES).text; rewind(a, { to: 'game' }); G.startActCoil(a, 1); endCoil(a, 'choice', a.scene); goTo(a, SCENES, 'coil_end');
        assert(t9.includes(`**Yuki's lesson 9:** *${LESSONS[8]}*`) && sceneView(a, SCENES).text.includes(`**Yuki's lesson 10:** *${LESSONS[9]}*`), `U TG5: Act 1's Coil 9, then Coil 10 after a whole-game rewind (${a.coil.n})`);
    }
    // #131: the real collectors' fight lost at 1 HP writes coil.lost; the row names it; the rewind deletes it
    {
        const w = game(); w.coil.n = 2; w.james.hp = 1; w.inventory.beast_core = 3;
        const enc = Object.values(SCENES).flatMap((s) => s.choices || []).find((c) => c.combat && c.to === 'collectors_won').combat(w);
        G.startCombat(w, enc); let o = null;
        for (let i = 0; i < 40 && w.combat; i++) { w.james.hp = Math.min(w.james.hp, 1); o = G.combatStep(w, 'blade'); if (o?.done) break; }
        assert(o?.done === 'lose' && o.next === 'collectors_lost' && w.coil.lost?.id === 'collectors' && w.coil.lost.foes.length === enc.enemies.length, `U #131: the lost collectors' fight kept (${o?.done}, ${o?.next}, ${JSON.stringify(w.coil.lost)})`);
        goTo(w, SCENES, 'collectors_lost'); endCoil(w, 'tribute', 'collectors_lost'); goTo(w, SCENES, 'coil_end');
        const t = sceneView(w, SCENES).text;
        assert(/\*\*Short of:\*\* the fight: Lu Han (\d+ of \d+ HP|down)[^\n]*\.\n/.test(t) && !/beast cores/.test(t), `U #131 + M2-d: the tribute's row, the fight alone (3 cores held) (${(t.match(/\*\*Short of:\*\*[^\n]*/) || [])[0]})`);
        w.coil.tried = { parley: [1, 7] };
        rewind(w, { to: 'act' });
        assert(!('lost' in w.coil) && !('tried' in w.coil), 'U SF-a + M1-r: the rewind deletes coil.lost and coil.tried');
    }
    // RV-A (TG4): the real elder fight lost writes coil.lost with Shen Qiu first
    {
        const w = game(); G.startActCoil(w, 1); w.james.hp = 1;
        const enc = Object.values(SCENES).flatMap((s) => s.choices || []).find((c) => c.combat && c.to === 'rt_duel_won').combat(w);
        G.startCombat(w, enc); let o = null;
        for (let i = 0; i < 40 && w.combat; i++) { w.james.hp = Math.min(w.james.hp, 1); o = G.combatStep(w, 'blade'); if (o?.done) break; }
        assert(o?.done === 'lose' && w.coil.lost?.id === 'elder' && /Shen Qiu/.test(w.coil.lost.foes[0][0]), `U TG4: the lost elder fight kept, Shen Qiu first (${JSON.stringify(w.coil.lost)})`);
        endCoil(w, 'shen', 'rt_taken');
        assert(/^\*\*Short of:\*\* the nearest way past Shen Qiu, the (duel|parley|truth): /.test(shortOf(w, 'shen')), `U TG4: a row after the lost duel (${shortOf(w, 'shen')})`);
    }
    {   // the row by parts, from made-up states
        const w = game(); w.inventory.beast_core = 1; endCoil(w, 'tribute', w.scene);
        assert(shortOf(w, 'tribute') === '', 'U M2-d: an old save (no coil.lost): no tribute row');
        w.coil.lost = { id: 'collectors', foes: [['Lu Han', 7, 20], ['Gao Feng', 0, 8]] };
        assert(shortOf(w, 'tribute') === '**Short of:** the fight: Lu Han 7 of 20 HP, Gao Feng down.', 'U: the fight part');
        w.coil.lost = { id: 'elder', foes: [['Outer Elder Shen Qiu', 9, 28]] };
        assert(shortOf(w, 'tribute') === '', 'U: a fight of the other deadline is not this one');
        assert(shortOf(w, 'beast') === '' && shortOf(w, 'choice') === '' && shortOf(w, 'clear') === '', 'U: no row after other endings');
        // RV-A (TG2): the numbers against the real check, as the game rolls it
        const s = game(); G.startActCoil(s, 1); Object.assign(s.flags, { grove: 'strong', a1_palisade: true }); s.james.qi = 5; endCoil(s, 'shen', s.scene);
        const pc = SCENES.rt_parley.choices.find((c) => c.check).check, tc = SCENES.rt_truth.choices.find((c) => c.check).check;
        const rp = G.rollCheck(s, pc.skill, pc.dc, pc.bonus(s)), rt = G.rollCheck(s, tc.skill, tc.dc, tc.bonus(s));
        const p = wayNow(s, 'rt_parley'), t = wayNow(s, 'rt_truth');
        assert(p.v === rp.value && p.dc === rp.dc && p.skill === rp.skill && t.v === rt.value && t.dc === rt.dc && t.skill === rt.skill && t.need === 12, `U TG2: the parley's and the truth's numbers are the real checks' (${p.skill} ${p.v}/${p.dc} = ${rp.skill} ${rp.value}/${rp.dc}; ${t.skill} ${t.v}/${t.dc})`);
        const row = shortOf(s, 'shen'), rP = p.v / p.dc, rT = Math.min(t.v / t.dc, 5 / 12);
        assert(rP > rT ? row === `**Short of:** the nearest way past Shen Qiu, the parley: ${p.skill} ${p.v} against ${p.dc}.` : row === `**Short of:** the nearest way past Shen Qiu, the truth: Qi 5 of 12; ${t.skill} ${t.v} against ${t.dc}.`, `U TG2: the ranking with the truth's Qi (${row})`);
        // RV-A (M1-r): the truth as tried (Qi 14 when its screen opened), not as the Coil ends (Qi spent)
        s.coil.tried = { truth: [5, 6, 14] }; s.james.qi = 3;
        assert(5 / 6 > p.v / p.dc && shortOf(s, 'shen') === `**Short of:** the nearest way past Shen Qiu, the truth: ${t.skill} 5 against 6.`, `U M1-r: the tried truth, its kept numbers (${shortOf(s, 'shen')}; parley ${p.v}/${p.dc})`);
        assert(!/Qi 3 of 12/.test(shortOf(s, 'shen')), 'U M1-r: never the Qi left after the attempt');
        // RV-A (TG2, planted C1/C2): the truth named with its Qi, and ranked by it
        s.coil.tried = { truth: [6, 6, 5], parley: [1, 7] };
        assert(shortOf(s, 'shen') === `**Short of:** the nearest way past Shen Qiu, the truth: Qi 5 of 12; ${t.skill} 6 against 6.`, `U TG2: the truth with its Qi part (${shortOf(s, 'shen')})`);
        s.coil.tried = { truth: [6, 6, 5], parley: [3.5, 7] };
        assert(/the parley: /.test(shortOf(s, 'shen')), `U TG2: the truth's Qi 5 of 12 ranks it below a parley at 0.5 (${shortOf(s, 'shen')})`);
        {   // L5 (planted C12): the label the game rolls with, GU when James has no Convergence Use
            const n = game(); G.startActCoil(n, 1); delete n.james.skills['Convergence Use']; endCoil(n, 'shen', n.scene);
            assert(wayNow(n, 'rt_truth').skill === 'GU' && G.rollCheck(n, 'Convergence Use', 8).skill === 'GU', `U L5: the truth's label as the game's own check (${wayNow(n, 'rt_truth').skill})`);
        }
        // L1: the nearest would have passed
        s.coil.tried = { parley: [29.5, 7] };
        assert(shortOf(s, 'shen') === `**Short of:** nothing on the nearest way: the parley would have passed, ${p.skill} 29.5 against 7.`, `U L1: (${shortOf(s, 'shen')})`);
        s.coil.tried = {}; s.coil.lost = { id: 'elder', foes: [['Outer Elder Shen Qiu', 1, 28], ['Lu Han', 1, 10]] };
        assert(shortOf(s, 'shen') === '**Short of:** the nearest way past Shen Qiu, the duel: Outer Elder Shen Qiu 1 of 28 HP, Lu Han 1 of 10 HP.' || /the (parley|truth)/.test(shortOf(s, 'shen')), `U: a duel that nearly won (${shortOf(s, 'shen')})`);
        s.coil.lost = { id: 'elder', foes: [['Outer Elder Shen Qiu', 0, 28], ['Lu Han', 10, 10]] };
        assert(!/would have passed/.test(shortOf(s, 'shen')) || !/duel/.test(shortOf(s, 'shen')), 'U RV-A: a lost duel never reads as passed (all foes counted)');
        assert(Object.keys(LOST_FIGHTS).join() === 'collectors,elder' && Object.values(TRIED_AT).join() === 'parley,truth', 'U: only the two deadline fights and the two ways are kept');
    }
    {   // RV-A (M1-r): entering the parley's and the truth's screens keeps their numbers, before any Qi is spent
        const w = game(); G.startActCoil(w, 1); w.james.qi = 14; Object.assign(w.flags, { grove: 'strong' });
        goTo(w, SCENES, 'rt_truth');
        const k = w.coil.tried?.truth;
        assert(Array.isArray(k) && k[2] === 14 && k[1] === wayNow(w, 'rt_truth').dc, `U M1-r: rt_truth's screen keeps [value, DC, Qi 14] (${JSON.stringify(w.coil.tried)})`);
        goTo(w, SCENES, 'rt_parley');
        assert(Array.isArray(w.coil.tried?.parley) && w.coil.tried.parley.length === 2 && Array.isArray(w.coil.tried.truth), `U M1-r: rt_parley's too, the truth's kept (${JSON.stringify(w.coil.tried)})`);
    }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
