// v0.11.96 (owner pick BT1, N + S): the smart bot's move in a fight, one rule for every bot that fights smart (the tasks,
// story and part tests, the models, the fight lab's "smart" tactic, tools/snap.mjs). Before it, each played "the needle
// every third round, else the blade, else darts", which lost to "the blade every round" (the fight lab: 67.0 against
// 71.2% of 5,553 fight states); this rule won 71.8% (v0.11.96; with v0.11.97's reserve 73.1% of 6,242; with v0.11.98's
// no shield on the fragile knife 73.2% of 6,259, against 72.9% on the same states). Tool code only: no game file imports it.
import { COMBAT_ACTIONS, actionCost, jamesHpMax, airStrike, airFights, bigBlowDue, moodOf, postureDue, waitLeft, songPays, AIR_STALL_WARN, stanceOpen, setStance } from '../../js/core/game.js';
import { actionOpen, fragileKnife, fightStyle } from '../../js/core/forms.js';

/** The share of James's max HP at or under which the bot raises the Qi shield (S). */
export const SMART_SHIELD_AT = 0.35;
const cost = (g, id) => actionCost(g, COMBAT_ACTIONS[id]);

/**
 * v0.11.97 (owner pick RQ1; Fable's review of v0.11.96, medium 1): the Qi an attack still needs after the field or the
 * shield: 0 when the spear or the blade is formed (and not the fragile knife, which shatters after its few swings; v0.11.110,
 * GD1 review low: its swings left are free, but the reserve still counts a new one, and the spike field's 6-Qi gate leaves no state where that changes the pick), else the cheaper
 * of the blade and darts (when open); the spear costs what the blade costs, so it is covered too (a test pins it). Without it the bot could spend its last Qi on them and guard to the round cap.
 */
export function attackReserve(g) {
    const c = g.combat;
    if (c.spearFormed || c.flailFormed || (c.bladeFormed && !fragileKnife(g))) return 0; // v0.11.107 (NK1): a sung flail is a paid attack too
    return Math.min(cost(g, 'blade'), actionOpen(g, 'dart') ? cost(g, 'dart') : Infinity);
}

/** v0.11.295 (owner picks P63-A + SH-H, SV-15): the bracket salve at or under this share of max HP, before any other move (measured:
 *  `claude/p63-options.md`, `project/research/p63-measure.md`; one a Coil was all the bots ever used). */
export const SMART_SALVE_AT = 0.35;
/**
 * The smart move (`t`, the round counter, is kept for the callers; the rule doesn't use it):
 * in a brawl a strike (fists cost no Qi; as before, when every move became one); the spike field once while Qi ≥ 6 (kept from the old rule); the Qi shield at or under 35% HP while a foe will still strike this round (S); both only when Qi still pays for an attack after them (`attackReserve`, v0.11.97);
 * no Qi shield while the knife is fragile (below T1 L8, where the spear isn't open either; v0.11.98, owner pick KR1, NS:
 * Fable's review of v0.11.97, medium 2: the reserve paid one swing, then the bot could guard to the cap); since v0.11.100
 * (owner pick SB1, M; Fable's review of v0.11.98, medium 1) the shield only once a weapon is formed (the spear, or a knife
 * that holds), so its attack is already paid and the reserve binds the field alone (lab: 0 of 6,461 fights changed);
 * then (v0.11.107, owner pick NK1, FL) the bone flail while two or more foes stand (sung, or Qi for it), then (N) the spear if James can sing it (since v0.11.110, FB1, not paid for while a holding blade is out), else the blade (free once formed; since v0.11.110 (GD1, KN) the fragile knife's swings left too), a sung flail
 * (free), darts when the blade can't be paid, else guard. v0.11.116 (owner pick WA2): every move only when it isn't waiting (the rhythm),
 * a formed spear while the blade waits, and the needle whenever the song pays for it (also against a shown big blow).
 * Never the Qi needle or the Qi blast (v0.11.96: the blast for every swing measured no gain;
 * v0.11.102, owner pick QB1: the blast in place of the fragile knife against an armoured foe does gain, lab 72.3 → 73.4% at
 * the old +1 and 74.9% at QB1's 0, but it moves the bots' numbers a lot (14 moves past 5 points, 2 past 20 with QB1), so it
 * waits for the retune: roadmap section 2). In a spar or a brawl the game turns a move that isn't open there into its own (`fightAction`).
 */
export function smartAction(g, t = 0) {
    if (stanceOpen(g) && g.combat.stance === undefined) setStance(g, smartStance(g)); // v0.11.296 (P64-A, BR): once, at the fight's first move
    if (actionOpen(g, 'salve') && g.james.hp > 0 && g.james.hp <= SMART_SALVE_AT * jamesHpMax(g)) return 'salve';
    const a = baseAction(g, t), c = g.combat;
    // v0.11.114 (owner pick PA2, SS): Say something when a foe postures this round (not stunned, staggered or held), while no heavy foe
    // stands (its stance is answered as above; v0.11.267, P35-A CT-C: unless its stance is read, and so postures too) and darts from the air don't already keep the foes off (measured: without that,
    // the elder's slow fights from the air ran into the round cap, 100 → 91.5%). Lab (300 games, the same states): collectors
    // 22.9 → 28.7%, Gao 70.5 → 78.2%, the Sect watcher's HP left 88 → 93%, the elder unchanged.
    if (!actionOpen(g, 'remark') || c.enemies.some((e) => e.hp > 0 && e.heavy && !e.postures) || (a === 'dart' && airStrike(g, 'dart'))) return a;
    return c.enemies.some((e) => postureDue(c, e) && !e.staggered && !e.atBay && !(e.flustered > 0)) ? 'remark' : a;
}
/**
 * v0.11.296 (owner pick P64-A, BR): the bots' stance, taken once at a fight's first move and held: Striking while a heavy foe is in the
 * fight or he fights from the air (airFights: Act 1 on, flying) and no foe flies, whether or not his darts are sung yet (the measured
 * rule; the P64 review's L9: from the air no blow reaches him, so defence costs nothing),
 * else Rooted; never Flowing (it keeps HP, the lab's 77.6% of wins). Measured before the pick (`claude/p64-options.md`; the fight lab,
 * 300 games, 6,227 states): none 79.0%, this rule 85.3%, the best stance per fight 86.0%; Rooted on the rot-ape (the first rule) cost
 * Careful's Act 1 4.11 Coils against 3.71.
 */
export const smartStance = (g) => (g.combat.enemies.some((e) => e.heavy) || (airFights(g) && g.combat.enemies.every((e) => !e.flies)) ? 'striking' : 'rooted');
/**
 * v0.11.266 (owner pick P34-A, W1; roadmap-retune.md's air stalemate line: "bots that react to the warning"): from the
 * stalemate's warning (AIR_STALL_WARN stuck rounds in a row) to the fight's end the bot fights on the ground: no darts (every
 * dart is thrown from the air from Foundation on). Kept per fight in a WeakSet, so the bot writes nothing into the game's state.
 * Measured before the pick (the models, 320 games, long calendar): 152 of 160 warned fights were lost by the stall (all the rot
 * ape at Foundation, Careful and the Sociable) → 0; the ape won 30.8 → 30.3% / 31.7 → 31.5%; Act 1 4.35 → 4.40 / 4.25 → 4.28
 * Coils; the fight lab and the tasks test's bots 0 fights changed. Landing only while stuck (back up after a hit) was easier
 * (Act 1 4.03 / 4.05, warnings 160 → 722): not picked.
 */
const grounded = new WeakSet();
export const onGround = (g) => { const c = g.combat; if (c && (c.stall || 0) >= AIR_STALL_WARN) grounded.add(c); return !!c && grounded.has(c); };
/** The smart move before Say something (v0.11.96–v0.11.113). */
function baseAction(g, t = 0) { // eslint-disable-line no-unused-vars
    const c = g.combat, qi = g.james.qi;
    if (fightStyle(g) === 'unarmed') return 'strike';
    const ground = onGround(g); // v0.11.266 (P34-A, W1)
    // v0.11.113 (owner pick DA1, TL): a big blow shown for this round is answered (unless darts from the air already keep it off):
    // the spear when it is formed and on that foe (its hold stops it), else guard (avoids it outright). Lab: smart 81.5 → 81.6%.
    // DB1 (S; Fable's review, mediums 3 and 4): two big blows due, or a heavy flyer (the air doesn't keep it off): guard (0 fights today)
    const bigs = c.enemies.filter((e) => bigBlowDue(c, e) && !e.staggered && !e.atBay);
    const airDart = !ground && airStrike(g, 'dart') && actionOpen(g, 'dart') && qi >= cost(g, 'dart') && !bigs.some((e) => e.flies);
    // v0.11.116 (owner pick WA2): a waiting spear can't answer it; a needle the song pays for can (its stagger stops the blow)
    const ready = (id) => waitLeft(g, id) === 0, first = c.enemies.filter((e) => e.hp > 0)[0];
    if (!airDart && bigs.length) return bigs.length === 1 && first === bigs[0] ? (c.spearFormed && ready('spear') ? 'spear' : songPays(g, 'needle') && ready('needle') ? 'needle' : 'guard') : 'guard';
    // DA1 (HD): on a foe's hungry round James's hits would feed it: guard (before the air, as measured)
    if (c.enemies.some((e) => e.hp > 0 && moodOf(c, e) === 'hungry')) return 'guard';
    // v0.11.112 (owner pick FF1, TD): from Foundation, darts from the air while a foe that doesn't fly stands (it can't reach him that round).
    // AF1, R (Fable's review, medium 1; kept as picked): below T3 darts lose to armour, so a raw-stat bench case (two root-lurkers, dr 1, T1 L6)
    // loses; in the bots' own Foundation+ fights 0 of 3,791 wins turn into losses (275 losses into wins).
    if (!ground && airStrike(g, 'dart') && actionOpen(g, 'dart') && qi >= cost(g, 'dart')) return 'dart';
    const living = c.enemies.filter((e) => e.hp > 0);
    // v0.11.116 (owner pick WA2, SG): the needle whenever the song pays for it and the first foe would still strike this round.
    // Lab (300 games, the same 7,552 states; with the rhythm): smart 83.3 → 83.6%, blade only 79.5 → 77.8%.
    if (songPays(g, 'needle') && ready('needle') && first && !first.staggered && !first.atBay && !(first.flustered > 0)) return 'needle';
    const atk = attackReserve(g); // v0.11.97 (RQ1): the field and the shield only when an attack can still be paid after them
    if (actionOpen(g, 'spikes') && !c.fieldUsed && qi >= 6 && qi >= cost(g, 'spikes') + atk) return 'spikes';
    const formed = c.spearFormed || c.flailFormed || (c.bladeFormed && !fragileKnife(g)); // v0.11.100 (SB1, M): the shield waits for a formed weapon; v0.11.107: the flail too
    if (formed && actionOpen(g, 'qshield') && g.james.hp <= SMART_SHIELD_AT * jamesHpMax(g) && qi >= cost(g, 'qshield') + atk
        && living.some((e) => !e.staggered && !e.atBay)) return 'qshield';
    // v0.11.107 (NK1, FL): two or more foes standing. v0.11.110 (owner pick GD1, FO; Fable's NK1 review, medium 1): an
    // unsung flail is paid for only while no spear or holding blade is already formed (a formed one is free); unreachable
    // in play today (0 of 26,906 bot fights), a test builds the case.
    const freeFormed = c.spearFormed || (c.bladeFormed && !fragileKnife(g));
    if (actionOpen(g, 'flail') && ready('flail') && living.length >= 2 && (c.flailFormed || (!freeFormed && qi >= cost(g, 'flail')))) return 'flail';
    // v0.11.110 (owner pick FB1, BS; Fable's GD1 review, medium 1): a holding blade already out swings free before a spear is paid for (0 bot fights reach it)
    // WB1 (SR; Fable's review, low 10): a holding blade that waits no longer makes the spear's one-time cost a waste
    if (actionOpen(g, 'spear') && ready('spear') && (c.spearFormed || ((!(c.bladeFormed && !fragileKnife(g)) || !ready('blade')) && qi >= cost(g, 'spear')))) return 'spear';
    // v0.11.110 (owner pick GD1, KN): a formed fragile knife's swings left are free, so it swings them out before darts or guard
    if (ready('blade') && (c.bladeFormed || qi >= cost(g, 'blade'))) return 'blade';
    if (c.flailFormed && actionOpen(g, 'flail') && ready('flail')) return 'flail'; // v0.11.107: a sung flail is free on the last foe too
    if (c.spearFormed && ready('spear')) return 'spear'; // v0.11.116 (WA2, CDB): a formed spear is free while the blade waits
    if (!ground && actionOpen(g, 'dart') && qi >= cost(g, 'dart')) return 'dart'; // W1: on the ground, no darts
    return 'guard';
}
