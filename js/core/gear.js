/**
 * v0.11.291 (owner pick P59-A, 2026-11-28 07:33: "P59-a go"; `claude/p59-options.md`, `project/research/p59-measure.md`): bone-work
 * crafting, its first part. Three recipes, one a slot (RL): the fang edge (every bone weapon +1: darts, the blade, the spear, the
 * flail), the bracket felt (DR +1), the hunters' charm (+3 max HP). MT-m: the felt costs forage (20 jade bracket) that every player
 * gathers; the edge and the charm cost trophies. Learned on work cards (the Workshop, the Clinic, the Militia; story/crafting.js),
 * kept in `coil.known` as `r:` keys from the rewind (coil.js `finds`), so a recipe can be made from the Coil after it is learned
 * (WH-n: T1 can't move, Coil 1 knows none). A piece made sits in `g.gear` ({ weapon, armour, charm }: a world field, absent until the
 * first piece; a rewind takes it with the hammerspace, from the act's snapshot: GR, the owner's 00:08 pick). Core only: no story imports.
 */
export const RECIPES = {
    edge: { slot: 'weapon', flag: 'rc_edge', key: 'r:edge', need: { jackal_fang: 3, beast_core: 1 }, gives: 'every bone weapon +1 damage' },
    felt: { slot: 'armour', flag: 'rc_felt', key: 'r:felt', need: { jade_bracket: 20 }, gives: 'DR +1' },
    charm: { slot: 'charm', flag: 'rc_charm', key: 'r:charm', need: { crow_feather: 1, beast_core: 1 }, gives: '+3 max HP' },
};
export const RECIPE_IDS = ['edge', 'felt', 'charm'];
export const GEAR_SLOTS = ['weapon', 'armour', 'charm'];
export const GEAR_DMG = 1, GEAR_DR = 1, GEAR_HP = 3;
/** What James remembers of a recipe (the Coil screen's list; Fable's, D1). Keyed by `coil.known`'s key. */
export const RECIPE_REMEMBER = { 'r:edge': 'how the smith seats fangs in bone', 'r:felt': 'how jade bracket presses into felt', 'r:charm': "the hunters' knot for feather and core" };

/** The piece in a slot (a recipe id), or null; an old save or a new game has no `g.gear`. */
export const gearOf = (g, slot) => { const s = g?.gear; return s && typeof s === 'object' && RECIPES[s[slot]]?.slot === slot ? s[slot] : null; };
export const hasGear = (g, id) => !!RECIPES[id] && gearOf(g, RECIPES[id].slot) === id;
/** Known at this Coil's start (`coil.known`): can be made now. */
export const recipeKnown = (g, id) => { const k = g?.coil?.known; return !!RECIPES[id] && Array.isArray(k) && k.includes(RECIPES[id].key); };
/** Learned at all: known, or found this Coil (its flag; made from the next Coil). */
export const recipeLearned = (g, id) => !!RECIPES[id] && (recipeKnown(g, id) || !!g?.flags?.[RECIPES[id].flag]);
/** This Coil's recipe finds, as `coil.known` keys (coil.js `finds`). */
export const recipeFinds = (g) => RECIPE_IDS.filter((id) => g?.flags?.[RECIPES[id].flag]).map((id) => RECIPES[id].key);

/** The effects (game.js): a bone weapon's damage (darts and the sung weapons: `keeps`), DR, max HP. */
export const gearDmg = (g, a) => (a && (a.keeps || a.id === 'dart') && hasGear(g, 'edge') ? GEAR_DMG : 0);
export const gearDr = (g) => (hasGear(g, 'felt') ? GEAR_DR : 0);
export const gearHp = (g) => (hasGear(g, 'charm') ? GEAR_HP : 0);

/** Items that stand in for a material, spent after it (a stand-in is spent only when the material runs out). */
export const STAND_IN = { jade_bracket: ['dried_bracket'] }; // v0.11.291 (owner pick ST-A, SB-d): dried bracket counts for fresh (Careful carries 45–52 dried at Ashfall, no fresh)
const heldFor = (g, it) => [it, ...(STAND_IN[it] || [])].reduce((t, x) => t + (g?.inventory?.[x] || 0), 0);
/** The materials a recipe still lacks: [[item id, short], …] (empty when they are all held). */
export const gearLacks = (g, id) => Object.entries(RECIPES[id]?.need || {}).filter(([it, n]) => heldFor(g, it) < n).map(([it, n]) => [it, n - heldFor(g, it)]);
/** A craft card shows: the recipe known at this Coil's start and its slot still empty this Coil (one piece a slot a Coil). */
export const craftShows = (g, id) => recipeKnown(g, id) && !gearOf(g, RECIPES[id].slot);
/** Make it: spend the materials through `spend(item, n)` (game.js addItem with −n, so the food's freshness keeps step), fill the slot.
 *  Returns false (nothing spent) when it can't. */
export function makeGear(g, id, spend) {
    const r = RECIPES[id];
    if (!r || typeof spend !== 'function' || !craftShows(g, id) || gearLacks(g, id).length) return false;
    for (const [it, n] of Object.entries(r.need)) {
        let left = n;
        for (const x of [it, ...(STAND_IN[it] || [])]) { const k = Math.min(left, g.inventory?.[x] || 0); if (k > 0) { spend(x, k); left -= k; } }
    }
    g.gear = { ...(g.gear && typeof g.gear === 'object' ? g.gear : {}), [r.slot]: id };
    return true;
}
