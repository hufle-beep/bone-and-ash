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
    edge: { slot: 'weapon', grade: 1, dmg: 1, flag: 'rc_edge', key: 'r:edge', need: { jackal_fang: 3, beast_core: 1 }, gives: 'every bone weapon +1 damage' },
    felt: { slot: 'armour', grade: 1, dr: 1, flag: 'rc_felt', key: 'r:felt', need: { jade_bracket: 20 }, gives: 'DR +1; braces every 4 rounds' },
    charm: { slot: 'charm', grade: 1, hp: 3, flag: 'rc_charm', key: 'r:charm', need: { crow_feather: 1, beast_core: 1 }, gives: '+3 max HP' },
    // v0.11.293 (owner picks P61-A + SB-r + D1; `claude/p61-options.md`): the Act 1 tier, a second grade a slot (AR), learned on the
    // material's first gathering (the Root Road's Scout, the elk, the wyrm; the Heart's hull-shards), made from the Coil after at a bench
    // in the region hubs' Practice or on the Return's last day (story/crafting.js). The better piece replaces the lower (CL).
    antler: { slot: 'weapon', grade: 2, dmg: 2, flag: 'rc_antler', key: 'r:antler', need: { elk_antler: 2 }, gives: 'every bone weapon +2 damage' },
    scale: { slot: 'armour', grade: 2, dr: 2, flag: 'rc_scale', key: 'r:scale', need: { wyrm_scale: 4 }, gives: 'DR +2; braces every 4 rounds' },
    shard: { slot: 'charm', grade: 2, hp: 6, flag: 'rc_shard', key: 'r:shard', need: { ship_shard: 2 }, gives: '+6 max HP' },
    // v0.11.295 (owner picks P63-A + SH-H; `claude/p63-options.md`, `claude/p63-home-options.md`): the bracket salve, a medicine, not a
    // piece (`medicine`: no gear slot). The hunters teach it on a good drill after the charm's (story/crafting.js); made at the Workshop
    // from the Coil after, 10 jade bracket (dried counts) into 2 salves, while fewer than SALVE_HOLD are held; or 2 for a murky core
    // from the hunters (CC-s). In a fight the move Salve (game.js): once a fight, no check, no Qi, James gives ground; +15% of max HP.
    salve: { slot: 'medicine', medicine: true, grade: 1, item: 'bracket_salve', makes: 2, flag: 'rc_salve', key: 'r:salve', need: { jade_bracket: 10 }, gives: 'two salves: +15% of max HP, once a fight' },
};
export const RECIPE_IDS = ['edge', 'felt', 'charm', 'antler', 'scale', 'shard', 'salve'];
/** P63-A (SV-15, CC-s): the salve's heal (a share of max HP), how many a card or the trade tops up to, and the trade's price. */
export const SALVE_HEAL = 0.15, SALVE_HOLD = 2, SALVE_CORES = 1;
/** P63-A (GM-a): an armour piece braces once every BRACE_WAIT rounds (game.js: the first blow that lands that round, and any after it, halved again). */
export const BRACE_WAIT = 4;
export const salvesHeld = (g) => g?.inventory?.bracket_salve || 0;
/** The Act 1 tier (P61-A): the bench cards in the region hubs' Practice and on the Return's last day. */
export const ACT1_RECIPE_IDS = ['antler', 'scale', 'shard'];
export const GEAR_SLOTS = ['weapon', 'armour', 'charm'];
export const GEAR_DMG = 1, GEAR_DR = 1, GEAR_HP = 3;
export const GEAR2_DMG = 2, GEAR2_DR = 2, GEAR2_HP = 6;
/** What James remembers of a recipe (the Coil screen's list; Fable's, D1). Keyed by `coil.known`'s key. */
export const RECIPE_REMEMBER = {
    'r:edge': 'how the smith seats fangs in bone', 'r:felt': 'how jade bracket presses into felt', 'r:charm': "the hunters' knot for feather and core",
    'r:salve': "how jade bracket pounds and boils down into a salve", // P63-A (Fable's)
    'r:antler': 'how antler is faced onto a bone edge', 'r:scale': 'how wyrm scales are lapped onto a lattice', 'r:shard': 'how two hull-shards are sung into one', // P61-A (Fable's, D1)
};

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
const held = (g, slot, k) => { const id = gearOf(g, slot); return id ? RECIPES[id][k] || 0 : 0; }; // P61-A: the slot's piece, whichever grade
export const gearDmg = (g, a) => (a && (a.keeps || a.id === 'dart') ? held(g, 'weapon', 'dmg') : 0);
export const gearDr = (g) => held(g, 'armour', 'dr');
export const gearHp = (g) => held(g, 'charm', 'hp');
/** The grade of the piece in a slot (0: none). */
export const gradeOf = (g, slot) => { const id = gearOf(g, slot); return id ? RECIPES[id].grade : 0; };

/** Items that stand in for a material, spent after it (a stand-in is spent only when the material runs out). */
export const STAND_IN = { jade_bracket: ['dried_bracket'] }; // v0.11.291 (owner pick ST-A, SB-d): dried bracket counts for fresh (Careful carries 45–52 dried at Ashfall, no fresh)
const heldFor = (g, it) => [it, ...(STAND_IN[it] || [])].reduce((t, x) => t + (g?.inventory?.[x] || 0), 0);
/** The materials a recipe still lacks: [[item id, short], …] (empty when they are all held). */
export const gearLacks = (g, id) => Object.entries(RECIPES[id]?.need || {}).filter(([it, n]) => heldFor(g, it) < n).map(([it, n]) => [it, n - heldFor(g, it)]);
/** A craft card shows: the recipe known at this Coil's start and its slot empty this Coil or holding a lower grade (P61-A, CL: the
 *  better piece replaces it). One piece a slot. */
export const craftShows = (g, id) => recipeKnown(g, id) && (RECIPES[id].medicine ? salvesHeld(g) < SALVE_HOLD : gradeOf(g, RECIPES[id].slot) < RECIPES[id].grade); // P63-A: a medicine while fewer than SALVE_HOLD are held
/** Make it: spend the materials through `spend(item, n)` (game.js addItem with −n, so the food's freshness keeps step), fill the slot.
 *  Returns false (nothing spent) when it can't. */
export function makeGear(g, id, spend) {
    const r = RECIPES[id];
    if (!r || typeof spend !== 'function' || !craftShows(g, id) || gearLacks(g, id).length) return false;
    for (const [it, n] of Object.entries(r.need)) {
        let left = n;
        for (const x of [it, ...(STAND_IN[it] || [])]) { const k = Math.min(left, g.inventory?.[x] || 0); if (k > 0) { spend(x, k); left -= k; } }
    }
    if (r.medicine) { spend(r.item, -r.makes); return true; } // P63-A: a medicine goes to the hammerspace (spend with −n adds), no slot
    g.gear = { ...(g.gear && typeof g.gear === 'object' ? g.gear : {}), [r.slot]: id };
    return true;
}
