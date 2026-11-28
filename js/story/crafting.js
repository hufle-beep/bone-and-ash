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
import { RECIPES, recipeLearned, craftShows, gearLacks, makeGear } from '../core/gear.js';
import { FIND, CRAFT_LABEL, CRAFT_DONE, CRAFT_FAIL } from './crafting_texts.js';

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
};
export const CRAFT_IDS = ['edge', 'charm', 'felt'];
const craftChoice = (id, to) => ({
    text: CRAFT_LABEL[id],
    show: (g) => craftShows(g, id) && !gearLacks(g, id).length, // RV-A (M1-s): the materials in `show`, so a card that can't be made isn't work left ("Call it a day")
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
export function installCrafting(scenes) {
    if (scenes.fo_ashfall && scenes.fo_workshop && !scenes.fo_ashfall.choices.includes(WORKSHOP_ENTRY)) scenes.fo_ashfall.choices.push(WORKSHOP_ENTRY);
}
