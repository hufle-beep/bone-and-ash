/**
 * v0.11.291 (owner pick P59-A, UI; `claude/p59-options.md`): the bone-work pieces on the James tab and the recipes in the Archive,
 * pure (the names and notes come in from story/crafting_texts.js; the tests draw them without a page).
 */
import { RECIPES, RECIPE_IDS, GEAR_SLOTS, STAND_IN, gearOf, recipeLearned } from './gear.js';

export const GEAR_TEXT = {
    head: 'Gear',
    slot: { weapon: 'Weapon', armour: 'Armour', charm: 'Charm' },
    none: '—',
    note: 'Bone-work from a bench: one piece a slot, a better one replacing the lower, made again each Coil (a rewind takes it, though Act 1 keeps what was made before it began; the recipe stays).',
};
/** The James tab's rows: shown once a recipe is learned or a piece held. */
export function gearView(g) {
    const slots = GEAR_SLOTS.map((slot) => { const id = gearOf(g, slot); return { slot, id, gives: id ? RECIPES[id].gives : '' }; });
    const show = slots.some((s) => s.id) || RECIPE_IDS.some((id) => recipeLearned(g, id));
    return { show, slots };
}
export function gearHtml(v, names, notes, esc) {
    if (!v?.show) return '';
    const T = GEAR_TEXT;
    return `<h2>${esc(T.head)}</h2>\n<p class="note">${esc(T.note)}</p>\n${v.slots.map((s) => `<div class="row${s.id ? '' : ' dim'}"><span>${esc(T.slot[s.slot])}</span><span>${s.id ? esc(names[s.id] || s.id) : T.none}</span>${s.id ? `<span class="sub">${esc(notes[s.id] || '')} · ${esc(s.gives)}</span>` : ''}</div>`).join('\n')}`;
}
/** The Archive's recipes (archive.js archiveView `recipes`); nothing until one is learned. */
export function recipesHtml(a, T, names, items, esc) {
    if (!a?.recipes?.length) return '';
    const nm = (it) => items[it]?.name || it;
    const cost = (need) => T.cost(need.map(([it, n]) => `${nm(it)} ×${n}${STAND_IN[it] ? ` (${STAND_IN[it].map(nm).join(', ')} counts too)` : ''}`)); // ST-A (SB-d)
    return `<h2>${esc(T.recipes(a.recipes.length, a.recipesOf))}</h2>\n<p class="note">${esc(T.recipesNote)}</p>\n${a.recipes.map((r) => `<div class="row${r.known ? '' : ' dim'}"><span>${esc(names[r.id] || r.id)}</span><span>${esc(r.made ? T.made : r.better ? T.better : r.known ? T.makeable : T.recipeNext)}</span><span class="sub">${esc(r.gives)}. ${esc(cost(r.need))}</span></div>`).join('\n')}`;
}
