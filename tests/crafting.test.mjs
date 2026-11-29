// Run: node tests/crafting.test.mjs — v0.11.291 (owner picks P59-A + D1; `claude/p59-options.md`): bone-work crafting
// (js/core/gear.js, js/core/gearview.js, js/story/crafting.js, crafting_texts.js).
// A the recipes and the pieces' effects (the fang edge on darts and every sung weapon only, the felt's DR, the charm's HP; none
// without the piece; an old save or a junk `gear`). B learning (once in the whole game; the flag; the rewind keeps the `r:` key, so a
// card shows from the next Coil, WH-n) and making (the materials, a stand-in spent after the material, one piece a slot a Coil, a
// failure keeps the materials, a rewind takes the pieces and keeps the recipes, Act 1's start keeps the prologue's). C the finds on
// their work cards (prologue and Fallout, success only), D no choice's index moved, the Fallout's Workshop entry. E the UI (the
// James tab's rows, the Archive's recipes, memories without the recipes' keys, the Coil screen, the FAQ, What's new, the wiring).
// F RT, the recipe test (research.md #28): every material of every recipe is gathered somewhere in the act of its Workshop.
// H v0.11.293 (owner picks P61-A, SB-r, D1): the Act 1 tier (antler edge, wyrm-scale coat, hull-shard charm): the grades' effects,
// the better piece replacing the lower (CL), the finds (the Scout once a Coil, the elk, the wyrm, the Heart), the cards on the
// region hubs' Practice and the Return's last day (appended last), the UI (Archive, Coil screen, FAQ, What's new), the rewind.
// I v0.11.295 (owner picks P63-A + SH-H + D1): the bracket salve (the hunters' find after the charm's, the Workshop card, the core
// trade, the fight move, the bots' rule), the armour's Brace, ring_won's quieter shard find (L3r), the texts and the UI.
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
import { learnRecipe, craftChoices, anyCraft, WORKSHOP_ENTRY, CRAFT, CRAFT_IDS, scoutShed, BL_TRAIN_CRAFT, RT_ASHFALL_CRAFT, act1CraftChoices, drillFind, DRILL_TRADE, FO_DRILL_TRADE } from '../js/story/crafting.js';
import { smartAction, SMART_SALVE_AT } from './lib/smartfight.mjs';
import { actionOpen } from '../js/core/forms.js';
import { FIND, CRAFT_LABEL, CRAFT_DONE, CRAFT_FAIL, GEAR_NAME, GEAR_NOTE, FO_WORKSHOP_TEXT, SCOUT_SHED, SCALE_BRIDGE, SALVE_ITEM, TRADE } from '../js/story/crafting_texts.js';
import { FAQ, FAQ_TEST } from '../js/core/faq.js';
import { NOTES } from '../js/core/news.js';
import { TASK_HUBS } from '../js/story/task_hubs.js';
import { oneOffLeft, onceKey, onceOpen } from '../js/story/oneoff.js';
import { markDaily } from '../js/story/common.js';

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
    assert(GR.RECIPE_IDS.length === 7 /* v0.11.295 (P63-A): and the salve, a medicine */ && GR.GEAR_SLOTS.every((sl) => GR.RECIPE_IDS.filter((id) => GR.RECIPES[id].slot === sl).map((id) => GR.RECIPES[id].grade).join() === '1,2'), 'A: six recipes, two a slot, grades 1 and 2 (v0.11.293, P61-A)');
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
    assert(SCENES.fo_workshop && SCENES.fo_workshop.text === FO_WORKSHOP_TEXT && SCENES.fo_workshop.choices.length === 5 /* P63-A: and the salve's card */ && TASK_HUBS.fo_ashfall.menus.fo_workshop?.label === 'Workshop', 'D: fo_workshop: its text, 3 cards and Not today, a Workshop menu');
    const g = strong(game(31)); g.scene = 'fo_ashfall'; g.minutes = 9 * 1440 + 8 * 60;
    assert(!anyCraft(g) && !WORKSHOP_ENTRY.show(g) && !T.taskCards(g, SCENES).some((c) => String(c.id).startsWith('fo_workshop')), 'D: no recipe known: no Workshop in the Fallout (its entry hidden)');
    { const h = strong(game(33)); h.scene = 'fo_ashfall'; h.minutes = 9 * 1440 + 8 * 60; h.coil.known = ['r:edge']; assert(!WORKSHOP_ENTRY.show(h), 'D: a recipe known without its materials: the entry hidden'); }
    g.coil.known = ['r:felt']; stock(g);
    assert(anyCraft(g) && T.taskCards(g, SCENES).some((c) => c.id === 'fo_workshop:2'), 'D: a recipe known and its materials: fo_workshop:2 (the felt)');
    runNow(g, 'fo_workshop:2');
    assert(GR.hasGear(g, 'felt') && !anyCraft(g), 'D: made: the Workshop closes again');
    g.minutes = 9 * 1440 + 19 * 60; g.coil.known = ['r:felt', 'r:edge']; stock(g);
    assert(!WORKSHOP_ENTRY.show(g), 'D: not after 19:00, as the Fallout\'s other work');
    assert(JSON.stringify(CRAFT) === '{"edge":{"qi":3,"dc":3,"time":120},"charm":{"qi":2,"dc":2,"time":60},"felt":{"qi":2,"dc":3,"time":120},"antler":{"qi":3,"dc":4,"time":120},"scale":{"qi":3,"dc":4,"time":120},"shard":{"qi":3,"dc":4,"time":90},"salve":{"qi":2,"dc":2,"time":60}}' && CRAFT_IDS.every((id) => { const c = craftChoices('x').find((x) => x.text === CRAFT_LABEL[id]); return c.qi === CRAFT[id].qi && c.check.dc === CRAFT[id].dc && c.time === CRAFT[id].time && c.paysAtStart === true; }), 'D: RV-A (TG5): the Qi 3 / 2 / 2, DCs 3 / 2 / 3, 120 / 60 / 120 min, paid at the start');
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
    assert(a.recipes.length === 2 && a.recipesOf === 7 && a.recipes.find((r) => r.id === 'edge').known && !a.recipes.find((r) => r.id === 'charm').known && a.recipes.find((r) => r.id === 'charm').made, 'E: the Archive: two learned, the edge makeable, the charm made, from the next Coil');
    const rh = GV.recipesHtml(a, A.ARCHIVE_TEXT, GEAR_NAME, ITEMS, String);
    assert(rh.includes('Recipes: 2 of 7') && rh.includes('Ashfang fangs ×3') && rh.includes(A.ARCHIVE_TEXT.made), 'E: the Archive\'s rows: the count, the cost, made');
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
    for (const id of GR.RECIPE_IDS.filter((x) => !GR.ACT1_RECIPE_IDS.includes(x))) for (const it of Object.keys(GR.RECIPES[id].need)) {
        const ok = gathered(it, false) || (GR.STAND_IN[it] || []).some((x) => preserved.includes(`: '${x}'`));
        assert(ok, `F: ${id}: ${it} is gathered in the prologue (its Workshop's act)`);
    }
    // v0.11.293 (P61-A): the Act 1 tier's materials are gathered in Act 1 (a scene's addItem, or the Scout's scoutShed)
    const shed = String(scoutShed);
    for (const id of GR.ACT1_RECIPE_IDS) for (const it of Object.keys(GR.RECIPES[id].need)) assert(gathered(it, true) || shed.includes(`'${it}'`), `F: ${id}: ${it} is gathered in Act 1`);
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

// H: v0.11.293 (owner picks P61-A, SB-r, D1): the Act 1 tier
{
    const acts = G.COMBAT_ACTIONS;
    const dmg = (x, id) => G.actionDmg(x, acts[id]);
    const g = game(71), h = game(71), e = game(71);
    h.gear = { weapon: 'antler', armour: 'scale', charm: 'shard' }; e.gear = { weapon: 'edge', armour: 'felt', charm: 'charm' };
    for (const id of ['dart', 'blade', 'spear', 'flail']) assert(dmg(h, id)[0] === dmg(g, id)[0] + 2 && dmg(h, id)[1] === dmg(e, id)[1] + 1, `H: AR: the antler edge: ${id} +2 (the fang edge +1)`);
    for (const id of ['blast', 'needle', 'strike']) assert(JSON.stringify(dmg(h, id)) === JSON.stringify(dmg(g, id)), `H: AR: the antler edge: ${id} unchanged`);
    assert(G.jamesDr(h) === G.jamesDr(g) + 2 && G.jamesHpMax(h) === G.jamesHpMax(g) + 6, `H: AR: the coat DR +2 (${G.jamesDr(g)} → ${G.jamesDr(h)}), the shard charm +6 HP (${G.jamesHpMax(g)} → ${G.jamesHpMax(h)})`);
    assert(GR.GEAR2_DMG === 2 && GR.GEAR2_DR === 2 && GR.GEAR2_HP === 6 && GR.RECIPES.antler.dmg === 2 && GR.RECIPES.scale.dr === 2 && GR.RECIPES.shard.hp === 6, 'H: AR: +2 damage, DR +2, +6 HP');
    assert(JSON.stringify(GR.RECIPES.antler.need) === '{"elk_antler":2}' && JSON.stringify(GR.RECIPES.scale.need) === '{"wyrm_scale":4}' && JSON.stringify(GR.RECIPES.shard.need) === '{"ship_shard":2}', 'H: AR: the costs as picked (2 antler, 4 scales, 2 shards)');
    assert(GR.ACT1_RECIPE_IDS.join() === 'antler,scale,shard' && GR.ACT1_RECIPE_IDS.every((id) => GR.RECIPES[id].grade === 2 && GR.RECIPES[id].key === `r:${id}` && GR.RECIPES[id].flag === `rc_${id}`), 'H: keys r:<id>, flags rc_<id>, grade 2');
    // CL: the better piece replaces the lower; the lower's card hides once the better is held
    const c = game(72); c.coil.known = ['r:felt', 'r:scale']; G.addItem(c, 'jade_bracket', 20); G.addItem(c, 'wyrm_scale', 4);
    assert(GR.craftShows(c, 'felt') && GR.craftShows(c, 'scale'), 'H: CL: an empty slot: both grades show');
    GR.makeGear(c, 'felt', (it, n) => G.addItem(c, it, -n));
    assert(GR.hasGear(c, 'felt') && !GR.craftShows(c, 'felt') && GR.craftShows(c, 'scale'), 'H: CL: the felt held: the coat still shows');
    assert(GR.makeGear(c, 'scale', (it, n) => G.addItem(c, it, -n)) && GR.gearOf(c, 'armour') === 'scale' && !GR.hasGear(c, 'felt') && (c.inventory.wyrm_scale || 0) === 0, 'H: CL: the coat replaces the felt, its scales spent');
    assert(!GR.craftShows(c, 'felt') && !GR.craftShows(c, 'scale') && GR.gradeOf(c, 'armour') === 2, 'H: CL: the coat held: neither card shows');
    G.addItem(c, 'jade_bracket', 20); assert(!GR.makeGear(c, 'felt', (it, n) => G.addItem(c, it, -n)) && GR.gearOf(c, 'armour') === 'scale', 'H: CL: the felt never replaces the coat');
    const av = A.archiveView(c); const ar = GV.recipesHtml(av, A.ARCHIVE_TEXT, GEAR_NAME, ITEMS, String);
    assert(av.recipes.find((r) => r.id === 'felt').better && !av.recipes.find((r) => r.id === 'scale').better && av.recipes.find((r) => r.id === 'scale').made && ar.includes(A.ARCHIVE_TEXT.better), 'H: CL: the Archive: the felt "a better piece is held", the coat made');
    // the Scout (MS-w): a good "Learn it properly", once a Coil; the finds once in the whole game
    const s = game(73); const before = { a: s.inventory.elk_antler || 0, w: s.inventory.wyrm_scale || 0 };
    const out = scoutShed(s);
    assert(out[0] === SCOUT_SHED && out[1] === '+2 Bone-elk antler, +4 Root-wyrm scales.' && out.includes(FIND.antler) && out[3] === `${SCALE_BRIDGE} ${FIND.scale}` /* review L2 */ && s.inventory.elk_antler === before.a + 2 && s.inventory.wyrm_scale === before.w + 4, 'H: MS-w: the Scout: the shed line, the haul, both finds');
    assert(scoutShed(s).length === 0 && s.inventory.elk_antler === before.a + 2, 'H: MS-w: once a Coil');
    assert(s.flags.rc_antler && s.flags.rc_scale && !GR.recipeKnown(s, 'antler'), 'H: learned, made from the next Coil (WH-n)');
    nextCoil(s);
    assert(s.coil.known.includes('r:antler') && s.coil.known.includes('r:scale') && !s.flags.rr_shed, 'H: the rewind keeps the keys; the Scout\'s flag goes with the world');
    const s2 = scoutShed(s); assert(s2.length === 2 && !s2.includes(FIND.antler), 'H: MS-w: the next Coil: the haul again, no find');
    const lp = SCENES.rr_scout.choices[0]; assert(/Learn it properly/.test(lp.text) && String(lp.do).includes('scoutShed(g)') && !String(lp.failDo).includes('scoutShed'), 'H: MS-w: on the good result only');
    { const x = strong(game(74)); x.scene = 'rr_scout'; const r = lp.do(x); assert(r.includes(SCOUT_SHED) && x.flags.rc_antler, 'H: MS-w: the good result runs the Scout\'s haul'); }
    // the fights and the Heart
    const f = game(75); const el = SCENES.rr_elk_won.enter(f); assert(el.includes(FIND.antler) && f.flags.rc_antler, 'H: the elk: the antler edge\'s find');
    const w = game(75); const wy = SCENES.wyrm_won.enter(w); assert(wy.includes(FIND.scale) && w.flags.rc_scale, 'H: the wyrm: the coat\'s find');
    const r1 = game(76); assert(SCENES.ring_won.enter(r1).includes(FIND.shardQuiet) && r1.flags.rc_shard, 'H: the rings: the shard charm\'s find (v0.11.295, P63-A L3r: the quieter one)');
    const r2 = game(77); assert(SCENES.guardian_won.enter(r2).includes(FIND.shardTwo) && /two shards/.test(FIND.shardTwo) && r2.flags.rc_shard && SCENES.guardian_won.enter(r2).filter((l) => l === FIND.shardTwo).length === 0, 'H: the guardian: the find, plural (review L3), once');
    const r3 = game(78); assert(SCENES.heart_core_after.enter(r3).includes(FIND.shardTwo) && r3.inventory.ship_shard === 2, 'H: SH-t: none held: the seed tops up to 2, the plural find');
    const r4 = game(79); G.addItem(r4, 'ship_shard', 1); r4.flags.rc_shard = true; assert(SCENES.heart_core_after.enter(r4).length === 0 && r4.inventory.ship_shard === 2, 'H: SH-t: one held (the rings, found there): topped up to 2, no second find');
    const r5 = game(79); G.addItem(r5, 'ship_shard', 1); assert(SCENES.heart_core_after.enter(r5).includes(FIND.shard) && r5.inventory.ship_shard === 2, 'H: SH-t: one held, not yet learned: +1, the singular find');
    const r6 = game(79); G.addItem(r6, 'ship_shard', 3); assert(SCENES.heart_core_after.enter(r6).length === 0 && r6.inventory.ship_shard === 3, 'H: SH-t: three held (the guardian killed): nothing more');
    // TG4 (M2, SH-t): the shards a Coil holds after the seed on each guardian path, the rings done or not
    for (const [ring, guard, want] of [[1, 'won', 3], [1, 'calmed', 2], [0, 'won', 2], [0, 'calmed', 2], [1, 'lost', 2], [0, 'lost', 2]]) {
        const p = game(96); if (ring) SCENES.ring_won.enter(p); if (guard === 'won') SCENES.guardian_won.enter(p); if (guard === 'calmed') SCENES.guardian_calmed.enter(p);
        SCENES.heart_core_after.enter(p);
        assert(p.inventory.ship_shard === want && GR.gearLacks(p, 'shard').length === 0, `H: TG4 (SH-t): rings ${ring}, guardian ${guard}: ${p.inventory.ship_shard} shards (${want}), the charm makeable`);
    }
    // the cards (WB-t, SB-r): appended last, no index moved
    const bt = SCENES.bl_train.choices, ra = SCENES.rt_ashfall.choices;
    assert(bt.slice(-3).every((x, i) => x === BL_TRAIN_CRAFT[i]) && /^Enough/.test(bt[bt.length - 4].text) && bt.slice(-3).map((x) => x.text).join() === GR.ACT1_RECIPE_IDS.map((id) => CRAFT_LABEL[id]).join(), 'H: WB-t: the three cards last on the Practice (bl_train:5–7)');
    assert(ra.slice(-3).every((x, i) => x === RT_ASHFALL_CRAFT[i]) && RT_ASHFALL_CRAFT.every((x) => x.to === 'rt_ashfall') && BL_TRAIN_CRAFT.every((x) => x.to === 'bl_train'), 'H: SB-r: the three cards last on the Return\'s last day');
    assert(act1CraftChoices('x').every((x, i) => { const id = GR.ACT1_RECIPE_IDS[i]; return x.qi === CRAFT[id].qi && x.check.dc === CRAFT[id].dc && x.time === CRAFT[id].time && x.time >= 60 && x.time <= 120 && x.check.skill === 'Convergence Use' && x.paysAtStart; }), 'H: the Qi 3, DC 4, 120 / 120 / 90 min, paid at the start');
    const k = strong(game(80)); k.coil.known = ['r:antler', 'r:scale', 'r:shard']; G.addItem(k, 'elk_antler', 2); G.addItem(k, 'wyrm_scale', 4);
    k.minutes = Math.floor(k.minutes / 1440) * 1440 + 9 * 60;
    assert(RT_ASHFALL_CRAFT[0].show(k) && RT_ASHFALL_CRAFT[1].show(k) && !RT_ASHFALL_CRAFT[2].show(k), 'H: the cards show with their materials (no shards: no charm card)');
    k.minutes += 10 * 60; assert(!RT_ASHFALL_CRAFT[0].show(k) && BL_TRAIN_CRAFT[0].show(k), 'H: SB-r: not after 19:00 on the last day, as its other work');
    assert(BL_TRAIN_CRAFT[0].do(k).includes(CRAFT_DONE.antler) && GR.hasGear(k, 'antler') && !BL_TRAIN_CRAFT[0].show(k) && BL_TRAIN_CRAFT[0].failDo(k).includes(CRAFT_FAIL.antler), 'H: made: the done line, the piece, the card gone; a failure its line');
    // texts and the UI
    assert(GR.ACT1_RECIPE_IDS.every((id) => FIND[id] && CRAFT_LABEL[id] && CRAFT_DONE[id] && CRAFT_FAIL[id] && GEAR_NAME[id] && GEAR_NOTE[id] && GR.RECIPE_REMEMBER[`r:${id}`]), 'H: every text present (D1)');
    assert(!/Selene/.test(FIND.shard + CRAFT_DONE.shard + GEAR_NOTE.shard), 'H: the shard texts never name the ship');
    const q = game(81); q.flags.rc_shard = true; q.coil.why = 'choice';
    assert(String(SCENES.coil_end.text(q)).includes('made from the next Coil, at a bench.') && String(SCENES.coil_end.text(q)).includes(GR.RECIPE_REMEMBER['r:shard']), 'H: the Coil screen: an Act 1 recipe is made at a bench');
    const faq = FAQ.find(([t]) => t === 'Bone-work')[1](); assert(faq.includes('antler edge') && faq.includes('wyrm-scale coat') && faq.includes('hull-shard charm') && faq.includes('replaces the lower'), 'H: the FAQ names the tier');
    assert(NOTES.some(([v, n]) => v === '0.11.293' && /antler edge/.test(n)), "H: What's new");

    // the cold review's fixes and test gaps (v0.11.293, PG)
    // TG1 (M1): the bench through task mode on each region hub, with every drill done that day
    for (const [hub, r] of [['rr_hub', 'rr'], ['dw_hub', 'dw'], ['ah_hub', 'ah']]) {
        const x = strong(game(90)); x.coil.known = ['r:antler', 'r:scale']; G.addItem(x, 'elk_antler', 2); G.addItem(x, 'wyrm_scale', 4);
        x.scene = hub; x.flags.bl_region = r; x.minutes = Math.floor(x.minutes / 1440) * 1440 + 9 * 60;
        const ids0 = T.taskCards(x, SCENES).filter((c) => c.status === 'open').map((c) => c.id);
        assert(ids0.includes('bl_train:5') && ids0.includes('bl_train:6') && !ids0.includes('bl_train:7'), `H: TG1: ${hub}: the bench cards open in task mode, the charm's not without shards (${ids0.filter((i) => i.startsWith('bl_train')).join()})`);
    }
    { // M1's gate itself: every drill used up (show false), a bench card makeable: the way in is open; nothing makeable: closed
      const y = strong(game(92)); y.scene = 'rr_hub'; y.flags.bl_region = 'rr'; y.minutes = Math.floor(y.minutes / 1440) * 1440 + 9 * 60;
      const train = SCENES.rr_hub.choices.find((c) => c.to === 'bl_train'); const drills = SCENES.bl_train.choices.slice(0, 4);
      const saved = drills.map((c) => c.show); drills.forEach((c) => { c.show = () => false; });
      for (const k of ['bt_ya', 'bt_dart', 'bt_needle', 'bt_yuki']) markDaily(y, k); // the day's drills used up (trainLeft)
      try {
        const before = train.show(y);
        y.coil.known = ['r:antler']; G.addItem(y, 'elk_antler', 2);
        assert(!before && train.show(y) && BL_TRAIN_CRAFT[0].show(y), `H: TG1 (M1): the drills used up: Practice closed (${before}); the antler card makeable: open`);
        const ids = T.taskCards(y, SCENES).filter((c) => c.status === 'open').map((c) => c.id);
        assert(ids.includes('bl_train:5'), `H: TG1 (M1): and its card in task mode (${ids.filter((i) => i.startsWith('bl_train')).join()})`);
        y.minutes = Math.floor(y.minutes / 1440) * 1440 + 19 * 60 + 30;
        assert(!T.taskCards(y, SCENES).some((c) => c.status === 'open' && c.id === 'bl_train:5'), 'H: TG1: not late in the evening (the way in\'s `late`)');
      } finally { drills.forEach((c, i) => { c.show = saved[i]; }); }
    }
    // TG2: the owner's D1 texts pinned by a few of their words
    assert([[SCOUT_SHED, 'hands a child its shoes'], [SCOUT_SHED, '"Wyrm," says Ya'], [FIND.scale, 'roof slates'], [FIND.shard, 'vacuum'], [FIND.antler, 'sulk in the wet'], [CRAFT_DONE.shard, 'sample size one'], [CRAFT_DONE.scale, 'which is the design'], [CRAFT_DONE.antler, 'You concede the method'], [CRAFT_FAIL.scale, 'builds a gutter'], [GEAR_NOTE.scale, 'was unbearable'], [CRAFT_LABEL.shard, 'test the hypothesis']].every(([t, w]) => t.includes(w)), 'H: TG2: the D1 texts pinned');
    assert(!/root-wyrm/i.test(SCOUT_SHED) && !/nothing else/.test(CRAFT_FAIL.antler) && !/only/.test(CRAFT_FAIL.shard), 'H: review L1, L4: no wyrm named by James, no "nothing else" or "only" beside the Qi spent');
    // L5: both kinds fresh: "at a bench or the Workshop"
    { const q = game(93); q.flags.rc_shard = true; q.flags.rc_edge = true; q.coil.why = 'choice'; assert(String(SCENES.coil_end.text(q)).includes('at a bench or the Workshop.'), 'H: review L5: both kinds fresh'); }
    // TG5 (L6): a craft card open on the last day holds "Call it a day" back, as the palisade does
    { const z = strong(game(94)); z.scene = 'rt_ashfall'; z.minutes = Math.floor(z.minutes / 1440) * 1440 + 9 * 60; z.flags.a1_palisade = true; z.flags.a1_militia = true; z.flags.council_done = true; z.flags.ya_village = true;
      const left0 = oneOffLeft(z, SCENES, 'rt_ashfall'); z.coil.known = ['r:antler']; G.addItem(z, 'elk_antler', 2);
      assert(!left0 && oneOffLeft(z, SCENES, 'rt_ashfall'), `H: TG5 (L6): a makeable craft card holds "Call it a day" back on the last day (before ${left0})`); }
    // TG6: the Scout through task mode (rr_hub's menu), a good result
    { const x = strong(game(95)); x.scene = 'rr_hub'; x.flags.bl_region = 'rr'; x.minutes = Math.floor(x.minutes / 1440) * 1440 + 9 * 60; x.tasks.fam = { 'rr_scout:0': 40 };
      const open = T.taskCards(x, SCENES).some((c) => c.id === 'rr_scout:0' && c.status === 'open');
      const r0 = open ? T.runTask(x, SCENES, 'rr_scout:0') : []; const r = Array.isArray(r0) ? r0 : (r0?.lines || []);
      assert(open && (r.some((l) => String(l).includes(SCOUT_SHED)) || !x.flags.bl_tracker) && (x.flags.bl_tracker ? x.inventory.elk_antler >= 2 : true), `H: TG6: the Scout from rr_hub: the haul on a good result (open ${open}, tracker ${!!x.flags.bl_tracker})`); }
    // the rewind takes an Act 1 piece, keeps the recipe
    const z = game(82); z.coil.known = ['r:shard']; G.addItem(z, 'ship_shard', 2); G.startActCoil(z, 1); G.addItem(z, 'ship_shard', 2);
    assert(GR.makeGear(z, 'shard', (it, n) => G.addItem(z, it, -n)) && GR.hasGear(z, 'shard'), 'H: the charm made in Act 1');
    endCoil(z, 'choice'); rewind(z);
    assert(!GR.hasGear(z, 'shard') && GR.recipeKnown(z, 'shard'), 'H: an Act 1 rewind takes the piece, keeps the recipe');
}

// I: v0.11.295 (owner picks P63-A + SH-H + D1): the bracket salve, the hunters' trade, the armour's Brace, L3r
{
    const R = GR.RECIPES.salve;
    assert(R.medicine && R.slot === 'medicine' && R.makes === 2 && R.need.jade_bracket === 10 && R.key === 'r:salve' && R.flag === 'rc_salve' && R.item === 'bracket_salve' && GR.RECIPE_IDS[GR.RECIPE_IDS.length - 1] === 'salve' && !GR.GEAR_SLOTS.includes('medicine'), 'I: the salve a medicine, no gear slot, 10 bracket into 2, last in the list');
    assert(GR.SALVE_HEAL === 0.15 && GR.SALVE_HOLD === 2 && GR.SALVE_CORES === 1 && GR.BRACE_WAIT === 4 && SMART_SALVE_AT === 0.35, 'I: the numbers as picked (SV-15, CC-s, GM-a; the bots at 35%)');
    assert(ITEMS.bracket_salve?.name === 'Bracket salve' && ITEMS.bracket_salve.note === SALVE_ITEM.note && GEAR_NAME.salve === 'Bracket salve', 'I: the item, its name and note');
    // SH-h: the charm first, the salve on a later good drill, once in the game; a failed drill teaches nothing
    for (const [scene, charmT, salveT] of [['drill', FIND.charm, FIND.salve], ['fo_drill', FIND.charmA1, FIND.salveA1]]) {
        const g = strong(game(101)); const c = SCENES[scene].choices[0];
        const r1 = c.do(g), r2 = c.do(g), r3 = c.do(g);
        assert(r1.includes(charmT) && !r1.includes(salveT) && r2.includes(salveT) && !r2.includes(charmT) && !r3.includes(salveT) && !r3.includes(charmT) && g.flags.rc_salve === true, `I: ${scene}: the charm, then the salve, then nothing`);
        const f = game(102); assert(!(c.failDo(f) || []).some((l) => l === salveT) && !f.flags.rc_salve, `I: ${scene}: a failed drill teaches nothing`);
    }
    { const g = game(103); g.flags.rc_charm = true; assert(drillFind(g, FIND.charm, FIND.salve)[0] === FIND.salve, 'I: a charm learned elsewhere: the salve on the first good drill'); }
    // WH-n: made from the Coil after; the card while fewer than 2 are held; 10 bracket (dried counts) into 2 salves; no slot
    {
        const g = game(104); g.flags.rc_salve = true; stock(g, { jade_bracket: 10 });
        assert(!GR.craftShows(g, 'salve'), 'I: not in the Coil it is found');
        nextCoil(g); stock(g, { jade_bracket: 4, dried_bracket: 6 });
        assert(GR.recipeKnown(g, 'salve') && GR.craftShows(g, 'salve') && !GR.gearLacks(g, 'salve').length, 'I: the Coil after: the card, the dried bracket counting');
        const card = craftChoices('ashfall').find((x) => x.text === CRAFT_LABEL.salve);
        assert(card && card.qi === 2 && card.check.dc === 2 && card.time === 60 && card.paysAtStart === true && card.to === 'ashfall', 'I: the card: 2 Qi, DC 2, 60 min, paid at the start, its `to`');
        const out = card.do(g);
        assert(g.inventory.bracket_salve === 2 && !(g.inventory.jade_bracket) && !(g.inventory.dried_bracket) && !('medicine' in (g.gear || {})) && out[0] === CRAFT_DONE.salve && out[1] === '+2 Bracket salves.', `I: made: two salves, the bracket spent, no slot (${JSON.stringify(out)})`);
        stock(g, { jade_bracket: 10 });
        assert(!GR.craftShows(g, 'salve'), 'I: hidden while two are held');
        G.addItem(g, 'bracket_salve', -1); assert(GR.craftShows(g, 'salve'), 'I: shown again at one');
        assert(SCENES.workshop.choices[7].text === CRAFT_LABEL.salve && SCENES.fo_workshop.choices[3].text === CRAFT_LABEL.salve && SCENES.workshop.choices[3].text.startsWith('Not today'), 'I: the card last in both Workshops (workshop:7, fo_workshop:3), no card\'s index moved (fo_workshop\'s exit 3 → 4, the review\'s L6)');
        endCoil(g, 'choice'); rewind(g);
        assert(!g.inventory.bracket_salve && GR.recipeKnown(g, 'salve'), 'I: a rewind takes the salves, keeps the recipe');
    }
    // CC-s: the trade on both drill menus, after the exit
    {
        assert(SCENES.drill.choices[3] === DRILL_TRADE && SCENES.fo_drill.choices[3] === FO_DRILL_TRADE && SCENES.drill.choices[2].text.startsWith('Not today') && SCENES.fo_drill.choices[2].text.startsWith('Not today'), 'I: the trades appended after the exits (drill:3, fo_drill:3)');
        assert(DRILL_TRADE.text === TRADE.label && FO_DRILL_TRADE.text === TRADE.labelA1 && DRILL_TRADE.to === 'ashfall' && FO_DRILL_TRADE.to === 'fo_ashfall' && DRILL_TRADE.time === 10, 'I: the labels, the `to`, 10 min');
        const g = game(105); G.addItem(g, 'beast_core', 1);
        assert(!DRILL_TRADE.show(g), 'I: no trade before the recipe is known');
        g.flags.rc_salve = true; assert(!DRILL_TRADE.show(g) && !FO_DRILL_TRADE.show(g), 'I: nor in the Coil it is found (WH-n; P63 fault F8)');
        g.coil.known = ['r:salve'];
        assert(DRILL_TRADE.show(g) && FO_DRILL_TRADE.show(g), 'I: known and a core held: shown');
        const out = DRILL_TRADE.do(g);
        assert(!g.inventory.beast_core && g.inventory.bracket_salve === 2 && out[0] === TRADE.done && out[1] === '−1 Murky beast core, +2 Bracket salves.', `I: a core for two salves (${JSON.stringify(out)})`);
        G.addItem(g, 'beast_core', 1); assert(!DRILL_TRADE.show(g), 'I: hidden while two are held');
        G.addItem(g, 'bracket_salve', -2); G.addItem(g, 'beast_core', -1); assert(!DRILL_TRADE.show(g), 'I: hidden with no core');
    }
    // SV-15: the fight move: once a fight while held, no Qi, gives ground, 15% of max HP; not in a spar or a brawl; the bots at 35%
    {
        const brute = { id: 'test_p63', intro: 'In.', band: 'standard', enemies: [{ name: 'Brute', hp: 999, dc: 99, atk: 99, dmg: 4 }], win: 'stream', lose: 'stream', flee: 'stream' };
        const g = game(106); G.startCombat(g, brute);
        assert(!actionOpen(g, 'salve'), 'I: no salve held: closed');
        G.addItem(g, 'bracket_salve', 2); g.james.hp -= 1; assert(actionOpen(g, 'salve'), 'I: held (below max HP): open');
        const max = G.jamesHpMax(g), heal = G.salveHeal(g); g.james.hp = 5; const qi0 = g.james.qi;
        const o = G.combatStep(g, 'salve'); const lines = (o?.lines || []).join('\n');
        assert(heal === Math.round(0.15 * max) && lines.includes(`You give ground and work the salve in with two fingers. It stings like an opinion. +${heal} HP.`) && g.inventory.bracket_salve === 1 && g.james.qi >= qi0 - 0.001, `I: used: +${heal} HP (15% of ${max}), one spent, no Qi`);
        assert(!actionOpen(g, 'salve'), 'I: once a fight');
        const s = game(107); G.addItem(s, 'bracket_salve', 1); G.startCombat(s, { ...brute, id: 'test_p63s', style: 'spar' });
        assert(!actionOpen(s, 'salve'), 'I: not in a spar');
        const b = game(108); G.addItem(b, 'bracket_salve', 1); G.startCombat(b, { ...brute, id: 'test_p63b' });
        b.james.hp = Math.floor(0.35 * G.jamesHpMax(b)); assert(smartAction(b) === 'salve', 'I: the bots: at 35% of max HP, the salve first');
        b.james.hp = Math.ceil(0.36 * G.jamesHpMax(b)) + 1; assert(smartAction(b) !== 'salve', 'I: the bots: not above it');
        const h = game(109); G.addItem(h, 'bracket_salve', 1); G.startCombat(h, brute); h.james.hp = G.jamesHpMax(h) - 1; const hl = (G.combatStep(h, 'salve')?.lines || []).join('\n');
        assert(/stings like an opinion\. \+1 HP\./.test(hl), 'I: never above max HP (the line says what it healed)');
    }
    // GM-a: the armour braces once every 4 rounds: the first blow that lands that round, and any after it, halved again; its line after the blow's
    {
        const fight = (armour, rounds, foes = 1) => { const g = game(110); if (armour) g.gear = { armour };
            G.startCombat(g, { id: 'test_p63a', intro: 'In.', band: 'standard', enemies: Array.from({ length: foes }, (_, i) => ({ name: `Brute ${i + 1}`, hp: 999, dc: 99, atk: 99, dmg: 6 })), win: 'stream', lose: 'stream', flee: 'stream' });
            const hits = [], braced = []; for (let r = 0; r < rounds; r++) { const h0 = g.james.hp; const o = G.combatStep(g, 'guard'); const ls = o?.lines || []; hits.push(Math.round((h0 - g.james.hp) * 10) / 10);
                const bi = ls.findIndex((l) => /locks rigid as/.test(l)); braced.push(bi >= 0 ? (bi > 0 && /attacks/.test(ls[bi - 1]) ? 'after' : 'before') : '-'); if (o?.done) break; }
            return { hits, braced };
        };
        const none = fight(null, 9), felt = fight('felt', 9);
        assert(none.braced.every((x) => x === '-'), 'I: no armour: no Brace');
        // the Brute's every third round lands nothing (0), so round 9 has no blow to brace: the next is on the next blow that lands
        assert(felt.braced.map((x) => x !== '-').join() === 'true,false,false,false,true,false,false,false,false' && felt.braced.filter((x) => x !== '-').every((x) => x === 'after'), `I: the felt braces on rounds 1 and 5 (4 apart; 9 lands nothing), its line after the blow's (${felt.braced.join()})`);
        const nr = none.hits, fr = felt.hits;
        assert(fr[1] === nr[1] - 1 && fr[0] === fr[1] / 2 && fr[4] === fr[1] / 2 && fr[3] === fr[1], `I: braced rounds halved: DR +1, then half (felt ${fr.join()}; none ${nr.join()})`);
        const late = fight('felt', 10); assert(late.braced[9] === 'after', `I: and on round 10, the next blow that lands after the wait (${late.braced.join()})`);
        const two = fight('scale', 1, 2), twoF = fight('felt', 1, 2);
        assert(two.braced[0] === 'after', 'I: the coat braces too');
        assert(twoF.hits[0] === 2 * (fr[1] / 2), `I: two foes in a braced round: both blows halved (${twoF.hits[0]} = 2 × ${fr[1] / 2}; P63 fault F5)`);
        const g = game(111); g.gear = { armour: 'felt' }; G.startCombat(g, { id: 'test_p63c', intro: 'In.', band: 'standard', enemies: [{ name: 'Brute', hp: 999, dc: 99, atk: 99, dmg: 6 }], win: 'stream', lose: 'stream', flee: 'stream' });
        const l1 = (G.combatStep(g, 'guard')?.lines || []).find((l) => /locks rigid/.test(l));
        assert(l1 === 'Your bracket-felt vest locks rigid as Brute lands, and half the blow stays in it.', `I: the line names the piece in lower case (${l1})`);
    }
    // L3r: ring_won's quieter find; guardian_won and the seed keep theirs
    {
        const g = game(112); const r = SCENES.ring_won.enter(g);
        assert(r.includes(FIND.shardQuiet) && !r.includes(FIND.shard) && !/hypothesis/.test(FIND.shardQuiet), 'I: L3r: ring_won\'s find is the quieter one, no joke');
        const h = game(113); assert(SCENES.guardian_won.enter(h).some((l) => l === FIND.shard || l === FIND.shardTwo), 'I: L3r: the guardian keeps its find');
    }
    // the texts (D1, pinned by a few words), the review rule on fail lines, the UI
    assert([[FIND.salve, 'superstition with a stalk'], [FIND.salveA1, 'has met an infection and won'], [CRAFT_DONE.salve, 'a pond with ambitions'], [TRADE.done, 'reserved for funerals'], [TRADE.doneA1, 'you manage not to salute'], [SALVE_ITEM.note, 'the one change and the entire point'], [FIND.shardQuiet, 'You put it away with care.']].every(([t, w]) => String(t).includes(w)) && G.COMBAT_ACTIONS.salve.label === 'Put on the salve' && GR.RECIPE_REMEMBER['r:salve'] === 'how jade bracket pounds and boils down into a salve', 'I: the D1 texts pinned');
    assert(!/nothing else|only/.test(CRAFT_FAIL.salve), 'I: CF4: no "nothing else" or "only" beside the Qi spent');
    // TG12 (M3, the owner's CN-H): the hunters name their own herb; jade bracket is James's; no "for as long as" an old bracket remedy
    assert([FIND.salve, FIND.salveA1, SALVE_ITEM.note].every((t) => /spirit-herb/.test(t)) && /you resolve, privately, to put jade bracket/.test(FIND.salve) && /in your head/.test(FIND.salveA1) && ![FIND.salve, FIND.salveA1, SALVE_ITEM.note].some((t) => /for as long as|swear by it/.test(t)), 'I: TG12 (CN-H): their herb, his fungus');
    const fq = FAQ.find(([k]) => k === 'Bone-work'); const ft = fq ? fq[1](game()) : '';
    assert(/braces<\/b> once every 4 rounds/.test(ft) && ft.includes('Jade bracket fungus ×10') && /two for 1 murky beast core/.test(ft) && /heals 15% of his max HP/.test(ft), 'I: the FAQ: Brace, the salve, the trade, the heal');
    const n = NOTES.find(([v]) => v === '0.11.295'); assert(!!n && /bracket salve/.test(n[1]) && /braces once every 4 rounds/.test(n[1]), "I: What's new");
    { const a = game(114); a.flags.rc_salve = true; const v = A.archiveView(a); assert(v.recipes.some((r) => r.id === 'salve' && !r.known && !r.made && r.gives === GR.RECIPES.salve.gives) && v.recipesOf === 7, 'I: the Archive lists it'); }
    assert(GR.RECIPES.felt.gives === 'DR +1; braces every 4 rounds' && GR.RECIPES.scale.gives === 'DR +2; braces every 4 rounds', "I: the Gear rows name the Brace");
}

// J: v0.11.295 (owner pick RV-A; the P63 cold review, `project/research/p63-review.md`): H1, H2, M1, M2, L1–L10 and TG1–TG10
{
    const brute = (extra = {}) => ({ id: 'test_p63j', intro: 'In.', band: 'standard', enemies: [{ name: 'Brute', hp: 999, dc: 99, atk: 99, dmg: 6, ...extra }], win: 'stream', lose: 'stream', flee: 'stream' });
    const atHub = (g, hub, day) => { g.scene = hub; g.minutes = day * 1440 + 8 * 60; return g; };
    // TG1 (H1): a double result makes two salves, not four, through task mode, in both Workshops
    for (const [hub, card, day] of [['ashfall', 'workshop:7', 4], ['fo_ashfall', 'fo_workshop:3', 9]]) {
        const g = strong(atHub(game(121), hub, day)); g.coil.known = ['r:salve']; stock(g, { jade_bracket: 10 });
        const r0 = runNow(g, card); const lines = (Array.isArray(r0) ? r0 : r0?.lines || []).join('\n');
        assert(g.inventory.bracket_salve === 2 && /\+2 Bracket salves\./.test(lines) && !/Double haul/.test(lines), `J: TG1 (H1): ${card} through task mode: exactly two, the line matches (${g.inventory.bracket_salve}; ${/Double haul/.test(lines) ? 'doubled' : 'not doubled'})`);
    }
    // TG2 (H2): the trade is paid at its tap, is no week's work, and refuses without a core
    {
        const card = T.cardOf(SCENES, 'ashfall', 'drill:3');
        assert(card?.c === DRILL_TRADE && DRILL_TRADE.paysAtStart && !T.weekCard(game(122), 'ashfall', card), 'J: TG2 (H2, M1): the trade paid at its tap, never a week\'s work');
        const g = game(123); g.coil.known = ['r:salve']; assert(DRILL_TRADE.do(g).length === 0 && !g.inventory.bracket_salve, 'J: TG2 (H2): no core, no salves (its `do` refuses)');
        const h = atHub(game(124), 'ashfall', 4); h.minutes = 4 * 1440 + 11 * 60; h.coil.known = ['r:salve']; G.addItem(h, 'beast_core', 1);
        runNow(h, 'drill:3');
        assert(!h.inventory.beast_core && h.inventory.bracket_salve === 2 && !Object.keys(h.tasks.carries || {}).length, 'J: TG2: at 11:00 the trade is done at the tap, nothing carried');
    }
    // TG4 (M1): the trade and the prologue's salve card repeat in a Coil; the trade gives no familiarity and takes none
    {
        const g = atHub(game(125), 'ashfall', 4); g.coil.known = ['r:salve']; G.addItem(g, 'beast_core', 2);
        const fam0 = JSON.stringify(g.tasks.fam || {});
        runNow(g, 'drill:3'); const famAfter = { ...(g.tasks.fam || {}) }; delete famAfter['drill:3'];
        assert(onceOpen(g, 'drill', 3) && !g.flags[onceKey('drill', 3)], 'J: TG4 (M1): the trade leaves no once-a-Coil mark');
        const f0 = JSON.parse(fam0), menuKey = (k) => /^(drill|clinic|workshop):/.test(k); assert(Object.keys({ ...famAfter, ...f0 }).filter(menuKey).every((k) => (famAfter[k] || 0) === (f0[k] || 0)), `J: TG4 (M1): the trade teaches no drill, clinic or Workshop card (${JSON.stringify(famAfter)})`);
        G.addItem(g, 'bracket_salve', -2); assert(DRILL_TRADE.show(g) && T.taskCards(g, SCENES).some((c) => c.id === 'drill:3' && c.status === 'open'), 'J: TG4 (M1): the trade again, in task mode, after the salves are used');
        const w = strong(atHub(game(126), 'ashfall', 4)); w.coil.known = ['r:salve']; stock(w, { jade_bracket: 30 });
        runNow(w, 'workshop:7'); G.addItem(w, 'bracket_salve', -2);
        assert(onceOpen(w, 'workshop', 7) && T.taskCards(w, SCENES).some((c) => c.id === 'workshop:7' && c.status === 'open'), 'J: TG4 (M1): the prologue\'s salve card again after the salves are used');
    }
    // TG3 (M2): neither the trade nor the Fallout's salve card holds "Call it a day" back
    for (const hub of ['ashfall', 'fo_ashfall']) {
        const g = strong(atHub(game(127), hub, hub === 'ashfall' ? 4 : 9));
        for (const m of Object.keys(TASK_HUBS[hub].menus || {})) (SCENES[m].choices || []).forEach((c, i) => { g.flags[onceKey(m, i)] = true; });
        const s = SCENES[hub], saved = s.choices;
        try {
            s.choices = [s.choices.find((c) => c.to === (hub === 'ashfall' ? 'drill' : 'fo_drill'))];
            const before = oneOffLeft(g, SCENES, hub);
            delete g.flags[onceKey(hub === 'ashfall' ? 'drill' : 'fo_drill', 3)]; g.coil.known = ['r:salve']; G.addItem(g, 'beast_core', 1);
            assert(!before && !oneOffLeft(g, SCENES, hub), `J: TG3 (M2): ${hub}: the trade open, "Call it a day" not held back`);
            if (hub === 'fo_ashfall') { s.choices = [saved.find((c) => c.to === 'fo_workshop')]; stock(g, { dried_bracket: 45 }); g.coil.known = ['r:salve', 'r:felt']; g.gear = { armour: 'felt' }; G.addItem(g, 'beast_core', -1);
                assert(s.choices[0].show(g) && !oneOffLeft(g, SCENES, hub), 'J: TG3 (M2): the Fallout\'s Workshop with only the salve card: not held back');
                g.gear = {}; assert(oneOffLeft(g, SCENES, hub), 'J: TG3 (M2): with a piece to make it is held back, as before'); }
        } finally { s.choices = saved; }
    }
    // TG5: the salve round gives ground: a shown big blow avoided, a stale tap a guard
    {
        const r3 = (act) => { const g = game(128); G.addItem(g, 'bracket_salve', 1); G.startCombat(g, brute({ heavy: true, dmg: 3 })); g.james.hp = 10; G.combatStep(g, 'guard'); G.combatStep(g, 'guard'); const h0 = g.james.hp; const o = G.combatStep(g, act); return { d: Math.round((g.james.hp - h0) * 10) / 10, ls: (o?.lines || []).join('\n') }; };
        const sv = r3('salve'), bl = r3('blade');
        assert(/stings like an opinion/.test(sv.ls) && sv.d === G.salveHeal(game(128)) && bl.d < 0, `J: TG5: the salve on the big blow's round gives ground: the blow avoided, the heal whole (${sv.d}; the blade's round ${bl.d})`);
        assert(G.COMBAT_ACTIONS.salve.guard === true, 'J: TG5: the salve is a guard move');
    }
    // TG6: not in Bao's unarmed brawl
    { const g = game(129); G.addItem(g, 'bracket_salve', 1); G.startCombat(g, { ...brute(), id: 'test_p63u', style: 'unarmed' }); g.james.hp -= 1; assert(!actionOpen(g, 'salve'), 'J: TG6: not in an unarmed brawl (below max HP)'); }
    // L1: only below max HP
    { const g = game(130); G.addItem(g, 'bracket_salve', 1); G.startCombat(g, brute()); g.james.hp = G.jamesHpMax(g); assert(!actionOpen(g, 'salve'), 'J: L1: closed at full HP'); g.james.hp -= 1; assert(actionOpen(g, 'salve'), 'J: L1: open below it'); }
    // TG8: the heal rounded, not floored (a max where they differ)
    { const g = game(131); const max = G.jamesHpMax(g); const want = Math.max(1, Math.round(0.15 * max)); assert(G.salveHeal(g) === want, `J: TG8: the heal is 15% of ${max} rounded (${G.salveHeal(g)})`);
      for (let m = 20; m <= 60; m++) if (Math.round(0.15 * m) !== Math.floor(0.15 * m)) { const x = game(132); x.james.gu = { tier: 1, level: 1, xp: 0 }; break; }
      const c = game(132); c.gear = { charm: 'charm' }; assert(G.jamesHpMax(c) === 24 && G.salveHeal(c) === 4, `J: TG8: at 24 max HP the heal is 4 (3.6 rounded, not floored: ${G.salveHeal(c)})`);
      const odd = [21, 30, 41].map((m) => Math.max(1, Math.round(0.15 * m))); assert(odd.join() === '3,5,6', `J: TG8: rounding at 21, 30, 41 max HP: ${odd.join()}`); }
    // TG7: the Brace's edges: a blow that lands 0 doesn't spend it; halved before the big blow's doubling; the Qi shield soaking all; the air
    {
        const run = (armour, foe, acts) => { const g = game(133); if (armour) g.gear = { armour }; g.james.qi = 999; G.startCombat(g, brute(foe)); const out = [];
            for (const a of acts) { const h0 = g.james.hp; const o = G.combatStep(g, a); out.push({ d: Math.round((h0 - g.james.hp) * 10) / 10, b: (o?.lines || []).some((l) => /locks rigid/.test(l)) }); if (o?.done) break; } return out; };
        const big = run('felt', { heavy: true, dmg: 4 }, ['blade', 'blade', 'blade']), bigN = run(null, { heavy: true, dmg: 4 }, ['blade', 'blade', 'blade']);
        assert(big[0].b && !big[2].b && big[2].d === bigN[2].d - 2 * 1, `J: TG7: the big blow (round 3) outside the wait, DR only (${big.map((x) => x.d).join()} vs ${bigN.map((x) => x.d).join()})`);
        const big3 = (ready, dmg) => { const g = game(133); g.gear = { armour: 'felt' }; g.james.qi = 999; G.startCombat(g, brute({ heavy: true, dmg })); g.james.hp = 30; G.combatStep(g, 'blade'); G.combatStep(g, 'blade'); g.combat.braceAt = ready ? -10 : g.combat.round - 1; const h0 = g.james.hp; G.combatStep(g, 'blade'); return Math.round((h0 - g.james.hp) * 10) / 10; };
        { let dm = 4, du = big3(false, dm); while (dm < 12 && (du / 2) % 2 !== 1) du = big3(false, ++dm); const db = big3(true, dm), x = du / 2;
          assert(x % 2 === 1 && db === 2 * Math.floor(x / 2), `J: TG7: a braced big blow halved before the doubling (${x} → ${Math.floor(x / 2)} → ${db}; unbraced ${du})`); }
        const zero = run('felt', { dmg: 1 }, ['guard', 'guard']); assert(zero.every((x) => x.d === 0 && !x.b), `J: TG7: a blow that lands 0 doesn't spend the Brace (${zero.map((x) => `${x.d}${x.b ? 'B' : ''}`).join()})`);
        const wpn = (() => { const g = game(133); g.gear = { weapon: 'edge', charm: 'charm' }; G.startCombat(g, brute()); return (G.combatStep(g, 'guard')?.lines || []).some((l) => /locks rigid/.test(l)); })();
        assert(!wpn, 'J: TG7: a weapon or a charm piece never braces (only armour)');
        const sh = run('felt', { dmg: 3 }, ['qshield']); assert(!sh[0].b, `J: TG7: the Qi shield soaking all: no Brace (${sh[0].d})`);
    }
    // TG10 (L7): salves held when Act 1 began come back with an Act 1 rewind
    { const z = game(134); G.addItem(z, 'bracket_salve', 2); G.startActCoil(z, 1); G.addItem(z, 'bracket_salve', -2); endCoil(z, 'choice'); rewind(z);
      assert(z.inventory.bracket_salve === 2, `J: TG10 (L7): held at the crossing, back after an Act 1 rewind (${z.inventory.bracket_salve})`);
      const ft = FAQ.find(([k]) => k === 'Bone-work')[1](game()); assert(/salves held when Act 1 began come back with it/.test(ft) && /not in a spar or a brawl/.test(ft), 'J: L7, L10: the FAQ says so'); }
    // L3: foeFill in the Brace line; L5: the fail line; L10: the Archive's note
    { const g = game(135); g.gear = { armour: 'felt' }; G.startCombat(g, { ...brute(), enemies: [{ name: 'The Bog-Mother', hp: 999, dc: 99, atk: 99, dmg: 6 }] });
      const l = (G.combatStep(g, 'guard')?.lines || []).find((x) => /locks rigid/.test(x)); assert(l === 'Your bracket-felt vest locks rigid as the Bog-Mother lands, and half the blow stays in it.', `J: L3: ${l}`); }
    assert(CRAFT_FAIL.salve === 'The boil will not thicken, and you strain the bracket back out.' && A.ARCHIVE_TEXT.recipesNote.includes('The bracket salve is no piece'), 'J: L5, L10: the fail line and the Archive\'s note');
    // L4-k (the owner's pick): the Brace in a spar too, as the armour's DR
    { const g = game(136); g.gear = { armour: 'felt' }; G.startCombat(g, { ...brute(), id: 'test_p63sp', style: 'spar' }); const l = (G.combatStep(g, 'guard')?.lines || []).some((x) => /locks rigid/.test(x)); assert(l, 'J: L4-k: the armour braces in a spar too'); }
    // L2: the fight card says what the salve does
    assert(read('js/main.js').includes('${a.salve ? `heals ${salveHeal(g)} · ${g.inventory.bracket_salve || 0} held · once a fight · `') && read('js/main.js').includes('Guarding') && !read('js/main.js').includes('`Braces: defence'), 'J: L2: the salve\'s card and hold text; the guard\'s hold is "Guarding"');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
