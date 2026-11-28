// Run: node tests/crafting.test.mjs — v0.11.291 (owner picks P59-A + D1; `claude/p59-options.md`): bone-work crafting
// (js/core/gear.js, js/core/gearview.js, js/story/crafting.js, crafting_texts.js).
// A the recipes and the pieces' effects (the fang edge on darts and every sung weapon only, the felt's DR, the charm's HP; none
// without the piece; an old save or a junk `gear`). B learning (once in the whole game; the flag; the rewind keeps the `r:` key, so a
// card shows from the next Coil, WH-n) and making (the materials, a stand-in spent after the material, one piece a slot a Coil, a
// failure keeps the materials, a rewind takes the pieces and keeps the recipes, Act 1's start keeps the prologue's). C the finds on
// their work cards (prologue and Fallout, success only), D no choice's index moved, the Fallout's Workshop entry. E the UI (the
// James tab's rows, the Archive's recipes, memories without the recipes' keys, the Coil screen, the FAQ, What's new, the wiring).
// F RT, the recipe test (research.md #28): every material of every recipe is gathered somewhere in the act of its Workshop.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCENES, ITEMS } from '../js/story/prologue.js';
import * as G from '../js/core/game.js';
import * as GR from '../js/core/gear.js';
import * as GV from '../js/core/gearview.js';
import * as A from '../js/core/archive.js';
import * as T from '../js/core/tasks.js';
import { rewind, endCoil, coilReport } from '../js/core/coil.js';
import { learnRecipe, craftChoices, anyCraft, WORKSHOP_ENTRY, CRAFT, CRAFT_IDS } from '../js/story/crafting.js';
import { FIND, CRAFT_LABEL, CRAFT_DONE, CRAFT_FAIL, GEAR_NAME, GEAR_NOTE, FO_WORKSHOP_TEXT } from '../js/story/crafting_texts.js';
import { FAQ, FAQ_TEST } from '../js/core/faq.js';
import { NOTES } from '../js/core/news.js';
import { TASK_HUBS } from '../js/story/task_hubs.js';
import { oneOffLeft } from '../js/story/oneoff.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => readFileSync(path.join(ROOT, p), 'utf8');
let pass = 0, fail = 0;
const assert = (c, l) => { if (c) { pass++; console.log('  PASS ', l); } else { fail++; console.error('  FAIL ', l); } };
const game = (seed = 5) => { const g = G.newGame(seed, { closed: true }); G.ensureBars(g); return g; };
const strong = (g) => { g.james.gu = { tier: 6, level: 1, xp: 0 }; g.james.skills['Convergence Use'] = { tier: 6, level: 1, xp: 0 }; g.james.qi = 999; return g; };
const weak = (g) => { g.james.gu = { tier: 1, level: 1, xp: 0 }; g.james.skills['Convergence Use'] = { tier: 1, level: 1, xp: 0 }; g.james.qi = 999; return g; };
const atAshfall = (g) => { g.scene = 'ashfall'; g.minutes = G.calStart ? g.minutes : g.minutes; g.minutes = Math.max(g.minutes, 3 * 1440) + 0; const d = Math.floor(g.minutes / 1440); g.minutes = d * 1440 + 8 * 60; return g; };
/** A card run at once (familiarity 40: no week's work on the long calendar). */
const runNow = (g, id) => { g.tasks.fam = { ...(g.tasks.fam || {}), [id]: 40 }; return T.runTask(g, SCENES, id); };
const nextCoil = (g) => { endCoil(g, 'choice'); rewind(g); return g; };
const MATS = { jackal_fang: 3, beast_core: 2, jade_bracket: 20, crow_feather: 1 };
const stock = (g, m = MATS) => { for (const [k, n] of Object.entries(m)) G.addItem(g, k, n); return g; };

// A: the recipes and the effects
{
    assert(GR.RECIPE_IDS.length === 3 && new Set(GR.RECIPE_IDS.map((id) => GR.RECIPES[id].slot)).size === 3, 'A: three recipes, one a slot');
    assert(GR.RECIPE_IDS.every((id) => GR.RECIPES[id].key === `r:${id}` && GR.RECIPES[id].flag === `rc_${id}`), 'A: keys r:<id>, flags rc_<id>');
    assert(JSON.stringify(GR.STAND_IN) === '{"jade_bracket":["dried_bracket"]}', 'A: ST-A (SB-d): dried bracket stands in for fresh');
    assert(JSON.stringify(GR.RECIPES.edge.need) === '{"jackal_fang":3,"beast_core":1}' && JSON.stringify(GR.RECIPES.charm.need) === '{"crow_feather":1,"beast_core":1}' && JSON.stringify(GR.RECIPES.felt.need) === '{"jade_bracket":20}', 'A: the costs as picked (MT-m)');
    assert(GR.GEAR_DMG === 1 && GR.GEAR_DR === 1 && GR.GEAR_HP === 3, 'A: +1 damage, DR +1, +3 HP');
    assert(Object.values(GR.RECIPES).every((r) => Object.keys(r.need).every((it) => ITEMS[it])), 'A: every material is an item');
    const g = game(), h = game();
    const acts = G.COMBAT_ACTIONS;
    const dmg = (x, id) => G.actionDmg(x, acts[id]);
    h.gear = { weapon: 'edge', armour: 'felt', charm: 'charm' };
    for (const id of ['dart', 'blade', 'spear', 'flail']) assert(dmg(h, id)[0] === dmg(g, id)[0] + 1 && dmg(h, id)[1] === dmg(g, id)[1] + 1, `A: the fang edge: ${id} +1`);
    for (const id of ['blast', 'qshield', 'needle', 'guard', 'strike', 'throw', 'cover']) assert(JSON.stringify(dmg(h, id)) === JSON.stringify(dmg(g, id)), `A: the fang edge: ${id} unchanged`);
    assert(G.jamesDr(h) === G.jamesDr(g) + 1 && G.jamesHpMax(h) === G.jamesHpMax(g) + 3, `A: the felt DR +1 (${G.jamesDr(g)} → ${G.jamesDr(h)}), the charm +3 HP (${G.jamesHpMax(g)} → ${G.jamesHpMax(h)})`);
    const j = game(); j.gear = 'junk'; assert(G.jamesDr(j) === G.jamesDr(g) && G.jamesHpMax(j) === G.jamesHpMax(g) && GR.gearOf(j, 'weapon') === null, 'A: a junk gear field reads as none');
    const k = game(); k.gear = { weapon: 'felt', armour: 'edge', charm: 'nothing' }; assert(GR.GEAR_SLOTS.every((s) => GR.gearOf(k, s) === null) && G.jamesDr(k) === G.jamesDr(g), 'A: a piece in the wrong slot reads as none');
    assert(!('gear' in game()), 'A: a new game has no gear field (it comes with the first piece)');
}

// B: learning and making
{
    const g = strong(atAshfall(game()));
    assert(learnRecipe(g, 'edge').length === 1 && g.flags.rc_edge === true && GR.recipeLearned(g, 'edge') && !GR.recipeKnown(g, 'edge'), 'B: learned: the flag, not yet known');
    assert(learnRecipe(g, 'edge').length === 0, 'B: learned once (no second find this Coil)');
    assert(!GR.craftShows(g, 'edge'), 'B: WH-n: no card in the Coil it is learned');
    nextCoil(g);
    assert(g.coil.known.includes('r:edge') && !g.flags.rc_edge && GR.recipeKnown(g, 'edge'), 'B: the rewind keeps the key, the flag goes with the world');
    assert(learnRecipe(g, 'edge').length === 0, 'B: never found again in a later Coil');
    assert(GR.craftShows(g, 'edge') && GR.gearLacks(g, 'edge').length === 2, 'B: the card shows from the next Coil; nothing held: both lacking');
    strong(atAshfall(g)); stock(g);
    const ids = () => T.taskCards(g, SCENES).map((c) => c.id);
    assert(ids().includes('workshop:4') && !ids().includes('workshop:5') && !ids().includes('workshop:6'), 'B: the Workshop shows the known recipe only (workshop:4)');
    const before = { ...g.inventory };
    const r = runNow(g, 'workshop:4');
    assert(GR.hasGear(g, 'edge') && (g.inventory.jackal_fang || 0) === (before.jackal_fang || 0) - 3 && g.inventory.beast_core === before.beast_core - 1, 'B: made: the slot filled, 3 fangs and a core spent');
    assert(r.lines.join(' ').includes(CRAFT_DONE.edge), 'B: the result line');
    assert(!ids().includes('workshop:4') && !GR.craftShows(g, 'edge'), 'B: one piece a slot a Coil: the card is gone');
    // a failure keeps the materials
    const f = weak(atAshfall(game(9))); f.coil.known = ['r:felt']; stock(f);
    const fb = f.inventory.jade_bracket; const fr = runNow(f, 'workshop:6');
    assert(fr.lines.join(' ').includes(CRAFT_FAIL.felt) && !fr.lines.join(' ').includes(CRAFT_DONE.felt), 'B: Convergence T1 L1 against DC 3: the card fails, its line');
    assert(!GR.hasGear(f, 'felt') && f.inventory.jade_bracket === fb && GR.craftShows(f, 'felt'), 'B: a failure keeps the materials and the card (no piece)');
    // the stand-ins
    if (GR.STAND_IN.jade_bracket) {
        const s = strong(atAshfall(game(11))); s.coil.known = ['r:felt']; G.addItem(s, 'jade_bracket', 5); G.addItem(s, 'dried_bracket', 30);
        assert(GR.gearLacks(s, 'felt').length === 0, 'B: 5 fresh + 30 dried: enough for the felt');
        GR.makeGear(s, 'felt', (it, n) => G.addItem(s, it, -n));
        assert(!s.inventory.jade_bracket && s.inventory.dried_bracket === 15, 'B: the fresh first, then the dried (5 + 15)');
    } else {
        const s = game(11); s.coil.known = ['r:felt']; G.addItem(s, 'dried_bracket', 30);
        assert(GR.gearLacks(s, 'felt').length === 1, 'B: no stand-in: dried bracket does not count');
    }
    assert(GR.makeGear(game(), 'edge', () => {}) === false && GR.makeGear(g, 'edge') === false, 'B: makeGear refuses unknown, held or without a spender');
    // the rewind takes the pieces
    nextCoil(g);
    assert(!GR.hasGear(g, 'edge') && GR.recipeKnown(g, 'edge'), 'B: a rewind takes the piece, keeps the recipe');
    // Act 1's start keeps the prologue's piece
    const a = game(13); a.coil.known = ['r:charm']; stock(a); GR.makeGear(a, 'charm', (it, n) => G.addItem(a, it, -n));
    G.startActCoil(a, 1);
    a.gear = { ...a.gear }; a.gear.armour = 'felt';
    nextCoil(a);
    assert(GR.hasGear(a, 'charm') && !GR.hasGear(a, 'felt') && a.coil.act === 1, 'B: an Act 1 rewind keeps the piece made before Act 1 began, not one made after');
}

// C: the finds on their work cards
{
    const run = (scene, id, seed = 21) => { const g = strong(game(seed)); g.scene = scene === 'fo' ? 'fo_ashfall' : 'ashfall'; const d = scene === 'fo' ? 9 : 4; g.minutes = (G.calStart ? 0 : 0) + d * 1440 + 8 * 60; return g; };
    const pick = (g, hub, id) => { g.scene = hub; return runNow(g, id); };
    const w = run('pro'); const wr = pick(w, 'ashfall', 'workshop:0');
    assert(w.flags.rc_edge && wr.lines.join(' ').includes(FIND.edge), 'C: a good "Needles and fishhooks" teaches the fang edge, its text');
    const d = run('pro'); const dr = pick(d, 'ashfall', 'drill:0');
    assert(d.flags.rc_charm && dr.lines.join(' ').includes(FIND.charm), 'C: a good drill teaches the charm (the prologue\'s text)');
    // ST-A (FL-w2): the felt at the bench, on a good needles card after the edge's (one find a result)
    assert(!wr.lines.join(' ').includes(FIND.feltBench) && !w.flags.rc_felt, 'C: the first good needles card: the edge only');
    const wr2 = pick(w, 'ashfall', 'workshop:0');
    assert(w.flags.rc_felt && wr2.lines.join(' ').includes(FIND.feltBench) && !wr2.lines.join(' ').includes(FIND.edge) && !wr2.lines.join(' ').includes(FIND.felt), 'C: the next good one: the felt, its bench text (not the well\'s)');
    const wr3 = pick(w, 'ashfall', 'workshop:0');
    assert(!wr3.lines.join(' ').includes(FIND.feltBench), 'C: and never again');
    const wk = run('pro'); wk.coil.known = ['r:edge']; const wkr = pick(wk, 'ashfall', 'workshop:0');
    assert(wk.flags.rc_felt && wkr.lines.join(' ').includes(FIND.feltBench), 'C: the edge known from an earlier Coil: the first good needles card finds the felt');
    const wf = run('pro'); wf.coil.known = ['r:felt']; const wfr = pick(wf, 'ashfall', 'workshop:0'); const wfr2 = pick(wf, 'ashfall', 'workshop:0');
    assert(!wfr2.lines.join(' ').includes(FIND.feltBench) && !wf.flags.rc_felt, 'C: the felt known: no bench find');
    const c = run('pro'); c.flags.healed_try = true; G.addItem(c, 'jade_bracket', 3); const cr = pick(c, 'ashfall', 'clinic:0');
    assert(c.flags.rc_felt && cr.lines.join(' ').includes(FIND.felt), 'C: a good clinic card teaches the felt');
    const c2 = run('pro'); c2.flags.healed_try = true; const cr2 = pick(c2, 'ashfall', 'clinic:1');
    assert(c2.flags.rc_felt && cr2.lines.join(' ').includes(FIND.felt), 'C: the clinic\'s other card too');
    const fd = run('fo'); const fdr = pick(fd, 'fo_ashfall', 'fo_drill:0');
    assert(fd.flags.rc_charm && fdr.lines.join(' ').includes(FIND.charmA1) && !fdr.lines.join(' ').includes(FIND.charm), 'C: the Fallout\'s drill: Old Hu\'s text');
    for (const i of [0, 1]) { const fc = run('fo'); G.addItem(fc, 'jade_bracket', 3); const fcr = pick(fc, 'fo_ashfall', `fo_clinic:${i}`); assert(fc.flags.rc_felt && fcr.lines.join(' ').includes(FIND.felt), `C: the Fallout's clinic card ${i} teaches the felt`); }
    // RV-A (TG3): failures teach nothing (the drills, a clinic card; each run checked to have failed)
    const failed = (g, hub, id, flag, text, label) => { weak(g); const r = pick(g, hub, id); const t = r.lines.join(' '); assert(!g.flags[flag] && !t.includes(text), `C: ${label} teaches nothing`); };
    failed(run('pro'), 'ashfall', 'drill:0', 'rc_charm', FIND.charm, 'a failed prologue drill');
    failed(run('fo'), 'fo_ashfall', 'fo_drill:0', 'rc_charm', FIND.charmA1, 'a failed Fallout drill');
    // (the jade card, DC 4 with +2, can't be failed: GU T1 L1 checks 2.5 against 2; its find is code-identical to clinic:1's)
    { const c4 = run('pro'); c4.flags.healed_try = true; failed(c4, 'ashfall', 'clinic:1', 'rc_felt', FIND.felt, 'a failed clinic card'); }
    { const w5 = run('pro'); w5.coil.known = ['r:edge']; failed(w5, 'ashfall', 'workshop:0', 'rc_felt', FIND.feltBench, 'a failed needles card'); }
    const known = run('fo'); known.coil.known = ['r:charm']; const kr = pick(known, 'fo_ashfall', 'fo_drill:0');
    assert(!known.flags.rc_charm && !kr.lines.join(' ').includes(FIND.charmA1), 'C: a recipe already known is not found again');
}

// D: indices unchanged, the Fallout's Workshop
{
    const w = SCENES.workshop.choices.map((c) => String(c.text));
    assert(w[0].startsWith('Needles and fishhooks') && w[1].startsWith('Spearheads') && w[2].startsWith('A bone plough-share') && w[3].startsWith('Not today'), 'D: the Workshop\'s first four choices where they were');
    assert(CRAFT_IDS.every((id, i) => w[4 + i] === CRAFT_LABEL[id]), 'D: the craft cards after the exit (workshop:4–6)');
    const fo = SCENES.fo_ashfall.choices;
    assert(fo[fo.length - 1] === WORKSHOP_ENTRY && fo.length === 23 && String(fo[21].text).startsWith('Smoke the catch'), 'D: the Fallout\'s entry appended last (index 22; Smoke the catch still 21)');
    assert(SCENES.fo_workshop && SCENES.fo_workshop.text === FO_WORKSHOP_TEXT && SCENES.fo_workshop.choices.length === 4 && TASK_HUBS.fo_ashfall.menus.fo_workshop?.label === 'Workshop', 'D: fo_workshop: its text, 3 cards and Not today, a Workshop menu');
    const g = strong(game(31)); g.scene = 'fo_ashfall'; g.minutes = 9 * 1440 + 8 * 60;
    assert(!anyCraft(g) && !WORKSHOP_ENTRY.show(g) && !T.taskCards(g, SCENES).some((c) => String(c.id).startsWith('fo_workshop')), 'D: no recipe known: no Workshop in the Fallout (its entry hidden)');
    { const h = strong(game(33)); h.scene = 'fo_ashfall'; h.minutes = 9 * 1440 + 8 * 60; h.coil.known = ['r:edge']; assert(!WORKSHOP_ENTRY.show(h), 'D: a recipe known without its materials: the entry hidden'); }
    g.coil.known = ['r:felt']; stock(g);
    assert(anyCraft(g) && T.taskCards(g, SCENES).some((c) => c.id === 'fo_workshop:2'), 'D: a recipe known and its materials: fo_workshop:2 (the felt)');
    runNow(g, 'fo_workshop:2');
    assert(GR.hasGear(g, 'felt') && !anyCraft(g), 'D: made: the Workshop closes again');
    g.minutes = 9 * 1440 + 19 * 60; g.coil.known = ['r:felt', 'r:edge']; stock(g);
    assert(!WORKSHOP_ENTRY.show(g), 'D: not after 19:00, as the Fallout\'s other work');
    assert(JSON.stringify(CRAFT) === '{"edge":{"qi":3,"dc":3,"time":120},"charm":{"qi":2,"dc":2,"time":60},"felt":{"qi":2,"dc":3,"time":120}}' && CRAFT_IDS.every((id) => { const c = craftChoices('x').find((x) => x.text === CRAFT_LABEL[id]); return c.qi === CRAFT[id].qi && c.check.dc === CRAFT[id].dc && c.time === CRAFT[id].time && c.paysAtStart === true; }), 'D: RV-A (TG5): the Qi 3 / 2 / 2, DCs 3 / 2 / 3, 120 / 60 / 120 min, paid at the start');
    assert(CRAFT.edge.time >= 60 && CRAFT.edge.time <= 120 && CRAFT.charm.time >= 60 && CRAFT.felt.time <= 120 && CRAFT_IDS.every((id) => craftChoices('x').find((c) => c.text === CRAFT_LABEL[id]).check.skill === 'Convergence Use'), 'D: 60–120 min, a Convergence check');
}

// E: the UI
{
    const g = game(41);
    assert(!GV.gearView(g).show && GV.gearHtml(GV.gearView(g), GEAR_NAME, GEAR_NOTE, String) === '', 'E: no recipe, no piece: no Gear rows');
    g.flags.rc_charm = true;
    const v = GV.gearView(g);
    assert(v.show && v.slots.every((s) => !s.id), 'E: a recipe learned: the rows, all empty');
    g.gear = { charm: 'charm' };
    const html = GV.gearHtml(GV.gearView(g), GEAR_NAME, GEAR_NOTE, String);
    assert(html.includes('<h2>Gear</h2>') && html.includes(GEAR_NAME.charm) && html.includes(GEAR_NOTE.charm) && html.includes('+3 max HP') && (html.match(/class="row dim"/g) || []).length === 2, 'E: the Gear rows: the charm, two empty slots dimmed');
    g.coil.known = ['r:edge'];
    const a = A.archiveView(g);
    assert(a.recipes.length === 2 && a.recipesOf === 3 && a.recipes.find((r) => r.id === 'edge').known && !a.recipes.find((r) => r.id === 'charm').known && a.recipes.find((r) => r.id === 'charm').made, 'E: the Archive: two learned, the edge makeable, the charm made, from the next Coil');
    const rh = GV.recipesHtml(a, A.ARCHIVE_TEXT, GEAR_NAME, ITEMS, String);
    assert(rh.includes('Recipes: 2 of 3') && rh.includes('Ashfang fangs ×3') && rh.includes(A.ARCHIVE_TEXT.made), 'E: the Archive\'s rows: the count, the cost, made');
    assert(GV.recipesHtml(A.archiveView(game()), A.ARCHIVE_TEXT, GEAR_NAME, ITEMS, String) === '', 'E: none learned: no section');
    assert(![...A.memKeys(g)].some((k) => k.includes('r:')), 'E: memories keep no recipe key');
    const r = game(43); r.flags.rc_felt = true; r.flags.fungus = true; const rep = coilReport(r);
    assert(rep.known.includes('how jade bracket presses into felt') && rep.fresh === 1 && rep.freshR === 1, 'E: the Coil screen: the recipe remembered, counted apart from the Insight');
    const faq = FAQ.find(([q]) => q === 'Bone-work');
    assert(faq && faq[2] === 'craft' && !FAQ_TEST.craft(game()) && FAQ_TEST.craft(g), 'E: the FAQ\'s Bone-work, open once a recipe is learned');
    const ft = faq[1](g);
    assert(ft.includes('Jade bracket fungus ×20 (Dried bracket counts too)') && ft.includes('Ashfang fangs ×3') && ft.includes('from the Coil after it is learned') && ft.includes('+3 max HP') && ft.includes('DR +1'), 'E: the FAQ\'s numbers from the code');
    assert(NOTES.some(([v, t]) => v === '0.11.291' && t.includes('Bone-work')), 'E: What\'s new 0.11.291');
    const main = read('js/main.js');
    assert(main.includes('gearHtml(gearView(g), GEAR_NAME, GEAR_NOTE, esc)') && main.includes('recipesHtml(a, T, GEAR_NAME, ITEMS, esc)'), 'E: main.js draws the Gear rows and the recipes');
    assert(read('sw.js').includes('js/core/gear.js') && read('sw.js').includes('js/core/gearview.js') && read('sw.js').includes('js/story/crafting.js') && read('sw.js').includes('js/story/crafting_texts.js'), 'E: the service worker caches the four new files');
}

// F: RT, the recipe test: every material is gathered in its Workshop's act (a positive addItem in a scene of that act, or a stand-in's)
{
    const src = (s) => [s.enter, s.text, ...(s.choices || []).flatMap((c) => [c.do, c.failDo, c.enter])].filter((f) => typeof f === 'function').map(String).join('\n');
    const ACT1 = /^(fo_|rr_|dw_|ah_|heart_|rt_|bl_|a1_|hc_)/;
    const all = Object.entries(SCENES).filter(([id]) => !id.startsWith('lf_'));
    const gathered = (it, act1) => all.filter(([id]) => ACT1.test(id) === act1).some(([, s]) => new RegExp(`addItem\\(g, '${it}', (\\d|[a-z])`).test(src(s)));
    const preserved = read('js/story/common.js');
    for (const id of GR.RECIPE_IDS) for (const it of Object.keys(GR.RECIPES[id].need)) {
        const ok = gathered(it, false) || (GR.STAND_IN[it] || []).some((x) => preserved.includes(`: '${x}'`));
        assert(ok, `F: ${id}: ${it} is gathered in the prologue (its Workshop's act)`);
    }
}

// G: the review's fixes (RV-A): H1-p, M1-s, L3, TG1, TG2, TG4, TG6, TG7
{
    // TG1 / H1-p: a carried craft card (familiarity 0: a week's work on the long calendar) makes its piece and spends at its start
    const g = strong(atAshfall(game(51))); g.coil.known = ['r:edge', 'r:charm']; G.addItem(g, 'jackal_fang', 3); G.addItem(g, 'beast_core', 1); G.addItem(g, 'crow_feather', 1);
    const ids = () => T.taskCards(g, SCENES).map((c) => c.id);
    assert(ids().includes('workshop:4') && ids().includes('workshop:5'), 'G: both cards open (one core for two recipes)');
    const r = T.runTask(g, SCENES, 'workshop:4');
    const carried = g.tasks.carries?.['workshop:4'];
    assert(GR.hasGear(g, 'edge') && !g.inventory.beast_core && r.lines.join(' ').includes(CRAFT_DONE.edge), 'G: H1-p: the edge made at the card\'s start, the core spent, its line');
    assert(carried && carried.paid === true, `G: the rest of the week's work carried, already paid (${carried ? `${carried.left} min left` : 'none'})`);
    assert(!ids().includes('workshop:5') && !GR.craftShows(g, 'charm') === false && GR.gearLacks(g, 'charm').length === 1, 'G: the charm\'s card gone at once (its core spent), not left to end empty');
    assert(CRAFT_IDS.every((id, i) => { const x = game(52); x.coil.known = [`r:${id}`]; return craftChoices('x')[i].do(x).length === 0 && !GR.hasGear(x, id); }), 'G: (R1) a craft that can make nothing prints no made line');
    // M1-s: a known recipe without its materials is not work left
    const o = strong(atAshfall(game(53))); o.flags.healed_try = true;
    const before = oneOffLeft(o, SCENES, 'ashfall');
    o.coil.known = ['r:felt'];
    assert(oneOffLeft(o, SCENES, 'ashfall') === before, `G: M1-s: a known recipe without materials changes no "work left" (${before})`);
    assert(!craftChoices('ashfall')[2].show(o) && craftChoices('ashfall')[2].req === undefined, 'G: the felt\'s card hidden by its show, no req');
    // L3: the Fallout's entry needs the Qi and an uncarried card
    const q = strong(game(55)); q.scene = 'fo_ashfall'; q.minutes = 9 * 1440 + 8 * 60; q.coil.known = ['r:felt']; G.addItem(q, 'jade_bracket', 20);
    assert(anyCraft(q), 'G: L3: Qi, materials, no carry: the entry');
    q.james.qi = 1; assert(!anyCraft(q), 'G: L3: Qi 1 (the felt costs 2): no entry');
    q.james.qi = 99; q.tasks.carries = { 'fo_workshop:2': { id: 'fo_workshop:2', left: 60 } }; assert(!anyCraft(q), 'G: L3: the felt\'s card carried: no entry');
    // TG4: the Coil screen's sentence and the Archive's next-Coil status
    const c = game(57); c.flags.rc_edge = true; c.coil.why = 'choice';
    const txt = String(SCENES.coil_end.text(c));
    assert(txt.includes('A recipe learned this Coil: made from the next Coil, at the Workshop.') && txt.includes('how the smith seats fangs in bone'), 'G: TG4: the Coil screen says next Coil, and what James remembers');
    const a = A.archiveView(c); const rh = GV.recipesHtml(a, A.ARCHIVE_TEXT, GEAR_NAME, ITEMS, String);
    assert(a.recipes.length === 1 && !a.recipes[0].known && rh.includes(A.ARCHIVE_TEXT.recipeNext) && !rh.includes(`<span>${A.ARCHIVE_TEXT.makeable}</span>`), 'G: TG4: the Archive: found this Coil reads "from the next Coil"');
    // TG7: an Act 1 Coil whose snapshot carries the prologue's rc_ flags counts no new recipe
    const k = game(59); k.coil.known = ['r:edge']; k.flags.rc_edge = true;
    assert(coilReport(k).freshR === 0, 'G: TG7: a recipe already known counts as no new recipe');
    // TG6: the whole-game rewind from Act 1 takes the pieces
    const w = game(61); w.coil.known = ['r:charm']; G.addItem(w, 'crow_feather', 1); G.addItem(w, 'beast_core', 1); GR.makeGear(w, 'charm', (it, n) => G.addItem(w, it, -n));
    G.startActCoil(w, 1); endCoil(w, 'choice'); rewind(w, { to: 'game' });
    assert(!GR.hasGear(w, 'charm') && GR.recipeKnown(w, 'charm') && (w.coil.act || 0) === 0, 'G: TG6: the whole-game rewind from Act 1 takes the piece, keeps the recipe');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
