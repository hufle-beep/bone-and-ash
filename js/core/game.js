/**
 * James RPG — game core. Same Qi rules as Rules Engine C (formulas.js is the engine's own file):
 * check = 0.5 × rank, XP cost = 50·k·T·L (k 0.5), Qi Max = 20 + Use check + open primaries + realm bonus,
 * Convergence ×1.25, HP = 20 + 2 × GU check (realm-filled), regen per Cycle (T1 = 30 min) 5% HP, 5% + 0.1 per
 * open collateral Qi. New for a game without a narrator: every check is value ÷ DC (no dice; value + d6 until v0.9.3 / v0.11.45).
 * Pure — no DOM. The UI (main.js) and the tests drive it.
 */
import { actionOpen, actionLabel, fragileKnife, knifeSwings, lineState, FORM_LINES, hasForm, fightStyle, cuRank, HP_HOOK } from './forms.js';
import { gearDmg, gearDr, gearHp, gearOf, SALVE_HEAL, BRACE_WAIT } from './gear.js'; // v0.11.291 (owner pick P59-A): the bone-work pieces' effects
/** v0.11.4: how far along a form line James is (0 = its first form, −1 = none yet). */
const formStep = (g, line) => { const n = lineState(g, line).now; return n ? FORM_LINES[line].forms.findIndex((f) => f.id === n.id) : -1; };
import {
    checkFromTierLevel, skillXpCost, maxHp, qiPoolMax, qiRegenPercent, cycleTimeMinutes,
    realmBonus, realmStepLabel, bodyHpTerm, CONDENSE_SIT_COST, FAIL_XP_FRACTION, realmDr, realmShockHpBonus, dampenMultiplier,
} from './formulas.js';
import { calMinutes, calStart, calEnd, LONG_CAL, BL_SPAN, storyDay, storyDayOf, pinnedStoryDay, DAY_FROM } from './calendar.js'; // v0.11.222 (J2, SV): BL_SPAN, storyDay (blFill) // v0.11.203 (owner pick T1, TS1): the long calendar (test switch)

export const K = 0.5;
export const CONVERGENCE_MULTIPLIER = 1.25;
export const START_MINUTES = 6 * 60 + 40; // Day 1, 06:40
export const SATIETY_PER_HOUR = 3;
/** v0.11.287 (owner pick P55-A, CM-5): the Coil marks. One for each of the 9 arcs (threads.js ARCS) the first time it is finished in
 *  the game (`stats.marks`, its bits in ARCS' order; archive.js sets them; every rewind keeps `stats`). Each mark takes MARK_DRAIN off
 *  Fed's own drain, awake and asleep (a card's extra Fed an hour, FED_EXTRA_PER_HOUR, is not touched): up to −45%. Measured
 *  (`project/research/p55-measure.md`): Fed drained awake Careful −14.2%, the Completionist −11.7%, the Cultivator −11.3%; T1 and T3 within noise. */
export const MARK_DRAIN = 0.05, MARK_COUNT = 9;
/** The Coil marks held (0–9). */
export const marksHeld = (g) => { let k = 0; for (let x = (Number(g?.stats?.marks) || 0) & 511; x; x &= x - 1) k += 1; return k; };
/** v0.11.288 (owner pick P56-A, 2026-11-27: MP + WH-n + LV-15 + UI-p + SV): Insights' power. Each Insight James remembers at a Coil's
 *  start (`coil.known`; coil.js `remember` adds a Coil's finds at its rewind, so a find counts from the next Coil) gives INSIGHT_STEP
 *  to its kind (INSIGHT_KIND); a kind's Insights add up: 'blow' takes it off a foe's blow on James (the fight round and a failed run;
 *  4: −60%; v0.11.292, P60-A: 6, −90%, the most), 'sit' adds it to the Saturation a sit gives (sitGain; 4: +60%; v0.11.292: 6, +90%), 'fed' takes it off Fed's drain (fedPerHour; 3: −45%, with
 *  the marks at most FED_CUT_MAX), 'xp' adds it to James's skill XP (awardXp; 2: +30%; Yuki's bond share is half the raised pool, the review's L1: named in the words). Measured (`project/research/p56-measure.md`):
 *  T1 unchanged (Coil 1 remembers nothing), T3 Careful 4.98 → 4.88, the Sociable 4.99 → 4.82. No save field. */
export const INSIGHT_STEP = 0.15, FED_CUT_MAX = 0.5;
export const INSIGHT_KIND = { lore1: 'blow', bone_sung: 'blow', bl_tracker: 'blow', log_heard: 'blow', lore_realms: 'sit', lore_tree: 'sit', saw_lights: 'sit', grove: 'sit', fungus: 'fed', gills: 'fed', roots: 'fed', told_hearth: 'xp', ship_found: 'xp',
    // v0.11.292 (owner pick P60-A, KM-bs): the 4 Insights with a scene of their own: 2 a sit (Root memory, Drowned rites), 2 a foe's blow (Wyrm lore, Cinder lore)
    root_memory: 'sit', drowned_rites: 'sit', wyrm_lore: 'blow', cinder_lore: 'blow' };
export const INSIGHT_KINDS = ['blow', 'sit', 'fed', 'xp'];
/** How many Insights of a kind James remembers at this Coil's start. */
export const insightsHeld = (g, kind) => { const k = g?.coil?.known; if (!Array.isArray(k)) return 0; let n = 0; for (const f of new Set(k)) if (INSIGHT_KIND[f] === kind) n += 1; return n; };
/** A kind's part (0–0.6), as a fraction. */
export const insightPart = (g, kind) => INSIGHT_STEP * insightsHeld(g, kind);
/** A foe's blow on James after the Insights (in tenths, as the Qi shield's soak). */
export const insightPct = (g, kind) => Math.round(100 * INSIGHT_STEP) * insightsHeld(g, kind); // whole percent (the review's L4: exact, no float drift)
export const insightBlow = (g, dmg) => { const pct = Math.min(90, insightPct(g, 'blow')); // the P60 review's L6: never past −90%, never a heal
    return pct > 0 && dmg > 0 ? Math.round((dmg * (100 - pct)) / 10) / 10 : dmg; };
/** James's HP after a blow; in tenths when the blow Insights made the blow a tenth (the review's L4: 20 − 4.3 − 4.3 is 11.4, not 11.39…). */
export const hpAfterBlow = (g, dmg) => { const v = Math.max(0, g.james.hp - dmg); return insightPct(g, 'blow') > 0 ? Math.round(v * 10) / 10 : v; };
/** Fed's drain cut by the marks and the Insights together, at most FED_CUT_MAX. */
export const fedCut = (g) => Math.min(FED_CUT_MAX, MARK_DRAIN * marksHeld(g) + insightPart(g, 'fed'));
/** Fed's drain an hour awake with the marks and the Insights held (half that asleep). */
export const fedPerHour = (g) => SATIETY_PER_HOUR * (1 - fedCut(g));
/** v0.11.288 (P56-A, UI-p): the Fed bar's hold line when 'fed' Insights are held: the marks' part, the Insights' part, the total. */
export const fedInsightLine = (marks, ins) => {
    const m = Math.round(100 * MARK_DRAIN * marks), i = Math.round(100 * INSIGHT_STEP * ins), all = Math.min(Math.round(100 * FED_CUT_MAX), m + i);
    return `${marks ? `Coil marks: ${marks} of ${MARK_COUNT} (−${m}%), ` : ''}Insights: −${i}%. Fed drains ${all}% slower${m + i > all ? ` (${Math.round(100 * FED_CUT_MAX)}% at most)` : ''}.`;
};
export const HUNGRY_AT = 30;
export const STARVE_HP_PER_HOUR = 1.5; // task mode (v0.10.0, owner pick b): 1.5 HP per starving hour; classic keeps its old rule
export const XP_BANDS = { routine: 0, standard: 30, challenging: 60, major: 120 };
export const SAVE_VERSION = 5; // 2 (v0.9.0): the task queue; 3 (v0.9.2): familiarity, adaptation, Yuki's lane; 4 (v0.9.4): the Coil; 5 (v0.9.6): the Coil's act

const node = (tier = 1, level = 1) => ({ tier, level, xp: 0 });

/**
 * A fresh game: James (40, fresh doctorate), Yuki, an empty hammerspace.
 * closed (v0.9.6, task mode): every primary and collateral starts closed (0/12, 0/66); classic games start open.
 */
/** v0.11.203 (owner pick T1, TS1): the long calendar (calendar.js). v0.11.260 (owner pick P28-A, OC2): every game on it, the `cal`
 *  option gone with the old calendar's code (the load flip's tests build an old save by hand: no `cal`, old minutes). */
export function newGame(seed = Date.now(), { closed = false } = {}) {
    const g = {
        v: SAVE_VERSION,
        seed: seed >>> 0,
        rng: seed >>> 0,
        scene: 'arrival',
        minutes: START_MINUTES,
        regenCarry: 0,
        location: 'Unknown forest',
        james: {
            name: 'James Green',
            gu: node(),
            skills: { 'Convergence Use': node() },
            realm: 0,
            saturation: 0,
            primaries: closed ? 0 : 12,
            collaterals: closed ? 0 : 66,
            colSealed: false,
            extra8: 0,
            extraCollaterals: 0,
            junctions: 0,
            hp: null,
            qi: null,
            satiety: 70,
            dr: 1, // Ouroboros Axiom
            injuries: [],
        },
        yuki: {
            name: 'Yuki',
            form: 'cat',
            realm: 0,
            primaries: closed ? 0 : 12,
            collaterals: closed ? 0 : 66,
            fight: node(),
            qiUse: node(),
            hp: null,
            qi: null,
        },
        inventory: {},
        flags: {},
        rel: {},
        log: [],
        stats: { checks: 0, wins: 0, kills: 0, meals: 0, marks: 0, ends: [], feats: {}, limits: {}, mem: [] }, // v0.11.287 (P55-A, SV): the Coil marks, the endings seen; v0.11.289 (P57-A, FT + LH + MM-k): feats, limits, memories (archive.js)
        combat: null,
        tasks: { queue: [], fam: {}, adapt: {}, yuki: { on: false, progress: 0 } },
    };
    g.cal = LONG_CAL; g.calBl = BL_SPAN; // v0.11.222 (owner pick J2, TS9: SV): the Blackroot's camps, BL_SPAN days a story day
    g.coil = makeCoil(g);
    g.seen = { [g.scene]: 1 }; // v0.11.35 (P1-a): the start scene, first read on Coil 1
    g.read = {}; // v0.11.133 (FP2): the paragraphs read (again.js noteRead); the screen records what it shows
    return g;
}

/* ---------------- the Coil (v0.9.4, step 3c-1) ---------------- */

/** A copy of the state to rewind to: the act's first dawn (a new game), or an old save as it was loaded. */
export function coilSnap(g) {
    const s = JSON.parse(JSON.stringify({ ...g, coil: undefined }));
    delete s.coil;
    s.log = []; s.combat = null; s.lastWin = null;
    if (s.stats?.hist) delete s.stats.hist; // v0.11.285 (G3-A, CH-t): a rewind takes the history from the game, not the snapshot
    if (s.stats) { delete s.stats.feats; delete s.stats.limits; delete s.stats.mem; } // v0.11.289 (P57 review, M2-s): so do the feats, limits and memories (no second copy in the save)
    if (s.tasks) s.tasks.queue = [];
    delete s.read; // v0.11.133 (RF1, L1): a rewind takes the record from the game itself (coil.js), never from the snapshot
    delete s.readStops; // v0.11.228 (RE1, SC): so do the plan's read stops
    delete s.lines; // v0.11.134 (LP2): the line picker's record is per Coil (js/core/lines.js); a rewind starts a new one
    delete s.wg; // v0.11.249 (P19-A, GT1): the gains' week record is per Coil too
    return s;
}
/** What James is at the start of a Coil (the Coil screen compares against it). */
export function coilStart(g) {
    const tl = (n) => [n.tier, n.level];
    return { realm: g.james.realm, gu: tl(g.james.gu), cu: tl(g.james.skills['Convergence Use']), yf: tl(g.yuki.fight), fam: { ...(g.tasks?.fam || {}) } };
}
/** act: 0 the prologue (rewinds to Day 1 dawn), 1 Act 1 (rewinds to Day 8 dawn, v0.9.6). */
export function makeCoil(g, act = 0) {
    const peak = {};
    for (const [who, r] of Object.entries(g.rel || {})) peak[who] = { f: r.f, a: r.a };
    return { act, n: 1, snap: coilSnap(g), start: coilStart(g), peak, why: null, back: null, known: [], skipEnter: false, one: true }; // v0.11.26: one count per save (`one`), no "same days again"
}
/** Act 1 begins (v0.9.6): a new Coil whose rewind point is this moment (Day 8 dawn, the prologue's outcome kept). */
export function startActCoil(g, act = 1) {
    const old = g.coil;
    g.coil = makeCoil(g, act);
    g.coil.wake = g.scene;
    if (old) { g.coil.n = old.n || 1; g.coil.known = [...(old.known || [])]; g.stats[`coils${old.act || 0}`] = old.n; // v0.11.26 (owner 11:12, N1): crossing into Act 1 continues the Coil (one count per save)
        if (old.best) g.coil.best = JSON.parse(JSON.stringify(old.best));
        if (old.mrl != null) g.coil.mrl = old.mrl; if (old.rlc) g.coil.rlc = JSON.parse(JSON.stringify(old.rlc)); if (old.ec) g.coil.ec = JSON.parse(JSON.stringify(old.ec)); // v0.11.250 (P20-A, EC): the echoes shown // v0.11.249 (P19-A RV, C M2): romance's remembered line carries into Act 1
        if (old.free) g.coil.free = old.free; // v0.11.86 (#53): the Coils ended by choice carry into Act 1 // v0.11.16: best-ever relationships carry into Act 1
        // v0.11.160 (owner pick NX2, CS; Opus's L4 of v0.11.159): the Coil that crosses keeps its Day 1 familiarity, so its Coil screen counts
        // the cards and Yuki's practice from the prologue part too (both carry over every Coil). RV1 (SL, Opus's M1): the realm, GU,
        // Convergence Use and Yuki's Fight lines still count from Day 8, the act's rewind point, so they show only what an act rewind takes away
        if (old.start?.fam) g.coil.start = { ...g.coil.start, fam: JSON.parse(JSON.stringify(old.start.fam)) }; }
}
/** Is a state in Act 1? (Act 1 starts on Day 8 06:00, after the tribute's outcome and the epilogue.) */
export const inAct1 = (g) => !!g.flags?.ending && g.scene !== 'epilogue' && g.minutes >= calMinutes(g, 8, 6); // v0.11.203 (T1, TS1): Day 44 in the long calendar

/* ---------------- numbers ---------------- */

export const skillCheck = (n) => checkFromTierLevel(n.tier, n.level);
export const xpToNext = (n) => skillXpCost(K, n.tier, n.level);

/**
 * Realm toughness (v0.8.1, Gábor's option C with the engine DR). The HP limit stays (60 by Immortal Ascension).
 *   HP regen % per Cycle (out of fights) by realm: MV 5, +1 per realm to Soul Embryo 11, NS 15, ST 20, IA 30, Mahayana 50,
 *   Earth Immortal+ 100 (full every Cycle).
 *   DR = Ouroboros 1 + engine realm DR (Immortal Ascension 2, then ×2 a realm … Heavenly Immortal 64). Yuki: realm DR.
 *   In fights, from Immortal Ascension: heal the engine's shock bonus (2, 4, 8 …) every round, James and Yuki.
 *   Realm gap (from Nascent Soul): damage from an enemy below your realm is halved per realm of difference; from
 *   Earth Immortal, anyone two or more realms below does nothing. Enemies are realm 0 unless tagged (power.js).
 */
export const HP_REGEN = [5, 6, 7, 8, 9, 10, 11, 15, 20, 30, 50, 100, 100, 100, 100];
export const hpRegenPct = (realm) => HP_REGEN[Math.max(0, Math.min(HP_REGEN.length - 1, realm || 0))];
export const jamesDr = (g) => (g.james.dr || 0) + realmDr(g.james.realm || 0) + armourDr(g) + gearDr(g); // v0.11.291 (P59-A): the bracket felt, DR +1
export const yukiDr = (g) => realmDr(g.yuki.realm || 0);
/** Damage after the realm gap and DR. */
export function hitDamage(dmg, enemyRealm, realm, dr) {
    let f = 1;
    const gap = (realm || 0) - (enemyRealm || 0);
    if ((realm || 0) >= 7 && gap > 0) f = (realm >= 11 && gap >= 2) ? 0 : 0.5 ** gap;
    return Math.max(0, Math.floor(dmg * f - dr));
}
export function jamesHpMax(g) {
    return maxHp({ body: skillCheck(g.james.gu), realmIndex: g.james.realm }) + gearHp(g); // v0.11.291 (P59-A): the hunters' charm, +3
}
/**
 * The extra meridians (v0.8): Extraordinary 8 (Golden Core → Soul Embryo since v0.11.66, Foundation before; closes at Nascent Soul), their 28 collaterals
 * (after the 8, the same window since v0.11.46; opened in pairs since v0.11.66; closes at Nascent Soul) and 10 junctions (Nascent Soul+). Gábor 2026-11-02: each raises the Qi regen percentage per Cycle — Extraordinary
 * +0.5, collateral +0.1 (engine), junction +0.3 (all 46: +9.8 points). Yuki opens the same ones through the bond.
 * Old saves: all 0.
 */
export const extraMeridians = (g) => ({ extra8: g.james.extra8 || 0, extraCollaterals: g.james.extraCollaterals || 0, junctions: g.james.junctions || 0 });
export function extraRegen(g) {
    const m = extraMeridians(g);
    return Math.round((0.5 * m.extra8 + 0.1 * m.extraCollaterals + 0.3 * m.junctions) * 10) / 10;
}
/** Qi regen % per Cycle: 5 + 0.1 per collateral (66) + the extra meridians. */
export const qiRegenPct = (g, collaterals) => Math.round((qiRegenPercent({ openedCollaterals: collaterals }) + extraRegen(g)) * 10) / 10;
export function jamesQiMax(g) {
    const base = qiPoolMax({ useCheck: skillCheck(g.james.skills['Convergence Use']), openedPrimaries: g.james.primaries, realmBonusValue: realmBonus(g.james.realm) });
    return Math.round(base * CONVERGENCE_MULTIPLIER * 2) / 2;
}
export function yukiHpMax(g) {
    return maxHp({ body: 5, realmIndex: g.yuki.realm });
}
export function yukiQiMax(g) {
    return qiPoolMax({ useCheck: skillCheck(g.yuki.qiUse), openedPrimaries: g.yuki.primaries, realmBonusValue: realmBonus(g.yuki.realm) });
}
export function ensureBars(g) {
    const fix = (o, key, max) => { if (o[key] == null || o[key] > max) o[key] = max; if (o[key] < 0) o[key] = 0; };
    fix(g.james, 'hp', jamesHpMax(g));
    fix(g.james, 'qi', jamesQiMax(g));
    fix(g.yuki, 'hp', yukiHpMax(g));
    fix(g.yuki, 'qi', yukiQiMax(g));
    g.james.satiety = Math.max(0, Math.min(100, g.james.satiety));
    return g;
}
export const realmName = (i) => realmStepLabel(i);

/* ---------------- the save's random numbers ---------------- */

/** v0.11.118 (owner pick YK1, D8): a d8 from the same stream as d6 (Yuki's haul on her job). */
export function d8(g) {
    let x = g.rng || 1;
    x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0;
    g.rng = x;
    return (x % 8) + 1;
}
/** Deterministic d6 from the save's own seed (a reload does not reroll). Since v0.11.45 no check or fight rolls it (no dice
 *  anywhere); the story still uses it for random events (night visitors, the far trail, Yuki's lone hunt…). */
export function d6(g) {
    let x = g.rng || 1;
    x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0;
    g.rng = x;
    return (x % 6) + 1;
}

/* ---------------- skills and XP ---------------- */

export function getSkill(g, name) {
    if (name === 'GU') return g.james.gu;
    return g.james.skills[name] || null;
}
/** The value James rolls with: his skill, or GU when he has no such skill (he is a chosen one). */
export function actingCheck(g, name) {
    const n = getSkill(g, name) || g.james.gu;
    let v = skillCheck(n);
    if (g.james.satiety < HUNGRY_AT) v -= 1;
    if (g.james.satiety <= 0) v -= 1;
    return v;
}
export function actingName(g, name) {
    return getSkill(g, name) ? name : 'GU';
}

/** Every skill (James's, Yuki's) stops at T10 L10; XP past the cap is lost (engine: lost-at-cap). */
export const SKILL_MAX_TIER = 10;
export const atSkillCap = (n) => n.tier >= SKILL_MAX_TIER && n.level >= 10;
/**
 * The Coil bonus (v0.11.0, owner 2026-11-06: picks 1b, per act): in Incremental Mode every earlier Coil of this act
 * makes James and Yuki learn faster: ×(1 + 0.5 × earlier Coils); ×(1 + 0.25 × earlier Coils) since v0.11.29 (RB-1). Since v0.11.15 (B1-b) it multiplies XP only (James's
 * skills, Yuki's Qi Use and fights); time is sped up by use instead (below). Story Mode: ×1.
 */
export const COIL_GROWTH = 0.25; // v0.11.29 (owner pick RB-1): was 0.5
/** v0.11.29: the Coil bonus as text, up to two decimals (×1.25, ×1.5, ×2). */
export const fmtMult = (x) => String(Math.round(x * 100) / 100);
/**
 * v0.11.86 (owner 2026-11-09 01:06, picks C1 + G1 + W1, roadmap #53): a Coil ended by choice ("Bite the tail" on the
 * James tab, "Go round again" at Act 1's end) still counts as a Coil, but adds nothing to the bonus: `coil.free` counts
 * them. A collapse, a beast, a lost tribute and Shen Qiu add as before. A save from before has no `free`: ×as it was.
 * v0.11.106 (owner pick RA1): except at the end of an Act 1 James won (victory, accord, revelation): that bite adds (why 'clear', coil.js `actWon`).
 */
export const coilMult = (g) => 1 + COIL_GROWTH * Math.max(0, (g?.coil?.n || 1) - 1 - (g?.coil?.free || 0));
/** The bonus the next Coil will have, if this one ends now; `chosen`: ended by choice (adds nothing). */
export const coilMultNext = (g, chosen) => 1 + COIL_GROWTH * Math.max(0, (g?.coil?.n || 1) - (g?.coil?.free || 0) - (chosen ? 1 : 0));
/**
 * v0.11.85 (owner 2026-11-09 00:05, pick D: "the game at least twice as hard"): every XP award (James's skills, Yuki's
 * bond share and her fights) is ×0.6, after the Coil bonus. The models: the Completionist's prologue 2.06 → 3.94 Coils,
 * Act 1 2.75 → 5.89; the Coil bonus and familiarity unchanged.
 */
export const XP_RATE = 0.6;
/**
 * v0.11.207 (owner pick SC2, roadmap-time.md S6): the long calendar's pace until the retune (TS7) (v0.11.260, P28-A OC2: every game;
 * the old calendar's ×1 went with its code): a sit's Saturation ÷LONG_SAT_DIV (`sitGain`; ÷LONG_SAT_HIGH from True Core since v0.11.256, P26-A), a meridian channel's hours ×LONG_MER_MULT (story/meridians.js
 * `need`), every XP award ×LONG_XP after the Coil bonus and XP_RATE (`awardXp`, Yuki's fights). Measured (the models, 100 games each, Careful / Sociable / Completionist / Cultivator): the prologue on mean Coil
 * 3.04 / 3.04 / 1.03 / 1.00 (the old calendar 3.10 / 3.10 / 3.33 / 3.08), Act 1 3.29 / 3.34 / 1.03 / 1.00 (old 3.27 / 3.77 / 3.48 / 3.17),
 * the realm at Act 1's end 1 / 1 / 2 / 4 (old 1 / 1 / 1 / 4.45; before SC2 3 / 3 / 4 / 7.95).
 */
export const LONG_SAT_DIV = 4;
export const LONG_MER_MULT = 4;
export const LONG_XP = 0.7;
/** v0.11.256 (owner pick P26-A, RP-1.5; TS7's realm pace): from True Core (realm 3) on, a long-calendar sit's Saturation ÷6 in
 *  place of ÷4 (×1.5 slower; the root and a Long Forest seclusion with it). Measured (the models, long calendar, 100 games): the
 *  Cultivator's realm at Act 1's end Origin Core (5) → Golden Core (4.08); the others (1 / 1 / 2) and every win rate unchanged. */
export const LONG_SAT_FROM = 3;
export const LONG_SAT_HIGH = 6;
/** SC2: the Saturation a sit gives is divided by this; P26-A: LONG_SAT_HIGH from LONG_SAT_FROM on. */
export const satDiv = (g) => ((g.james?.realm || 0) >= LONG_SAT_FROM ? LONG_SAT_HIGH : LONG_SAT_DIV);
/** SC2: a meridian channel's hours are multiplied by this. */
export const merMult = () => LONG_MER_MULT;
/** SC2: every XP award is multiplied by this. */
export const xpPace = () => LONG_XP;
/** v0.11.207 (owner pick RV1, L1): an award's pool, rounded down with a hair added first, so 150 × 0.6 × 0.7 (62.999…) pays 63, not 62. */
export const xpFloor = (g, x) => Math.floor(x + 1e-9);
/**
 * Speed by use (v0.11.15, B1-b, owner 19:12, Selene's familiarity): each activity speeds up with its own use, kept across
 * Coils: speed = 1 + 9 × (uses ÷ N), up to ×10. Cards N 18 (tasks.js, the familiarity count), the sit N 30, meridian
 * work N 30 (a sitting), the breakthrough N 6. Uses of the sit, meridian work and the breakthrough live in
 * `g.tasks.use['act:sit' | 'act:mer' | 'act:bt']`. Incremental Mode only.
 */
export const USE_N = { card: 18, sit: 30, mer: 30, bt: 6 };
export const USE_CAP = 10;
export const useSpeed = (uses, n) => Math.min(USE_CAP, 1 + ((USE_CAP - 1) * (uses || 0)) / n);
const ACT_KEY = { sit: 'act:sit', mer: 'act:mer', bt: 'act:bt' };
export const actUses = (g, k) => g?.tasks?.use?.[ACT_KEY[k]] || 0;
export const actSpeed = (g, k) => useSpeed(actUses(g, k), USE_N[k]);
export function actUse(g, k) {
    if (!g.tasks || typeof g.tasks !== 'object') g.tasks = {};
    if (!g.tasks.use || typeof g.tasks.use !== 'object') g.tasks.use = {};
    g.tasks.use[ACT_KEY[k]] = actUses(g, k) + 1;
}
function addXp(n, amount) {
    const ups = [];
    if (n.tier > SKILL_MAX_TIER) { n.tier = SKILL_MAX_TIER; n.level = 10; }
    if (atSkillCap(n)) { n.xp = 0; return ups; }
    n.xp += amount;
    for (;;) {
        if (atSkillCap(n)) { n.xp = 0; break; }
        const need = xpToNext(n);
        if (n.xp < need) break;
        n.xp -= need;
        if (n.level < 10) n.level += 1;
        else { n.tier += 1; n.level = 1; }
        ups.push(`T${n.tier} L${n.level}`);
    }
    return ups;
}

/** v0.11.283 (owner pick P51-A, CP-1): a skill at T10 L10 says "(cap)" once a day, then nothing (before: on every result, 2–3 lines
 *  a result; the owner's v0.11.164 save, about 150 results on Days 18–21). A world flag `cap:<line>` holds the day it was said
 *  (reset with the Coil). The tests switch it off to read the old lines. */
export const CAP_ONCE = { on: true };
export function capLine(g, line) {
    if (!CAP_ONCE.on) return [line];
    const day = clockParts(g.minutes).day, k = `cap:${line.replace(/ at T10 L10 \(cap\)$/, '')}`;
    if (g.flags[k] === day) return [];
    g.flags[k] = day;
    return [line];
}
/**
 * Standard award, as in the engine: pool = band × the skill's tier, split equally between the skill and GU;
 * Yuki (bonded) gets a share of the same size to her Qi Use. A failed attempt pays 25%.
 */
export function awardXp(g, skillName, band = 'standard', { fail = false, factor = 1, poolTier = null } = {}) {
    const name = actingName(g, skillName);
    const n = getSkill(g, name);
    let pool = (XP_BANDS[band] ?? 30) * (poolTier ?? n.tier); // poolTier: v0.11.89, the unarmed brawl (awardFightXp)
    if (fail) pool = Math.floor(pool * FAIL_XP_FRACTION);
    if (factor !== 1) pool = Math.floor(pool * factor); // a partial result on a task card (v0.9.2)
    pool = xpFloor(g, pool * ((100 + insightPct(g, 'xp')) / 100) * coilMult(g) * XP_RATE * xpPace(g)); // v0.11.288 (P56-A): the 'xp' Insights // the Coil bonus (v0.11.0), the XP rate (v0.11.85), the long calendar's pace (v0.11.207, SC2)
    if (!pool) return [];
    const out = [];
    const heads = name === 'GU' ? 1 : 2;
    const share = Math.floor(pool / heads);
    const up1 = addXp(n, share);
    if (atSkillCap(n) && !up1.length) out.push(...capLine(g, `${name} at T10 L10 (cap)`)); else out.push(`${name} +${share} XP${up1.length ? ` → ${up1.at(-1)}` : ''}`);
    if (name !== 'GU') {
        const up2 = addXp(g.james.gu, share);
        if (atSkillCap(g.james.gu) && !up2.length) out.push(...capLine(g, 'GU at T10 L10 (cap)')); else out.push(`GU +${share} XP${up2.length ? ` → ${up2.at(-1)}` : ''}`);
    }
    const yShare = Math.floor(pool / 2);
    const up3 = addXp(g.yuki.qiUse, yShare);
    if (atSkillCap(g.yuki.qiUse) && !up3.length) out.push(...capLine(g, 'Yuki (bond) Qi Use at T10 L10 (cap)')); else out.push(`Yuki (bond) Qi Use +${yShare}${up3.length ? ` → ${up3.at(-1)}` : ''}`);
    ensureBars(g);
    return out;
}
/** v0.11.89 (owner pick X1): a won fight's XP. The pool sized on CU's tier like every fight; an unarmed fight (Bao's brawl)
 *  gives all of it to GU (no CU half), so a brawl pays the same total as any small fight. */
export function awardFightXp(g, style, band = 'standard') {
    if (style !== 'unarmed') return awardXp(g, 'Convergence Use', band);
    return awardXp(g, 'GU', band, { poolTier: getSkill(g, actingName(g, 'Convergence Use')).tier });
}
/**
 * v0.11.118 (owner pick YK1, CG): Yuki's Fight never passes James's GU. While it is at his GU or above it learns nothing
 * (from her hauls, fights and story beats alike); an award that would carry her past it stops at his rank (LX1: a tenth of the rest goes to his GU, `yukiShareToJames`).
 * FE: in a fight she strikes and dodges with the lower of the two (`yukiFightSkill`), so a save from before YK1 with her
 * already above him fights at his level at once; the saved number is not changed.
 */
const rankOf = (n) => 10 * ((n?.tier || 1) - 1) + (n?.level || 1);
export const yukiHeld = (g) => rankOf(g.yuki.fight) >= rankOf(g.james.gu);
export const yukiAbove = (g) => rankOf(g.yuki.fight) > rankOf(g.james.gu); // a save from before YK1 (also a Coil snapshot: coil.js, SN)
export const yukiFightSkill = (g) => (yukiAbove(g) ? g.james.gu : g.yuki.fight);
export const YUKI_HELD_TEXT = { // Fable's texts (owner 2026-11-10 20:23, the MAINs)
    held: 'Yuki Fight held at James\'s GU (T{t} L{l})',
    reach: 'Yuki Fight +{xp} → T{t} L{l}, level with James\'s GU (held)',
    tab: 'level with James\'s GU: she waits for him to catch up',
    above: 'above James\'s GU: in a fight she uses his, T{t} L{l}',
    share: 'from what Yuki couldn\'t keep', // LX1: the tail of his share's line (GU +{xp} XP[ → T L], {share})
    // v0.11.130 (owner pick YB1, HL; Fable's MAINs): when his share raises his GU in the same award, "held at James's GU" named a rank he had just passed
    heldPast: 'Yuki Fight held at T{t} L{l}, where James\'s GU stood',
    reachPast: 'Yuki Fight +{xp} → T{t} L{l}, where James\'s GU stood (held)',
};
/** The Yuki tab's note on her Fight (YK1): level with his GU, above it (a save from before YK1), or nothing (both at T1 L1). */
export const yukiHeldNote = (g) => {
    const y = rankOf(g.yuki.fight), j = rankOf(g.james.gu);
    if (y === 1 && j === 1) return ''; // TN (the review's low 8): not on a new game, where both start at T1 L1
    return y > j ? YUKI_HELD_TEXT.above.replace('{t}', g.james.gu.tier).replace('{l}', g.james.gu.level) : y === j ? YUKI_HELD_TEXT.tab : '';
};
/** The XP that takes skill `n` from where it is to `rank` exactly (0 when it is there or above). */
const xpToRank = (n, rank) => {
    const c = { tier: n.tier, level: n.level, xp: n.xp || 0 };
    let k = 0;
    while (rankOf(c) < rank) { k += xpToNext(c) - c.xp; c.xp = 0; if (c.level < 10) c.level += 1; else { c.tier += 1; c.level = 1; } }
    return k;
};
/**
 * v0.11.120 (owner pick LX1): a tenth of the Fight XP she can't keep (held, or past his rank) goes to James's GU. The
 * models: Act 1 mean Coil Careful 4.07 → 3.90, Completionist 3.68 → 3.45 (all of it would be 2.88 / 2.57).
 */
export const YUKI_LOST_SHARE = 0.1;
function yukiShareToJames(g, lost) {
    const xp = Math.floor(lost * YUKI_LOST_SHARE);
    if (xp <= 0 || atSkillCap(g.james.gu)) return []; // at T10 L10 nothing to give (the old "(cap)" line isn't shown)
    const ups = addXp(g.james.gu, xp);
    ensureBars(g);
    return [`GU +${xp} XP${ups.length ? ` → ${ups.at(-1)}` : ''}, ${YUKI_HELD_TEXT.share}`];
}
export function awardYukiFightXp(g, band = 'standard') {
    const y = g.yuki.fight, gu = g.james.gu;
    const pool = xpFloor(g, (XP_BANDS[band] ?? 30) * Math.min(y.tier, gu.tier) * coilMult(g) * XP_RATE * xpPace(g)); // v0.11.85: the XP rate; v0.11.207 (SC2): the long calendar's pace; LX1 review (AP): an old save above him sized on his tier (under him hers is never higher)
    const r0 = rankOf(gu); // YB1 (HL): his rank before his share
    if (yukiHeld(g)) { // at T10 L10 too (CP); LX1: his share
        const t = gu.tier, l = gu.level, share = yukiShareToJames(g, pool);
        const past = rankOf(g.james.gu) > r0 && rankOf(y) === r0; // RB2 (HA; Fable's review, medium 1): above him (a save from before YK1) the held line stays
        return [YUKI_HELD_TEXT[past ? 'heldPast' : 'held'].replace('{t}', t).replace('{l}', l), ...share];
    }
    const room = xpToRank(y, rankOf(gu));
    if (pool >= room) { // CG: it stops at his rank; RX (the review's low 6): the line shows the XP she kept, not the whole pool
        const t = gu.tier, l = gu.level; // LX1: her line names the rank she reached, before his share can raise it
        y.tier = t; y.level = l; y.xp = 0;
        const share = yukiShareToJames(g, pool - room);
        return [YUKI_HELD_TEXT[rankOf(g.james.gu) > r0 ? 'reachPast' : 'reach'].replace('{xp}', room).replace('{t}', t).replace('{l}', l), ...share]; // YB1 (HL)
    }
    const ups = addXp(y, pool);
    return [`Yuki Fight +${pool}${ups.length ? ` → ${ups.at(-1)}` : ''}`];
}

/* No dice (v0.9.3; the only rules since v0.11.45, E step 2, when the dice code went): check ÷ DC decides; DCs move down by
 * NO_DICE_DC_SHIFT (the d6 averaged 3.5). The "no-dice" names (noDiceDc, NO_DICE_TUNE, noDiceUp…) are kept from that time. */
export const NO_DICE_DC_SHIFT = 2;
let noDiceTune = {};
/** The story layer hands over its per-fight no-dice tuning (js/story/nodice_tune.js). */
export const setNoDiceTune = (t) => { noDiceTune = t || {}; };
export const noDiceDc = (dc) => Math.max(0.5, Math.round((dc - NO_DICE_DC_SHIFT) * 10) / 10);
/** v0.11.110 (owner pick GD1, CV): the value a check uses (hunger counted), to one decimal; the fight's cards show this same value. */
export const checkValue = (g, skillName, bonus = 0) => Math.round((actingCheck(g, skillName) + bonus) * 10) / 10;

/** How a check reads in the log: "GU 1 / DC 2". */
export const checkText = (r) => `${r.skill} ${r.value} / DC ${r.dc}`;

/**
 * A check: the acting value (plus any bonus) ÷ the DC moved down by NO_DICE_DC_SHIFT; 1 or more succeeds, 2 or more is a double.
 * @returns {{ skill, value, dc, ratio, success, crit }}
 */
export function rollCheck(g, skillName, dc, bonus = 0) {
    const value = checkValue(g, skillName, bonus);
    const d = noDiceDc(dc);
    const ratio = value / d;
    g.stats.checks += 1;
    const success = ratio >= 1;
    if (success) g.stats.wins += 1;
    return { skill: actingName(g, skillName), value, dc: d, ratio, success, crit: ratio >= 2 };
}

/* ---------------- time ---------------- */

export function clockParts(minutes) {
    const day = Math.floor(minutes / 1440) + 1;
    const m = ((minutes % 1440) + 1440) % 1440;
    return { day, hh: Math.floor(m / 60), mm: m % 60 };
}
export function clockLabelG(g, minutes = g.minutes) {
    return g.flags?.lf_active ? 'The Long Forest' : clockLabel(minutes);
}
export function clockLabel(minutes) {
    const p = clockParts(minutes);
    return `Day ${p.day}, ${String(p.hh).padStart(2, '0')}:${String(p.mm).padStart(2, '0')}`;
}

/** Time passes: hunger, then regen per Cycle (T1 30 min) — HP 5%, Qi 5% + 0.1 per open collateral. */
/* v0.11.18 (owner pick B): once-a-day things come back after sleep, not at midnight (Incremental Mode).
 * g.wake.n counts waking days: +1 for each night slept (sleepUntil to a new morning, a scene that moves the clock past
 * a morning by itself, a span of a day or more). Old saves start at their calendar day.
 * v0.11.91 (owner 2026-11-09 09:05, pick B, push 1): no Push through the night and no Exhaustion any more; an old save's
 * `wake.ex` and `wake.push` are dropped when it is read (nothing reads them). */
const X4 = (m) => Math.floor((m - NIGHT_TO * 60) / 1440) + 1; // v0.11.263 (P31-A, K2): the waking day turns at NIGHT_TO (05:00; was 04:00, 240)
export function wakeState(g) {
    const d = clockParts(g.minutes).day;
    if (!g.wake) g.wake = { n: d, lastX: X4(g.minutes), slept: d };
    if ('ex' in g.wake || 'push' in g.wake) { delete g.wake.ex; delete g.wake.push; } // v0.11.91: an old save's Exhaustion and push, gone
    const x = X4(g.minutes);
    if (x > g.wake.lastX) { g.wake.n += x - g.wake.lastX; g.wake.slept = d; } // the clock passed a morning by itself: slept
    g.wake.lastX = x;
    return g.wake;
}
export const wakeDay = (g) => wakeState(g).n;
/** v0.11.109 (owner pick FL1, W): from Foundation James and Yuki fly; a walk to another place takes its time ÷ (1 + realm),
 *  at least FLY_MIN minutes (never longer than walking). The numbers before the pick (200 games each, a scratch copy):
 *  Act 1 travel at Foundation+ −51% (Careful 1,448 → 704 min a game, Completionist 1,958 → 972); Act 1 Coils Careful
 *  3.67 → 3.56, Completionist 3.50 → 3.48; the full check 0 drifted. Work cards keep their own times (their walks are work). */
export const FLY_FROM_REALM = 1, FLY_MIN = 5;
export const canFly = (g) => (g.james?.realm || 0) >= FLY_FROM_REALM;
/** v0.11.112 (owner pick FF1, TD): from Foundation, in an armed fight, a round James throws darts or the Qi blast he does it
 *  from the air: that round foes that don't fly (`flies` on the enemy) get no attack on him. Not in a spar or a brawl. */
export const AIR_STRIKE_ACTIONS = new Set(['dart', 'blast']);
export const AIR_TEXT = { reach: "{foe} can't reach you up there.", hold: "Done from the air: foes that don't fly can't reach you this round, so they get no attack on you.", tag: 'from the air' }; // Fable's (rule 10)
/** v0.11.121 (owner pick AS1, EL6 + W): the air stalemate. A round thrown from the air in which nobody takes damage (no foe,
 *  not James) while every foe standing can't fly is a stuck round; at AIR_STALL_WARN in a row the log warns, at AIR_STALL_END
 *  in a row the fight is lost (as at the round cap). Any damage starts the count again. Measured before the pick (a scratch
 *  copy; the fight lab, 300 games, the same states; the models, 500 games): the rot ape's and the mire serpent's 30-round
 *  losses (46 and 59, every one from the air) end in round 6; ape 81.1 → 79.0%, serpent 67.8 → 61.1%, elder 95.8 → 93.8%;
 *  Act 1 Coils Careful 3.90 → 3.92, Completionist 3.45 → 3.48. */
export const AIR_STALL_WARN = 3, AIR_STALL_END = 6;
export const AIR_STALL_TEXT = { // Fable's (rule 10; the MAINs; RV1 PT: no weapon named, nothing that can be false, people never "it")
    warn: "Three rounds from the air, and nothing you send down has hurt {foe}. {foe} can't reach you either. *We could do this all day,* Yuki says. *We shouldn't.*",
    end: 'Six rounds from the air, and none of them hurt {foe}. It still stands below. Finishing this means coming down, and it has had time to get ready.',
    warnPerson: 'Three rounds from the air, and nothing you send down has hurt {foe}. {foe} cannot reach you, and waits below with the patience of someone owed an apology.',
    endPerson: 'Six rounds from the air, and none of them hurt {foe}. {foe} still stands below, unhurried. To finish this you have to come down, and they are ready for you.',
};
/** RV1 (PT): the line for this fight: people's wording in a people fight (PEOPLE_FIGHTS). */
export const airStallLine = (c, kind, name) => foeFillAll(AIR_STALL_TEXT[PEOPLE_FIGHTS.has(c.id) ? `${kind}Person` : kind], name);
/** Every {foe} in a line; "The …" lower-cased only mid-sentence (RV1, TG: a later {foe} can start a sentence). */
export const foeFillAll = (t, name) => t.replace(/\{foe\}/g, (m, at) => (/^The /.test(name) && !/(^|[.!?*]\s*)$/.test(t.slice(0, at)) ? `t${name.slice(1)}` : name));
/** v0.11.112 (owner pick AG1, G1): fights from the air only from Act 1 on (a Sitter at Foundation in the prologue won its tribute
 *  from the air: whole game on Coil 1 16 → 52.7%); walks and crossings fly from Foundation everywhere. */
export const airFights = (g) => canFly(g) && inAct1(g);
/** Would this action be done from the air now (for the card and the smart rule): Foundation+, armed, a foe that doesn't fly standing. */
export const airStrike = (g, actionId) => !!(g.combat && airFights(g) && !g.combat.style && AIR_STRIKE_ACTIONS.has(actionId) && g.combat.enemies.some((e) => e.hp > 0 && !e.flies));
export const flightMinutes = (g, m) => (canFly(g) ? Math.min(m, Math.max(FLY_MIN, Math.round(m / (1 + g.james.realm)))) : m);
/** v0.11.197 (owner pick C1; the owner 2026-11-16 12:28): a marked walk with Mei Lin or Ya along (`mei_party`, `ya_party`) is flown
 *  only when they can come too: James carries Mei Lin, and Ya rides Yuki's great form (open from Core Formation; Yuki takes it for
 *  the trip) or, while Yuki is in her human form, is carried by her. Each woman needs friendship and affection both at CARRY_F /
 *  CARRY_A or more. Otherwise the whole party walks at walking time. Measured before the pick (a scratch copy of the models test,
 *  200 games each, the Sitter 100): Act 1 company walks carried Careful, Completionist, Sociable 0% (they never reach realm 2),
 *  Random 30%, Cultivator 82%, Sitter 79%; minutes added a game +296 / +361 / +301 / +243 / +58 / +120; Coils and clears unchanged.
 *  null when nobody is along; else { carried, why: 'yuki' | 'mei' | 'ya' (on foot), ya: 'great' | 'human' (carried) }. */
export const CARRY_F = 30, CARRY_A = 30;
export function partyCarry(g) {
    const mei = !!g.flags?.mei_party, ya = !!g.flags?.ya_party;
    if (!mei && !ya) return null;
    if (ya && !yukiForms(g).includes('tiger')) return { carried: false, why: 'yuki' };
    const ready = (who) => { const r = g.rel?.[who] || { f: 0, a: 0 }; return r.f >= CARRY_F && r.a >= CARRY_A; };
    if (mei && !ready('Mei Lin')) return { carried: false, why: 'mei' };
    if (ya && !ready('Ya')) return { carried: false, why: 'ya' };
    return { carried: true, ya: ya ? (yukiForm(g) === 'human' ? 'human' : 'great') : null };
}

export function advance(g, minutes, { resting = false } = {}) {
    const m = Math.max(0, Math.round(minutes));
    if (!m) return [];
    doorEnds(g, m);
    const notes = [];
    const w = wakeState(g);
    if (m >= 1440) { w.n += Math.floor(m / 1440); w.slept = clockParts(g.minutes + m).day; } // a span of a day or more has its nights in it
    w.lastX = X4(g.minutes + m); // a morning passed awake: no new day
    g.minutes += m;
    spoilFresh(g); // v0.11.209 (TF1, S): long calendar only; RV1 (M1): its line waits for the action's end (takeSpoilNotes)
    const fed0 = Math.max(0, g.james.satiety);
    const ph = fedPerHour(g); // v0.11.287 (P55-A, CM-5)
    g.james.satiety -= (ph * m) / 60;
    if (g.james.satiety <= 0) {
        // task mode (v0.10.0): STARVE_HP_PER_HOUR per starving hour, the minutes carried over
        g.james.satiety = 0;
        g.starveCarry = (g.starveCarry || 0) + Math.max(0, m - (fed0 * 60) / ph);
        const loss = Math.floor((g.starveCarry * STARVE_HP_PER_HOUR) / 60);
        g.starveCarry -= (loss * 60) / STARVE_HP_PER_HOUR;
        if (loss > 0) { g.james.hp -= loss; notes.push(`Starving: −${loss} HP`); }
    } else g.starveCarry = 0;
    regenFor(g, m, resting);
    ensureBars(g);
    return notes;
}
/** HP and Qi back for `m` minutes (James and Yuki), by Cycles; ×2 when resting; none at Fed 0. v0.11.143 (owner pick NF1):
 *  shared by `advance` and the asleep wait before a night encounter (`nightTo`). */
function regenFor(g, m, resting) {
    const cycle = cycleTimeMinutes(Math.max(g.james.gu.tier, g.james.skills['Convergence Use'].tier));
    g.regenCarry += m * (resting ? 2 : 1);
    const ticks = Math.floor(g.regenCarry / cycle);
    g.regenCarry -= ticks * cycle;
    if (ticks > 0 && g.james.satiety > 0) {
        const qiPct = qiRegenPct(g, g.james.collaterals);
        g.james.hp = Math.min(jamesHpMax(g), g.james.hp + (jamesHpMax(g) * hpRegenPct(g.james.realm) * ticks) / 100);
        g.james.qi = Math.min(jamesQiMax(g), g.james.qi + (jamesQiMax(g) * qiPct * ticks) / 100);
        g.yuki.hp = Math.min(yukiHpMax(g), g.yuki.hp + (yukiHpMax(g) * hpRegenPct(g.yuki.realm) * ticks) / 100);
        g.yuki.qi = Math.min(yukiQiMax(g), g.yuki.qi + (yukiQiMax(g) * qiRegenPct(g, g.yuki.collaterals) * ticks) / 100);
    }
}

/*
 * v0.11.37 (owner 14:17 / 14:27, picks D-a + E-a): the waking day has an end (Incremental Mode). From 00:00 to 03:59 the
 * hour tests read 24–27 (the evening before, `dayHour`), so day cards don't come back at midnight. From the day's end the
 * task screens and resting places offer only the night (tasks.js, meditate.js), and a card that would end past it doesn't
 * start. v0.11.91 (owner 2026-11-09 09:05, pick B, push 1): the day ends at 00:00 (it was 02:00), and Push through the
 * night is gone, so the night is always for sleep; the night encounters come at 01:00 (01:20 the jackals) and end by 02:00.
 * v0.11.263 (owner pick P31-A, K2): the night runs to 05:00 (calendar.js `DAY_FROM`, the one clock; it was 04:00), so 04:00–04:59 reads 28
 * (the evening before) and the daily marks turn with the story and text day.
 */
export const DAY_END_HOUR = 0, NIGHT_TO = DAY_FROM;
/** The night hours belong to the day before. */
export const dayHour = (g) => { const hh = clockParts(g.minutes).hh; return hh < NIGHT_TO ? hh + 24 : hh; };
/** The minute this waking day ends (the next 00:00). */
export function dayEnd(g) {
    const p = clockParts(g.minutes), d0 = (p.day - 1) * 1440 + DAY_END_HOUR * 60;
    return p.hh < NIGHT_TO ? d0 : d0 + 1440;
}
export const nightLock = (g) => g.minutes >= dayEnd(g);
/** Would `minutes` of work from now run past the day's end? */
export const endsLate = (g, minutes) => g.minutes + Math.max(0, minutes || 0) > dayEnd(g);

/** v0.11.91 (owner 2026-11-09 09:16, with pick B's push 1): no bed before 21:00 anywhere: an earlier bed first spends the
 *  evening by the fire until 21:00 (time passes, resting). Dinner and night scenes before the bed are untouched. */
export const BED_FROM_HOUR = 21;
/** v0.11.141 (owner pick RW1, M1b): the scenes behind a door card (story.js, `g.tasks.door`) end with the day: when the clock passes
 *  19:00 or midnight, or at any sleep or night; a task screen, its menus or a meta screen end them too (story.js go). */
export function doorEnds(g, m = 0) {
    if (!g?.tasks?.door) return;
    const d = g.minutes % 1440;
    if (m === null || (d < 19 * 60 && d + m >= 19 * 60) || d + m >= 1440) delete g.tasks.door;
}
export function eveningTo(g, h = BED_FROM_HOUR) {
    doorEnds(g, null);
    const dh = dayHour(g);
    if (dh >= 6 && dh < h) { const p = clockParts(g.minutes); advance(g, (p.day - 1) * 1440 + h * 60 - g.minutes, { resting: true }); }
}
/** v0.11.91: a night encounter comes after the bed (from 21:00), at `at` minutes past the coming midnight (01:00; the jackals
 *  01:20), never back; the wait is asleep (Fed at the sleeping rate), so the fight is over before 02:00. v0.11.143 (owner pick
 *  NF1): the hours asleep give HP and Qi back at the resting rate, as any rest does (before, nothing came back until the
 *  morning, so a day of cultivating met the night's attack on the Qi its sits had left); RN1 (FP): if Fed runs out on the
 *  way, only the share of the span he was still fed for (no all-or-nothing at the last Fed point). */
export function nightTo(g, at = 60) {
    doorEnds(g, null);
    const b0 = { hp: g.james.hp, qi: g.james.qi }, m0 = g.minutes; // v0.11.151 (RV1, EV): the line counts from the bed tap
    eveningTo(g);
    const fire = g.minutes > m0; // an evening by the fire to 21:00 came first
    const p = clockParts(g.minutes), n0 = (p.hh < 6 ? p.day - 1 : p.day) * 1440; // before 06:00 it is still this night
    const t = Math.max(g.minutes, n0 + at), span = t - g.minutes;
    wakeState(g); g.minutes = t; g.wake.lastX = X4(t);
    const drop = (fedPerHour(g) * span) / 60 / 2, fed0 = g.james.satiety;
    const fedShare = fed0 <= 0 ? 0 : drop > 0 ? Math.min(1, fed0 / drop) : 1; // v0.11.143 (RN1, FP): only the hours he was still fed for
    if (span > 0 && fedShare > 0) { regenFor(g, Math.round(span * fedShare), true); ensureBars(g); } // v0.11.143 (NF1)
    g.james.satiety = Math.max(0, fed0 - drop);
    spoilFresh(g); // v0.11.209 (TF1, S): what turned overnight (RV1: its line with the action's)
    return sleptLine(t, b0, { hp: g.james.hp, qi: g.james.qi }, fire);
}
/** v0.11.151 (owner pick WD1, LN; Fable's L4 of v0.11.143): the night scene says what the hours asleep gave back, James's
 *  bars only (Yuki's are not in it), each part only from 1 point; nothing came back, no line. Returns 0 or 1 lines.
 *  RV1 (Fable's review): EV from the bed tap, so an evening by the fire to 21:00 (`fire`) is counted and named; BR the gain
 *  is the shown value after less the shown value before (each bar shows one decimal), so it never differs from the bars. */
export function sleptLine(t, before, after, fire = false) {
    const r1 = (x) => Math.round(x * 10) / 10, p = clockParts(t);
    const d = (k) => r1(r1(after[k]) - r1(before[k]));
    const dHp = d('hp'), dQi = d('qi');
    const parts = [dHp >= 1 ? `+${dHp} HP` : '', dQi >= 1 ? `+${dQi} Qi` : ''].filter(Boolean);
    const at = `${String(p.hh).padStart(2, '0')}:${String(p.mm).padStart(2, '0')}`;
    return parts.length ? [`${fire ? `By the fire to ${String(BED_FROM_HOUR).padStart(2, '0')}:00, then asleep until ${at}` : `Slept until ${at}`}: ${parts.join(', ')}.`] : [];
}
/** A full night (or long rest): bars to Max, clock to the given hour of the next morning (v0.11.91: never a bed before 21:00;
 *  `bed: false` for a rest that isn't a bed, the Long Forest's seclusion, owner pick S1). */
export function sleepUntil(g, hour = 6, { bed = true } = {}) {
    doorEnds(g, null);
    if (bed) eveningTo(g);
    delete g.flags.night_fight; // v0.11.92: any full night clears a night fight's mark
    const p = clockParts(g.minutes);
    let target = (p.day - 1) * 1440 + hour * 60;
    if (target <= g.minutes) target += 1440;
    const span = target - g.minutes;
    wakeState(g);
    g.minutes = target;
    { const w = g.wake, d = clockParts(target).day; if (d > w.slept) { w.n += 1; w.slept = d; } w.lastX = X4(target); }
    g.james.satiety = Math.max(0, g.james.satiety - (fedPerHour(g) * span) / 60 / 2);
    spoilFresh(g); // RV1 (H1): what turned overnight goes with the night (its line with the action's), not at the first meal
    g.james.hp = jamesHpMax(g);
    g.james.qi = jamesQiMax(g);
    g.yuki.hp = yukiHpMax(g);
    g.yuki.qi = yukiQiMax(g);
    ensureBars(g);
    return span;
}

/**
 * v0.11.92 (owner 2026-11-09 10:17, pick O1, B push 2; 10:42 X1): a night fight costs sleep. A fight after bed (`enc.night`:
 * the jackals, the forest nights' crows, rats and thornback, the Blackroot's camp nights, Ashfall's arson, the fallout's barley
 * wolves) marks `g.flags.night_fight` when it starts (`'run'` for the jackals' escape without a fight, F). The next morning only half of what is missing comes back, HP and Qi, James's
 * and Yuki's (W1 + Q); without the mark a night fills every bar as before. Any full night (`sleepUntil`) clears the mark,
 * and a rewind resets it with the other world flags.
 */
export const NIGHT_FIGHT_HEAL = 0.5;
const halfBack = (v0, max) => { const v = Number.isFinite(v0) ? Math.max(0, v0) : 0; return Math.min(max, Math.ceil(v + (max - v) * NIGHT_FIGHT_HEAL)); };
/** A night after a night fight: sleep to `hour`, then half the missing HP and Qi back. Returns the result line. */
export function shortNight(g, hour = 6) {
    const before = { hp: g.james.hp, qi: g.james.qi, yhp: g.yuki.hp, yqi: g.yuki.qi }, what = g.flags.night_fight === 'run' ? 'run' : 'fight';
    sleepUntil(g, hour);
    const hm = jamesHpMax(g), qm = jamesQiMax(g);
    g.james.hp = halfBack(before.hp, hm);
    g.james.qi = halfBack(before.qi, qm);
    g.yuki.hp = halfBack(before.yhp, yukiHpMax(g));
    g.yuki.qi = halfBack(before.yqi, yukiQiMax(g));
    ensureBars(g);
    // no numbers: the choice's own minutes still pass after this line (a regen tick may land; the bars show it)
    return `Slept until ${String(hour).padStart(2, '0')}:00, what was left of the night after the ${what}: HP and Qi only half back.`;
}
/** The morning after a camp night: a short night after a night fight, a full one otherwise. Returns the result line. */
export function nightRest(g, hour = 6) {
    if (g.flags.night_fight) return shortNight(g, hour);
    sleepUntil(g, hour);
    return `Slept until ${String(hour).padStart(2, '0')}:00. HP and Qi full.`;
}

/* ---------------- Qi ---------------- */

export function spendQi(g, amount) {
    if (g.james.qi < amount) return false;
    g.james.qi = Math.round((g.james.qi - amount) * 1000) / 1000;
    return true;
}

/**
 * Timed cultivation (v0.11.2, Incremental Mode): Saturation is earned by hours. A realm takes SAT_HOURS(realm) hours of
 * sitting at ×1 (Mortal Vessel 10, ×1.5 each realm since v0.11.66, owner pick S1; ×2 before). Story Mode kept the engine's Qi-based gain.
 */
export const SAT_HOURS = (realm) => 10 * 1.5 ** (realm || 0);
export const SIT_MINUTES_INC = 60;
/** v0.11.15: a sit's length: an hour ÷ its speed by use (at least a minute). */
export const sitMinutes = (g) => Math.max(1, Math.round(SIT_MINUTES_INC / actSpeed(g, 'sit')));
/** Saturation % from `sits` sits (one hour each in Incremental Mode; the hollow and the grove count as two). */
/** v0.11.207 (owner pick FL1, found in SC2's build): on the long calendar a sit below the top realm gives at least 0.1% (÷4 rounds to 0 from realm 10). */
export const LONG_SIT_MIN = 0.1;
export const sitGain = (g, sits = 1) => { // v0.11.15: no Coil bonus; v0.11.207 (SC2): ÷4 on the long calendar, FL1: at least 0.1% a sit there below the top
    const v = Math.round(((sits * (100 + insightPct(g, 'sit'))) / SAT_HOURS(g.james.realm) / satDiv(g)) * 10) / 10; // v0.11.288 (P56-A): the 'sit' Insights
    return satDiv(g) > 1 && (g.james.realm || 0) < MAX_REALM ? Math.max(Math.round(LONG_SIT_MIN * sits * 10) / 10, v) : v;
};
/** v0.11.37 (owner 13:06, pick B2): a sit that changes nothing (the top realm, or a gain that rounds to 0%: from realm 14 since v0.11.66's ×1.5, so only the top realm) is not offered (Incremental Mode). */
export const sitUseless = (g) => (g.james.realm >= MAX_REALM || sitGain(g) <= 0);
/** The breakthrough's length: 2 h × (realm + 1) (Foundation 2 h … Heavenly Immortal 28 h). */
export const btMinutes = (g) => Math.round((120 * ((g.james.realm || 0) + 1)) / actSpeed(g, 'bt')); // v0.11.15: ÷ its speed by use
/** v0.11.66 (owner pick X1): every sit pays a third of a standard award to Convergence Use and GU, with Yuki's bond share. */
export const SIT_XP_FACTOR = 1 / 3;
/** Condensation: a conscious sit, 10 Qi a sit; raises Saturation and pays SIT_XP_FACTOR of a standard award (`xp`: its lines). Spends Qi, never refills it. */
export function condense(g) {
    if (!spendQi(g, CONDENSE_SIT_COST)) return { ok: false, xp: [] };
    const gain = sitGain(g);
    g.james.saturation = Math.min(100, Math.round((g.james.saturation + gain) * 10) / 10);
    advance(g, sitMinutes(g), { work: true });
    actUse(g, 'sit');
    const xp = awardXp(g, 'Convergence Use', 'standard', { factor: SIT_XP_FACTOR });
    return { ok: true, gain, saturation: g.james.saturation, xp };
}

/**
 * Breakthrough: at 100% Saturation, the next realm. Saturation resets, both bars refill to the new Max.
 * Yuki is root-kin and rises with James. No herbs, no pills, no tribulation (the Ouroboros Axiom).
 */
export const MAX_REALM = 14;
/** Engine rule L (v0.9.4): from 95% Saturation (anything over 100% is lost; nothing carries over). */
export const breakAt = () => 95;
export const PRIMARIES_FOR_FOUNDATION = 12;
/** Saturation is ready but the realm's gate isn't met (v0.9.6: Foundation needs all 12 primaries). '' if nothing blocks. */
export const breakBlock = (g) => (g.james.realm === 0 && (g.james.primaries ?? 12) < PRIMARIES_FOR_FOUNDATION ? `needs all 12 primaries (${g.james.primaries}/12)` : '');
export const breakReady = (g) => g.james.saturation >= breakAt() && g.james.realm < MAX_REALM;
export const canBreakThrough = (g) => breakReady(g) && !breakBlock(g);
export function breakthrough(g) {
    if (!canBreakThrough(g)) return { ok: false };
    const before = { hp: jamesHpMax(g), qi: jamesQiMax(g), yhp: yukiHpMax(g), yqi: yukiQiMax(g) };
    advance(g, btMinutes(g), { resting: true }); actUse(g, 'bt');
    if (g.james.realm === 0 && (g.james.collaterals ?? 66) < 66) g.james.colSealed = true; // the engine window: collaterals are Mortal Vessel only
    g.james.realm += 1;
    g.james.saturation = 0;
    g.yuki.realm = Math.max(g.yuki.realm, g.james.realm);
    g.james.hp = jamesHpMax(g);
    g.james.qi = jamesQiMax(g);
    g.yuki.hp = yukiHpMax(g);
    g.yuki.qi = yukiQiMax(g);
    ensureBars(g);
    const r1 = (n) => Math.round(n * 10) / 10;
    return { ok: true, realm: g.james.realm, lines: [
        `Realm: ${realmName(g.james.realm)}. Saturation 0%.`,
        `HP ${r1(before.hp)} → ${r1(jamesHpMax(g))}, Convergence ${r1(before.qi)} → ${r1(jamesQiMax(g))}. Both full.`,
        `Yuki rises with you: HP ${r1(before.yhp)} → ${r1(yukiHpMax(g))}, Qi ${r1(before.yqi)} → ${r1(yukiQiMax(g))}.`,
    ] };
}

/**
 * Bonesinger at Convergence Use tier, T1–T10 (v0.8.3). Gábor's james3/james3b ladder (T2–T9) rearranged to ten rungs:
 * the T1 rung was added for this game; "T9 L10: conceptual mastery" became T10.
 */
export const BONESINGER_TIERS = [
    null,
    'T1 — as hard as fresh antler. Needles, darts and a knife-length wraithbone blade; thrown to about 15 m; a few pieces at once.',
    'T2 — natural bone and tough fabric, rising to mild steel by L10. Hand-sized to arm-length pieces; simple shapes (tools, splints, simple blades, clothing).',
    'T3 — hardened steel that holds an edge. Up to his own body\'s volume within 2–3 m; fine detail and moving parts (armour plates, mechanisms).',
    'T4 — ceramic and tungsten-carbide. Room-sized pieces within about 10 m; several pieces at once; load-bearing structures (walls, a bridge, a shelter).',
    'T5 — diamond-hard but tough, not brittle. Within about 30 m; many pieces at once; it conducts his Qi, so techniques can run through it.',
    'T6 — harder than diamond, like the rarest natural crystals. Building-sized within about 100 m; damaged bone knits back when he touches it.',
    'T7 — Qi-bone beyond any natural material, flexing without breaking. Area-scale at line of sight; simple constructs that follow simple orders.',
    'T8 — living bone. Grows, heals itself unattended and lasts when he leaves; battlefield-scale; constructs act on their own judgement.',
    'T9 — near-indestructible. He sets its density from feather-light to crushing mass; whole structures at a thought.',
    'T10 — conceptual mastery. It ignores basic physical laws: it holds its shape in vacuum or fire, and cuts what should not be cut.',
];
/**
 * What the tier does in a fight (Convergence Use tier; the weapons are Bonesinger constructs, all checked on GU since v0.11.95):
 *   damage × the bone multiplier (boneMult: v0.11.104, owner pick GW2: the tier, plus half a step over the tier's ten levels;
 *   darts 2–4 → T10 20–40); Qi cost × engine dampen max(0.25, 1 − 0.0375·(m−1)); v0.11.95 (P2): the Qi blast's
 *   cost ×1.2 a step, its damage on the weapons' multiplier until ×1.4 a step passes it (T7; GW2, Bw), the Qi shield's
 *   soak 3 × the multiplier and cost +10% a step (actionCost, actionDmg);
 *   T2+ the bone flail (v0.11.107, owner pick NK1): sung once, each swing hits the target and one more foe (COMBAT_ACTIONS.flail);
 *   T3+ pierces enemy DR (hardened steel) and James wears wraithbone plates: DR 1 at T3 L1, +0.1 a level (GW2, U; T10: 8);
 *   T4+ darts strike two enemies (several pieces), T5+ every enemy (many pieces);
 *   T7+ a bone construct fights beside him (2 × the bone multiplier, rounded, a round on the first enemy standing: T7 L1 14);
 *   T8+ the construct, on its own judgement, steps into the first blow aimed at him each round;
 *   T10 his constructs never miss (they cut what should not be cut); not the Qi blast, which is raw Qi, no bone (v0.11.100).
 */
export const boneTier = (g) => Math.min(SKILL_MAX_TIER, g.james.skills['Convergence Use'].tier);
/** v0.11.104 (owner 2026-11-09 20:13, pick GW2, D: DH): the bone multiplier. Today's tier at every L1, then half a step over
 *  the tier's ten levels (T1 L1 1, T1 L8 1.39, T1 L10 1.5, T2 L1 2 …; T10 10). Damage, the Qi blast and shield, the dampened
 *  costs, the plates and the construct read it; the gates (T3 pierce, T4–T5 volleys, T7–T8 constructs, T10 no miss) stay on the tier.
 *  GW2_NOTE (the numbers before the pick, 300 bot games, 6,618 fight states each played both ways): smart 74.3 → 77.7%,
 *  Act 1 86.9 → 90.3%; blade only 73.1 → 77.2%, blast only 74.3 → 77.0%; the rot ape 14.2 → 18.7%; the models' Act 1 Coil
 *  Careful 4.07 → 3.70, Completionist 4.07 → 3.46 (the target 6: the retune, section 2). */
export const LEVEL_STEP = 0.5;
export const boneMult = (g) => {
    const T = boneTier(g);
    if (T >= SKILL_MAX_TIER) return T;
    const L = Math.max(1, Math.min(10, g.james.skills['Convergence Use'].level || 1));
    return T + LEVEL_STEP * (L - 1) / 9;
};
/** v0.11.95 (owner 12:47, pick P2 at 13:19): the Qi blast's damage ×1.4 and its cost ×1.2 a Convergence tier (K2); the Qi
 *  shield's cost +10% of its base a tier (S1). Every other move's cost falls with the engine's dampening, as before.
 *  v0.11.104 (GW2, Bw): each by the bone multiplier, so by level too; the blast's damage keeps pace with the weapons'
 *  (the larger of the multiplier and ×1.4 a step: the weapons' until T7, then ×1.4 a tier as P2's table). */
export const BLAST_DMG_STEP = 1.4, BLAST_COST_STEP = 1.2, QSHIELD_COST_STEP = 0.1;
export const actionCost = (g, a) => {
    const m = boneMult(g), r = (x) => Math.round(x * 10) / 10; // v0.11.104 (GW2): by level, not only by tier
    if (a.pierce) return r(a.qi * BLAST_COST_STEP ** (m - 1));
    if (a.qshield) return r(a.qi * (1 + QSHIELD_COST_STEP * (m - 1)));
    return a.qi ? r(a.qi * dampenMultiplier(m)) : 0;
};
/** v0.11.104 (GW2, Bw): the Qi blast's damage multiplier: the weapons' until ×1.4 a step passes it (T7). */
export const blastMult = (g) => { const m = boneMult(g); return Math.max(m, BLAST_DMG_STEP ** (m - 1)); };
/** Damage × the bone multiplier (the Convergence Use tier until v0.11.104); v0.11.4: dagger +1, sword +2 on the blade; the thrown lance +2 on darts. */
export const formDmgBonus = (g, a) => (a.keeps === 'blade' ? Math.max(0, formStep(g, 'melee') - 1) : a.id === 'dart' && hasForm(g, 'lance') ? 2 : 0) + gearDmg(g, a); // v0.11.291 (P59-A): the fang edge, +1 on darts and every sung weapon
export const actionDmg = (g, a) => {
    if (a.unarmed) { const t = Math.min(SKILL_MAX_TIER, g.james.gu.tier); return [a.dmg[0] * t, a.dmg[1] * t]; } // v0.11.82: fists by the GU tier
    if (a.pierce) { const m = blastMult(g); return [a.dmg[0] * m, a.dmg[1] * m]; } // v0.11.95 (P2): ×1.4 a tier; v0.11.104 (GW2, Bw): the weapons' pace until T7
    const b = formDmgBonus(g, a), m = boneMult(g); return [a.dmg[0] * m + b, a.dmg[1] * m + b]; // v0.11.104 (GW2): by level
};
/** Guard's defence bonus: 2; v0.11.4: +0.5 per personal-defence form (bracer 2.5 … full armour 4.5). v0.11.104 (GW2, U): and
 *  level by level toward the next form (rank 8, between the bracer at 5 and the buckler at 11: 2.75 → 2.8 shown), to 0.1. */
export const guardBonus = (g) => {
    if (fightStyle(g)) return 2 + (fightStyle(g) === 'unarmed' ? unarmedMastery(g) : 0); // v0.11.82: no armour in a spar or a brawl; v0.11.114 (PA2, UM): Cover learns
    const st = formStep(g, 'defence'), fs = FORM_LINES.defence.forms, nx = fs[st + 1];
    let b = 2 + 0.5 * (st + 1);
    if (nx) { const lo = st >= 0 ? fs[st].at : 1; b += 0.5 * (cuRank(g) - lo) / (nx.at - lo); }
    return Math.round(b * 10) / 10;
};
/** v0.11.4 spike field: rounds, and the damage each attacker takes (1; 2 from the slab). */
export const FIELD_ROUNDS = 2;
export const fieldDamage = (g) => (hasForm(g, 'slab') ? 2 : 1);
/** v0.11.95 (Q1): what the Qi shield soaks this round (3 × the Convergence Use tier), and its lines (Fable's, rule 10). */
export const qiShield = (g) => Math.round(QI_SHIELD_PER_TIER * boneMult(g) * 10) / 10; // v0.11.104 (GW2, Bw): by level
export const QI_SHIELD_TEXT = {
    raise: 'Qi tightens over your skin like a held breath. It will not hold for long.',
    soak: '{foe} hits the Qi, not you: {n} soaked.',
    spent: 'The shell cracks and goes; the rest is yours to take.',
};
/** v0.11.95 (Q1): the first time in a fight the Qi blast goes through armour the bone would have met (Fable's). */
export const QI_BLAST_PIERCE = 'Raw Qi doesn\'t care what {foe} is wearing. It goes straight in.';
/** v0.11.82: no bone plates in a spar or a brawl. v0.11.104 (GW2, U): DR 1 at T3 L1 (the plates), +0.1 a level (T4 L1 2, as
 *  before at every L1), T10 8 as before. */
export const armourDr = (g) => {
    const T = boneTier(g);
    if (fightStyle(g) || T < 3) return 0;
    if (T >= SKILL_MAX_TIER) return 8;
    return Math.round((1 + (cuRank(g) - 21) / 10) * 10) / 10;
};

/* ---------------- inventory and food ---------------- */

/** Hammerspace caps: 99 of anything, 999 of crafting stock. Old saves above a cap keep their pieces; they just can't add more. */
export const ITEM_CAP = 99;
export const BIG_CAP = { beast_core: 999, spirit_grass: 999 };
export const itemCap = (id) => BIG_CAP[id] || ITEM_CAP;
export const itemFull = (g, id) => (g.inventory[id] || 0) >= itemCap(id);
const capNotes = [];
/** Item names for messages (filled by the story: Object.assign(itemNames, ITEMS)). */
export const itemNames = {};
/** Notes about items that didn't fit, gathered since the last call. */
export const takeCapNotes = () => capNotes.splice(0);
let lootMult = 1;
/** While a critical hunt or forage resolves, every item gained is multiplied (story.js sets it around the choice). */
export const setLootMult = (m) => { lootMult = m; };
export function addItem(g, id, n = 1) {
    const have = g.inventory[id] || 0;
    if (n > 0) {
        n *= lootMult;
        const room = Math.max(0, itemCap(id) - have);
        if (room < n) capNotes.push(id);
        n = Math.min(n, room);
    }
    g.inventory[id] = have + n;
    if (g.inventory[id] <= 0) delete g.inventory[id];
    if (FRESH_DAYS[id]) freshSync(g, id); // TF1 (S): a new piece dated today; a piece gone leaves oldest first
}
export const hasItem = (g, id, n = 1) => (g.inventory[id] || 0) >= n;
/**
 * v0.11.209 (owner pick TF1, roadmap-time.md TS4): raw food spoils. `g.fresh`:
 * item id → [[calendar day gained (from 0), pieces], …], oldest first; a piece spoils at the midnight FRESH_DAYS[id] days after the
 * day it was gained (`spoilFresh`, from `advance`). Pieces the record doesn't hold (a save from before, a direct write) count as
 * gained on the day they are first seen; pieces gone (eaten, smoked, stolen, a new Coil's empty hammerspace) leave oldest first.
 * Honeycomb, the village's venison and the kept foods never spoil.
 */
export const FRESH_DAYS = { hare_raw: 3, fowl_raw: 3, crimson_berry: 3, crab_meat: 2, river_cress: 2, jade_bracket: 4, lizard_egg: 8 };
/** story/common.js sets `spoilLine(gone)` (gone: [[id, pieces], …]) → the spoil line (Fable's, D1). */
export const foodHooks = { spoilLine: null };
const calDay0 = (g) => Math.floor((g.minutes || 0) / 1440);
function freshSync(g, id) {
    const F = g.fresh && typeof g.fresh === 'object' && !Array.isArray(g.fresh) ? g.fresh : (g.fresh = {});
    const L = Array.isArray(F[id]) ? F[id].filter((b) => Array.isArray(b) && b[1] > 0) : [];
    const have = Math.max(0, g.inventory[id] || 0);
    let sum = L.reduce((a, b) => a + b[1], 0);
    while (sum > have && L.length) { const x = Math.min(L[0][1], sum - have); L[0][1] -= x; sum -= x; if (L[0][1] <= 0) L.shift(); }
    if (sum < have) L.push([calDay0(g), have - sum]);
    if (L.length) F[id] = L; else delete F[id];
}
/** TF1 (S): pieces of `id` held whose day has come but that haven't left yet (pure; `spoilFresh` takes them at the next step). */
export function freshDue(g, id) {
    if (!FRESH_DAYS[id]) return 0;
    const L = Array.isArray(g.fresh?.[id]) ? g.fresh[id] : [], day = calDay0(g);
    let held = 0, due = 0;
    for (const b of L) { if (!Array.isArray(b) || !(b[1] > 0)) continue; held += b[1]; if (Math.min(b[0], day) + FRESH_DAYS[id] <= day) due += b[1]; }
    return Math.max(0, due - Math.max(0, held - Math.max(0, g.inventory?.[id] || 0))); // pieces gone since leave oldest first
}
/** RV1 (H1, M1; the Opus review): the spoil lines wait here, per game, until the action that passed the time ends (`takeSpoilNotes`:
 *  story.js `choose`, tasks.js `runTask`, week.js `runWeek`), so no caller that keeps only some of `advance`'s lines (a sit, a meridian,
 *  a fight, a meal's first line) loses or misplaces them. A dry run's copy is another object: its lines never reach the screen. */
const spoilQ = new WeakMap();
export function takeSpoilNotes(g) { const q = (g && spoilQ.get(g)) || []; if (g) spoilQ.delete(g); return q; }
/** TF1 (S): the pieces whose day has come leave the hammerspace; their line waits for `takeSpoilNotes` (returned too, for the tests).
 *  RV1 (M2): every due piece goes wherever it sits in the record, and a piece dated after today (the clock moved back: the Long
 *  Forest's Go back, `lf_exit`) is dated today. Long calendar only. */
export function spoilFresh(g) {
    if (!g.inventory) return [];
    const day = calDay0(g), gone = [];
    for (const id of Object.keys(FRESH_DAYS)) {
        if (!((g.inventory[id] || 0) > 0) && !g.fresh?.[id]) continue;
        freshSync(g, id);
        const L = g.fresh[id];
        if (!L) continue;
        for (const b of L) if (b[0] > day) b[0] = day;
        let n = 0;
        const keep = L.filter((b) => { if (b[0] + FRESH_DAYS[id] <= day) { n += b[1]; return false; } return true; });
        if (keep.length) g.fresh[id] = keep; else delete g.fresh[id];
        if (n > 0) { g.inventory[id] -= n; if (g.inventory[id] <= 0) delete g.inventory[id]; gone.push([id, n]); }
    }
    if (!gone.length) return [];
    const line = foodHooks.spoilLine ? foodHooks.spoilLine(gone) : `Spoiled: ${gone.map(([id, n]) => `${n} ${id}`).join(', ')}.`;
    const q = spoilQ.get(g) || []; q.push(line); spoilQ.set(g, q);
    return [line];
}
export function eat(g, satiety, { yuki = true } = {}) {
    g.james.satiety = Math.min(100, g.james.satiety + satiety);
    g.stats.meals += 1;
    if (yuki) g.yuki.hp = Math.min(yukiHpMax(g), g.yuki.hp + 3);
}

/* ---------------- relationships ---------------- */

/**
 * v0.11.16 (C1, owner 19:48): the catch-up. In Incremental Mode, while a person's friendship or affection is below its
 * best-ever value (`g.coil.best`, kept across Coils and into Act 1), gains count ×3 until they reach it; above it, ×1.
 * Losses are never multiplied; Yuki is never caught up (she is never reset).
 */
export const REL_CATCHUP = 3;
export const REL_MAX = 150; // v0.11.83: friendship and affection run −150 to 150 (named for the FAQ; unchanged)
/** v0.11.137 (owner pick HV1, HD): people no longer tracked: nothing moves them and the James tab leaves them out; an old save keeps their numbers (no key removed). */
export const REL_HIDDEN = ['Old Hu'];
/**
 * v0.11.297 (owner pick P65-A, FR-d; research.md #39): how the Crimson Lotus sees James this Coil, for the James tab's row after the
 * Village (its words: story/sect_texts.js, Fable's). Read from the flags its people's scenes already set; no save field, no number,
 * nothing in play reads it. The first that holds, top down: Act 1's ending (`a1_outcome`), the tribute's (`ending`, not `lost`), then
 * Gao Feng's (`gao_*`: broken, turned, spared, shamed, his win); null before anything the Sect would hear of (no row). It starts over with the Coil, as the flags do.
 */
export const SECT_STATES = ['revelation', 'accord', 'victory', 'taken', 'fought', 'bluff', 'paid', 'cores', 'broken', 'turned', 'spared', 'shamed', 'beat']; // 'turned' (RV-A, CN-T): spared, then sent home on night 5
export function sectState(g) {
    if (!g?.flags) return null;
    const a1 = g.flags.a1_outcome, end = g.flags.ending;
    if (SECT_STATES.slice(0, 4).includes(a1)) return a1;
    if (SECT_STATES.slice(4, 8).includes(end)) return end; // v0.11.298 (P66-A): 'cores'
    if (g.flags.gao_broken) return 'broken';
    if (g.flags.gao_turned) return 'turned'; // RV-A (CN-T): "Go home, Gao" on night 5 (a spared Gao only); warned stays spared
    if (g.flags.gao_spared) return 'spared';
    if (g.flags.gao_humiliated || g.flags.gao_beaten) return 'shamed'; // gao_beaten alone: the screen before Break him / Let him crawl home
    if (g.flags.gao_won_fight) return 'beat';
    return null;
}
function catchUp(cur, d, top) {
    if (d <= 0 || cur >= top) return cur + d;
    const fast = Math.min(top - cur, d * REL_CATCHUP);
    return Math.round(cur + fast + (d - fast / REL_CATCHUP));
}
/**
 * v0.11.249 (owner pick P19-A, GT1; TS5, roadmap group f): on the long calendar a choice's gain to Mei Lin or Ya counts on one day of
 * its story-week only (the week a story day plays as; the Blackroot's three days): the first day that choice raised that person; on
 * the other days of the same story day it adds nothing (losses always count). So the nightly walk and the suppers count once a week,
 * not seven times. RV-A (the owner 20:37; the code review's M3): keyed by the choice (`scene:index`, set by story.js `choose` through
 * `gainAt`), a scene's `enter` by the scene, so one-off gains that share a scene with a nightly one still count; L2: the day runs
 * from 05:00 (a choice that ends after midnight is still that evening's); L3: a carried result pinned to an earlier story day never
 * overwrites a later week's record. The save's `wg` record: { c: "act:n",
 * k: { "key|who": [story day, day] } }, reset with the Coil (a stale or broken record is replaced; older code ignores it).
 */
export const GAIN_ONCE = ['Mei Lin', 'Ya'];
let GAIN_AT = null;
/** Run `fn` with the gains keyed by `key` (story.js: the choice being taken). */
export function gainAt(key, fn) { const o = GAIN_AT; GAIN_AT = key; try { return fn(); } finally { GAIN_AT = o; } }
export function gainCounts(g, who) {
    if (!GAIN_ONCE.includes(who) || typeof g.scene !== 'string') return true;
    const c = `${g.coil?.act || 0}:${g.coil?.n || 1}`;
    let W = g.wg;
    if (!W || typeof W !== 'object' || W.c !== c || !W.k || typeof W.k !== 'object' || Array.isArray(W.k)) W = g.wg = { c, k: {} };
    const day = Math.floor(((g.minutes || 0) - NIGHT_TO * 60) / 1440) + 1; // the waking day (from 05:00), as lines.js textDay; v0.11.263 (P31-A): NIGHT_TO, the one clock (was 300)
    const pin = pinnedStoryDay();
    const sd = pin != null ? pin : storyDayOf(g, Math.max(1, day));
    const key = `${GAIN_AT || g.scene}|${who}`;
    const r = W.k[key];
    if (Array.isArray(r) && r[0] === sd) return r[1] === day;
    if (Array.isArray(r) && r[0] > sd) return true; // L3: a late result of an earlier week: it counts, the later week's record stays
    W.k[key] = [sd, day];
    return true;
}
export function bumpRel(g, who, f = 0, a = 0) {
    if ((f > 0 || a > 0) && !gainCounts(g, who)) { f = Math.min(f, 0); a = Math.min(a, 0); } // GT1
    const r = g.rel[who] || (g.rel[who] = { f: 0, a: 0 });
    let b = null;
    if (g.coil && who !== 'Yuki') {
        const best = g.coil.best || (g.coil.best = {});
        const p = g.coil.peak?.[who];
        b = best[who] || (best[who] = { f: Math.max(r.f, p?.f ?? r.f), a: Math.max(r.a, p?.a ?? r.a) }); // an old save starts from this Coil's peak
    }
    r.f = Math.max(-REL_MAX, Math.min(REL_MAX, b ? catchUp(r.f, f, b.f) : r.f + f));
    r.a = Math.max(-REL_MAX, Math.min(REL_MAX, b ? catchUp(r.a, a, b.a) : r.a + a));
    if (b) { b.f = Math.max(b.f, r.f); b.a = Math.max(b.a, r.a); }
    if (g.coil) { const p = g.coil.peak[who] || (g.coil.peak[who] = { f: r.f, a: r.a }); p.f = Math.max(p.f, r.f); p.a = Math.max(p.a, r.a); } // the Coil's head start (v0.9.4)
    return r;
}

/* ---------------- combat ---------------- */

/**
 * One exchange. James acts (dart / blade / dodge / Yuki-strike), Yuki strikes on her own, then every enemy
 * still standing attacks: James defends with GU ÷ the enemy's attack DC (stepNoDice has the bands); a hit deals its
 * damage minus DR 1 (Ouroboros).
 * v0.11.95 (owner 2026-11-09 12:26, pick Q1 at 12:43): every weapon is sung with Convergence and checked on GU, with one
 * hit modifier (+1); the weapons differ only in damage and what they do. Convergence's own moves: the Qi blast (checked on
 * Convergence Use, ignores armour) and the Qi shield (soaks QI_SHIELD_PER_TIER × the Convergence tier that round).
 * BLAST_DC_NOTE, v0.11.102 (owner 2026-11-09 18:18, pick QB1): the Qi blast's hit modifier 0, one point under the weapons'
 * +1. Convergence Use is never ahead of GU (equal at the start; every Convergence award gives GU the same XP): at the bots' fights GU leads by a median 3 ranks,
 * 1.5 check points, nearly all at Convergence T1. With +1 the blast missed 85.8% of first swings (the knife 35.9%) and 56.9%
 * in whole fights (the knife 25.7%); with 0, 73.3% and 46.7%; blast only wins 72.6% against the knife's 71.0% (was 69.0%).
 */
export const QI_SHIELD_PER_TIER = 3;
/** v0.11.107 (owner pick NK1): the line when the bone flail is sung (Fable's, rule 10). */
export const FLAIL_SUNG = 'A short white haft sets in your fist; a length of knuckled bone swings from its end, looking for company: a bone flail.';
export const COMBAT_ACTIONS = {
    dart: { id: 'dart', label: 'Bone darts', skill: 'GU', qi: 2, dmg: [2, 4], dcMod: 1 },
    blade: { label: 'Wraithbone blade', skill: 'GU', qi: 3, dmg: [3, 6], dcMod: 1, keeps: 'blade' },
    needle: { label: 'Needle to a joint', skill: 'GU', qi: 4, dmg: [1, 2], dcMod: 1, stagger: true },
    guard: { label: 'Guard and give ground', skill: 'GU', qi: 0, dmg: [0, 0], dcMod: -1, guard: true },
    // v0.11.95 (Q1): Convergence's own moves, open from the start (not in a spar or a brawl: forms.js SPAR_ACTIONS / UNARMED_ACTIONS)
    blast: { id: 'blast', label: 'Qi blast', skill: 'Convergence Use', qi: 4, dmg: [4, 6], dcMod: 0, pierce: true }, // P2: 4–6, the middle 5 × 1.4 a tier (the table the owner picked); v0.11.102 (QB1): hit modifier +1 → 0, see BLAST_DC_NOTE
    qshield: { id: 'qshield', label: 'Qi shield', skill: 'Convergence Use', qi: 3, dmg: [0, 0], dcMod: 0, qshield: true },
    // v0.11.4 (actionOpen hides them until James can sing them):
    spear: { id: 'spear', label: 'Bone spear', skill: 'GU', qi: 3, dmg: [3, 6], dcMod: 1, reach: true, keeps: 'spear' }, // sung once (Convergence), thrust with GU (v0.11.95: dcMod 2 → 1, Q1); a full hit holds the enemy off for the round
    spikes: { id: 'spikes', label: 'Sing a field of bone spikes', skill: 'Convergence Use', qi: 4, dmg: [0, 0], dcMod: 0, field: true }, // once per fight, 2 rounds
    // v0.11.107 (owner pick NK1, FL): sung once (Convergence) at T2 L1, swung with GU; each swing hits the target and one more foe standing
    flail: { id: 'flail', label: 'Bone flail', skill: 'GU', qi: 3, dmg: [2, 4], dcMod: 1, keeps: 'flail', sweep: 2 },
    // v0.11.82 (owner pick B1; labels Fable's): the unarmed brawl (a fight with style 'unarmed'): GU, no Qi, damage × the GU tier
    strike: { id: 'strike', label: 'Step in and hit', skill: 'GU', qi: 0, dmg: [2, 4], dcMod: 0, unarmed: true },
    throw: { id: 'throw', label: 'Hook and throw', skill: 'GU', qi: 0, dmg: [1, 2], dcMod: 2, stagger: true, unarmed: true },
    cover: { id: 'cover', label: 'Cover up and circle', skill: 'GU', qi: 0, dmg: [0, 0], dcMod: -1, guard: true, unarmed: true },
    // v0.11.114 (owner pick PA2, SS; research.md #132): against people who posture; no check, no Qi (forms.js actionOpen). Label Fable's.
    remark: { id: 'remark', label: 'Say something', skill: 'GU', qi: 0, dmg: [0, 0], dcMod: 0, remark: true },
    // v0.11.295 (owner picks P63-A + SH-H, SV-15): the bracket salve, once a fight while one is held (forms.js actionOpen); no check, no Qi;
    // James gives ground that round (guard) and heals SALVE_HEAL of his max HP. Label Fable's (D1).
    salve: { id: 'salve', label: "Put on the salve", skill: 'GU', qi: 0, dmg: [0, 0], dcMod: -1, guard: true, salve: true },
};
/** v0.11.295 (P63-A; Fable's, D1): the salve's and the armour's Brace lines. */
export const GEAR_FIGHT_TEXT = { salve: "You give ground and work the salve in with two fingers. It stings like an opinion. +{n} HP.", brace: "Your {piece} locks rigid as {foe} lands, and half the blow stays in it." };
/**
 * v0.11.296 (owner picks P64-A, 2026-11-29 15:52: ST-a1 + BR + PK; SA-C + D1, 16:14; research.md #58): the stances. One Insight,
 * `stances`, set at the end of James's first Coil, any act (coil.js endCoil; SA-C: the option's "from Act 1's Coil 2" was measured as
 * from Act 1's start, since the Coil count carries over from the prologue; `claude/p64-start-options.md`), so known from the Coil after
 * (coil.known, as every Insight; an old save with a rewind behind it gets it at load, archiveFill). In a fight
 * (not a spar or a brawl), in Act 1 and after (STANCE_ACT1: never in the prologue, also on a whole-game pass), James takes one at any
 * time, free (no round); it holds until changed or dropped, and is not kept between fights (`g.combat.stance`). Rooted: DR +1 and
 * Guard +1 more, his hits 1 less; Flowing: defence +1, his attacks 1 harder; Striking: his hits ×1.5 (rounded), defence −1. Measured
 * before the pick (`claude/p64-options.md`, `project/research/p64-measure.md`; the bots' rule BR, tests/lib/smartfight.mjs): the fight
 * lab 79.0 → 85.3% (the best stance per fight 86.0%); T3 Careful 3.90 → 3.71, the Sociable 3.94 → 3.94; the prologue unchanged.
 */
export const STANCES = {
    rooted: { dr: 1, guard: 1, dmg: -1 },
    flowing: { def: 1, atk: -1 },
    striking: { mul: 1.5, def: -1 },
};
export const STANCE_IDS = Object.keys(STANCES);
export const STANCE_ACT1 = true; // never in the prologue (the measured scope); see stanceOpen
/** The stance texts (Fable's, rule 10; P64-A, D1): names, the hold's tagline, the round's take line, the drop line. */
export const STANCE_TEXT = {
    name: { rooted: 'Rooted', flowing: 'Flowing', striking: 'Striking' },
    tag: { rooted: 'You stand as if planted: harder to hurt, and worse at hurting back.', flowing: 'You keep moving: harder to hit, and harder to hit from.', striking: 'You lean into every blow and leave yourself open behind it.' },
    take: { rooted: 'Your feet find the ground and settle, as if they had stood here before.', flowing: 'Your weight comes up onto your toes, and you are already somewhere else.', striking: 'Your shoulders drop, your cover goes, and your hands remember the rest.' },
    drop: 'You let the stance go and fight as you did before you had one.',
};
/** Does James know the stances (the Insight remembered from an earlier Act 1 Coil)? */
export const stancesKnown = (g) => Array.isArray(g?.coil?.known) && g.coil.known.includes('stances');
/** Can he take a stance now: a fight, not a spar or a brawl, the Insight known, Act 1 or after. */
export const stanceOpen = (g) => !!g?.combat && !g.combat.style && stancesKnown(g) && (!STANCE_ACT1 || inAct1(g));
/** The stance he holds in this fight (its effects), or null. */
export const stanceNow = (g) => (stanceOpen(g) && Object.hasOwn(STANCES, g.combat.stance || '') && STANCES[g.combat.stance]) || null; // the P64 review's L7
/** Take a stance (an id of STANCES) or drop it (null); false when he can't (nothing changes). Costs no round. */
export function setStance(g, id) {
    if (!stanceOpen(g) || (id != null && !Object.hasOwn(STANCES, id))) return false; // the P64 review's L7: the three ids only
    g.combat.stance = id || null;
    return true;
}
/** The stance's parts, for the cards and the round: attack check, a hit's damage, defence, Guard, a blow's DR. */
export const stanceAtk = (g) => stanceNow(g)?.atk || 0;
export const stanceDef = (g, guard = false) => { const s = stanceNow(g); return s ? (s.def || 0) + (guard ? s.guard || 0 : 0) : 0; };
export const stanceHit = (g, dmg) => { const s = stanceNow(g); return s ? Math.max(0, Math.round(dmg * (s.mul || 1)) + (s.dmg || 0)) : dmg; };
export const stanceDr = (g) => stanceNow(g)?.dr || 0;
/** The salve's heal now (whole HP). */
export const salveHeal = (g) => Math.max(1, Math.round(SALVE_HEAL * jamesHpMax(g)));
HP_HOOK.max = (g) => jamesHpMax(g); // v0.11.295 (P63 review L1): the salve opens only below max HP (forms.js actionOpen)
/** v0.11.82: what a closed action becomes: in a brawl a strike (guard: cover), in a spar the blade (guard stays), else guard. */
export function fightAction(g, id) {
    if (actionOpen(g, id)) return id;
    const st = fightStyle(g), guardish = !!COMBAT_ACTIONS[id]?.guard;
    if (st === 'unarmed') return guardish ? 'cover' : 'strike';
    if (st === 'spar') return guardish ? 'guard' : 'blade';
    return 'guard';
}
/** v0.11.82 (Y1): Yuki joins a spar or a brawl only in her human form; otherwise she watches. */
export const yukiSitsOut = (g, enc) => !!enc?.style && yukiForm(g) !== 'human';

/** A hit's damage: the middle of its range (no dice). */
function dmgRoll(g, [lo, hi]) {
    if (hi <= 0) return 0;
    return Math.round((lo + hi) / 2);
}

/** Story-layer hooks: `before(g, enc)` may adjust an encounter (Long Forest scaling, posture text, degree). */
export const combatHooks = { before: null, lose: null, steal: null, pieceName: null }; // v0.11.113 (DA1, CS): steal(g) → a food item id the hammerspace holds, or null (story/common.js); v0.11.295 (P63-A): pieceName(id) → the armour's name in the Brace line (story/crafting.js)
/** Fights against people (v0.9.7): losing them keeps their written branches. Every other fight is a beast. */
export const PEOPLE_FIGHTS = new Set(['gao', 'collectors', 'arson', 'ya_brawl', 'rt_brawl', 'elder', 'sect_watcher', 'lf_rogue', 'lf_bandits']); // v0.11.81 (T1): the Tan brothers too
/** v0.11.114 (owner pick PA2, PT + SP; research.md #132): people posture every TELL_EVERY rounds, shown a round early, from the
 *  prologue on; not Ya (she is not one of the overly serious), not a heavy foe (its stance is its big blow; from the prologue on since v0.11.266, P34-A TP) unless
 *  James reads its stance (v0.11.267, P35-A CT-C: STANCE_READ_OF).
 *  "Say something" on a posture costs that foe this round's attack and the next (SAY_ROUNDS). */
export const NO_POSTURE = new Set(['ya_brawl']);
export const SAY_ROUNDS = 2;
/** Does this foe posture this round? */
export const postureDue = (c, e) => !!(e.postures && e.hp > 0 && c.round % TELL_EVERY === 0);
/** v0.11.114 (owner pick PA2, UM; research.md #63): every round fought bare-handed counts (g.stats.unarmed, kept across every
 *  Coil); each UNARMED_EVERY rounds give +UNARMED_STEP to the brawl's three moves (Cover's defence too), up to UNARMED_MAX. */
export const UNARMED_EVERY = 10, UNARMED_STEP = 0.5, UNARMED_MAX = 2;
export const unarmedMastery = (g) => Math.min(UNARMED_MAX, Math.floor((g.stats?.unarmed || 0) / UNARMED_EVERY) * UNARMED_STEP);
/** v0.11.115 (owner pick MA3, FX; research.md #44): foes remembered. Every meeting with a fight (its id; won, lost or ended in one
 *  move, any Coil) counts in g.stats.foes, kept across every Coil; each earlier one starts James's attacks in that fight at
 *  +FOE_MEMORY_STEP, up to FOE_MEMORY_MAX together with the fight's own learning (c.adapt shares the cap). Not the tribute
 *  (NO_MEMORY; measured on a scratch copy: Careful's tribute 8.7 → 37.2%, its Coils 3.25 / 3.42 → 2.61 / 2.85). A fight run from or
 *  yielded is not a meeting (MB1, FY; Fable's review, medium 1: yielding a spar at once would farm it). */
export const FOE_MEMORY_STEP = 0.5, FOE_MEMORY_MAX = 2; // MB1 (CC): also the fight's own learning's cap (ADAPT_FIGHT_MAX)
/** v0.11.251 (owner pick P21-E, FM): the tribute is remembered too, by its own step: +1.5 a meeting up to +4.5, and its own
 *  in-fight learning keeps its cap of 2 on top (fightAdapt, the learning check). Measured (the models, long calendar, 40 games, the
 *  rest of P21-E without it): Careful's prologue 5.85 → 4.35 Coils; steps 1.0–3.0 the same. Was NO_MEMORY's one fight. */
export const FOE_MEMORY_OF = { collectors: { step: 1.5, max: 4.5 } };
export const NO_MEMORY = new Set(); // v0.11.251 (FM): empty; the tribute is remembered by FOE_MEMORY_OF
/** v0.11.252 (owner pick P22-A, FD): on the long calendar the tribute is remembered on defence too: +0.5 to James's defence against
 *  Lu Han and his second a meeting before, up to +1.5 (c.memDef). Measured (the models, long calendar, 40 games, FD alone): Careful's
 *  prologue 4.17 → 2.77 Coils, Coil 1 untouched (no meeting before); its tribute turned on GU 4.5 against 5 at the second's attack
 *  9.5 (it lands 3 against half lands 1), and FM's attack memory alone had no effect at steps 1.5–5. */
export const FOE_DEFENCE_OF = { collectors: { step: 0.5, max: 1.5 } };
/** Count a meeting with fight `id`; returns the memory bonus from the meetings before it. */
export function meetFoe(g, id) {
    const foes = g.stats.foes || (g.stats.foes = {});
    const met = foes[id] || 0;
    foes[id] = met + 1;
    if (NO_MEMORY.has(id)) return 0;
    const own = FOE_MEMORY_OF[id];
    return own ? Math.min(own.max, met * own.step) : Math.min(FOE_MEMORY_MAX, met * FOE_MEMORY_STEP);
}
/** MB1 (FY): take a meeting back (a yield, a run that got clear). */
export const unmeet = (g, id) => { if (g.stats.foes?.[id] > 0) g.stats.foes[id] -= 1; };
/** v0.11.115 (owner pick MA3, W50; research.md #65): weapon familiarity. Every round a sung move or the Qi blast is used to
 *  attack counts in g.stats.weapons (by move id; the blade from knife to sword is one move), kept across every Coil; each
 *  WEAPON_EVERY rounds give +WEAPON_STEP to that move's check, up to WEAPON_MAX, on top of the fight's own learning (as
 *  the fists' mastery). Both, as built (v0.11.115): the fight lab's smart bots 81.3 → 83.3%, random 72.3 → 74.0%; the models'
 *  Coils within 0.06 (Careful 3.25 / 3.43 unchanged). */
export const WEAPON_EVERY = 50, WEAPON_STEP = 0.5, WEAPON_MAX = 2;
/** v0.11.251 (owner pick P21-E, WP): against Lu Han the practice counts every 35 rounds (his sword-form reads like the blade you
 *  practised). Measured (the models, long calendar, 40 games): the Completionist's Coil-1 tribute 0 → 25% (blade rounds by Day 43:
 *  Completionist 44, Careful 16, Cultivator 26); every 25 rounds 40%. Only inside that fight; everywhere else WEAPON_EVERY. */
export const WEAPON_EVERY_OF = { collectors: 35 };
export const weaponEvery = (g) => WEAPON_EVERY_OF[g?.combat?.id] || WEAPON_EVERY;
export const weaponMastery = (g, id) => Math.min(WEAPON_MAX, Math.floor((g.stats?.weapons?.[id] || 0) / weaponEvery(g)) * WEAPON_STEP);
/** v0.11.116 (owner pick WA2, CDB; research.md #64): the rhythm. A sung weapon needs time to sing itself again: after the blade,
 *  the spear, the flail or the Qi blast attacks it waits a round, the needle two (c.wait[id]: the first round it is ready).
 *  Darts, guard, the Qi shield, the spike field (once a fight) and the fists don't wait. Measured (the fight lab, 300 games,
 *  the same 7,552 states; with SG below): smart 83.3 → 83.6%, blade only 79.5 → 77.8%, random 74.1 → 74.2%. */
export const WAIT = { blade: 1, spear: 1, flail: 1, blast: 1, needle: 2 };
/** Rounds until move `id` is ready again (0: ready now). */
export const waitLeft = (g, id) => (g.combat ? Math.max(0, (g.combat.wait?.[id] || 0) - g.combat.round) : 0);
/** v0.11.116 (owner pick WA2, SG; research.md #142): the song. Each round a blade, spear or flail hit lands (full or glancing)
 *  the song rises by 1, up to SONG_MAX, for that fight only; the needle can be paid with SONG_COST.needle song instead of its Qi,
 *  the spike field with SONG_COST.spikes. A needle the song pays for uses the blade's practice (its learning in the fight and its
 *  familiarity, SH) and staggers even on a glancing hit (NS); measured: without SH and NS the song lost (smart 83.3 → 82.0%). */
export const SONG_MAX = 3, SONG_COST = { needle: 2, spikes: 3 };
/** Can the song pay for move `id` now? */
export const songPays = (g, id) => !!g.combat && SONG_COST[id] != null && (g.combat.song || 0) >= SONG_COST[id] && actionOpen(g, id) && !(id === 'spikes' && g.combat.fieldUsed);
/** v0.11.116 (WB1, SP; Fable's review, medium 1): whose practice a needle the song pays for uses: the blade's, unless the
 *  needle's own (its learning in this fight plus its familiarity) is higher. That one also gets the round. Lab: 0 of 7,561 fights change. */
export const sungKey = (g) => { const c = g.combat, prac = (k) => fightAdapt(c, k) + weaponMastery(g, k); return prac('needle') > prac('blade') ? 'needle' : 'blade'; };
/** The rhythm and the song (Fable's, rule 10). */
export const SONG_TEXT = {
    rise: '{weapon} lands, and the bone hums a little louder for it. Song {n} / {max}.',
    needle: 'The song pays for the needle, {n} of it and no Qi. It goes in on the blade\'s rhythm.',
    spikes: 'The song goes into the ground, {n} of it, and comes up as spikes. Your Qi stays where it is.',
    waiting: '{move} is still singing itself back together. You guard instead.',
    tagNext: 'next round', tagIn: 'in {n} rounds',
    price: '{n} song',
    label: 'Song {n} / {max}',
    holdNext: '{move} needs time to sing itself again: ready next round.',
    holdIn: '{move} needs time to sing itself again: ready in {n} rounds.',
    holdNeedle: 'The song pays for this one: {n} song and no Qi, struck with the blade\'s practice or the needle\'s own, whichever is better, and it staggers even on a glancing hit.', // WB1 (SP): Fable's revision
    holdSpikes: 'The song pays for this one: {n} song and no Qi, and the spikes come up exactly as they would have.', // WB1 (FT; review low 8)
};
/** The memory bonus a fight's attack gets now: its own learning plus the memory, within FOE_MEMORY_MAX (both start from 0). */
export const fightAdapt = (c, key) => Math.min(FOE_MEMORY_OF[c.id] ? FOE_MEMORY_OF[c.id].max + FOE_MEMORY_MAX : FOE_MEMORY_MAX, (c.adapt?.[key] || 0) + (c.mem || 0)); // v0.11.251 (FM): the tribute's own cap
/** v0.11.251 (FM): the learning a fight can still add: its own learning alone where the fight has its own memory, else as before. */
export const learnedSoFar = (c, key) => (FOE_MEMORY_OF[c.id] ? (c.adapt?.[key] || 0) : fightAdapt(c, key));
/** Task mode (v0.9.7, owner's pick 3a): every beast fight +0.5 DC and attack on top of its no-dice tuning. */
export const BEAST_UP = 0.5;
/** v0.11.40 (E1): the no-dice raise to a fight's DC and attack (its tune plus BEAST_UP for a beast), as startCombat applies it. */
export function noDiceUp(id) {
    const t0 = noDiceTune[id];
    return ((t0 && t0.up) || 0) + (PEOPLE_FIGHTS.has(id) ? 0 : BEAST_UP);
}
/** Where a lost fight leads: its lose scene, unless the Coil takes it (combatHooks.lose, set by coil_scenes.js). */
const loseTo = (g, c) => (combatHooks.lose && combatHooks.lose(g, c)) || c.lose;

/** Yuki's forms: 'cat' always; 'tiger' (a root-kin the size of a Bengal tiger) from Core Formation; 'human' from Nascent Soul. */
export const YUKI_FORMS = {
    cat: { label: 'cat', hit: 0, dmg: [1, 2], name: 'Yuki' },
    tiger: { label: 'great root-kin', hit: 2, dmg: [3, 6], name: 'Yuki (great form)' },
    human: { label: 'human form', hit: 1, dmg: [2, 4], name: 'Yuki' },
};
export const yukiForms = (g) => ['cat', ...(g.yuki.realm >= 2 ? ['tiger'] : []), ...(g.yuki.realm >= 7 ? ['human'] : [])];
export const yukiForm = (g) => (yukiForms(g).includes(g.yuki.form) ? g.yuki.form : 'cat');

/** Win a fight outright (the one-move finish): XP and kills as a normal win, no combat screen. */
export function instantWin(g, enc) {
    const e = combatHooks.before ? (combatHooks.before(g, enc) || enc) : enc;
    meetFoe(g, e.id); // v0.11.115 (MA3, FX): a meeting all the same
    if (e.night) g.flags.night_fight = true; // v0.11.92 (O1): a night fight costs sleep, even one ended in one move
    g.stats.kills += e.enemies.length;
    const xp = awardFightXp(g, e.style, e.band || 'standard').concat(yukiSitsOut(g, e) || e.net ? [] : awardYukiFightXp(g, e.band || 'standard')); // v0.11.251 (RV-A, XO): none for her where the net is the fight's // v0.11.82; v0.11.89 (X1) awardFightXp
    g.lastWin = { id: e.id, degree: e.degree || 3, next: e.win, one: true }; // v0.11.251 (RV-A, XO): `one`, won in one move
    advance(g, 1);
    return { lines: xp, next: e.win, enc: e };
}

export function startCombat(g, enc0) {
    const enc = combatHooks.before ? (combatHooks.before(g, enc0) || enc0) : enc0;
    if (enc.night) g.flags.night_fight = true; // v0.11.92 (O1): a night fight costs sleep
    g.combat = {
        id: enc.id,
        round: 1,
        win: enc.win,
        lose: enc.lose,
        flee: enc.flee || null,
        degree: enc.degree || 1,
        band: enc.band || 'standard',
        bladeFormed: false,
        enemies: enc.enemies.map((e) => {
            const t0 = noDiceTune[enc.id]; // v0.9.3: per-fight tuning for the no-dice rules
            const t = !PEOPLE_FIGHTS.has(enc.id) ? { ...(t0 || {}), up: ((t0 && t0.up) || 0) + BEAST_UP } : t0; // v0.9.7: beasts +0.5
            const x = t ? { ...e, dc: e.dc + (t.up || 0), atk: e.atk + (t.up || 0), hp: Math.max(1, Math.round(e.hp * (t.hp || 1))) } : e;
            const heavy = isHeavy(enc, e), read = heavy && stanceRead(g, enc.id); // v0.11.267 (P35-A, CT-C)
            return { ...x, hpMax: x.hp, staggered: false, ...(heavy ? { heavy: true } : {}), ...((!heavy || read) && PEOPLE_FIGHTS.has(enc.id) && !NO_POSTURE.has(enc.id) ? { postures: true } : {}) }; // v0.11.113 (DA1, TL); v0.11.114 (PA2, PT)
        }),
        log: [enc.intro || 'Combat!'],
        ...(enc.net ? { netted: true } : {}), // v0.11.251 (owner pick P21-E, NT): Lu Han's net holds Yuki for the whole fight
    };
    const mem = meetFoe(g, enc.id); // v0.11.115 (MA3, FX)
    const def = FOE_DEFENCE_OF[enc.id] ? Math.min(FOE_DEFENCE_OF[enc.id].max, (g.stats.foes[enc.id] - 1) * FOE_DEFENCE_OF[enc.id].step) : 0; // v0.11.252 (P22-A, FD)
    if (def > 0) g.combat.memDef = def;
    if (mem > 0) { g.combat.mem = mem; g.combat.log.push(memoryLine(g.stats.foes[enc.id] - 1, mem, def)); }
    g.combat.log.push(...traitLines(g, g.combat.enemies, enc.id)); // v0.11.113 (DA1, TD)
    if (enc.style) {
        Object.assign(g.combat, { style: enc.style, yukiOut: yukiSitsOut(g, enc), ...(enc.opening ? { opening: enc.opening } : {}) }); // v0.11.82
        g.combat.log.push(SPAR_TEXT.terms); // v0.11.114 (PA2, SF + YD)
        if (enc.style === 'unarmed' && unarmedMastery(g) > 0) g.combat.log.push(SPAR_TEXT.mastery.replace('{n}', g.stats.unarmed).replace('{b}', unarmedMastery(g))); // UM
    }
    return g.combat;
}

/** v0.11.113 (owner pick DA1; research.md #43, #45, #133): foes show their hand. Each trait, read off the foe's fields, has a
 *  tag (after its name on the fight screen) and a line (once, when the fight starts). Texts Fable's (rule 10). */
export const FOE_TRAITS = {
    yuki: { tag: 'goes for Yuki', line: '{foe} has looked you both over and settled on the smaller one.' },
    flies: { tag: 'flies', line: '{foe} has wings. The air will not keep you out of its reach.', grounded: '{foe} has wings. You have the ground, for now.' },
    plated: { tag: 'plated', line: '{foe} is armoured. Bone will lose some of itself on that; raw Qi will not.', pierced: '{foe} is armoured. Sung bone no longer minds; raw Qi never did.' },
    heavy: { tag: 'hits hard', line: '{foe} hits hard, and winds up before its worst. Watch for it.', person: '{foe} hits hard, and settles into a stance before the worst of it. Watch for the stance.',
        read: '{foe} hits hard. His sword-form reads like the blade you have practised: the stance ahead of the worst blow is also a speech. Speeches can be interrupted.' }, // v0.11.267 (P35-A, CT-C; Fable's; RV-A L2W, the review's L2)
    postures: { tag: 'postures', line: '{foe} came with things to say about face, and will stop the fight to say them. Listen for the breath before it.' }, // v0.11.114 (PA2, PT; Fable's)
    moods: { tag: 'moods', line: '{foe} has moods, and wears them a round early. The singing inside it changes key.' },
    thief: { tag: 'thief', line: '{foe} is watching your supplies more closely than it is watching you.' },
};
/** A foe's traits, in FOE_TRAITS order. */
export const foeTraits = (e) => Object.keys(FOE_TRAITS).filter((k) => ({ yuki: e.prefersSmall, flies: e.flies, plated: (e.dr || 0) > 0, heavy: e.heavy, postures: e.postures, moods: e.moods, thief: e.thief })[k]);
/** v0.11.113 (DB1, C): a foe's name into a line; "The …" is lower-cased when it doesn't start the line. */
export const foeFill = (t, name) => t.replace('{foe}', t.indexOf('{foe}') > 0 && /^The /.test(name) ? `t${name.slice(1)}` : name);
/** v0.11.113 (DB1, P, W): the line for a trait in this fight: people's wording for a heavy person (PEOPLE_FIGHTS); plated
 *  once sung bone pierces armour (bone tier 3+); flies while James can't fight from the air. Texts Fable's. */
export const traitLine = (g, k, id, e) => (k === 'heavy' && PEOPLE_FIGHTS.has(id) ? (e?.postures ? FOE_TRAITS.heavy.read : FOE_TRAITS.heavy.person) : k === 'plated' && boneTier(g) >= 3 ? FOE_TRAITS.plated.pierced
    : k === 'flies' && !airFights(g) ? FOE_TRAITS.flies.grounded : FOE_TRAITS[k].line);
/** The trait lines for a fight's start: each trait once, named for the first foe that has it. */
// v0.11.267 (P35-A, CT-C): a read stance has its own heavy line, so the postures line goes to a foe that only postures, if any
export const traitLines = (g, enemies, id) => Object.keys(FOE_TRAITS).map((k) => { const has = (x) => foeTraits(x).includes(k); const e = (k === 'postures' && enemies.find((x) => has(x) && !x.heavy)) || enemies.find(has); return e ? foeFill(traitLine(g, k, id, e), e.name) : null; }).filter(Boolean);
/** DA1 (TL): an armed fight's foes that hit for HEAVY_DMG or more land a big blow every TELL_EVERY rounds (× BIG_BLOW
 *  damage), shown the round before; guard avoids it outright, the needle's stagger and the spear's hold stop it as any attack.
 *  Not the rot ape (NO_TELL; measured: the story test's smart bots 47.4 → 35.0% there, Act 1's wall is the retune's).
 *  v0.11.266 (owner pick P34-A, TP): from the prologue on (was Act 1 only); a heavy person doesn't posture. Measured before the
 *  pick (project/research/p34-measure.md): the fight lab's pooled smart 69.4 → 63.8%, collectors 73.2 → 45.2%; the models'
 *  whole game on Coil 1: Completionist 25 → 0%, Cultivator 27.5 → 0%, Farmer 15 → 0%; Careful's prologue 2.10 → 3.88 Coils. */
export const HEAVY_DMG = 5, TELL_EVERY = 3, BIG_BLOW = 2;
export const NO_TELL = new Set(['rot_ape']);
/** v0.11.266 (owner pick LF-A, the P34-A review's M1): not in the Long Forest's fights (`lf_` ids; never measured with tells:
 *  its beasts got easier with them, Fang Wei lost Say something), so they play as in v0.11.265. */
export const lfFight = (id) => String(id || '').startsWith('lf_');
/** v0.11.267 (owner pick P35-A, CT-C): a heavy person's stance reads as a posture once James has practised the blade enough
 *  (g.stats.weapons.blade, rounds, kept across every Coil): then the big-blow round is a speech too, and Say something stops it.
 *  The tribute only (Lu Han). Measured (the models, long calendar, 40 games; project/research/p35-measure.md): the whole game on
 *  Coil 1 Completionist 0 → 20%, Cultivator 0 → 20%; Careful and the Sociable unchanged (3.88 / 4.95 Coils; blade rounds at the
 *  first tribute 1.4, by the fourth 14.5). */
export const STANCE_READ_OF = { collectors: 20 };
export const stanceRead = (g, id) => STANCE_READ_OF[id] != null && (g.stats?.weapons?.blade || 0) >= STANCE_READ_OF[id];
const isHeavy = (enc, e) => !enc.style && (e.dmg || 0) >= HEAVY_DMG && !NO_TELL.has(enc.id) && !lfFight(enc.id); // TP: no act gate; LF-A
/** Is this foe's big blow (or, for a foe that goes for Yuki, its lunge) due this round? */
export const bigBlowDue = (c, e) => !!(e.heavy && e.hp > 0 && c.round % TELL_EVERY === 0);
/** DA1 (HD): a foe with moods (the Gardeners' Guardian): hungry rounds (James's hits heal it), proud rounds (his hits do double), plain. */
export const moodOf = (c, e) => (e?.moods ? (c.round % 3 === 2 ? 'hungry' : c.round % 3 === 0 ? 'proud' : 'plain') : 'plain');
export const TELL_TEXT = {
    big: ['{foe} draws back and sets its weight. The next one will be the big one.', '{foe} goes very still, gathering. Something large is coming next round.', '{foe} rears up and takes its time about it. Next round, the big blow.'],
    bigRead: ['{foe} sets the back foot and lifts the blade to ancestral height. Next round, the heaviest stroke and the address that goes with it. Talk, or guard.',
        '{foe} draws the red along the steel. Next round, the big one arrives with remarks. Interrupt, or guard.',
        '{foe} opens the old form, which you now recognise as a preamble. Next round, the double blow and a lecture on standing. Speak up, or guard.'], // v0.11.267 (P35-A, CT-C; Fable's; RV-A CUT, the review's M1): a read stance, one line for both
    bigPerson: ['{foe} draws back a pace and sets both feet. The next one will be the big one.', '{foe} goes very still, gathering Qi. Something decisive is coming next round.', '{foe} lowers one hand and takes a long breath over it. Next round, the big blow.'], // DB1 (P): people's wording (Shen Qiu, Fang Wei)
    bigAvoided: '{foe} brings the big blow down on the place you have just left.',
    bigLands: '  The big blow: double.',
    lunge: '{foe} has stopped looking at you. It is looking at Yuki. Next round it lunges.',
    covered: '{foe} lunges at Yuki — and meets you instead. She watches from behind your guard.',
    hungry: 'The singing inside {foe} thins to a whine. It is hungry: next round, your hits feed it.',
    proud: '{foe} draws itself up to its full height, the voice swelling. Proud: next round, hits land double.',
    fed: '{foe} takes the blow in and grows over it, pleased. +{n} HP.',
    proudHit: '  It was too proud to move: double.',
    theft: '{foe} makes off with your {item}.',
    guardBig: 'avoids the big blow', guardYuki: 'covers Yuki',
    holdBig: 'A big blow is coming this round: guarding avoids it outright.',
    holdYuki: 'A lunge at Yuki is coming this round: guarding puts you between it and her.',
};
/** v0.11.114 (owner pick PA2; texts Fable's, rule 10): posture and Say something (#132). */
export const SAY_TEXT = {
    tells: ['{foe} steps back, straightens, and arranges a grave expression. Next round, a speech about face.',
        '{foe} lifts a chin and draws the breath of someone with ancestors to mention. Next round they get mentioned.',
        '{foe} lowers both hands and looks at you the way a magistrate looks at a stain. Next round, a few words on what is owed.'],
    landed: ['"Is there much more of this?" you ask. {foe} stops mid-sentence, loses the place, and will spend the next round looking for it.',
        '"Sorry, how many generations was that? I lost count at the third." {foe} goes back to count, and is busy this round and the next.',
        'You wait for the first pause. "Noted," you say. {foe} had a good deal more prepared and cannot now find any of it, this round or the next.'],
    landedRead: ['"Is the height structural?" you ask. {foe} stays poised at the stroke\'s peak, address unbegun, and needs this round and the next to remember how it opened.',
        '"Will the remarks be circulated afterwards?" you ask. The red gutters on the steel. {foe} has lost the opening sentence and gives up two rounds to hunting for it.',
        '"Could we skip to the conclusions?" you say, across the preamble. {foe} halts with the form half open; neither blow comes, now or next round, while he finds his heading.'], // v0.11.267 (P35-A RV-A, Pay-F; Fable's): a read stance's replies, paired with TELL_TEXT.bigRead by index
    unheard: 'You say something dry. Nobody had stopped to make a speech, so it lands as a man talking with his hands down.',
    stunned: '{foe} is still looking for the place in the speech.',
    tag: 'cuts a speech short · no guard', tagNow: 'the speech is now', tagNowMany: 'the speeches are now', // v0.11.279 (P47-B RV-A, L5; Fable's run D): two or more speakers (main.js)
    hold: 'A dry word. Said into a speech, it costs the speaker this round\'s attack and the next; said at any other time it does nothing, and you are not guarding while you say it.',
    holdNow: 'A speech is coming this round: say something and it never finishes.',
    holdNowMany: 'More than one speech is coming this round. A remark ends one only; the other speakers still swing, and your guard is down.', // v0.11.279 (owner picks P47-B, D1; L3; Fable's run B, Claude's cut): two or more foes posturing (main.js)
};
/** v0.11.114 (owner pick PA2; texts Fable's): spar rules (#136), Yield, unarmed mastery (#63). */
export const SPAR_TEXT = {
    out: '{foe} is in the dust, and by the terms stays there.',
    terms: 'The terms: anyone you wear down to half is in the dust and stays there. You may yield whenever you like.',
    yieldLabel: 'Yield', yieldTag: 'lose now · keep your HP',
    yieldHold: 'Concede at once. The fight counts as lost, but you walk away with the HP you have instead of being beaten down to 3.',
    yielded: 'You step back and open your hands. "Yours." It costs some face. You were not using it.',
    yieldConfirm: 'Tap Yield again to concede the fight.', // PB1 (YC): as Bite the tail's
    mastery: 'Your hands remember {n} rounds of this, whatever the Coil forgot: +{b} to your fists.',
    masteryUp: 'Something in your knuckles settles into place. Bare-handed, you are now at +{b}.',
};
/** v0.11.115 (owner pick MA3; texts Fable's, rule 10): foes remembered (FX), weapon familiarity (W50). */
export const MEMORY_TEXT = {
    met: 'You have fought this fight {times} before. Nobody else here has: +{b} to your attacks.',
    metDef: 'You have fought this fight {times} before. Nobody else here has: +{b} to your attacks, +{d} to your defence.', // v0.11.252 (P22-A, FD; Fable's)
    up: '{move}, {n} rounds in. Your hands have stopped consulting you about it: +{b} to hit.',
    upQi: 'Qi blast, {n} rounds in. There is no bone to blame, so it must be you getting better: +{b} to hit.',
};
const timesText = (n) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);
/** The memory line at a fight's start: `n` earlier meetings, bonus `b`. */
export const memoryLine = (n, b, d = 0) => (d > 0 ? MEMORY_TEXT.metDef.replace('{d}', d) : MEMORY_TEXT.met).replace('{times}', timesText(n)).replace('{b}', b); // v0.11.252 (FD): `d`, the defence
/** The familiarity line when a move's bonus rises (the Qi blast has its own wording). */
export const weaponLine = (label, id, n, b) => (id === 'blast' ? MEMORY_TEXT.upQi : MEMORY_TEXT.up).replace('{move}', label).replace('{n}', n).replace('{b}', b);
/** v0.11.114 (PA2): a foe postures this round (for the Say something card). */
const posturing = (g, e) => postureDue(g.combat, e) && !e.staggered && !e.atBay && !(e.flustered > 0);
export const postureNow = (g) => !!g.combat && g.combat.enemies.some((e) => posturing(g, e));
/** v0.11.279 (owner picks P47-B, D1; L3, the P35 review's L3): how many foes are winding up a speech this round (the hold line for two or more). */
export const postureCount = (g) => (g.combat ? g.combat.enemies.filter((e) => posturing(g, e)).length : 0);
/** v0.11.114 (PA2, SF): in a spar or a brawl a foe worn down to half its HP is out. */
const sparOut = (c, e, lines) => { if (c.style && e.hp > 0 && e.hp <= e.hpMax / 2) { e.hp = 0; lines.push(foeFill(SPAR_TEXT.out, e.name)); } };
/** For the Guard card (this round): a big blow due from a foe guard would meet; a lunge at Yuki due. */
export const bigBlowNow = (g) => !!g.combat && g.combat.enemies.some((e) => bigBlowDue(g.combat, e) && !e.staggered && !e.atBay);
export const lungeNow = (g) => !!g.combat && !g.combat.style && g.yuki.hp > 0 && g.combat.round % TELL_EVERY === 0 && g.combat.enemies.some((e) => e.prefersSmall && e.hp > 0 && !e.staggered && !e.atBay);
export const NO_DICE_ROUND_CAP = 30; // a no-dice fight still undecided after this many rounds is lost: James is spent
const ADAPT_FIGHT_STEP = 0.5, ADAPT_FIGHT_MAX = FOE_MEMORY_MAX; // v0.11.115 (MB1, CC): one cap, shared with the memory
const bandOf = (ratio) => (ratio >= 2 ? 'double' : ratio >= 1 ? 'full' : ratio >= 0.5 ? 'glance' : 'miss');

/** A no-dice round (v0.9.3): check ÷ DC in bands. Hits: ≥ 2 double, ≥ 1 full, ≥ 0.5 a glancing blow (half), below a miss.
 *  Defence the same way round: ≥ 1 avoided, ≥ 0.5 half the damage, below the full blow. Intuitive Aptitude: each miss
 *  or glance raises that action's check by 0.5 for the rest of the fight (up to +2); Yuki adapts the same way. */
function stepNoDice(g, actionId, targetIdx) {
    const c = g.combat;
    c.adapt = c.adapt || {};
    const lines = [];
    actionId = fightAction(g, actionId); // v0.10.4: a form he can't sing yet; v0.11.82: and the fight's style
    if (c.opening && c.round === 1) lines.push(c.opening); // v0.11.82: the brawl's first line
    { const st = stanceNow(g) ? c.stance : null; if (st !== (c.stanceSaid || null)) { lines.push(st ? STANCE_TEXT.take[st] : STANCE_TEXT.drop); c.stanceSaid = st; } } // v0.11.296 (P64-A): the stance taken or dropped since the last round
    if (waitLeft(g, actionId) > 0) { lines.push(SONG_TEXT.waiting.replace('{move}', actionLabel(g, actionId, COMBAT_ACTIONS[actionId].label))); actionId = 'guard'; } // v0.11.116 (WA2, CDB): a stale tap
    const act = { ...COMBAT_ACTIONS[actionId], label: actionLabel(g, actionId, COMBAT_ACTIONS[actionId].label) };
    const living = c.enemies.filter((e) => e.hp > 0);
    const target = living[Math.min(targetIdx, living.length - 1)];
    let guard = false;
    c.aloft = false; // v0.11.112 (FF1): set below when this round's darts or blast are thrown from the air
    const foeHp0 = c.enemies.map((e) => e.hp), jamesHp0 = g.james.hp; // v0.11.121 (AS1): for the stalemate; RV1 (PF): each foe's own
    const songed = songPays(g, actionId); // v0.11.116 (WA2, SG): the song pays instead of Qi
    const formed = songed || (act.keeps === 'blade' && c.bladeFormed) || (act.keeps === 'spear' && c.spearFormed) || (act.keeps === 'flail' && c.flailFormed) || (act.field && c.fieldUsed); // a used field costs nothing (and does nothing)
    const qiNeed = formed ? 0 : actionCost(g, act);
    if (songed) { c.song -= SONG_COST[actionId]; lines.push(SONG_TEXT[actionId].replace('{n}', SONG_COST[actionId])); }
    if (qiNeed && !spendQi(g, qiNeed)) {
        lines.push(`Not enough Qi for ${act.label} — you fall back on guarding.`);
        guard = true;
    } else {
        if (act.keeps === 'blade' && !c.bladeFormed) { c.bladeFormed = true; lines.push(`White wraithbone slides out of your palm and sets: ${act.label.toLowerCase()}.`); }
        if (act.keeps === 'spear' && !c.spearFormed) { c.spearFormed = true; lines.push('A long white shaft grows out of your fist and keeps growing: a bone spear.'); }
        if (act.keeps === 'flail' && !c.flailFormed) { c.flailFormed = true; lines.push(FLAIL_SUNG); } // v0.11.107 (NK1)
        if (airFights(g) && !c.style && AIR_STRIKE_ACTIONS.has(actionId)) c.aloft = true; // v0.11.112 (FF1, AG1): paid for, so thrown from the air (Act 1 on)
        if (act.salve) { // v0.11.295 (P63-A, SV-15): the salve, then the round given ground
            guard = true; c.salved = true;
            addItem(g, 'bracket_salve', -1);
            const before = g.james.hp; g.james.hp = Math.min(jamesHpMax(g), g.james.hp + salveHeal(g));
            lines.push(GEAR_FIGHT_TEXT.salve.replace('{n}', Math.round((g.james.hp - before) * 10) / 10));
        } else if (act.guard) {
            guard = true;
            lines.push('You give ground, watching for the opening.');
        } else if (act.remark) { // v0.11.114 (PA2, SS): the target if it postures, else the first foe that does
            const pe = [target, ...living].find((e) => e && posturing(g, e)); // v0.11.279 (P47-B RV-A, the review's L6): the hint's rule (postureNow, postureCount)
            if (pe) { pe.flustered = SAY_ROUNDS; const pool = pe.heavy ? SAY_TEXT.landedRead : SAY_TEXT.landed; lines.push(foeFill(pool[Math.floor(c.round / TELL_EVERY) % pool.length], pe.name)); } else lines.push(SAY_TEXT.unheard); // v0.11.267 (RV-A, Pay-F): a read stance gets its own reply
        } else if (act.qshield) {
            c.qshieldHp = qiShield(g); lines.push(QI_SHIELD_TEXT.raise); // v0.11.95 (Q1): this round only
        } else if (act.field) {
            if (c.fieldUsed) lines.push('The ground is already broken. There is nothing left in it to sing.');
            else { c.field = FIELD_ROUNDS; c.fieldUsed = true; lines.push('Bone spikes punch up through the ground around you, ankle-high and very sincere.'); }
        } else {
            if (act.keeps === 'blade' && fragileKnife(g)) { // v0.10.4: broke every swing below T1 L8; v0.11.104 (GW2, K): after knifeSwings swings
                c.knifeSw = (c.knifeSw || 0) + 1;
                if (c.knifeSw >= knifeSwings(g)) { c.knifeSw = 0; c.bladeFormed = false; lines.push('The knife shatters on the swing. You will have to sing another.'); }
            }
            const T = c.style === 'unarmed' ? 1 : boneTier(g); // v0.11.82: fists pierce nothing
            const targets = act.id === 'dart' && T >= 4 ? living.slice(0, T >= 5 ? living.length : 2)
                : act.sweep ? [target, ...living.filter((e) => e !== target).slice(0, act.sweep - 1)] : [target]; // v0.11.107 (NK1): the flail, the target and one more
            const key = songed ? sungKey(g) : actionId; // v0.11.116 (WA2, SH): a needle the song pays for uses the blade's practice; WB1 (SP): or its own, if better
            const kLabel = key === 'blade' && songed ? actionLabel(g, 'blade', COMBAT_ACTIONS.blade.label) : act.label;
            let learned = false, landed = false;
            const w0 = weaponMastery(g, key), a0 = fightAdapt(c, key); // v0.11.115 (MA3, W50): counted below, after this round's checks; MB1 (SA): every target at the value the card shows
            for (const tg of targets) {
                const r = rollCheck(g, act.skill, tg.dc + act.dcMod, a0 + (act.unarmed ? unarmedMastery(g) : w0) + stanceAtk(g)); // v0.11.296 (P64-A): Flowing's −1 // v0.11.114 (PA2, UM); v0.11.115 (MA3: the memory, FX; the move's familiarity, W50)
                const band = T >= 10 && r.ratio < 1 && act.id !== 'blast' ? 'full' : bandOf(r.ratio); // v0.11.100 (SB1, T): the T10 no-miss is the constructs' (the sung weapons'), not the Qi blast's
                lines.push(`${act.label}${targets.length > 1 ? ` → ${tg.name}` : ''}: ${checkText(r)} — ${{ double: 'a clean, deep hit', full: 'hit', glance: 'a glancing blow', miss: 'miss' }[band]}`);
                if ((band === 'glance' || band === 'miss') && !learned && learnedSoFar(c, key) < ADAPT_FIGHT_MAX) { c.adapt[key] = (c.adapt[key] || 0) + ADAPT_FIGHT_STEP; learned = true; lines.push(`  You read the opening better. (+${ADAPT_FIGHT_STEP} to ${kLabel} this fight)`); } // v0.11.115 (MA3, FX): not past the cap the memory shares
                if (band === 'miss') continue;
                let dmg = dmgRoll(g, actionDmg(g, act)) * (band === 'double' ? 2 : 1);
                if (band === 'glance') dmg = Math.floor(dmg / 2);
                dmg = stanceHit(g, dmg); // v0.11.296 (P64-A): Striking ×1.5, Rooted −1 (before the foe's armour, as measured)
                if (act.pierce && T < 3 && (tg.dr || 0) > 0 && !c.blastPierced) { c.blastPierced = true; lines.push(`  ${QI_BLAST_PIERCE.replace('{foe}', tg.name)}`); }
                dmg = Math.max(0, dmg - (T >= 3 || act.pierce ? 0 : (tg.dr || 0))); // v0.11.95 (Q1): the Qi blast ignores armour
                const mood = moodOf(c, tg); // v0.11.113 (DA1, HD)
                if (mood === 'hungry' && dmg > 0) { const h0 = tg.hp; tg.hp = Math.min(tg.hpMax, tg.hp + dmg); lines.push(`  ${foeFill(TELL_TEXT.fed, tg.name).replace('{n}', Math.round((tg.hp - h0) * 10) / 10)}`); continue; } // DB1 (F): what it really healed
                if (mood === 'proud' && dmg > 0) dmg *= 2;
                tg.hp -= dmg;
                if (dmg > 0) landed = true; // WB1 (SD; review low 3): only a hit that does damage raises the song (not one armour soaks to 0 or a hungry foe takes in)
                lines.push(`  ${tg.name} takes ${dmg}${band === 'double' ? ' (double damage)' : ''}.`);
                if (mood === 'proud' && dmg > 0) lines.push(TELL_TEXT.proudHit);
                sparOut(c, tg, lines); // v0.11.114 (PA2, SF)
                if (act.stagger && tg.hp > 0 && (band !== 'glance' || songed)) { tg.staggered = true; lines.push(act.unarmed ? `  ${tg.name} hits the dust and takes a moment to work out which way is up.` : `  ${tg.name} staggers.`); } // v0.11.82: the throw's line Fable's
                if (act.reach && tg.hp > 0 && band !== 'glance') { tg.atBay = true; lines.push(`  ${tg.name} is held at the spear's length.`); }
            }
            if (!act.unarmed) { // v0.11.115 (MA3, W50): a round of this move, kept across every Coil
                const w = g.stats.weapons || (g.stats.weapons = {});
                w[key] = (w[key] || 0) + 1;
                if (weaponMastery(g, key) > w0) lines.push(weaponLine(kLabel, key, w[key], weaponMastery(g, key)));
            }
            if (WAIT[actionId]) { c.wait = c.wait || {}; c.wait[actionId] = c.round + WAIT[actionId] + 1; } // v0.11.116 (WA2, CDB): the move's own wait
            if (act.keeps && landed && (c.song || 0) < SONG_MAX) { c.song = (c.song || 0) + 1; lines.push(SONG_TEXT.rise.replace('{weapon}', act.label).replace('{n}', c.song).replace('{max}', SONG_MAX)); } // SG
        }
    }
    const ct = !c.style && boneTier(g) >= 7 ? c.enemies.find((e) => e.hp > 0) : null; // v0.11.82: no construct in a spar or a brawl
    if (ct) { const dmg = Math.round(boneMult(g) * 2); ct.hp -= dmg; lines.push(`Your bone construct strikes ${ct.name}: ${dmg}.`); } // v0.11.104 (GW2): by level
    let shield = !c.style && boneTier(g) >= 8;
    const yt = c.enemies.find((e) => e.hp > 0);
    if (yt && g.yuki.hp > 0 && !c.yukiOut && !c.netted) { // v0.11.82 (Y1): she watches a spar or a brawl unless human
        const form = YUKI_FORMS[yukiForm(g)];
        const yv = Math.round((skillCheck(yukiFightSkill(g)) + form.hit + (c.adapt.yuki || 0)) * 10) / 10;
        const d = noDiceDc(yt.dc);
        const band = bandOf(yv / d);
        const verb = { cat: ['claws find a mark', 'a hiss and a swipe at air'], tiger: ['a paw the size of a shovel lands', 'jaws close on air'], human: ['a white blur and a strike', 'a sidestep, nothing more'] }[yukiForm(g)];
        lines.push(`${form.name}: Fight ${yv} / DC ${d} — ${band === 'miss' ? verb[1] : band === 'glance' ? 'a graze' : verb[0]}`);
        if ((band === 'glance' || band === 'miss') && (c.adapt.yuki || 0) < ADAPT_FIGHT_MAX) c.adapt.yuki = (c.adapt.yuki || 0) + ADAPT_FIGHT_STEP;
        if (band !== 'miss') {
            let dmg = Math.round((form.dmg[0] + form.dmg[1]) / 2) * (band === 'double' ? 2 : 1);
            if (band === 'glance') dmg = Math.floor(dmg / 2);
            dmg = Math.max(0, dmg - (yt.dr || 0));
            yt.hp -= dmg; lines.push(`  ${yt.name} takes ${dmg}.`); sparOut(c, yt, lines); // v0.11.114 (PA2, SF)
        }
    }
    for (const e of c.enemies) {
        if (e.hp <= 0) continue;
        if (e.flustered > 0) { const first = e.flustered === SAY_ROUNDS; e.flustered--; e.staggered = false; e.atBay = false; if (!first) lines.push(foeFill(SAY_TEXT.stunned, e.name)); continue; } // v0.11.114 (PA2, SS); PB1 (HC; Fable's review, high 1): a stagger or hold on a stunned foe is spent with it, so it loses two rounds, never more
        if (e.staggered) { e.staggered = false; lines.push(c.style === 'unarmed' ? `${e.name} is still getting up.` : `${e.name} is still reeling.`); continue; }
        if (e.atBay) { e.atBay = false; lines.push(`${e.name} can't get past the spear.`); continue; }
        if (e.prefersSmall && g.yuki.hp > 0 && c.round % 3 === 0) { // every third round it goes for the small one
            const covered = guard && !c.style; // v0.11.113 (DA1, TY): the lunge is shown a round early, so any guard covers her (v0.11.4: the buckler only)
            const dodge = covered || skillCheck(yukiFightSkill(g)) + 1 >= noDiceDc(e.atk); // v0.11.118 (YK1, FE)
            lines.push(covered ? foeFill(TELL_TEXT.covered, e.name) : `${e.name} lunges at Yuki — ${dodge ? 'she is not there' : 'it connects'}.`);
            if (!dodge) g.yuki.hp = Math.max(1, g.yuki.hp - hitDamage(e.dmg, e.realm, g.yuki.realm, yukiDr(g)));
            continue;
        }
        if (shield && !(c.aloft && !e.flies)) { shield = false; lines.push(`${e.name} attacks — your construct steps into the blow.`); continue; } // v0.11.112 (AF1, S): not spent on a foe that can't reach
        if (c.field > 0) { const th = fieldDamage(g); e.hp -= th; lines.push(`${e.name} comes through the spikes: ${th}.`); if (e.hp <= 0) continue; }
        if (c.aloft && !e.flies) { lines.push(AIR_TEXT.reach.replace('{foe}', e.name)); continue; } // v0.11.112 (FF1)
        const big = bigBlowDue(c, e); // v0.11.113 (DA1, TL)
        if (big && guard) { lines.push(foeFill(TELL_TEXT.bigAvoided, e.name)); continue; } // DB1 (P): Fable kept it for people too
        const r = rollCheck(g, 'GU', e.atk, (guard ? guardBonus(g) : 0) + (c.memDef || 0) + stanceDef(g, guard)); // v0.11.296 (P64-A): the stance's defence (Rooted's Guard +1) // v0.11.252 (P22-A, FD): the tribute remembered on defence
        if (r.ratio >= 1) { lines.push(`${e.name} attacks: you defend (${checkText(r)}) — avoided.`); continue; }
        let dmg = Math.max(0, insightBlow(g, hitDamage(e.dmg, e.realm, g.james.realm, jamesDr(g))) - stanceDr(g)); // v0.11.288 (P56-A): the 'blow' Insights; v0.11.296 (P64-A): Rooted's DR +1 after them, as measured
        const soaked = []; // v0.11.95 (Q1): the Qi shield soaks the blow first (as measured), what gets through is halved as before; its lines after the attack's (review)
        if (c.qshieldHp > 0 && dmg > 0) {
            const t1 = (x) => Math.round(x * 10) / 10; // v0.11.104 (SH1, S1): the soak is in tenths; every step to 0.1, so no float noise reaches the log or HP
            const a = t1(Math.min(c.qshieldHp, dmg)); c.qshieldHp = t1(c.qshieldHp - a); dmg = t1(dmg - a);
            soaked.push(QI_SHIELD_TEXT.soak.replace('{foe}', e.name).replace('{n}', a));
            if (c.qshieldHp <= 0 && QI_SHIELD_TEXT.spent) soaked.push(QI_SHIELD_TEXT.spent);
            if (dmg <= 0) { lines.push(`${e.name} attacks: you defend (${checkText(r)}).`, ...soaked); continue; }
        }
        if (r.ratio >= 0.5) dmg = Math.floor(dmg / 2);
        let braced = null;
        const piece = gearOf(g, 'armour'); // v0.11.295 (P63-A, GM-a): an armour piece braces once every BRACE_WAIT rounds: the first blow that lands that round, and any after it, halved again
        if (piece && dmg > 0 && (c.braceAt == null || c.braceAt === c.round || c.round - c.braceAt >= BRACE_WAIT)) {
            if (c.braceAt !== c.round) { c.braceAt = c.round; braced = foeFill(GEAR_FIGHT_TEXT.brace.replace('{piece}', (combatHooks.pieceName?.(piece) || piece)), e.name); /* the review's L3: "as the Bog-Mother lands" */ }
            dmg = Math.floor(dmg / 2);
        }
        if (big) dmg *= BIG_BLOW;
        g.james.hp = hpAfterBlow(g, dmg); // v0.11.288 (P56 review, L4)
        lines.push(`${e.name} attacks: you defend (${checkText(r)}) — ${r.ratio >= 0.5 ? 'it only half lands' : 'it lands'}: ${dmg} (DR ${Math.round((jamesDr(g) + stanceDr(g)) * 10) / 10}).`, ...soaked);
        if (braced) lines.push(braced); // v0.11.295 (P63-A, GM-a)
        if (big) lines.push(TELL_TEXT.bigLands);
        if (e.thief && !c.stole && dmg > 0 && combatHooks.steal) { const k = combatHooks.steal(g); if (k) { g.inventory[k]--; c.stole = true; lines.push(foeFill(TELL_TEXT.theft, e.name).replace('{item}', itemNames[k]?.name || k)); } } // v0.11.113 (DA1, CS)
    }
    // v0.11.121 (owner pick AS1): the air stalemate: a stuck round, the warning at the third, the fight lost at the sixth
    const standing = c.enemies.filter((e) => e.hp > 0);
    const stuck = c.aloft && standing.length > 0 && standing.every((e) => !e.flies) && g.james.hp >= jamesHp0
        && c.enemies.every((e, i) => e.hp >= foeHp0[i]);
    c.stall = stuck ? (c.stall || 0) + 1 : 0;
    if (c.stall === AIR_STALL_WARN) lines.push(airStallLine(c, 'warn', standing[0].name));
    if (c.stall >= AIR_STALL_END) c.stalled = standing[0].name;
    if (!c.stalled && c.enemies.some((e) => e.hp > 0) && g.james.hp > 0 && c.round + 1 <= NO_DICE_ROUND_CAP) { // v0.11.113 (DA1): next round's moves, shown now; DB1 (L): only if that round comes
        const next = c.round + 1, bigT = PEOPLE_FIGHTS.has(c.id) ? TELL_TEXT.bigPerson : TELL_TEXT.big;
        for (const e of c.enemies) {
            if (e.hp <= 0) continue;
            if (e.heavy && e.postures && next % TELL_EVERY === 0) lines.push(foeFill(TELL_TEXT.bigRead[Math.floor(next / TELL_EVERY) % TELL_TEXT.bigRead.length], e.name)); // v0.11.267 (P35-A, CT-C)
            else if (e.heavy && next % TELL_EVERY === 0) lines.push(foeFill(bigT[Math.floor(next / TELL_EVERY) % bigT.length], e.name));
            else if (e.postures && next % TELL_EVERY === 0) lines.push(foeFill(SAY_TEXT.tells[Math.floor(next / TELL_EVERY) % SAY_TEXT.tells.length], e.name)); // v0.11.114 (PA2, PT)
            if (e.prefersSmall && !c.style && g.yuki.hp > 0 && next % TELL_EVERY === 0) lines.push(foeFill(TELL_TEXT.lunge, e.name));
            const m = moodOf({ round: next }, e);
            if (m !== 'plain') lines.push(foeFill(TELL_TEXT[m], e.name));
        }
    }
    if (c.field > 0) c.field--;
    delete c.qshieldHp; // v0.11.95: the shield lasts the round
    delete c.aloft; // v0.11.112 (FF1): so does the air
    return lines;
}

/** v0.11.117 (owner pick TW1, PW; research.md #62): the threat word. The fight a story choice leads to, played on a copy with the
 *  plainest tactic (the blade alone: under the rhythm, swing then guard) from James's state now; the word says how it went.
 *  Measured (the fight lab, 300 games, 7,642 fights): lost 22.6% (smart play still wins 28.3%, random 4.4%), won under
 *  THREAT_LOW% HP 6.6% (random 57.7%), under THREAT_HIGH% 21.0% (94.7%), the rest 49.8% (99.3%). Words, no numbers; texts Fable's. */
export const THREAT_LOW = 30, THREAT_HIGH = 70, THREAT_STEPS = 400;
export const THREAT_TEXT = {
    words: ['losing', 'narrow', 'costly', 'clean'],
    hold: ['With the blade alone, swing and guard, you lose this one. A better fight than that might not.',
        'With the blade alone, swing and guard, you win this one with very little of you left. A better fight costs less.',
        'With the blade alone, swing and guard, you win this one and pay for it. A better fight costs less.',
        'With the blade alone, swing and guard, you win this one and keep most of your HP. A better fight costs less still.'],
    fists: ['With your fists alone, stepping in and hitting every round, you lose this one. A better fight than that might not.', // TX1 (UB; review low 3): Bao's brawl
        'With your fists alone, stepping in and hitting every round, you win this one with very little of you left. A better fight costs less.',
        'With your fists alone, stepping in and hitting every round, you win this one and pay for it. A better fight costs less.',
        'With your fists alone, stepping in and hitting every round, you win this one and keep most of your HP. A better fight costs less still.'],
};
/** Play `enc` on `g` (already a copy: it is changed) with the blade alone; the story's hooks prepare it first, then stay off
 *  (no second preparation, no Coil ending). Returns the band: 0 lost; else by the share of the HP James started with that the
 *  fight cost (TX1, HL; Fable's review, mediums 1–2: an untouched win from low HP is clean): 1 more than THREAT_HIGH%,
 *  2 THREAT_LOW–THREAT_HIGH%, 3 under THREAT_LOW%. HP to a whole percent, as the fight lab rounds it (TX1, LR). From full HP the
 *  same bands as measured; from a hurt start 44 of 7,642 lab fights read better (35 costly → clean, 8 narrow → costly, 1 narrow → clean). */
export function plainFight(g, enc0) {
    const keep = { before: combatHooks.before, lose: combatHooks.lose };
    try {
        const enc = keep.before ? (keep.before(g, enc0) || enc0) : enc0;
        combatHooks.before = null; combatHooks.lose = null;
        const pct = () => Math.round((100 * Math.max(0, g.james.hp)) / jamesHpMax(g));
        const hp0 = pct();
        startCombat(g, enc);
        let o = null;
        for (let t = 0; t < THREAT_STEPS && g.combat; t++) { o = combatStep(g, 'blade'); if (o?.done) break; }
        if (o?.done !== 'win') return 0;
        const kept = hp0 > 0 ? (100 * pct()) / hp0 : 0; // the share of his starting HP he still has
        return kept < THREAT_LOW ? 1 : kept <= THREAT_HIGH ? 2 : 3; // narrow: it cost over 70% of his HP; costly: 30–70%; clean: under 30%
    } finally { combatHooks.before = keep.before; combatHooks.lose = keep.lose; }
}

export function combatStep(g, actionId, targetIdx = 0) {
    if (!g.combat) return null;
    return finishRound(g, stepNoDice(g, actionId, targetIdx));
}

/** The end of every round: realm healing, time, win / lose. */
function finishRound(g, lines) {
    const c = g.combat;
    // immortal flesh: from Immortal Ascension, wounds close mid-fight
    const hj = realmShockHpBonus(g.james.realm || 0);
    if (hj > 0 && g.james.hp > 0 && g.james.hp < jamesHpMax(g)) { const before = g.james.hp; g.james.hp = Math.min(jamesHpMax(g), g.james.hp + hj); lines.push(`Your flesh closes: +${Math.round((g.james.hp - before) * 10) / 10} HP.`); }
    const hy = realmShockHpBonus(g.yuki.realm || 0);
    if (hy > 0 && g.yuki.hp > 0) g.yuki.hp = Math.min(yukiHpMax(g), g.yuki.hp + hy);
    if (c.style === 'unarmed') { // v0.11.114 (PA2, UM): a round bare-handed, kept across every Coil (g.stats)
        const b0 = unarmedMastery(g); g.stats.unarmed = (g.stats.unarmed || 0) + 1;
        if (unarmedMastery(g) > b0) lines.push(SPAR_TEXT.masteryUp.replace('{b}', unarmedMastery(g)));
    }
    c.round += 1;
    advance(g, 1);
    c.log = lines;
    const down = c.enemies.every((e) => e.hp <= 0);
    if (down) {
        g.stats.kills += c.enemies.length;
        const xp = awardFightXp(g, c.style, c.band).concat(c.yukiOut || c.netted ? [] : awardYukiFightXp(g, c.band)); // v0.11.251 (NT): no fight XP for her under the net // v0.11.82; v0.11.89 (X1) awardFightXp
        g.lastWin = { id: c.id, degree: c.degree || 1, next: c.win };
        lines.push('', 'It is over.', ...xp);
        const next = c.win;
        g.combat = null;
        return { lines, done: 'win', next };
    }
    if (g.james.hp <= 0 || c.round > NO_DICE_ROUND_CAP || c.stalled) { // v0.11.121 (AS1): or the air stalemate's sixth round
        if (g.james.hp > 0) lines.push('', c.stalled ? airStallLine(c, 'end', c.stalled) : 'Thirty exchanges in, your arms stop answering. You are spent, and they are not.');
        g.combat = null;
        g.james.hp = 1;
        const next = loseTo(g, c);
        return { lines, done: 'lose', next };
    }
    return { lines, done: null };
}

/** v0.11.114 (owner pick PA2, YD; research.md #136): in a spar or a brawl James may yield: the fight is lost at once (its
 *  written lost scene), and he keeps the HP he has. */
export function combatYield(g) {
    const c = g.combat;
    if (!c || !c.style) return null;
    unmeet(g, c.id); // v0.11.115 (MB1, FY): a yielded fight is not a meeting
    g.combat = null;
    advance(g, 1);
    return { lines: [SPAR_TEXT.yielded], done: 'lose', next: c.lose }; // PB1 (LY; review low 2): the fight's own lost scene, never the Coil
}

export function combatFlee(g) {
    const c = g.combat;
    if (!c || !c.flee) return null;
    const worst = Math.max(...c.enemies.filter((e) => e.hp > 0).map((e) => e.atk));
    const r = rollCheck(g, 'GU', worst);
    const lines = [`You run: ${checkText(r)} — ${r.success ? 'you get clear' : 'not fast enough'}.`];
    if (r.success) {
        unmeet(g, c.id); // v0.11.115 (MB1, FY): nor one he got clear of
        const next = c.flee;
        g.combat = null;
        advance(g, 10);
        return { lines, done: 'flee', next };
    }
    const biter = c.enemies.filter((e) => e.hp > 0).reduce((a, e) => (e.dmg > a.dmg ? e : a));
    const dmg = Math.max(0, insightBlow(g, hitDamage(biter.dmg, biter.realm, g.james.realm, jamesDr(g))) - stanceDr(g)); // v0.11.288 (P56-A); v0.11.296 (P64 review M1-a): Rooted's DR +1 on the bite too
    g.james.hp = hpAfterBlow(g, dmg); // v0.11.288 (P56 review, L4)
    lines.push(`Something bites on the way out: −${dmg} HP.`);
    if (c.wait) for (const k of Object.keys(c.wait)) c.wait[k] -= 1; // v0.11.116 (WB1, FR; review low 4): a failed run is a round for the rhythm
    c.stall = 0; // v0.11.121 (AS1, RV1 FR): a failed run is a round on the ground, so the air stalemate's count starts again
    if (g.james.hp <= 0) { g.combat = null; g.james.hp = 1; const next = loseTo(g, c); return { lines, done: 'lose', next }; }
    return { lines, done: null };
}

/* ---------------- saves ---------------- */

/**
 * Save format (v0.8.6): {"fmt":1,"sum":"<FNV-1a of data>","data":"<the game state as JSON>"}.
 * Old plain saves (the state as JSON, no wrapper) still load. State versions are migrated, never rejected.
 */
export const SAVE_FMT = 1;

/** FNV-1a 32-bit hash as 8 hex digits. */
export function fnv1a(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(16).padStart(8, '0');
}

/** Paths of numbers that are NaN or ±Infinity (a broken state must never be written). */
export function badNums(obj, path = 'g', out = []) {
    if (typeof obj === 'number') { if (!Number.isFinite(obj)) out.push(path); }
    else if (obj && typeof obj === 'object') for (const k of Object.keys(obj)) badNums(obj[k], `${path}.${k}`, out);
    return out;
}

/** A save that can't be loaded as it is. kind: empty | unreadable | checksum | tooNew | notSave | badNumbers. */
export class SaveError extends Error {
    constructor(kind, message) { super(message); this.kind = kind; }
}

/** v0.11.260 (owner pick P28-A, OC2): a save this old has no `cal` and runs `migrate` before main.js moves it (`flipFill`), so its act is
 *  read on its own days (Act 1 from the old Day 8, 06:00), not through the long calendar's helpers. */
const oldAct1 = (g) => !!g.flags?.ending && g.scene !== 'epilogue' && g.minutes >= 7 * 1440 + 360;
/** State migrations, oldest first: MIGRATIONS[v] turns a version-v state into version v + 1. */
const MIGRATIONS = {
    1: (g) => { g.tasks = { queue: [] }; }, // v0.9.0: the task queue (empty)
    2: (g) => { Object.assign(g.tasks, { fam: {}, adapt: {}, yuki: { on: false, progress: 0 } }); }, // v0.9.2: familiarity 0 everywhere
    3: (g) => { g.coil = makeCoil(g); }, // v0.9.4: Coil 1; the rewind point is the save as loaded
    4: (g) => { if (g.cal === LONG_CAL ? inAct1(g) : oldAct1(g)) startActCoil(g, 1); else if (g.coil) g.coil.act = 0; }, // v0.9.6: the Coil's act; mid-Act 1 = rewinds to the save as loaded
};

export function migrate(g) {
    if (g.v === undefined) g.v = 1;
    if (g.v > SAVE_VERSION) throw new SaveError('tooNew', `This save is from a newer version of the game (state ${g.v}; this version reads up to ${SAVE_VERSION}).`);
    while (g.v < SAVE_VERSION) { const step = MIGRATIONS[g.v]; if (!step) throw new SaveError('notSave', `No migration from state ${g.v}.`); step(g); g.v += 1; }
    return archiveFill(blFill(readFill(fliesFill(queueDrop(gaoFill(seenFill(oneCount(g))))))));
}
/**
 * v0.11.222 (owner pick J2, TS9: SV): a long-calendar save from before this version has no `calBl`. One still before the Blackroot
 * (the prologue, or story day 10 or earlier; those days don't depend on it) gets the Blackroot's camps (BL_SPAN days a story day: the Elder on Day 103);
 * one already in or past the Blackroot keeps the 5-day road (`calBl: 1`, written so a later load doesn't decide again). Old-calendar
 * saves are not touched. Fills a missing field only.
 */
/**
 * v0.11.226 (owner pick FP1, the flip: MV + DK; roadmap-time.md t's queue item 5): an old-calendar save (no `cal`) moves to the long
 * calendar. Its story day d moves to the first day of d's week (`calStart`), the hour kept; `cal: LONG_CAL`; `calBl` as `blFill` gives it
 * (BL_SPAN before the Blackroot, 1 in or past it); `cal_night` 0 (the week of its story day begins). DK: the day marks move with it (every
 * `key@d` flag, `guardian_lost_day`, `foundation_day`: d → calStart(d); a mark of day 0 or before stays), so a card done today stays done.
 * RV1 (H1, M1): a save at 00:00–03:59 (00:00–04:59 since v0.11.264, P32-A L2: the one clock's night) is on the night after waking day
 * d − 1: `cal_night` 6 (the week's seventh night) and that waking day's marks to calEnd(d − 1).
 * The Coil's rewind point moves the same way (Day 1 stays Day 1, Act 1's Day 8 dawn → Day 44). Called by main.js on every load (the
 * autosave, slots, backups, an import) and by `peekSave` for the Saves screen's line (v0.11.261, P29-A; the review's L2), not by
 * `migrate`: the tests' old-calendar games keep their round trip. Returns true when it moved.
 */
const FLIP_DAY_FLAGS = ['guardian_lost_day', 'foundation_day'];
function flipOne(s, act) {
    if (!s || typeof s !== 'object' || s.cal === LONG_CAL) return;
    const m0 = Number.isFinite(s.minutes) ? s.minutes : 0, d = Math.floor(m0 / 1440) + 1, tod = m0 - (d - 1) * 1440;
    s.cal = LONG_CAL;
    s.calBl = act === 0 || d <= 10 ? BL_SPAN : 1;
    s.minutes = (calStart(s, d) - 1) * 1440 + tod;
    // v0.11.264 (owner pick RV-A, the P32-A review's H2 + M1): the waking day's count moves by the one clock too. An old save at 04:00–04:59
    // counted its day with the old 04:00 turn (`lastX` one ahead), and every night move set `slept` to the moved day, so the first sleep
    // after it did not count (the bl_night save stayed on waking day 65 after sleeping to Day 66). The count moves by the one clock's days
    // between the old and the new minute; `slept` is the waking day itself, as a game on the long calendar has it. A day save: as before.
    if (s.wake && typeof s.wake === 'object') { const x0 = X4(m0), x1 = X4(s.minutes); s.wake.n = (Number(s.wake.n) || 0) + x1 - x0; s.wake.lastX = x1; s.wake.slept = x1; }
    const f = s.flags && typeof s.flags === 'object' ? s.flags : (s.flags = {});
    // RV1 (H1, M1; the Opus review): a save at 00:00–03:59 rests on the night after waking day d − 1 (the old calendar's every night is a
    // story night): it starts on that week's seventh night (`cal_night` 6, as a new long game has it there, so the next morning turns the
    // wilds' and the village's counter), and that waking day's marks go to its week's last day (`dayKey` is the waking day: calEnd(d − 1))
    const night = tod < NIGHT_TO * 60 && d > 1; // v0.11.264 (owner pick P32-A, L2; the P31-A review's L2): to the one clock's 05:00 (was 240: an old save at 04:00–04:59 landed on a night the new clock reads, with the day's state)
    f.cal_night = night ? LONG_CAL - 1 : 0;
    const to = (n) => (n < 1 ? n : night && n === d - 1 ? calEnd(s, n) : calStart(s, n));
    const moved = [];
    for (const k of Object.keys(f)) {
        const x = /^(.*)@(-?\d+)$/.exec(k);
        if (!x) continue;
        const n = to(+x[2]);
        if (n !== +x[2]) moved.push([k, `${x[1]}@${n}`, f[k]]);
    }
    for (const [k] of moved) delete f[k]; // all out first: a mark's new day can be another mark's old one (key@4 → key@22, key@22 → key@94)
    for (const [, k, v] of moved) f[k] = v;
    for (const k of FLIP_DAY_FLAGS) if (Number.isInteger(f[k])) f[k] = to(f[k]);
}
export function flipFill(g) {
    if (!g || g.cal === LONG_CAL) return false;
    const act = g.coil?.act || 0;
    flipOne(g, act);
    if (g.coil?.snap && g.coil.snap.cal !== LONG_CAL) flipOne(g.coil.snap, act);
    return true;
}
/**
 * v0.11.287 (owner pick P55-A, SV): a save from before this version has no `stats.marks` or `stats.ends`. Filled once from where it
 * stands: the marks: in Act 1, the prologue's 3 arcs; a won clear of Act 1 (`stats.clears`), all 9; and the arcs the threads have
 * counted (`tasks.threads.arcs`). The endings: the tribute's (`flags.ending`, kept in Act 1), Act 1's (`flags.a1_outcome`), and 'a:won'
 * (a won Act 1, which one not kept) for a won clear with no outcome on the save. Fills a missing field only.
 */
export function archiveFill(g) {
    const s = g.stats || (g.stats = {});
    if ((g.coil?.n || 1) > 1 && Array.isArray(g.coil?.known) && !g.coil.known.includes('stances')) g.coil.known.push('stances'); // v0.11.296 (P64-A + SA-C): a save with a rewind behind it knows the stances (coil.js endCoil gives them at the first)
    if (s.marks == null) {
        let m = (Number(g.tasks?.threads?.arcs) || 0) & 511;
        if ((g.coil?.act || 0) === 1) m |= 7;
        if ((s.clears || 0) > 0) m = 511;
        s.marks = m;
    }
    if (!Array.isArray(s.ends)) {
        const e = [];
        if (g.flags?.ending) e.push(`t:${g.flags.ending}`);
        if (g.flags?.a1_outcome) e.push(`a:${g.flags.a1_outcome}`);
        if ((s.clears || 0) > 0 && !['a:victory', 'a:accord', 'a:revelation'].some((k) => e.includes(k))) e.push('a:won');
        s.ends = e;
    }
    if (fillHook.records) { try { fillHook.records(g); } catch { /* a record never stops a load */ } } // v0.11.289 (P57 review, L5): an old save's feats and limits filled at load (archive.js)
    return g;
}
/** v0.11.289 (P57 review, L5): set by archive.js installArchive (a hook, so game.js imports nothing more). */
export const fillHook = { records: null };
export function blFill(g) {
    if (!g || g.cal !== LONG_CAL || g.calBl !== undefined) return g;
    g.calBl = (g.coil?.act || 0) === 0 || storyDay(g) <= 10 ? BL_SPAN : 1; // the prologue (the Long Forest too) always before it
    return g;
}
/** v0.11.112 (owner pick AF1, M; Fable's FF1 review, low 1): a fight saved before flight in fights has no `flies` on its hawks and crows; they get it by name. Fills only. */
export function fliesFill(g) {
    for (const e of g?.combat?.enemies || []) if (e && e.flies === undefined && /hawk|crow/i.test(e.name || '')) e.flies = true;
    return g;
}
/** v0.11.64 (F): no queue any more: a saved queue is emptied (nothing in it had run) and a half-filled bar (`runPart`) dropped. The field stays, an empty list. */
export function queueDrop(g) {
    if (g?.tasks && Array.isArray(g.tasks.queue)) g.tasks.queue.length = 0;
    if (g) delete g.runPart;
    return g;
}
/** v0.11.40 (G1, Fable review): before v0.7.0 the Gao event could set `gao_dead`; the game reads only `gao_broken` now, so an old save carries it over. Fills only. */
export function gaoFill(g) {
    if (g?.flags?.gao_dead && !g.flags.gao_broken) g.flags.gao_broken = true;
    return g;
}
/**
 * v0.11.35 (P1-a): a save from before has no `seen` record. Past Coil 1, the scenes it picked a choice on count as read in an
 * earlier Coil (0); on Coil 1 it starts empty. Fills a missing field only.
 */
export function readFill(g) { // v0.11.133 (owner pick FP2, ME): a save from before starts with an empty record (its scenes show in full once more)
    if (g && !(g.read && typeof g.read === 'object' && !Array.isArray(g.read))) g.read = {}; // RF1 (L2): an array is no record
    return g;
}
export function seenFill(g) {
    if (!g || (g.seen && typeof g.seen === 'object')) return g;
    g.seen = {};
    if ((g.coil?.n || 1) > 1) for (const k of Object.keys(g.picked || {})) g.seen[k] = 0;
    return g;
}
/**
 * One Coil count per save (v0.11.26, owner 11:12). A save from before counted Act 1's Coils from 1: its count becomes the
 * prologue's Coils (stats.coils0) + Act 1's − 1. Marks the Coil (one: true) so this runs once. Called after migrate().
 */
export function oneCount(g) {
    const c = g?.coil;
    if (!c || c.one) return g;
    if ((c.act || 0) === 1) c.n = Math.max(1, (g.stats?.coils0 || 1) + (c.n || 1) - 1);
    c.one = true;
    return g;
}


export function serialize(g) {
    const bad = badNums(g);
    if (bad.length) throw new SaveError('badNumbers', `Not saved: broken numbers at ${bad.slice(0, 3).join(', ')}${bad.length > 3 ? ' …' : ''}.`);
    const data = JSON.stringify(g);
    return JSON.stringify({ fmt: SAVE_FMT, sum: fnv1a(data), data });
}

/** Unwrap a save string to its state JSON. force: ignore a checksum mismatch and a too-new format. */
export function unwrapSave(text, { force = false } = {}) {
    if (text == null || text === '') throw new SaveError('empty', 'There is no save here.');
    let outer;
    try { outer = JSON.parse(text); } catch { throw new SaveError('unreadable', 'The save is not readable (damaged or cut off).'); }
    if (outer && typeof outer === 'object' && 'fmt' in outer && typeof outer.data === 'string') {
        if (outer.fmt > SAVE_FMT && !force) throw new SaveError('tooNew', 'This save is from a newer version of the game.');
        if (fnv1a(outer.data) !== outer.sum && !force) throw new SaveError('checksum', 'The save failed its checksum (it was changed or damaged).');
        return outer.data;
    }
    return text; // an old plain save
}

/** The Saves screen's reading of a save, { scene, minutes, coil, act, cal }, or null when it would not load: deserialize (forced, as
 * "Load it anyway") + flipFill, as main.js `checkScene` begins; not its last two steps (an emptied menu's hub, a scene this version
 * lacks), as before v0.11.261 (P29-A; the review's L1 and L2). */
export function peekSave(text) {
    try { const g = deserialize(text, { force: true }); flipFill(g); return { scene: g.scene, minutes: g.minutes, coil: g.coil?.n || 0, act: g.coil?.act || 0, cal: g.cal || 0 }; /* v0.11.261 (owner pick P29-A, SL; the v0.11.260 review's L1): read as deserialize + flipFill load it (main.js checkScene's first steps), so the day, the Coil and the act are the ones it opens on; v0.11.26: the one count (now migrate's); v0.11.226 (RV1, L2): cal */ } catch { return null; } // v0.11.13: with the Coil, for the save lists
}

export function deserialize(text, { force = false } = {}) {
    const data = unwrapSave(text, { force });
    let g;
    try { g = JSON.parse(data); } catch { throw new SaveError('unreadable', 'The save is not readable (damaged or cut off).'); }
    if (!g || typeof g !== 'object' || !g.james || !g.scene) throw new SaveError('notSave', 'This is not a Bone and Ash save.');
    if (force && g.v > SAVE_VERSION) g.v = SAVE_VERSION; // "load anyway": read a newer state as best it can
    migrate(g);
    const bad = badNums(g);
    if (bad.length && !force) throw new SaveError('badNumbers', `The save has broken numbers at ${bad.slice(0, 3).join(', ')}.`);
    if (bad.length) for (const p of bad) { const keys = p.split('.').slice(1); let o = g; for (const k of keys.slice(0, -1)) o = o[k]; o[keys.at(-1)] = 0; }
    return ensureBars(g);
}

/* ---------- v0.11.285 (owner pick G3-A, SB-h, 2026-11-27 02:04): what the status bar's numbers are made of ----------
 * Holding a bar (or the mouse over it on a PC) shows its parts: HP's max (the base, the body by the GU check, the realm), Convergence's
 * max (the base, Convergence Use, the primaries open, the realm, ×CONVERGENCE_MULTIPLIER) and how long Fed lasts. Display only. */
/** RV-A (L3-w): a card's extra Fed an hour (tasks.js FED_EXTRA_PER_HOUR; the story test checks they match). */
export const BAR_WORK_EXTRA = 1;
const r2 = (x) => Math.round(x * 100) / 100;
export function barParts(g) {
    const gu = skillCheck(g.james.gu), body = Math.floor(bodyHpTerm(gu)), hpMax = jamesHpMax(g); // the max is floored, so is its body part
    const cu = skillCheck(g.james.skills['Convergence Use']), prim = g.james.primaries || 0, rb = realmBonus(g.james.realm);
    const fed = Math.max(0, g.james.satiety || 0);
    return {
        hp: { max: hpMax, base: 20, body, realm: Math.max(0, hpMax - 20 - body), gu: g.james.gu },
        qi: { max: jamesQiMax(g), base: 20, cu, prim, realm: rb, raw: 20 + cu + prim + rb, mult: CONVERGENCE_MULTIPLIER, skill: g.james.skills['Convergence Use'] },
        fed: { now: fed, perHour: r2(fedPerHour(g)), hours: Math.floor(fed / fedPerHour(g)), work: Math.floor(fed / (fedPerHour(g) + BAR_WORK_EXTRA)), marks: marksHeld(g), ins: insightsHeld(g, 'fed') }, // v0.11.287 (P55-A, CM-5): with the marks
    };
}
const tlOf = (n) => `T${n.tier} L${n.level}`;
/** The lines a held bar shows (`which`: 'hp' | 'qi' | 'fed'). */
export function barLines(g, which) {
    const p = barParts(g), rn = realmName(g.james.realm);
    if (which === 'hp') return [`Most HP: ${p.hp.max}.`, `${p.hp.base} to start, +${p.hp.body} from the body (GU ${tlOf(p.hp.gu)}), +${p.hp.realm} from the realm (${rn}).`];
    if (which === 'qi') return [`Most Convergence: ${p.qi.max}.`, `${p.qi.base} to start, +${p.qi.cu} from Convergence Use (${tlOf(p.qi.skill)}), +${p.qi.prim} for the primaries open, +${p.qi.realm} from the realm (${rn}): ${p.qi.raw}, ×${p.qi.mult} for Convergence.`];
    if (which === 'fed') return [`Fed falls ${p.fed.perHour} an hour awake (${r2(p.fed.perHour + BAR_WORK_EXTRA)} working), half that asleep.`, ...(p.fed.ins ? [fedInsightLine(p.fed.marks, p.fed.ins)] : p.fed.marks ? [`Coil marks: ${p.fed.marks} of ${MARK_COUNT}, ${Math.round(100 * MARK_DRAIN * p.fed.marks)}% slower.`] : []), p.fed.now <= 0 ? 'Empty: every hour now costs HP.' : p.fed.hours < 1 ? 'Under an hour awake until it runs out.' : `About ${p.fed.hours} h awake resting, ${p.fed.work} h working.`]; // RV-A (L3-w)
    return [];
}
