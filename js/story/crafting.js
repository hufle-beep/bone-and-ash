/**
 * v0.11.291 (owner picks P59-A + D1; `claude/p59-options.md`): bone-work crafting in the story (core rules in core/gear.js).
 *  - The finds (WS): the smith teaches the fang edge after a good "Needles and fishhooks" (the prologue's Workshop); the hunters the
 *    charm after a good drill (the prologue's Militia, or Old Hu in the Fallout's); James works out the bracket felt after a good
 *    clinic card (either well), or (ST-A, FL-w2) at the smith's bench on a good "Needles and fishhooks" after the edge's (its own text, B1). All work cards, so a player who takes no doors finds them. Each shown once in the whole game: a
 *    recipe learned (known, or found this Coil) is never found again.
 *  - The craft cards (RL): one a recipe, in the prologue's Workshop and the Fallout's (`fo_workshop`, its entry shown only while a
 *    card can be taken), shown from the Coil after the recipe is learned (WH-n) while its slot is empty this Coil, and only while the
 *    materials are held (a locked card is hidden, story.js choiceOpen). A Convergence check, Qi and time; a failure costs the time only.
 */
import { addItem } from '../core/game.js';
import { hour } from './common.js';
import { RECIPES, ACT1_RECIPE_IDS, recipeLearned, craftShows, gearLacks, makeGear } from '../core/gear.js';
import { FIND, CRAFT_LABEL, CRAFT_DONE, CRAFT_FAIL, SCOUT_SHED, SCALE_BRIDGE } from './crafting_texts.js';

/** A good result's find: the recipe's flag and its text, once in the whole game (else nothing). */
export function learnRecipe(g, id, text = FIND[id]) {
    const r = RECIPES[id];
    if (!r || recipeLearned(g, id)) return [];
    g.flags[r.flag] = true;
    return [text];
}
/** The craft cards' checks (D1's labels; the numbers are Claude's within RL's 60–120 min). */
export const CRAFT = {
    edge: { qi: 3, dc: 3, time: 120 },
    charm: { qi: 2, dc: 2, time: 60 },
    felt: { qi: 2, dc: 3, time: 120 },
    antler: { qi: 3, dc: 4, time: 120 }, // v0.11.293 (P61-A, WB-t): the Act 1 tier, DC as the Root Road's Scout, Qi and time within RL's
    scale: { qi: 3, dc: 4, time: 120 },
    shard: { qi: 3, dc: 4, time: 90 },
};
export const CRAFT_IDS = ['edge', 'charm', 'felt'];
const craftChoice = (id, to, also = () => true) => ({
    text: CRAFT_LABEL[id],
    show: (g) => craftShows(g, id) && !gearLacks(g, id).length && also(g), // RV-A (M1-s): the materials in `show`, so a card that can't be made isn't work left ("Call it a day")
    qi: CRAFT[id].qi, check: { skill: 'Convergence Use', dc: CRAFT[id].dc }, time: CRAFT[id].time,
    do: (g) => (makeGear(g, id, (it, n) => addItem(g, it, -n)) ? [CRAFT_DONE[id]] : []),
    failDo: () => [CRAFT_FAIL[id]],
    paysAtStart: true, // RV-A (H1-p): its check, materials and piece at the start, the rest of a week's work carried (tasks.js foodCard)
    to,
});
/** The three craft cards for a Workshop whose exit leads to `to`. */
export const craftChoices = (to) => CRAFT_IDS.map((id) => craftChoice(id, to));
/** The Fallout's Workshop entry: while any craft card can be taken (RV-A, L3: its Qi held, the card not already carried). */
export const anyCraft = (g) => CRAFT_IDS.some((id, i) => craftShows(g, id) && !gearLacks(g, id).length && (g.james?.qi ?? 0) >= CRAFT[id].qi && !g.tasks?.carries?.[`fo_workshop:${i}`]);
/** The Fallout's Workshop entry on fo_ashfall (WS), appended last (prologue.js), so no choice's index moves. */
export const WORKSHOP_ENTRY = { text: "Borrow the smith's bench for bone-work of your own.", show: (g) => anyCraft(g) && hour(g) < 19, time: 10, to: 'fo_workshop' }; // as the Fallout's other work (its `late`: 19:00)
/**
 * v0.11.293 (owner picks P61-A, SB-r, D1; `claude/p61-options.md`, `claude/p61-bench-options.md`): the Act 1 tier.
 *  - The finds (AR): on the material's first gathering, once in the whole game: the antler and the scale on a good "Learn it
 *    properly" at the Root Road's Scout (MS-w, `scoutShed`), after the elk or the wyrm; the shard at the Heart (the rings, the guardian,
 *    the seed's last-chance shard).
 *  - The cards (WB-t, SB-r): appended last on the region hubs' Practice (`bl_train`, back to it, as its other cards) and on the Return's
 *    last day (`rt_ashfall`, under 19:00 as its other work), so no choice's index moves. Shown from the Coil after the find while the
 *    slot is empty or holds the lower grade (CL) and the materials are held.
 */
export const act1CraftChoices = (to, also) => ACT1_RECIPE_IDS.map((id) => craftChoice(id, to, also));
/** The Scout's shed tines and scales (MS-w): once a Coil (`rr_shed`, a world flag), with the finds once in the game. */
export function scoutShed(g) {
    if (g.flags.rr_shed) return [];
    g.flags.rr_shed = true;
    addItem(g, 'elk_antler', 2);
    addItem(g, 'wyrm_scale', 4);
    const a = learnRecipe(g, 'antler'), b = learnRecipe(g, 'scale');
    if (a.length && b.length) b[0] = `${SCALE_BRIDGE} ${b[0]}`; // v0.11.293 (P61 review L2): the two finds together, joined by the reviewer's bridge
    return [SCOUT_SHED, '+2 Bone-elk antler, +4 Root-wyrm scales.', ...a, ...b];
}
export const BL_TRAIN_CRAFT = act1CraftChoices('bl_train');
export const RT_ASHFALL_CRAFT = act1CraftChoices('rt_ashfall', (g) => hour(g) < 19);
export function installCrafting(scenes) {
    if (scenes.fo_ashfall && scenes.fo_workshop && !scenes.fo_ashfall.choices.includes(WORKSHOP_ENTRY)) scenes.fo_ashfall.choices.push(WORKSHOP_ENTRY);
    if (scenes.bl_train && !scenes.bl_train.choices.includes(BL_TRAIN_CRAFT[0])) scenes.bl_train.choices.push(...BL_TRAIN_CRAFT);
    if (scenes.rt_ashfall && !scenes.rt_ashfall.choices.includes(RT_ASHFALL_CRAFT[0])) scenes.rt_ashfall.choices.push(...RT_ASHFALL_CRAFT);
}
