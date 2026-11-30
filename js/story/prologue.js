/**
 * Prologue — "Bone and Ash". James Green (40, a doctorate three days old) and Yuki land with nothing in the
 * Blackroot Wilds, at the edge of a dark xianxia world where cultivators climb on herbs, beast cores and the
 * corpses of their rivals, and where Heaven answers every breakthrough with lightning. James needs none of it.
 * That is going to be a problem — for them.
 */
import { installCrafting } from './crafting.js'; // v0.11.291 (owner pick P59-A)
import { d6, addItem, hasItem, eat, bumpRel, sleepUntil, advance, clockParts, breakthrough, realmName, nightTo, nightRest, canFly } from '../core/game.js';
import { NO_DICE_TUNE } from './nodice_tune.js';
import { setNoDiceTune, yukiFightSkill } from '../core/game.js'; // v0.11.118 (YK1 review, SB)
setNoDiceTune(NO_DICE_TUNE);
import { forestScale, villageScale, grow, NEW_ITEMS, byForm, byDay, preserveChoice, longStep, LONG_STEPS } from './common.js';
import { TT, TC, withNetFree, bluffWinText, paidText, coresText } from './tribute_texts.js'; // v0.11.251 (owner pick P21-E, TX): Fable's texts for the tribute
import './power.js';
import './stomp_prologue.js';
import './stomp_act1.js';
import { STORY_FORMS, hasForm } from '../core/forms.js';
import { yukiForms, itemNames, itemCap, jamesHpMax, jamesQiMax, yukiHpMax, yukiQiMax, ensureBars, MAX_REALM, wakeState, clockLabel, dayHour } from '../core/game.js';
import { WILDS, nightNext } from './wilds.js';
import { ASHFALL, hubOf, nextEvening } from './ashfall.js';
import { ACT1_ITEMS, KISS_MEI } from './act1_common.js';
import { FALLOUT, BREAK_HUBS as B1 } from './act1_fallout.js';
import { BLACKROOT, BREAK_HUBS as B2, yaAway, bothAway } from './act1_blackroot.js'; // v0.11.188 (N1, RV1 M1): yaAway, bothAway
import { HEART, BREAK_HUBS as B3 } from './act1_heart.js';
import { RETURN, BREAK_HUBS as B4, installSelene } from './act1_return.js';
import { LONGFOREST, BREAK_HUBS as B0 } from './longforest.js';
import { MERIDIANS, EXTRA_FROM } from './meridians.js';
import { weekBegins, calStart, tributeLeft, daysWord, dayTitle, clockDay } from '../core/calendar.js'; // v0.11.264 (P32-A, L3b): clockDay // v0.11.224 (TX2, TS6): the counts // v0.11.203 (owner pick T1, TS1): the long calendar
import { installYukiTime } from './yuki_time.js'; // v0.11.137 (TR1)
import { installHouseTime } from './house_time.js'; // v0.11.139 (MW1)
import { installKitchen } from './kitchen_install.js'; // v0.11.181 (SP1, PS)
import { installReading } from './reading.js'; // v0.11.182 (RS1)
import { installYukiPath, ykAskNow, YK_HERE } from './yuki_path.js'; // v0.11.191 (Y1, AK): ykAskNow; v0.11.193 (N1, HQ): YK_HERE
import { installCoil } from './coil_scenes.js';
import { installThreads } from '../core/threads.js';
import { installArchive } from '../core/archive.js'; // v0.11.287 (owner pick P55-A)
import { installOnce } from './oneoff.js';
import { installRomance } from './romance.js'; // v0.11.249 (owner pick P19-A: TB, RL, AL)
import { markWalks } from './walks.js'; // v0.11.109 (owner pick MW1)
import { SALVE_ITEM } from './crafting_texts.js'; // v0.11.295 (owner picks P63-A + SH-H): the salve's name and note
import { FW, FW2, BT_CLOSER } from './flight_texts.js'; // v0.11.195 (owner picks F1, D1): the lines for a James who can fly
/** v0.11.131 (XB2, FL; RC2, L5): the great root-kin's line in night_attack_forced, both texts (Fable's MAIN). */
const NA_TIGER = " Yuki, who was never going to run, gets up. *Good,* says the bond. *I outweigh them. All of them, together.*";

const once = (flag) => (g) => !g.flags[flag];
const set = (...flags) => (g) => { for (const f of flags) g.flags[f] = true; return []; };

/* ---------- encounters ---------- */
const jackals = (g) => {
    const s = forestScale(g);
    const stake = g.flags.stakes ? (g.flags.stakes_hard ? 4 : 3) : 0;
    const enemies = [
        { name: 'Ashfang jackal', hp: 7 - stake, dc: 3, atk: 5, dmg: 4, prefersSmall: true },
        { name: 'Ashfang matriarch', hp: 7, dc: 3, atk: g.flags.watch ? 4 : 5, dmg: 4, prefersSmall: true },
        ...(s >= 2 ? [{ name: 'Ashfang yearling', hp: 5, dc: 3, atk: 4, dmg: 3, prefersSmall: true }] : []),
    ];
    return {
        id: 'jackals', night: true, // v0.11.92 (O1): a night fight costs sleep
        intro: '' /* v0.11.231 (P4-2, FI): never shown, the stomp posture opens it */,
        band: 'standard',
        enemies: enemies.map((e) => grow(e, s, JACKAL_GROWTH)).map((e) => longStep(e, LONG_STEPS.jackals)), // v0.11.251 (P21-E, JK)
        win: 'jackals_won', lose: 'jackals_lost', flee: 'jackals_fled',
    };
};
/* Growth per extra day of training (tuned by simulation, tests/story.test.mjs). */
const JACKAL_GROWTH = { hp: 0.15, dc: 0.45, atk: 0.6 };
const GAO_GROWTH = { hp: 0.15, dc: 0.45, atk: 0.6 };
const BOAR_GROWTH = { hp: 0.15, dc: 0.45, atk: 0.6 };
const LU_GROWTH = { hp: 0.05, dc: 0.35, atk: 0.5 };
const gaoFight = (g) => ({
    id: 'gao',
    intro: '' /* v0.11.231 (P4-2, FI): never shown, the stomp posture opens it */,
    band: 'challenging',
    enemies: [
        { name: 'Gao Feng', hp: g.flags.gao_hand ? 6 : 9, dc: 4, atk: 5, dmg: 4, dr: 1 },
        { name: 'Lackey Pock-Face', hp: 6, dc: 3, atk: 4, dmg: 3 },
    ].map((e) => grow(e, forestScale(g), GAO_GROWTH)),
    win: 'gao_won', lose: 'gao_lost',
});
/** v0.11.251 (owner pick P21-E): GS, a disciple takes Gao Feng's place when he is broken or turned (Gao's numbers): Careful's
 *  Coil-1 wins came from Gao out of the fight (18 → 0%); LH, Lu Han +1.5 long-calendar steps (common.js LONG_STEPS); RR, he reads
 *  James's realm by what he sees (lore: no local can sense it): +LU_READS to his DC and attack for each realm above Foundation, long
 *  calendar only (the Cultivator's Coil-1 wins 98 → 15%); NT, his net holds Yuki for the whole fight (`net`). */
/** v0.11.282 (owner pick P50-A, CS): the village watched him fly, so SENT[1] no longer calls him a mortal (FW2.cs). */
export const SENT_MORTAL = 'Then, slowly, they turn to look at you: the mortal who put a man of Foundation on his knees, which by every rule they were raised on cannot happen.';
export const sentText = (g) => { const t = SENT[g.flags.lu_won] || SENT[1]; return g.flags.sky_flew ? t.replace(SENT_MORTAL, () => FW2.cs) : t; };
/** v0.11.251 (MT): the victory's speech, moved word for word from the won screens (collectors_won; STOMP collectors win[2], win[3]). */
export const SENT = {
    1: `"Go home," you tell him. "Tell your Sect Master Ashfall has a new neighbour. Tell him the neighbour doesn't eat grass, doesn't eat pills, and doesn't eat people, and would very much like to keep it that way."

He goes. All of Ashfall watches him down the road. Then, slowly, they turn to look at you: the mortal who put a man of Foundation on his knees, which by every rule they were raised on cannot happen. In this world you have just done the one thing more dangerous than kneeling.

You've given people hope.`,
    2: `"Go home," you say. "Let your Sect Master know that Ashfall has acquired a neighbour. The neighbour eats no grass, no pills and no people, and would like very much to go on that way."

He goes. The whole village sees him off without a word. Then, slowly, every face turns to you, and you see what it is you have actually done. In this world it is more dangerous than kneeling.

You have handed people hope.`,
    3: `"Home," you tell him. "And tell the Sect Master that Ashfall has a neighbour now. The neighbour eats no grass, no pills and no people, and means to keep it so."

He goes, nursing the worse arm. The whole village watches him go, then turns to look at you, and only then does it arrive: this is the one thing here more dangerous than kneeling. You have handed people hope.`,
};
if (!SENT[1].includes(SENT_MORTAL)) throw new Error('P50-A (CS): SENT[1] has lost the sentence FW2.cs replaces');
/** The bluff's bonus (moved from `tribute` with v0.11.251's MT, unchanged). */
const bluffBonus = (g) => (g.flags.healed === true ? 1 : 0) + (g.flags.boar ? 1 : 0) + (g.flags.gao_beaten ? 1 : 0) + (g.flags.scouted ? 1 : 0) + (g.flags.gao_turned || g.flags.gao_warned ? 1 : 0) + (g.flags.token_silenced ? 1 : 0) + ((g.rel.Village?.f || 0) >= 40 ? 1 : 0) - Math.floor((forestScale(g) + villageScale(g)) / 2);
export const LU_DISCIPLE = { hp: 8, dc: 4, atk: 5, dmg: 4, dr: 1 };
export const LU_READS = 1.75;
/** v0.11.252 (owner pick P22-A, TC; RV-A: the d6): the tribute that isn't a cliff. On the long calendar Lu Han's HP, before the long
 *  step, moves by (d6 − 3.5) × LU_SPREAD: −2.5 … +2.5, one of the save's random numbers drawn when the fight is built (a fresh one each
 *  Coil, the same on a reload). Unshown. Measured (the models, long calendar): Lu Han raw HP −1 / 0 / +1 moved the Completionist's
 *  Coil-1 wins 40 / 25 / 0 → 35 / 20 / 7.5%, the Cultivator's 52.5 / 15 / 5 → 50 / 32.5 / 7.5%; with FD + JD at 120 games 16.7 / 27.5%
 *  (from the seed and the Coil's number instead, as first built: 10.8 / 21.7%). */
export const LU_SPREAD = 1;
export const luSpread = (g) => (d6(g) - 3.5) * LU_SPREAD;
/** v0.11.256 (owner pick P26-A; TS7, the Coil-1 wins): on the long calendar Lu Han's HP, before the long step, LU_HP_LONG (LN) and
 *  +LU_READ_HP for each realm he reads (LR; the Cultivator meets him at True Core: +1). Measured (the models, long calendar, 100 games;
 *  the whole game on Coil 1): the Completionist 20 → 22%, the Cultivator 26 → 25% (LN alone 36%); Careful's and the Sociable's prologue
 *  2.40 → 2.10 Coils, Act 1 4.47 → 4.35 / 4.40 → 4.25. */
export const LU_HP_LONG = -0.5;
export const LU_READ_HP = 0.5;
export const luReads = (g) => Math.max(0, (g.james.realm || 0) - 1);
/** v0.11.252 (owner pick P22-A, JD): the jackals' run on the long calendar, DC 4 → 3.5 (no dice: 2 → 1.5): Careful's Convergence Use
 *  at night on Coil 1 is 1.5, so it gets away (its Coil-1 jackal deaths 75 → 0%, its Coil ends at the tribute instead). */
export const JR_DC_LONG = 3.5;
const collectorsFight = (g) => {
    const s = forestScale(g) + villageScale(g);
    const militia = Math.min(2, g.flags.militia || 0) + (g.flags.spears ? 1 : 0);
    const gaoOut = g.flags.gao_broken || g.flags.gao_turned;
    const enemies = [
        { name: 'Lu Han', hp: 12, dc: 5, atk: 6, dmg: 5, dr: 1 },
        gaoOut ? { name: TT.disciple, ...LU_DISCIPLE } : { name: 'Gao Feng', hp: g.flags.gao_beaten ? 5 : 8, dc: 4, atk: 5, dmg: 4, dr: 1 },
    ].map((e) => grow(e, s, LU_GROWTH));
    // the hunters you drilled hold the others off and wear Lu Han down
    if (militia) enemies[0].hp = Math.max(6, enemies[0].hp - 2 * militia);
    const reads = luReads(g);
    enemies[0] = longStep({ ...enemies[0], hp: enemies[0].hp + luSpread(g) + LU_HP_LONG + LU_READ_HP * reads }, LONG_STEPS.collectors); // v0.11.252 (P22-A, TC); v0.11.256 (P26-A): LN, LR
    if (reads) enemies[0] = { ...enemies[0], dc: enemies[0].dc + LU_READS * reads, atk: enemies[0].atk + LU_READS * reads };
    return {
        id: 'collectors',
        intro: '' /* v0.11.231 (P4-2, FI): never shown, the stomp posture opens it */,
        band: 'major',
        net: true,
        tail: [byForm(g, TT.net.cat, TT.net.great, TT.net.woman), reads ? TT.read : ''].filter(Boolean).join('\n\n'),
        enemies,
        win: 'collectors_won', lose: 'collectors_lost',
    };
};

const cookMeal = (g) => {
    const out = [];
    if (hasItem(g, 'hare_raw')) { addItem(g, 'hare_raw', -1); eat(g, 35); out.push(`Roast hare: +35 satiety (the liver goes to Yuki, and your pardon comes back). ${byForm(g, '*Mine first,* the bond observes, as it does at every fire. *Correct.*', '*Mine first,* the bond observes, as it does at every fire. *Small, but correct.*', '"Mine first," says Yuki aloud, as she does at every fire. "Correct."')}`); }
    else if (hasItem(g, 'jade_bracket')) { addItem(g, 'jade_bracket', -1); eat(g, 15); out.push('Seared jade bracket: +15 satiety.'); }
    return out;
};
const foodCount = (g) => (g.inventory.hare_raw || 0) + (g.inventory.jade_bracket || 0);

export const ITEMS = {
    hare_raw: { name: 'Glassback hare (dressed)', note: 'Raw. Cooking would improve it. So would nearly anything.' },
    jade_bracket: { name: 'Jade bracket fungus', note: 'Edible, mildly antibiotic. The doctorate\'s first return on investment.' },
    crimson_berry: { name: 'Crimson needleberries', note: 'Tested safe. The flavour is vitamin C with a grievance.' },
    spirit_grass: { name: 'Ninefold spirit grass', note: 'What the locals eat to cultivate. It keeps testing your meridians for a soft place to bite.' },
    hairpin: { name: 'Wraithbone hairpin', note: 'Finer work than a man lately seen eating raw hare has any right to carry.' },
    jackal_fang: { name: 'Ashfang fangs', note: 'Trophies. Yuki buries them whenever your back is turned.' },
    beast_core: { name: 'Murky beast core', note: 'The locals swallow these to cultivate. You would sooner swallow a battery.' },
    bracket_salve: { name: SALVE_ITEM.name, note: SALVE_ITEM.note }, // v0.11.295 (owner picks P63-A + SH-H; Fable's, D1)
    ...NEW_ITEMS,
    ...ACT1_ITEMS,
};
Object.assign(itemNames, ITEMS);

/** What locals make of Yuki's meridians (v0.9.6: they may still be closed). D1 (b6): they can't sense her, as they can't sense James
 *  (lore.md, the realm sheet); Old Wen and Lu Han go by what they see around her (the kettle's steam, a sense she watches cross the road). */
/** v0.11.125 (owner pick FM1; Fable's MAINs): where the locals see her, by her current form. */
const yukiSpot = (g) => byForm(g, 'the beast on your shoulder', 'the beast at your side', 'the beast beside you');
const yukiMerElder = (g) => { const n = g.yuki.primaries ?? 12; const b = yukiSpot(g); return n >= 12 ? `And ${b}: I have watched it since you came through my door. The steam of my kettle leans toward it, against the draught, and has not once leaned back. I am ninety, and I have seen a room's air do that only around the heirs of great sects.` : n > 0 ? `And ${b}: I have watched it since you came through my door. The steam of my kettle leans toward it, ${n <= 3 ? 'faintly' : n <= 7 ? 'plainly' : 'steeply'} and against the draught, ${byForm(g, 'small as it is', 'and no hand ever trained it', 'young as it looks')}, and there is no pill-smell on it. I am ninety, and I have seen steam do that only around the heirs of great sects.` : `And ${b} has watched my kettle since you came through my door, and its eyes go where the steam will go before the steam does. That cannot be done. It is being done in front of me.`; };
const yukiMerLu = (g) => { const n = g.yuki.primaries ?? 12; const b = yukiSpot(g); return n >= 12 ? `And yet the banners on that post lean toward ${b}, against the wind, as banners lean toward a sect's heir.` : n > 0 ? `And yet the dust of the road lies combed toward ${b}, ${n <= 3 ? 'faintly' : n <= 7 ? 'plainly' : 'hard'} against the wind, and there is no pill-smell about it. So it lies for a sect's heir.` : `And yet ${b} watched my sense cross the road to it, and no common beast sees such a thing: a sealed jar, and nevertheless one that looks back.`; };

/** v0.11.154 (owner pick RV1, Fable's review, L1 CF): the camp's text by the night in the forest (forest_day 1–3), not by the clock's day, so a long
 *  breakthrough at the camp that ends after 05:00 doesn't move it a day ahead. */
const byNight = (g, list) => { const t = list[Math.max(0, Math.min(list.length - 1, (g.flags.forest_day || 1) - 1))]; return typeof t === 'function' ? t(g) : t; };

/** v0.11.248 (owner pick P18-A, LX1: LC1 on the eve; Fable's run LE, Claude's cut): after a burn the loft is the scorched one. */
const ROMANCE_TEXT = `She kisses like she argues: first, hard, and to win.

Her hands are already pushing the ridiculous coat off your shoulders, then the shirt under it. She stops at your forearms: on the left a serpent closed into a ring, eating its own tail; on the right the inked tree and its raven. "Later you explain those," she says, and makes a small approving sound against your mouth at the rest: the hard, lean body cultivation gives even a man who lives in a lab. You lift her linen shirt over her head. Her skin is warm in the lamplight, scarred in small honest places by herb-knives and thorns, and you kiss each one you can find while she laughs, out of breath, and tows you by the wrist toward the ladder to the herb loft.

The loft smells of dried mint and sun-warm hay. She pushes you down into it and climbs over you, a knee on either side of your hips, the red ribbon gone and her black hair coming loose, and looks down with the sharp, delighted, faintly dangerous expression that you are fairly sure will get you killed one day, and that you would follow straight into a tribulation.

"Slowly," she says. "I told you. I've had wine."

Slowly, then. For a while.

Then not slowly at all.

*

Much later the lamp is out, the hay has got everywhere, and Mei Lin is asleep against you with an arm across your chest, a claim staked. From downstairs the bond delivers Yuki's verdict, short and sour: *finally. Now be quiet.*`;
const romanceText = (g) => (g.flags.loft_burned ? ROMANCE_TEXT.replace("toward the ladder to the herb loft.\n\nThe loft smells of dried mint and sun-warm hay.", "toward the ladder to the scorched loft.\n\nUnder the charred beams the loft smells of old smoke and, stronger than that, of new hay.") : ROMANCE_TEXT);
export const SCENES = {
    /* ================= DAY 1 ================= */
    arrival: {
        id: 'arrival', title: 'Bone and Ash', art: 'james', place: 'Unknown forest',
        text: `Your doctorate in mycology and computational biology is three days old. You defended it, and yesterday you celebrated it, thoroughly. This morning, by the best reconstruction available, you stepped into the resonance lab to "just check one reading", Yuki asleep in the hood of your lab coat, and the spatial seed chamber decided to have opinions.

The result is you, horizontal, in a forest of black bark and grey moss, beneath a sky the colour of a bruise. Something small and white stands on your sternum and regards you with a disappointment so deep and so personal that only a cat could carry it.

"Morning," you say to her. "Let the record show I touched nothing."

Yuki believes none of it. You don't either.

Your glasses are still on your face, thin, rectangular and unbroken, which is more than the day deserves; you push them straight. On your left forearm the ouroboros sits in its closed ring, the serpent with its tail in its mouth, and under the skin beneath it the omnitool hums awake, warm and blessedly alive. Its hammerspace, the pocket of folded space your people grow into every citizen at birth, reports in: the most expensive empty closet in two universes. The clothes you are lying in. One lab coat. One cat. That is the list.`,
        choices: [
            { text: 'Check Yuki over first — paws, ribs, the bond between you.', to: 'yuki_check' },
            { text: 'Run a full environmental scan with the omnitool.', check: { skill: 'GU', dc: 2 }, time: 10, to: 'scan_ok', fail: 'scan_bad' },
            { text: 'Sit up, stop being dramatic, and look around.', time: 5, to: 'clearing' },
        ],
    },
    yuki_check: {
        id: 'yuki_check', title: 'Root-kin', art: 'yuki_close', place: 'Unknown forest',
        enter: (g) => { bumpRel(g, 'Yuki', 2, 1); advance(g, 5); return ['Yuki: bond steady.']; },
        text: (g) => `She holds still for all of it, which tells you how frightened she was. ${(g.yuki.primaries ?? 12) >= 12 && (g.yuki.collaterals ?? 66) >= 66
        ? 'Twelve primaries open and sixty-six collaterals, a match for yours. You were born on the same day, in the same grove, and her meridians have kept step with yours ever since, a reflection in still water.'
        : `Her meridians have gone grey. ${g.yuki.primaries ? `${g.yuki.primaries} of twelve primaries lit, ${g.yuki.collaterals} of sixty-six collaterals` : 'All twelve primaries and all sixty-six collaterals'}${g.yuki.primaries ? ', the rest' : ','} sealed under a crust of ash, exactly like yours. The crossing did it: this world's Qi walked in through every open door and burned the frames out behind it. You were born on the same day, in the same grove, and her meridians have kept step with yours ever since, a reflection in still water. Even in this. In this most of all. The Axiom is already gnawing at the ash. Clearing it will take sessions, plural.`}
${(g.yuki.realm || 0) >= 1 ? `${realmName(g.yuki.realm)}, the pair of you, and it made the trip intact. At home that still gets you seated with the children. Nobody here needs to hear it.` : 'Mortal Vessel, the pair of you. Young, as your people count it. Larval, near enough.'}

Down the bond comes a feeling that translates, roughly, as: *the air tastes wrong and you smell of burnt lab.*

"No argument on either."

The air does taste wrong. There is Qi here, thick and heavy and everywhere, but it lies on the tongue like smoke off something that died angry.`,
        choices: [
            { text: 'Scan the environment now that she\'s settled.', check: { skill: 'GU', dc: 2 }, time: 10, to: 'scan_ok', fail: 'scan_bad' },
            { text: 'Get moving.', to: 'clearing' },
        ],
    },
    scan_ok: {
        id: 'scan_ok', title: 'Readings', art: 'omnitool', place: 'Unknown forest',
        text: `The omnitool opens a pane of light across your vision. Oxygen: a little rich. Gravity: 0.97 of home. The sun's spectrum: hotter, redder. No signal. No satellites. No network. Nobody.

Then the Qi. The tool draws it as a slow fog of particles, and every particle carries a tag your people's instruments call *intent residue*. This world's Qi remembers what it was used for. Mostly, it was used for killing.

"Lovely," you murmur. "A planet with a grudge."

Your Ouroboros Axiom, the pillar every one of your people carries, the loop that runs the body like a closed garden, has already gone to work. Whatever enters through your meridians is filtered, turned over, composted. You can breathe this. Most things here, you suspect, can't. Not without help.`,
        choices: [{ text: '"Help" can wait. The clearing ahead can\'t.', to: 'clearing' }],
    },
    scan_bad: {
        id: 'scan_bad', title: 'Readings (partial)', art: 'omnitool', place: 'Unknown forest',
        text: `The omnitool manages oxygen, gravity and a sun redder than it has any business being, then trails off into a wounded column of error codes about ambient Qi it cannot classify.

"That makes two of us," you tell it.

No signal. No network. You are, in the strict technical sense, extremely lost.`,
        choices: [{ text: 'Head for the light between the trees.', to: 'clearing' }],
    },
    clearing: {
        id: 'clearing', title: 'The Clearing', art: 'clearing', place: 'Blackroot Wilds — a clearing',
        text: (g) => `The trees give way to a clearing of grey grass and old stones. Beyond it, out of sight, water is running. Your stomach points out, politely for now, that you skipped breakfast and possibly an entire universe.

${g.flags.bone_ok ? 'Your palm is still warm where the bone came through. It feels like a promise.' : 'One thing you own, nobody here can take: your Bonesinger gift, the rare one, braided so tightly into your cultivation that the two became a single Convergence. Your people would call it *the white song*. You call it the only reason you survived your teenage years.'}

${g.flags.sat_once ? '' : 'You could also sit down first and taste this world\'s Qi properly. Cultivators at home do as much before drinking from a strange well.'}`,
        choices: [
            { text: 'Sing a single bone needle into your hand. Start small.', show: once('bone_ok'), qi: 1, check: { skill: 'Convergence Use', dc: 2 }, time: 2, do: set('bone_ok'), to: 'first_bone', fail: 'first_bone_fail' },
            { text: 'Sit, breathe, and taste the Qi.', show: once('sat_once'), time: 20, do: set('sat_once'), to: 'meditate1' },
            { text: 'Follow the sound of water.', time: 15, to: 'stream' },
        ],
    },
    first_bone: {
        id: 'first_bone', title: 'The White Song', art: 'bone_needle', place: 'Blackroot Wilds — a clearing',
        text: `You gather nothing. That is the part nobody back home believes until they watch it happen: the material comes from nowhere, from the folded place where Bonesinger and Qi meet, and it comes *instantly*.

Your right sleeve has ridden up past the tree inked on that forearm: curling roots, red streaks, a raven perched in it. From the palm below it a white needle the length of your finger slides out and sets, warm, then cool, hard as fresh antler. You flick it at a trunk. It goes in with a satisfying *tok*.

Yuki trots over, sniffs the needle, and gives you a look that says: *you could have done that when the chamber exploded.*

"I was occupied. Being unconscious."

Darts, then. Needles. A blade as long as a knife, if you push. At your present level that is the whole menu, and it beats the menu called *nothing*.`,
        choices: [{ text: 'Follow the water.', time: 15, to: 'stream' }, { text: 'Taste the Qi first.', show: once('sat_once'), time: 20, do: set('sat_once'), to: 'meditate1' }],
    },
    first_bone_fail: {
        id: 'first_bone_fail', title: 'The White Song (out of tune)', art: 'bone_needle', place: 'Blackroot Wilds — a clearing',
        text: `What leaves your palm is not so much *needle* as *sad white noodle*. It droops. It crumbles. Yuki bats the wreckage into the grass with surgical contempt.

"Warm-up," you say. "Everyone needs a warm-up."

Still: it came. At once, out of nowhere, as it always has. The song is in you. You are merely out of practice and, quite possibly, concussed.`,
        enter: set('bone_ok'),
        choices: [{ text: 'Follow the water.', time: 15, to: 'stream' }, { text: 'Taste the Qi first.', show: once('sat_once'), time: 20, do: set('sat_once'), to: 'meditate1' }],
    },
    meditate1: {
        id: 'meditate1', title: 'The Taste of Ash', art: 'meditation', place: 'Blackroot Wilds — a clearing',
        enter: (g) => { g.flags.root_memory = true; return []; }, // v0.11.292 (owner pick P60-A, KM-bs): Root memory, found here (a sit +15% from the Coil after)
        text: (g) => `You sit. You breathe. You let the world in.

It arrives like a crowd of angry ghosts: grief, hunger, the iron of old blood. Your Ouroboros Axiom catches each of them, turns it over and hands it back clean. What settles in your dantian afterwards is only Qi. Warm. Neutral. Yours.

You suspect, strongly and at once, that nobody on this world can do that. That they need *something*, medicine or herbs or ritual, to scrub what they breathe, and that whatever they use falls short.

Under the angry ghosts, lower down, the roots of the clearing hold a different taste. Old. Slow. Kind, once, like a kitchen gone cold in a house where somebody used to cook for many. It does not come to you. You have to sit very still and reach down for it, and it gives a little more the longer you sit.
`,
        choices: [
            { text: 'Story Mode only (removed in v0.11.41).', show: () => false, to: 'stream' }, // v0.11.41 (D2-a): Story Mode's sit; the place kept (choice indices)
            { text: 'Enough. Water, food, shelter — the boring holy trinity.', time: 15, to: 'stream' },
        ],
    },
    stream: {
        id: 'stream', title: 'Blackwater', art: 'stream', place: 'Blackroot Wilds — the stream',
        text: (g) => `The stream runs dark over black stones, so cold that your teeth ache from looking at it. ${g.flags.drank ? 'You have drunk your fill.' : 'You are very thirsty.'}

${dayHour(g) >= 17 ? 'The light is turning amber. Night here will be dark in earnest.' : 'The red sun is climbing. The day is yours, and it will not keep.'}

${g.james.satiety < 40 ? 'Your stomach has given up on politeness.' : ''}`,
        choices: [
            { text: 'Test the water with the omnitool before drinking.', show: once('drank'), check: { skill: 'GU', dc: 2 }, xp: false, time: 5, do: set('drank'), failDo: (g) => { g.flags.drank = true; g.james.hp -= 2; return ['You drink before the analysis is done. Your gut takes the matter up at once: −2 HP.']; }, to: 'stream' },
            { text: 'Forage along the bank — berries, fungi, anything that isn\'t trying to eat you.', show: (g) => !g.flags.foraged, time: 40, to: 'forage' },
            { text: 'Hunt. Yuki has been staring at something in the reeds for a while.', show: (g) => !g.flags.hunted, time: 30, to: 'hunt' },
            { text: 'Make camp on the dry rise above the stream.', show: (g) => !!(g.flags.foraged || g.flags.hunted), time: 20, to: 'camp' },
            { text: 'Keep walking downstream until dark.', show: (g) => !g.flags.foraged && !g.flags.hunted, time: 180, to: 'camp' },
        ],
    },
    forage: {
        id: 'forage', title: 'Foraging', art: 'forage', place: 'Blackroot Wilds — the stream',
        enter: set('foraged'),
        text: `Grey moss, black bark, and a riot of growth that appears in none of the field guides you own. You own no field guides. You are the field guide now.

Two candidates. A thorny shrub hung with fat red berries, *exactly* what a planet with a grudge would grow; and a shelf of pale green bracket fungus on a dead log, smelling faintly of almonds and wet paper.

Fungus. At last, a thing you hold an actual doctorate in.`,
        choices: [
            { text: 'The bracket fungus. Spore print, tissue test, the whole ritual.', check: { skill: 'GU', dc: 3, bonus: () => 2 }, time: 20, do: (g) => { addItem(g, 'jade_bracket', 3); g.flags.fungus = true; return [`Spore print on a bone sheet, a sliver under the omnitool, a cautious nibble: edible, mild, and quietly murderous to most of the bacteria you can name. Yuki watches the whole ritual from the log and sends you a thought that translates roughly as *you could just eat it.* You could not just eat it. You have standards.`, '+3 Jade bracket fungus (edible, mildly antibiotic).']; }, failDo: (g) => { addItem(g, 'jade_bracket', 1); return ['One piece comes away whole, and the rest of the shelf goes to crumbs. +1 Jade bracket fungus.']; }, to: 'stream' },
            { text: 'The berries. Omnitool analysis, then a tiny taste.', check: { skill: 'GU', dc: 3 }, time: 15, do: (g) => { addItem(g, 'crimson_berry', 6); eat(g, 8, { yuki: false }); return ['They pass. +6 Crimson needleberries, and a handful go straight down: +8 satiety.']; }, failDo: (g) => { g.james.hp -= 3; return ['The analysis said "probably". Your intestines overrule it. −3 HP.']; }, to: 'stream' },
            { text: 'Both. You\'re hungry and the day isn\'t getting longer.', check: { skill: 'GU', dc: 4, bonus: () => 1 }, time: 35, do: (g, r) => { addItem(g, 'jade_bracket', 3); addItem(g, 'crimson_berry', 6); eat(g, 8, { yuki: false }); g.flags.fungus = true; return [r && r.ratio < 1 ? `You do it the fast way, which turns out not to be the right way: half the shelf crumbles and the berries are mostly thorns. Yuki sniffs a berry, stares at it, and bats it into the stream, which you choose to take as peer review.` : `You do it the fast way and the right way at once, a thread on the fungus and a thread on the berries, and for the length of one tissue test it's almost like working in a lab again, except for the cat and a sky the colour of a bruise. Yuki sniffs a berry, stares at it, and bats it into the stream, which you choose to take as peer review.`, '+3 Jade bracket fungus, +6 Crimson needleberries, +8 satiety.']; }, failDo: (g) => { addItem(g, 'jade_bracket', 1); g.james.hp -= 2; return ['+1 Jade bracket fungus, and one berry too many: −2 HP.']; }, to: 'stream' },
        ],
    },
    hunt: {
        id: 'hunt', title: 'The Hunt', art: 'hunt', place: 'Blackroot Wilds — the reeds',
        enter: set('hunted'),
        text: `A hare sits in the reeds. Probably a hare. The ears are right and the nose is right, but along its back runs a ridge of clear, glassy plates, and the light passing through them scatters small rainbows over the mud.

"Glassback," you whisper, because biologists cope by naming things.

Yuki lies flat to the ground, tail-tip twitching. One thought comes down the bond, clear as crystal: *mine.*`,
        choices: [
            { text: 'A bone dart, thrown from cover. Clean and quick.', qi: 2, check: { skill: 'GU', xpTo: 'Convergence Use', dc: 3 }, time: 10, do: (g) => { addItem(g, 'hare_raw', 2); return ['+2 Glassback hare (dressed). Yuki pretends she let you have it.']; }, to: 'stream', fail: 'hunt_miss' },
            { text: 'Let Yuki drive it toward you, then grab.', check: { skill: 'GU', dc: 4, bonus: (g) => (yukiFightSkill(g).level >= 2 ? 1 : 0) }, time: 20, do: (g) => { addItem(g, 'hare_raw', 2); bumpRel(g, 'Yuki', 2, 0); return ['+2 Glassback hare (dressed). Teamwork. Disgusting, bloody teamwork.']; }, to: 'stream', fail: 'hunt_miss' },
            { text: 'Leave it. Glass armour sounds like a learning experience you don\'t need.', to: 'stream' },
        ],
    },
    hunt_miss: {
        id: 'hunt_miss', title: 'The One That Got Away', art: 'hunt', place: 'Blackroot Wilds — the reeds',
        text: `The hare goes up like a firework made of rainbows and is gone. Yuki stalks out of the reeds, mud to the elbows, with the face of someone drafting a letter to your superiors.

"In my defence," you say, "it was made of glass."

The defence is not accepted.`,
        choices: [
            { text: 'Try again further downstream.', show: (g) => !g.flags.hunt2, time: 30, do: set('hunt2'), check: { skill: 'GU', xpTo: 'Convergence Use', dc: 3 }, qi: 2, xp: true, failDo: () => [`Downstream there is a second hare, and a bone dart, and the dart ends up in the mud a hand's width from where the hare was. Yuki does not come back out of the reeds for some time. When she does, she walks past you to the water and drinks, slowly, with her back turned.`], to: 'hunt_got', fail: 'stream' },
            { text: 'Back to the stream.', to: 'stream' },
        ],
    },
    hunt_got: {
        id: 'hunt_got', title: 'Second Chances', art: 'hunt', place: 'Blackroot Wilds — the reeds',
        enter: (g) => { addItem(g, 'hare_raw', 1); return ['+1 Glassback hare (dressed).']; },
        text: `This hare is slower than the last, or you have got quicker, or the universe is settling a debt. Your dart finds the spot behind its ear. For the dressing you grow a small bone knife, use it, and let it dissolve: partly because you can, mostly because the alternative is your teeth.`,
        choices: [{ text: 'Back to the stream.', to: 'stream' }],
    },

    camp: {
        id: 'camp', title: 'Camp', art: 'camp', place: 'Blackroot Wilds — the dry rise',
        text: (g) => `${byNight(g, ['A dry rise above the water, a fallen trunk to put your back against, a sky turning the colour of wine.', `The dry rise again, and the fallen trunk, which has kept the shape of your back. The sky is going from bruise to wine, on schedule.`, `The dry rise, the fallen trunk, the sky going to wine. You could draw it from memory, and one thread already has. The moss where you sit has given up.`])}

${foodCount(g) ? `${byNight(g, ['You have food', 'In the larder, such as it is', `Tonight's menu, in full`])}: ${[g.inventory.hare_raw ? `${g.inventory.hare_raw} hare` : '', g.inventory.jade_bracket ? `${g.inventory.jade_bracket} fungus` : ''].filter(Boolean).join(', ')}.` : byNight(g, ['You have no food. You have a cat, who is looking at you like *you* are the food.', `You have no food. Yuki has noticed, and is letting you know that she has noticed.`, `You have no food. Yuki has stopped looking at you and started looking at the trees, which is worse: she is drawing up alternatives.`])}
${g.flags.fire ? byNight(g, [(g) => `The fire crackles and spits, pleased with itself.${foodCount(g) ? ` ${byForm(g, '*Forty years of your dumplings,* Yuki sends, *and now a forest with nothing in it. Cook whatever it is. I shall complain, and then I shall eat it all.*', '*At home you fed everyone who stood still,* Yuki sends. *Here there is only me, and more of me than there was. Cook accordingly.*', '"You\'re looking at that fire and missing your kitchen," Yuki says. "So am I. Nobody out here to feed but me. I\'ll try to be a crowd."')}` : ''}`, `The fire crackles like something with tenure, and holds views on damp wood.` /* v0.11.233 (owner pick P6-A, CWx; RV1 CM-b): Yuki on his cooking (Fable's run T), the first night, while there is food */, `The fire keeps low and even, with nothing left to prove.`]) : 'No fire yet.'} ${g.flags.stakes ? byNight(g, ['A ring of bone stakes leans outward round the camp, white and new.', `Round the camp the stakes stand in their circle, bone gone grey at dusk, each tip tilted toward the treeline.`, `The bone stakes lean outward in their ring, points to the dark. Whatever circles out there tonight will have to mean it.`]) : ''}`,
        choices: [
            { text: 'Make fire: a bone bow-drill and a lot of swearing.', show: once('fire'), check: { skill: 'GU', dc: 3 }, time: 25, do: set('fire'), failDo: (g) => { advance(g, 20); g.flags.fire = true; return ['Three times the work and one blister later, there is fire.']; }, to: 'camp' },
            { text: 'Cook and eat.', show: (g) => g.flags.fire && foodCount(g) > 0, time: 20, do: (g) => cookMeal(g), to: 'camp' },
            { text: 'Eat it raw. Civilisation is a state of mind.', show: (g) => !g.flags.fire && g.inventory.hare_raw > 0, check: { skill: 'GU', dc: 2 }, xp: false, do: (g) => { addItem(g, 'hare_raw', -1); eat(g, 18); return ['Raw hare: +18 satiety. You resolve never to mention it.']; }, failDo: (g) => { addItem(g, 'hare_raw', -1); eat(g, 10); g.james.hp -= 2; return ['Raw hare: +10 satiety, −2 HP. You resolve, more firmly, never to mention it.']; }, to: 'camp' },
            { text: 'Sing a ring of bone stakes around the camp, points outward.', show: once('stakes'), qi: 3, check: { skill: 'Convergence Use', dc: 2 }, time: 15, do: set('stakes'), to: 'camp' },
            { text: 'Night falls. Settle in.', to: 'night', do: (g) => { const p = clockParts(g.minutes); if (p.hh < 21 && p.hh >= 6) g.minutes = (p.day - 1) * 1440 + 21 * 60; return []; } },
        ],
    },
    night: {
        id: 'night', title: 'Night', art: 'forest_night', place: 'Blackroot Wilds — the dry rise',
        text: (g) => byDay(g, [(g) => `Night on this world is not light going away. It is something else arriving. Overhead the black trees drink the stars. Far off a thing screams, breaks off, and is not heard from again.

${g.flags.fire ? 'The fire makes a small, defiant room in the dark.' : 'Without fire, the dark comes right up to your knees.'} ${byForm(g, 'Yuki climbs into your lap', 'Yuki lies down around you', 'Yuki sits down against your side')}, a habit she saves for the times she thinks one of you needs it.

${(g.flags.forest_day || 1) > 1 ? 'Another night in the wilds. Your watch-thread is already spinning up before you ask.' : 'Your Parallel Cognition offers, unprompted, to spin up a thread for watch-keeping. Nine threads, and one of them never sleeps unless you tell it to.'}`, (g) => `The dark comes down the way it did before: all at once, and personally. The black trees take the stars one at a time. Somewhere off to the left something large walks a slow circle round the rise and does not come closer, which you decide to take as manners.

${g.flags.fire ? `The fire holds its small room open against the dark.` : `With no fire, the dark settles beside you like an acquaintance.`} ${byForm(g, 'Yuki is in your lap before you have finished sitting down', 'Yuki has laid herself round you before you have finished sitting down', 'Yuki has settled against your side before you have finished sitting down')}, and neither of you mentions it.

${(g.flags.forest_day || 1) > 1 ? `Another night in the wilds. The watch-thread is up and turning before you have thought to ask.` : `Your Parallel Cognition puts a thread forward for the watch again, unasked. Nine threads, and one of them is content never to sleep.`}`, // v0.11.154 (owner pick PS1, RP1 push 2; Fable's, "ok for texts" 23:05): the third night (ST1)
            (g) => `Night arrives without the courtesy of a dusk. The black trees have the stars put away before you can count them. Tonight nothing screams, and nothing walks a circle round the rise. The forest is quiet in the way of a room where people have just stopped talking about you.

${g.flags.fire ? `The fire keeps its small room, and tonight the dark stands at the door of it and does not pretend to be anywhere else.` : `With no fire, the dark has nothing to stay outside of, and doesn't.`} ${byForm(g, `Yuki gets into your lap and stays sitting up, ears turning, facing out.`, `Yuki lies down round you with her head up and her ears turning, facing out.`, `Yuki sits down against your side with her back half to you, ears turning, facing out.`)}

One of your nine threads has taken the watch before you have decided anything, and settles to it like a dog on a doorstep.`,
            // v0.11.224 (owner pick TX2, TS6: V3a): two more for each, so the long calendar's forest weeks have nine nights before one comes back
            (g) => `The dark here has a weight your own world's never had. It comes down through the black trees and rests on the rise like a hand on a lid. Out among the trunks something clicks, twice, and is answered from the opposite direction by something that is plainly not the same kind of animal.

${g.flags.fire ? 'The fire burns low and a little sullen, as most things do here, and you sit close to it anyway.' : 'Without a fire the dark has no edge to it. There is only more of it, starting at your skin.'} ${byForm(g, 'Yuki folds herself into your lap and watches the trees over your knee', 'Yuki curls her whole length round you and watches the trees across your knees', 'Yuki leans in against your side and watches the trees past your arm')}, and her tail does not keep still.

A thread of your Parallel Cognition is on the watch already, sorting the clicks. It has found no pattern in them. What reaches you from it is not worry, only the lack of a conclusion.`,
            (g) => `Dusk is not a thing this forest does, and you have stopped waiting for it. By the time the dark drops you have hung your coat on the branch that has become the coat's branch and sat down in the patch of ground that has worn itself to your shape. Off to the left the large thing makes its slow round of the rise. You have begun to think of it as the neighbour.

${g.flags.fire ? 'The fire catches at the first try now, which you put down to practice and the fire puts down to nothing at all.' : 'There is no fire, and out of habit you have arranged yourself around the place where one would be.'} ${byForm(g, 'Yuki walks one turn on your lap and drops', 'Yuki treads one turn round you and drops', 'Yuki drops down against your side and takes your arm for a pillow')}, as she does every night here, and neither of you calls it a routine.

The watch-thread is up already. It has started to notice when the neighbour runs late, which is how you know the camp has become yours.`,
            (g) => `A still night. The dark comes down and nothing comes with it: no scream, no footfall, no clicking in the trees. Even the grey moss seems to be minding its own business. You listen for some time before you admit that you are listening for trouble, and are faintly put out not to get any.

${g.flags.fire ? 'The fire ticks to itself. It is the loudest thing for a mile and seems embarrassed about it.' : 'With no fire, there is nothing to hear but two sets of breathing, and you know both of them.'} ${byForm(g, `Yuki lies along your lap with her chin on your wrist. *Don't,* she says through the bond. *You'll jinx it.*`, `Yuki lies round you with her chin on your knee. *Don't,* she says through the bond. *You'll jinx it.*`, `Yuki sits against your side with her chin on her knees. "Don't," she says. "You'll jinx it."`)}

The watch-thread takes its post and finds nothing. It goes on finding nothing, thoroughly, in every direction.`,
            (g) => `Night falls here as if the day had been a clerical error, now corrected. The trees are blacker than the sky behind them, which should be impossible and is not. Far off something calls in a voice with too many parts to it, and the forest goes still to listen, and so do you.

${g.flags.fire ? 'The fire throws your shadow up the nearest trunk, where it looks more confident than you are.' : 'With no fire you cannot see your own hands, and you take it on trust that they are where you left them.'} ${byForm(g, 'Yuki is a small warm weight in your lap, purring at a pitch meant for you alone', 'Yuki is a great warm wall at your back, purring low enough to feel in your ribs', 'Yuki is a warm shoulder against your arm, humming under her breath, off-key, on purpose')}, until the calling stops.

The watch-thread comes up unasked and takes its post. That leaves eight to wonder what the voice belonged to, and all eight would rather not.`,
            (g) => `You know this dark by now. It comes down all of a piece, and you find your back is against the same root before it lands. The rise has a dip in it that fits your shoulders. The omnitool plays a quiet piece from home, turned low enough that the forest has to lean closer to hear it.

${g.flags.fire ? 'You feed the fire without looking, and it takes the stick like an animal that knows the hand.' : 'No fire tonight. You know where everything is regardless, which is a small thing, and you are proud of it.'} ${byForm(g, 'Yuki arrives in your lap at the hour she always does', 'Yuki arranges herself round you at the hour she always does', 'Yuki arrives against your side at the hour she always does')}, and you move your arm out of her road without being asked.

The watch-thread comes up by itself, a thing done so often that it no longer counts as a decision. The other eight are already thinking about breakfast.`,
            (g) => `The night comes in quietly and stays that way. The black trees stand about like guests who have run out of things to say. There is no wind. Once, far off, a branch lets go of its load and it falls a long way through leaves, and that is the whole of the evening's news.

${g.flags.fire ? 'The fire has burnt down to a red that asks for nothing. You give it a stick regardless.' : 'With no fire, the dark and the quiet turn out to be one thing, and it is nearly restful.'} ${byForm(g, 'Yuki is half asleep in your lap, one ear still up', 'Yuki is half asleep round you, one ear still up', 'Yuki is half asleep against your side, one cat ear still up')}, which is as far off duty as she goes.

The watch-thread has the quiet to itself, and one of nine is plenty for it. Your shoulders have come down from around your ears. You don't remember telling them to.`,
            // v0.11.242 (owner pick P14-A, NF6, D1; 2026-11-21 01:57, 02:07): six more, so the long calendar's forest reads fifteen nights before one comes back (Fable's runs N2, N3; Claude's cuts, D1)
            (g) => `From the rise the dark seems to come up, not down. It starts among the roots and fills the forest like water filling a basin, and the sky is what goes under at the end. Below the rise the stream has changed its note, as if after dark it ran over different stones.

${g.flags.fire ? "The fire's smoke goes sideways out of the light, in perfectly still air, and you elect not to follow it with your eyes." : "With nothing burning, your eyes start inventing shapes, a service this forest has never needed from anyone."} ${byForm(g, "Yuki settles on your knee and stares at one patch of nothing. *It's fine,* comes down the bond. *Probably.*", "Yuki lies in a ring round you and stares at one patch of nothing. *It's fine,* comes down the bond. *Probably.*", "Yuki has her shoulder against yours and her eyes on one patch of nothing. \"It's fine,\" she says. \"Probably.\"")}

A thread peels off for the watch and starts a list of what is different here after dark. The list is long. It keeps it to itself, which you count as tact.`,
            (g) => `At nightfall the forest changes shifts, and you know the roster by ear now. The clicking things in the canopy stop all together. There is a gap, about four breaths long, in which nothing holds the post. Then the low callers start up from the mire side, one, two, the third a little flat.

${g.flags.fire ? "The fire sits in its ring of stones, which you straightened earlier for reasons no fire has ever cared about." : "The ring of stones is cold, and you have straightened it all the same, as one makes a bed nobody will inspect."} ${byForm(g, "Yuki, on your chest, looks the camp over like a landlady and finds it in order. *Ours,* she sends along the bond. *Mostly mine.*", "Yuki, laid round you, looks the camp over like a landlady and finds it in order. *Ours,* she sends along the bond. *Mostly mine.*", "Yuki, close against your side, looks the camp over like a landlady and finds it in order. \"Ours,\" she says. \"Mostly mine.\"")}

Out on its round, the watch-thread counts the callers in and gets the usual number. It adds them up again anyway, being the one part of you paid to worry.`,
            (g) => `Quiet has a sound here, and it is the water. The dark is slow to finish, for once, and the black trunks go from shapes to guesses. The air smells of wet stone and cold moss. Nothing out there wants anything from you, and you find you believe it.

${g.flags.fire ? "The fire burns small and steady, and you watch it as people at home watch weather through a window." : "With no fire to watch, you watch the dark instead, and it turns out to be no worse at holding the eye."} ${byForm(g, "Yuki is stretched along your shins, washing one paw slowly and thoroughly, for no audience at all.", "Yuki is stretched out round you, washing one great paw slowly and thoroughly, for no audience at all.", "Yuki leans on your arm, combing her tail through her fingers, slowly and thoroughly, for no audience at all.")}

A single thread keeps the watch and, having little else to do, listens to the water. Now and then it lets you know the stream is still there.`,
            (g) => `After the sky goes, the grey moss keeps a little light of its own. It is not a glow so much as a refusal to go fully dark, and it lights nothing: not the trunks, not your hands. You are a mycologist. You know eleven ways a living thing makes light, and this is none of them.

${g.flags.fire ? "The fire drowns the moss-light out to the edge of its circle, and you are professionally ashamed of how much you prefer that." : "With no fire to drown it, the moss-light is all there is to see by, and you can see nothing by it."} ${byForm(g, "Yuki, tucked against your elbow, puts one paw to the moss and takes it back. *Not warm,* she tells you through the bond. *Rude.*", "Yuki, stretched round your back, puts one great paw to the moss and takes it back. *Not warm,* she tells you through the bond. *Rude.*", "Yuki, close at your side, puts one fingertip to the moss and takes it back. \"Not warm,\" she says. \"Rude.\"")}

The watch goes to the thread that minds least about the moss. Between sweeps it starts work on a twelfth way, with no samples and no bench, and seems content.`,
            (g) => `Coming up from the water as the dark drops, you catch yourself thinking the word home, and let it stand for want of a better. You shake the moss out of the coat, lay it down folded, and get your boots off while you can still tell left from right. Behind you the fallen trunk creaks as it cools, and you no longer turn to look.

${g.flags.fire ? "You put your bare feet nearer the fire than is wise and the fire, which has its own opinions on distance, spits once." : "With no fire lit, the cold finds your bare feet before you do, and you sit on them like a man hiding evidence."} ${byForm(g, "Yuki considers the fold of coat you have left out for her, and settles on your stomach instead, on principle.", "Yuki considers the stretch of ground you have left clear for her, and settles across your legs instead, on principle.", "Yuki considers the length of trunk you have left free for her, and settles on your other side instead, on principle.")}

The watch-thread carries the word home off to the rim of the rise and stands guard over it there. It does not query the word, which from that quarter is nearly a blessing.`,
            (g) => `Mist lies along the stream when the dark has come, level as milk in a dish, and does not climb. Above it the air is mild and the black trunks keep to themselves. The omnitool comes to the end of a piece from home, and you leave the quiet that follows to run on, since it is doing so well.

${g.flags.fire ? "The fire makes a kettle's sort of noise, with no kettle, and you miss tea with a precision that surprises you." : "Without a fire you have nothing to tend, and your hands lie idle on your knees and raise no objection."} ${byForm(g, "Yuki, draped over your shoulder, yawns until every tooth she owns is on show, and you catch it from her before you can stop yourself.", "Yuki, heaped at your back, yawns until every tooth she owns is on show, and you catch it from her before you can stop yourself.", "Yuki, slumped against your arm, yawns until every tooth she owns is on show, and you catch it from her before you can stop yourself.")}

The thread on watch keeps one eye on the mist, which stays where it is. It files this under good behaviour and has nothing further to add.`,
            /* v0.11.246 (owner pick P16-A, NF6; Fable's runs N-a, N-b, Claude's cuts): nights 16–21, past fifteen (a non-social scene; the owner's pick) */
            (g) => `Somewhere beyond the stream, once the dark is down, a knocking starts: wood on hollow wood, three slow blows and a rest, a long way off. It has the patience of a caller at a door who knows the house is occupied. Nothing opens. The caller takes no offence and goes on.

${g.flags.fire ? "The fire pops once, out of time with the blows, and you catch yourself frowning at it like a conductor." : "With nothing lit, each blow arrives whole, and one of your fingers has started keeping time."} ${byForm(g, "Yuki, a warm knot against your wrist, lifts an eyelid at the third blow. *Nobody's in,* she offers through the bond, and shuts it.", "Yuki, banked along your back, lifts an eyelid at the third blow. *Nobody's in,* she offers through the bond, and shuts it.", "Yuki, propped against your ribs, lifts an eyelid at the third blow. \"Nobody's in,\" she says, and shuts it.")}

A thread with a head for rhythm takes the watch. It logs the knocking as distant and regular and declines, on the evidence, to answer the door.`,
            (g) => `Water is the only thing here that does not stop for the dark. The trunks stop, the moss stops, the path you wore to the bank stops three paces out. Below you the stream keeps on downhill, muttering, the only party in this forest with somewhere to be, and no interest in whether you come too.

${g.flags.fire ? "The fire is going nowhere either, and says so in small noises, and you find you side with the fire." : "No fire, so you follow the water by ear as far as the bend, and lose it there without regret."} ${byForm(g, "Yuki, tucked under your chin, listens to it leave. *Let it,* she sends over the bond. *We've only just sat down.*", "Yuki, a white bank along your side, listens to it leave. *Let it,* she sends over the bond. *We've only just sat down.*", "Yuki, folded up at your shoulder, listens to it leave. \"Let it,\" she says. \"We've only just sat down.\"")}

One thread stays up for the watch and takes a bearing on the stream, for form's sake. Downhill, it concludes. The other eight had got there unaided.`,
            (g) => `Wind gets up as the dark lands, and stays up: it works the tops of the black trees, a hundred feet overhead, and does not once come down to the rise. Down here the air is cold and unmoving, and the damp gets into your collar by its own arrangements. Weather, it seems, is a thing that happens to the canopy.

${g.flags.fire ? "The fire leans a little, out of sympathy with the treetops, and warms one side of you exactly." : "Fireless, you turn your collar up against a wind that never arrives, and it helps, which is unscientific."} ${byForm(g, "Yuki has gone inside your coat at the collar, and only her nose is out. *You're welcome,* is all the bond carries.", "Yuki has laid her flank along the cold side of you, like a draught excluder with opinions. *You're welcome,* is all the bond carries.", "Yuki has pulled half your coat round her own shoulders without discussion. \"You're welcome,\" she says, from inside it.")}

The thread that feels the cold least takes the watch. It follows the wind across the canopy from one edge of hearing to the other, and reports the weather still upstairs.`,
            (g) => `Upwind of the rise, something is fruiting. The smell reaches you with the dark, and it arrives in force: cold cellar, split pear, and under both a note you cannot place. Whatever it is, it opens only once the light has gone, which strikes you as sound judgement.

${g.flags.fire ? "Woodsmoke gets into the smell and spoils the sample, and you find you resent your own fire a little." : "No smoke gets between you and the smell, and you breathe it in like a man reading someone else's post."} ${byForm(g, "Yuki, on your shoulder, sneezes twice and looks at you as the responsible party. *Your field,* arrives over the bond. *Make it stop.*", "Yuki, banked up behind you, sneezes twice and looks at you as the responsible party. *Your field,* arrives over the bond. *Make it stop.*", "Yuki, tucked in under your arm, sneezes twice and looks at you as the responsible party. \"Your field,\" she says. \"Make it stop.\"")}

The thread that takes the watch is the one that wanted to go and look. It stands its post facing upwind and does not go, which it would like noted.`,
            (g) => `Above the rise there is a gap in the crowns, and once the dark has come it is the only part of the black with anything in it. A few stars show there. They are dim, slightly green, and do not twinkle, and you look at them for want of a ceiling.

${g.flags.fire ? "Firelight gives up a little above your head, well short of the sky, and neither party seems to feel the loss." : "With nothing lit down here, the green points are the brightest things in view, a title they do nothing to defend."} ${byForm(g, "Yuki, upside down across your forearm, studies the gap too. *None of ours,* comes across the bond. *I checked.*", "Yuki, curled about you, chin tipped skyward, studies the gap too. *None of ours,* comes across the bond. *I checked.*", "Yuki, head tipped back on your shoulder, studies the gap too. \"None of ours,\" she says. \"I checked.\"")}

The watch falls to the thread with the tidiest mind. It keeps the rise and, on the side, charts the green stars without naming any, in case they have names already.`,
            (g) => `Somewhere at home a library book is overdue in your name. The thought turns up as the dark does, uninvited and complete, and the black trunks step back out of sight in good order. It was a book on lichens. The fine is growing across a distance no librarian has ever had to chase.

${g.flags.fire ? "You consider, by firelight, whether being in another world counts as a reason, and suspect the form has no box for it." : "Sitting in the dark, you draft the letter of apology, and get as far as the return address before it defeats you."} ${byForm(g, "Yuki, wedged under your chin, has followed the whole thought. *You never finished it,* she points out by way of the bond. *Chapter four.*", "Yuki, piled round you with her jaw on your shin, has followed the whole thought. *You never finished it,* she points out by way of the bond. *Chapter four.*", "Yuki, propped on your arm, has followed the whole thought. \"You never finished it,\" she says. \"Chapter four.\"")}

The thread going on watch takes the fine along for something to do, and works the sum between looks at the trees. You do not ask for the total.`], 'night'),
        choices: [
            { text: 'Leave a thread on watch and sleep.', do: set('watch'), to: nightNext },
            { text: 'Story Mode only (removed in v0.11.41).', show: () => false, to: nightNext }, // v0.11.41 (D2-a): Story Mode's sit; the place kept (choice indices)
            { text: 'Just sleep. You\'ve earned it.', to: nightNext },
        ],
    },
    night_attack: {
        id: 'night_attack', title: 'Ashfangs', art: 'jackals', place: 'Blackroot Wilds — the dry rise',
        enter: (g) => nightTo(g, 80), /* v0.11.40 (N1): never back (entered after 01:20, the clock stays); v0.11.91: after the bed (from 21:00), at 01:20; v0.11.151 (WD1, LN): the slept line */
        text: (g) => `${g.flags.watch ? 'The watch-thread hauls you awake a full three seconds before anything happens. Three seconds is plenty.' : 'Yuki\'s claws in your thigh wake you. Those, and the smell.'}

${g.flags.stakes ? 'Something yelps on your bone stakes: one of the visitors is bleeding before it has begun.' : ''} Shapes at the edge of the ${g.flags.fire ? 'firelight' : 'dark'}: grey hides, black lips drawn back from teeth, and from the teeth a drip that smokes where it lands on the moss.

Ashfang jackals. You have never seen one, and you would know them anywhere: they look exactly as this world's Qi tastes.`,
        choices: [
            { text: 'Fight.', combat: jackals, to: 'jackals_won' },
            { text: 'Bone wall between you and them, then run for the water.', qi: 4, check: { skill: 'Convergence Use', dc: JR_DC_LONG /* v0.11.252 (P22-A, JD) */ }, to: 'jackals_fled', fail: 'night_attack_forced' },
        ],
    },
    night_attack_forced: {
        id: 'night_attack_forced', title: 'Ashfangs', art: 'jackals', place: 'Blackroot Wilds — the dry rise',
        text: (g) => `Your wall rises as far as the knee and is mostly holes. The jackals step over it one after another, courteous as professionals. So much for running.${byForm(g, '', NA_TIGER, '')}`, /* v0.11.131 (XB2, FL; Fable's MAIN): the great root-kin */
        choices: [{ text: 'Fine. Fight.', combat: jackals, to: 'jackals_won' }],
    },
    jackals_won: {
        id: 'jackals_won', title: 'Teeth in the Dark', art: 'jackals_dead', place: 'Blackroot Wilds — the dry rise',
        enter: (g) => { addItem(g, 'jackal_fang', 4); addItem(g, 'beast_core', 1); g.flags.jackals = 'won'; return ['+4 Ashfang fangs, +1 Murky beast core.']; },
        text: `When it is over you are breathing hard, white bone stands out of the grey bodies, and Yuki is washing her face with the deep calm of an old hand at this. She isn't one. Neither are you.

In the chest of the largest, where a heart ought to be, the omnitool flags a hard, cloudy knot the size of a walnut. *Beast core*, your threads supply, cross-referencing nothing whatsoever. Dense with that foul Qi.

You suspect the locals would kill for it, and that this is no figure of speech. It will keep. What remains of the night is short, and the sleep in it will be the thin kind.`,
        choices: [{ text: 'Sleep. What\'s left of the night.', do: (g) => [nightRest(g)], to: 'dawn' }], // v0.11.92 (O1): half back after the fight; v0.11.167 (CA1, RV1 M4): the label fits it
    },
    jackals_lost: {
        id: 'jackals_lost', title: 'Teeth in the Dark', art: 'jackals', place: 'Blackroot Wilds — the dry rise',
        enter: (g) => { g.flags.jackals = 'lost'; delete g.inventory.hare_raw; return ['The jackals take your food and a little skin. Your throat, you keep.']; },
        text: (g) => `${byForm(g, "You go down. The last thing you see is Yuki — all eleven pounds of her — standing over you with her fur on end, screaming a sound a cat should not be able to make.", "You go down. The last thing you see is Yuki — every tiger-sized inch of her — standing over you with her fur on end, making a sound a cat her size is fully entitled to make.", "You go down. The last thing you see is Yuki — all of her, qipao and all — standing over you with her ears flat and her tail on end, screaming a sound a woman should not be able to make.")}

The jackals hesitate. Then they take the hare and go. Perhaps they disliked her odds. Perhaps they disliked what runs in your blood.

${byForm(g, "You wake up an hour before dawn, alive, aching, and covered in cat.", "You wake up an hour before dawn, alive, aching, and underneath a good deal of cat.", "You wake up an hour before dawn, alive, aching, and with your head in Yuki's lap.")}`,
        choices: [{ text: 'Get up. Slowly.', do: (g) => { sleepUntil(g, 6); g.james.hp = Math.ceil(g.james.hp * 0.6); return ['You slept, and not well. HP partly back, Qi full.']; }, to: 'dawn' }],
    },
    jackals_fled: {
        id: 'jackals_fled', title: 'Retreat', art: 'stream', place: 'Blackroot Wilds — the stream',
        enter: (g) => { g.flags.jackals = 'fled'; g.flags.night_fight = 'run'; return []; }, // v0.11.92 (O1, F): a run costs sleep like a fight
        text: (g) => `The running ends waist-deep in black water. The jackals hate the water even more than they hate you, so they walk the bank until the sky pales and then dissolve into the trees.

Cold, wet, alive, furious: you are all four. Yuki — ${byForm(g, "perched on your shoulder,", "stretched out on the one rock in midstream,", "standing on the one rock in midstream with her hem held up,")} dry, smug — manages only three.`,
        choices: [{ text: 'Climb out and get warm.', do: (g) => [nightRest(g)], to: 'dawn' }], // v0.11.92 (O1, F): half the missing HP and Qi back (was HP 80%, Qi full)
    },

    /* ================= DAY 2 ================= */
    dawn: {
        id: 'dawn', title: (g) => dayTitle(g), // RV1 (MC)
        art: 'forest_dawn', place: 'Blackroot Wilds',
        text: (g) => `${canFly(g) ? (foodCount(g) ? FW.dawnLeft : FW.dawnNothing) /* v0.11.195 (F1, D1: DW-1) */ : `Morning comes up red. You eat ${foodCount(g) ? 'what\'s left' : 'nothing, a meal you are getting very good at'}, and you are working out which direction counts as *away* when the scream comes.`}

Human. A woman's. More fury in it than fear, and plenty of swearing folded in. A few hundred metres east, down the slope.

Yuki is already looking at you. You are already moving. You have a type of stupid, it seems, and this is the one.`,
        enter: (g) => cookMealMorning(g),
        choices: [
            { text: 'Run straight toward it.', time: 5, to: 'herb_girl' },
            { text: 'Come in quietly, from above, and see what you\'re dealing with.', check: { skill: 'GU', dc: 3 }, time: 10, do: set('sneak'), to: 'herb_girl', fail: 'herb_girl' },
            { text: 'Not your world, not your fight. Head for the ridge.', time: 60, to: 'ridge_alone' },
        ],
    },
    herb_girl: {
        id: 'herb_girl', title: 'Outer Disciple', art: 'herb_girl', place: 'Blackroot Wilds — the herb slope',
        text: (g) => `${g.flags.sneak ? 'From the rocks above you get the whole picture before anyone gets you.' : 'You come over the rise faster than dignity allows.'}

With her back against a boulder and a herb-knife in her fist stands a woman of about twenty-five: white jacket, red sash, long dark skirt, a red ribbon in black hair. Her basket has gone over, and what spills out of it glows a faint green. Two men face her. The young one wears crimson robes with a lotus stitched on each sleeve, done so that it seems to bleed. The other is a pock-faced slab of a man holding a hatchet.

"The tribute falls due ${tributeLeft(g) > 1 ? `in ${daysWord(tributeLeft(g))}` : 'tomorrow'}," Crimson Robes is telling her, grave and unhurried, a magistrate partway through a sentence. "And before the whole slope, Mei Lin, you laughed at an outer disciple of the Crimson Lotus. Face is owed. The Ninefold grass is forfeit. Tonight you will serve tea in my quarters, as penance. Refuse, and the Elder hears that your mother has kept a spirit root hidden in that house."

"My mother is *sixty*, you overdressed rooster—"

"Then the Sect will have her service for whatever years Heaven leaves her." There is no heat in it. "Such is the law. The time to think of her was before you laughed."

Your Parallel Cognition filed him before he finished speaking. His Qi sits like a coal under ash, banked and mean: one clear rung above a mortal, and he wears that rung like a mountain. A cultivator, then. The local kind, and the kind that enjoys it.

He gives you one glance, the quick weighing kind that cultivators here spend on everybody — *root? realm? threat?* — and it comes back empty. No root. No Qi. Not a flicker. ${byForm(g, "His eyes slide off you the way they'd slide off a fence post.", "His eyes go over you as over a fence post, and over Yuki as over a second, larger one.", "His eyes go over you as over a fence post, and over Yuki as over a second, shorter one: they catch on the ears for exactly as long as dignity permits, which is not long.")} By his reckoning, you are scenery.`, // v0.11.130 (YB1, HG; Fable's MAIN): the human's glance
        choices: [
            { time: 10, text: '"Morning. Is this a private extortion or can anyone join?"', check: { skill: 'GU', dc: 4 }, to: 'gao_talked', fail: 'gao_fight_start' },
            { text: 'A bone needle through the back of his hand, before he knows you\'re here.', show: (g) => !!g.flags.sneak, qi: 3, check: { skill: 'GU', xpTo: 'Convergence Use', dc: 3 }, do: set('gao_hand'), to: 'gao_hand', fail: 'gao_fight_start' },
            { text: 'Step in front of her and let him make the first mistake.', to: 'gao_fight_start' },
        ],
    },
    gao_hand: {
        id: 'gao_hand', title: 'A Point Made', art: 'herb_girl', place: 'Blackroot Wilds — the herb slope',
        text: `Your needle enters between two of his knuckles, leaves through the palm, and nails Crimson Robes' hand to his own sleeve. The sound he produces belongs to a kettle.

"Hi." You get to your feet on the rocks, where the morning sun happens to be directly behind you. It is a cheap trick. It works. "You're going to leave her alone now."

His stare goes to the white needle. To you. And then comes the interesting part: he is *afraid*, and it is not the hole in his hand that frightens him. It is the bone.

"No beast grows that," he says. "No sect makes it. What *are* you?"`,
        choices: [
            { time: 10, text: '"Leaving. Is what you are. Now."', check: { skill: 'GU', dc: 3 }, do: (g) => { g.flags.gao_humiliated = true; bumpRel(g, 'Mei Lin', 10, 3); return []; }, to: 'gao_fled', fail: 'gao_fight_start' },
            { text: 'Don\'t answer. Grow a blade instead.', to: 'gao_fight_start' },
        ],
    },
    gao_talked: {
        id: 'gao_talked', title: 'Words', art: 'herb_girl', place: 'Blackroot Wilds — the herb slope',
        enter: (g) => { g.flags.gao_humiliated = true; bumpRel(g, 'Mei Lin', 8, 2); return []; },
        text: (g) => `Crimson Robes, it emerges, has no category for a tall foreigner in a strange white coat who strolls into an extortion with ${byForm(g, "a cat on his shoulder", "a cat the size of a tiger at his side", "a cat-eared woman in a black qipao at his elbow")} and the voice of a man disputing a parking ticket.

So you talk, and you are sarcastic at length and in detail. Somewhere in the middle you refer to his lotus embroidery as "a cry for help". The lackey stiffens with outrage on behalf of his master, and that turns out to be the funnier half.

He is *Gao Feng, Outer Disciple of the Crimson Lotus Sect, of Foundation rank*: he tells you so himself, plainly expecting both parts to land. Neither does, and he works out that another minute of this will cost him what face he has left. He goes. First, though, he turns, gives you a quarter-bow that is exact and furious, and swears formally, before Heaven and witnesses, that this insult will be repaid in blood.

"Put it on my tab," you call after him.`,
        choices: [{ text: 'Turn to the woman with the knife.', to: 'mei_lin' }],
    },
    gao_fight_start: {
        id: 'gao_fight_start', title: 'Crimson Lotus', art: 'herb_girl', place: 'Blackroot Wilds — the herb slope',
        text: (g) => `${byForm(g, "Gao Feng decides that whatever you are, you are alone, unarmed, and wearing a lab coat. He has looked at you with his Qi-sense and felt nothing at all: a mortal.", "Gao Feng decides that whatever you are, you are unarmed, wearing a lab coat, and alone but for a cat. He has looked at you both with his Qi-sense and felt nothing at all: a mortal, and a mortal's very large cat.", "Gao Feng decides that whatever you are, you are unarmed, wearing a lab coat, and alone but for a slight woman in a high-collared qipao. He has looked at you both with his Qi-sense and felt nothing at all: a mortal, and a mortal's woman, with something about her ears that it is beneath an outer disciple to notice.")} "Pock-Face." He doesn't bother to turn his head. "Teach the peasant to kneel." The lackey grins and cracks his knuckles in your direction. Until now you had only ever seen that done in films.

Each thing Gao Feng has decided is accurate. The list is merely incomplete.`, // v0.11.130 (YB1, GA; Fable's MAIN): the human, not alone
        choices: [{ text: 'Fight.', combat: gaoFight, to: 'gao_won' }],
    },
    gao_fled: {
        id: 'gao_fled', title: 'Retreat with Honour (Allegedly)', art: 'herb_girl', place: 'Blackroot Wilds — the herb slope',
        text: (g) => `Gao Feng draws the needle with his teeth, an act of great courage or great stupidity, and backs off down the slope, lackey in tow.${byForm(g, '', ' He keeps his eyes on Yuki the whole way down, which is the first sensible thing he has done all day. Yuki, at your side, yawns at him. It takes a while and shows him everything.', '')} "The Crimson Lotus shall hear of this, stranger," he hisses.

"Good. Tell them I can do Thursdays."

Halfway down the hill the needle dissolves in his mouth. The spitting carries up the slope well after he is out of sight.`, // v0.11.127 (LP1, FL; Fable's MAIN): the great root-kin's lines
        choices: [{ text: 'Turn to the woman with the knife.', to: 'mei_lin' }],
    },
    gao_won: {
        id: 'gao_won', title: 'Crimson on the Grass', art: 'gao_down', place: 'Blackroot Wilds — the herb slope',
        enter: (g) => { g.flags.gao_beaten = true; bumpRel(g, 'Mei Lin', 12, 4); return []; },
        text: `Gao Feng ends on his back, a bone needle through his sleeve and into the ground, and the lackey ends halfway to the next valley. You are bleeding a little. You are also, you notice, grinning, and that will want thinking about later.

"Kill him," says the woman with the knife, quite calmly. "If he goes back, they will come for my mother. They will come for the village."

That isn't sarcasm. You check. It isn't.`,
        choices: [
            { text: 'Break him. Not dead — you don\'t do that. Just finished.', do: (g) => { g.flags.gao_broken = true; bumpRel(g, 'Mei Lin', 6, 2); return ['Gao Feng will live. He will never forget who saw to that.']; }, to: 'gao_dead' },
            { text: 'Let him crawl home. You\'re a biologist, not an executioner.', do: (g) => { g.flags.gao_spared = true; return []; }, to: 'gao_spared' },
        ],
    },
    gao_lost: {
        id: 'gao_lost', title: 'Face in the Dirt', art: 'gao_down', place: 'Blackroot Wilds — the herb slope',
        enter: (g) => { g.flags.gao_won_fight = true; bumpRel(g, 'Mei Lin', 6, 2); g.james.hp = Math.max(3, g.james.hp); return []; },
        text: (g) => `It ends with your face in the herb bed, Gao Feng's boot across your neck, and a mouthful of blood and mint. He is in no hurry. He explains, item by item, what is going to happen to you.

The list is never completed. ${byForm(g, "Eleven pounds of white cat land on his face, all claws, and while he's screaming and spinning,", "A tiger's weight of white cat takes him off your neck and a fair way across the herb bed, and while he's screaming and rolling,", "Yuki lands on his back, white tail lashing, all nails, and while he's screaming and spinning,")} Mei Lin drives her herb-knife into the lackey's thigh and jams her basket down over Gao Feng's head.

He needs a while to fight clear of it. By then the three of you are fifty metres down the slope and still accelerating.

"You," pants Mei Lin, "are the worst rescuer I have ever had."

"Out of how many?"

"*One.*"`,
        choices: [{ text: 'Keep running. Then walk. Then breathe.', time: 20, to: 'mei_lin' }],
    },
    gao_dead: {
        id: 'gao_dead', title: 'The First Rule, Amended', art: 'gao_down', place: 'Blackroot Wilds — the herb slope',
        text: `You do not kill him. You are a biologist: you know precisely how much of a body can be broken without ending it, and you walk up to that line and stop.

One needle through each of the three meridian knots in his sword arm, exact as a lab protocol. You feel the Qi in them crack like ice on a puddle. Then you take the arm itself, at the elbow, the wrong way, and the sound he makes has no dignity in it at all. He will heal. He will not hold a sword in that arm, or gather Qi into it, for more seasons than he will want to count.

He lies in the herbs, white and sweating, staring up at you. "Mortal," he whispers, as if the word had betrayed him. "You're a *mortal*. The Foundation feels every vessel beneath it. I would feel you. There is nothing in you. *Nothing.*"

"Yes," you agree. "Think it over on the walk home."

Mei Lin goes through his sleeves while he lies there, and comes out with a pouch of rough grey pills and a jade token. The pouch she hands to you. Her hands are not quite steady.

"I told you to kill him," she says, very quietly. "Now he goes home alive and broken, and tells them a mortal did it. Do you understand what you have *done*?" She looks at you as though you had grown a second head. "In this world the dead keep quiet. The shamed never do."

"I'll take my chances with loud," you say. "The other thing, I don't do. Not to people."

She holds the stare well past the point of manners. Then, under her breath, a word that could be *idiot* and could, just possibly, be *thank you*.`,
        enter: (g) => { g.flags.gao_broken = true; addItem(g, 'beast_core', 1); return ['+1 Murky beast core (it was in Gao Feng\'s pouch, under the pills). The jade token stays with Mei Lin.']; },
        choices: [{ text: 'Go with her. Behind you, Gao Feng is still swearing, slowly and in great detail, what his Sect will do to you.', to: 'mei_lin' }],
    },
    gao_spared: {
        id: 'gao_spared', title: 'Mercy, Probably a Mistake', art: 'gao_down', place: 'Blackroot Wilds — the herb slope',
        text: `Gao Feng crawls, then limps, then runs. Mei Lin watches him all the way down with her jaw set.

"That," she says, "will come back with friends."

"Most problems do," you admit. "I would still sooner be the sort of person who has that problem."

She studies you. Something in her face shifts. Not agreement. Curiosity.`,
        choices: [{ text: 'Go with her.', to: 'mei_lin' }],
    },
    mei_lin: {
        id: 'mei_lin', title: 'Mei Lin', art: 'mei_lin', place: 'Blackroot Wilds — the herb slope',
        enter: (g) => { addItem(g, 'spirit_grass', 1); return ['+1 Ninefold spirit grass (a thank-you, or a test).']; },
        text: (g) => `Up close she's all edges: sharp cheekbones, sharp eyes, a sharp mouth that has clearly been getting her into trouble for years. Her hands are scarred from herb-knives and her white jacket, tied with a red sash, has been patched by someone who cared more about warmth than looks. She is studying you like you're a plant she can't classify.

"You have no spirit root," she says. "I'd feel one. I feel *nothing* in you: no root, no Qi, not even the low hum a farmer carries home from his field. To my senses you are a stone wearing a coat. You take no pills, either; a pill-eater I can smell from a li off. And you made *bone* out of *air*." It comes out as a charge read before a magistrate. "Which can't be done. Mortals can't. And you are a mortal. I would stake my life on it, and I would lose." She holds out a stem of the glowing grass. "Eat this."

You take it. The stem hums against your palm, hungry and faintly spiteful: Qi packed tight, carrying the same foul residue as everything else here, wrapped in a plant whose one ambition is to be swallowed.

"No thank you."

"Everybody needs grass. Or pills. Or cores. Otherwise you cultivate on dirt, and the first tribulation kills you." Her eyes narrow. "Unless you're a demon. Are you a demon?"

"I'm a mycologist."

"Is that worse?"

"Ask a botanist."

${byForm(g, "Yuki, from your shoulder,", "Yuki, from your side,", "Yuki, at your elbow,")} offers Mei Lin one slow blink. Mei Lin — to her eternal credit — blinks back.`,
        choices: [
            { text: '"Tell me about the tribute. And the tribulations. And why the air here tastes like a funeral."', do: (g) => { g.flags.lore1 = true; bumpRel(g, 'Mei Lin', 3, 0); return []; }, time: 30, to: 'lore' },
            { text: '"Is there somewhere with a roof and food? I\'ll trade work."', time: 60, to: 'village' },
        ],
    },
    lore: {
        id: 'lore', title: 'The Way of Heaven, Locally', art: 'mei_lin', place: 'Blackroot Wilds — the path down',
        text: `She tells you on the way down, flatly, as other people report the weather.

Cultivators drink the world's Qi, and the world's Qi carries everything that ever died in it. So they scrub it with spirit herbs: Ninefold grass, blood ginseng, whatever comes up on graves. They eat beast cores. They eat pills refined from both. When they can get them, they eat each other's cores. Every rung of the ladder is bought with something. The first, Foundation, makes a disciple; the ones above it make elders.

And at each rung Heaven sends lightning. "Tribulations," she says. "The sky decides you're impure and tries to burn you clean. Most people it just burns."

"How many survive?"

"Of the outer sect? One in thirty. Which is why they need so many of us."

These mountains belong to the Crimson Lotus Sect. The villages pay it in herbs, in grain, and once a year in any child born with a spirit root. A child who comes back has stopped being one. Most don't come back.

You consider your own cultivation: no herbs, no pills, no lightning. A loop that takes the poison in and hands clean Qi back. At home the Qi remembers nothing. It simply *is*.

Then you consider, with some care, what a world like this does with an outlier.

"You went quiet," Mei Lin observes.

"I've just worked out that I'm the most valuable lab animal on the continent."`,
        choices: [{ text: 'Walk on to her village.', time: 40, to: 'village' }],
    },
    ridge_alone: {
        id: 'ridge_alone', title: 'The Ridge', art: 'ridge', place: 'Blackroot Wilds — the ridge',
        enter: set('ignored'),
        text: (g) => `${canFly(g) ? FW.ridgeOpen /* v0.11.195 (F1, D1: RA-1) */ : 'The ridge shows you the lie of the land:'} black forest out to the horizon, mountains like a jaw of broken teeth, and at the forest's heart something enormous and dead. A tree, or what is left of one, taller than anything has a right to stand. Even at this distance your Convergence *answers* it with a faint, sad hum.

Under the ridge sits a village: grey stone, grey thatch, smoke going straight up. People.

${canFly(g) ? FW.ridgeSlope /* v0.11.195 (F1, D1: RA-3) */ : 'The way down crosses the herb slope. A basket lies spilled. A boulder has blood on it. Whoever was here has gone.'}

Yuki does not look at you. She keeps it up all the way down.`,
        choices: [{ text: 'Go down to the village.', time: 60, to: 'village' }],
    },
    village: {
        id: 'village', title: 'Ashfall', art: 'village', place: 'Ashfall Hamlet',
        enter: (g) => { if (g.flags.ignored) g.flags.mei_bruised = true; if (g.flags.long && !g.flags.vday) { g.flags.vday = 1; weekBegins(g); } return []; }, // v0.11.203 (T1, TS1): the village's first week starts with no nights slept
        text: (g) => `Ashfall Hamlet: forty grey stone houses gathered round a well, a shrine to some god whose face has been chiselled away, and one tall wooden post dressed in red lotus banners. That is the tribute post. The villagers walk wide of it, as people walk wide of a dog that is only asleep.

${g.flags.ignored
        ? 'A woman in a patched white jacket and a red sash limps past you with a split lip and an empty basket, and the street falls silent around her. Someone mutters "Gao Feng". Nobody looks at you, the stranger who came down off the ridge at exactly the wrong hour.'
        : 'Mei Lin walks you in like a stray she has decided to keep. "He\'s with me," she tells the street, and the street answers with the silence of people who have spent twenty years watching Mei Lin say the wrong thing to the wrong person. An old woman at the well makes a warding sign. A man turns his head and spits, precisely.'}

${tributeLeft(g) > 1 ? `The tribute falls due in ${daysWord(tributeLeft(g))}, at dawn. The whole village is counting them, and not aloud.` : 'The tribute falls due tomorrow at dawn. The whole village is holding its breath over it.'}`,
        choices: [
            { text: 'Ask for the village elder.', show: once('elder'), time: 30, do: set('elder'), to: 'elder' },
            { text: 'There\'s a sick child — you can hear the coughing. Offer to help.', show: once('healed_try'), time: 60, to: 'heal' },
            { text: 'Offer to hunt for the village. You need food; so do they.', show: once('village_hunt'), time: 120, to: 'village_hunt' },
            { text: (g) => (g.flags.ignored ? 'Find the woman with the split lip and apologise.' : 'Evening. Mei Lin said something about dinner.'), time: 30, to: nextEvening },
        ],
    },
    elder: {
        id: 'elder', title: 'Old Wen', art: 'elder', place: 'Ashfall Hamlet — the elder\'s house',
        text: (g) => `Old Wen is ninety in a village where sixty is Heaven being kind. He is blind in one eye, and he pours tea with the steady hand of a man who has outlived three sect masters and intends to outlive a fourth.

"You eat no pills," he says, before you have finished sitting down. "You carry no smell of grass. And when I reach for you with the little sense ninety years have left me, I find nothing. No root. No sea of Qi. That chair might as well be empty." He frowns at the chair. "${g.flags.sky_witness ? FW.elderSky /* v0.11.195 (F1, D1: EW-2): he watched the sky */ : g.flags.ignored ? 'Yet you walked down out of the wilds alive, with no spear in your hand, and a whole street took care not to look at you. One of these things is untrue, and I am too old to doubt what a whole street will not look at.' : 'Yet Mei Lin says you made a needle out of air. One of these things is untrue, and I am too old to believe it is her.'} ${yukiMerElder(g)}" He sips. "I would know what you are before the Crimson Lotus does. Their way of learning it is to cut you open."

"There does seem to be a consensus."

"Then hear an old man's advice." He sets the cup down. "${tributeLeft(g) > 1 ? `In ${daysWord(tributeLeft(g))}` : 'Tomorrow'}, the collectors come. An inner disciple leads them: ${g.flags.sky_witness ? (g.flags.sky_flew ? FW2.er /* v0.11.282 (P50-A, ER) */ : FW.elderRung) /* v0.11.195 (F1, D1: EW-4) */ : 'Foundation, a rung no one in Ashfall has stood on.'} If you are here, they will see you. If they see you, they will want you. You may run ${g.flags.long ? 'before then' : 'tonight'}. No one would blame you." A pause. "Or you may stand in front of us. No one has done that in forty years."

${g.flags.gao_beaten || g.flags.gao_humiliated ? '"You have also," he adds, with no change of voice, "shamed an outer disciple of the Sect on our slope already. Running may no longer be yours to choose."' : ''}`,
        choices: [{ text: 'Thank him. Think about it.', do: (g) => { bumpRel(g, 'Old Wen', 3, 0); return []; }, to: hubOf }], // v0.11.139 (owner pick MW1, MB): Wen +3
    },
    heal: {
        id: 'heal', title: 'The Coughing House', art: 'healer', place: 'Ashfall Hamlet — the coughing house',
        enter: set('healed_try'),
        text: (g) => `A boy of six or seven, bright with fever, and on his calf a wound gone red and swollen and wet. His mother has been packing it with spirit-herb paste, which comes to much the same as packing it with angry ghosts.

You are not a doctor. You are a man who has spent fifteen years on the question of what fungi do to bacteria, and ${g.inventory.jade_bracket ? 'you have a pocketful of bracket fungus that your omnitool swears is quietly, beautifully antibiotic.' : 'by the stream you saw a bracket fungus that may well have been the answer, and you left it on its log.'}`,
        choices: [
            { text: 'Clean it with a bone lancet, dress it with the jade bracket.', show: (g) => (g.inventory.jade_bracket || 0) > 0, check: { skill: 'GU', dc: 3, bonus: () => 2 }, time: 60, do: (g) => { addItem(g, 'jade_bracket', -1); g.flags.healed = true; bumpRel(g, 'Village', 15, 0); return ['The fever breaks before dark. Ashfall will remember it.']; }, failDo: (g) => { addItem(g, 'jade_bracket', -1); g.flags.healed = 'partly'; bumpRel(g, 'Village', 6, 0); return ['It helps, slowly. He will probably live.']; }, to: hubOf },
            { text: 'Drain and clean it, and ask what herbs they have that don\'t taste of death.', check: { skill: 'GU', dc: 4 }, time: 60, do: (g) => { g.flags.healed = 'partly'; bumpRel(g, 'Village', 8, 0); return ['Better. Not well. But better.']; }, failDo: () => [`You drain it and clean it and dress it with the least murderous herb they have, and by the time you leave the boy is no cooler and the wound is no quieter. The mother thanks you, formally, with a bow that goes to the floor, which is worse than if she'd shouted. You walk out into the street with the taste of it in your mouth: the thing you know how to do, and didn't do well enough.`], to: hubOf },
            { text: (g) => (canFly(g) ? FW.healLabel : 'Go back to the stream for the fungus. It\'s two hours there and back.'), /* v0.11.195 (F1, D1: HL-L) */ show: (g) => !(g.inventory.jade_bracket > 0), time: 120, do: (g) => { addItem(g, 'jade_bracket', 2); return ['+2 Jade bracket fungus.']; }, to: 'heal_again' },
        ],
    },
    heal_again: {
        id: 'heal_again', title: 'The Coughing House', art: 'healer', place: 'Ashfall Hamlet — the coughing house',
        text: (g) => (canFly(g) ? (g.flags.sky_flew ? FW2.ha /* v0.11.282 (P50-A, HA) */ : FW.healAgain) : `You come back mud to the knees, carrying two shelves of pale green fungus, and the mother looks at them as if you had brought her the moon.`), // v0.11.195 (F1, D1: HL-A)
        choices: [{ text: 'Get to work.', check: { skill: 'GU', dc: 3, bonus: () => 2 }, time: 60, do: (g) => { addItem(g, 'jade_bracket', -1); g.flags.healed = true; bumpRel(g, 'Village', 15, 0); return ['The fever breaks before dark. Ashfall will remember it.']; }, failDo: (g) => { addItem(g, 'jade_bracket', -1); g.flags.healed = 'partly'; bumpRel(g, 'Village', 6, 0); return ['It helps, slowly.']; }, to: hubOf }],
    },
    village_hunt: {
        id: 'village_hunt', title: 'Ironhide', art: 'boar', place: 'Blackroot Wilds — the oak hollow',
        enter: set('village_hunt'),
        text: `Past the oak hollow the village hunters have stopped going. The hollow belongs to an ironhide boar these days: tusks like plough-blades and, on the hunters' oath, a beast core as big as a fist.

You are still looking for it when it finds you. It has the dimensions of a small car, and it regards your visit as a *personal* matter.`,
        choices: [
            { text: 'Darts to the eyes, then the blade.', combat: (g) => ({ id: 'boar', intro: '' /* v0.11.231 (P4-2, FI): never shown, the stomp posture opens it */, band: 'challenging', enemies: [grow({ name: 'Ironhide boar', hp: 10, dc: 4, atk: 4, dmg: 5, dr: 1 }, forestScale(g), BOAR_GROWTH)].map((e) => longStep(e, LONG_STEPS.boar)) /* v0.11.251 (P21-E, BR) */, win: 'boar_won', lose: 'boar_lost', flee: hubOf(g) }), to: 'boar_won' },
            { text: 'A pit and a bed of bone spikes. Make it come to you.', qi: 6, check: { skill: 'Convergence Use', dc: 4, bonus: (g) => -Math.floor(forestScale(g) / 2) }, time: 60, to: 'boar_won', fail: 'boar_lost' },
        ],
    },
    boar_won: {
        id: 'boar_won', title: 'Meat for Forty Houses', art: 'boar', place: 'Ashfall Hamlet',
        enter: (g) => { addItem(g, 'beast_core', 1); eat(g, 40); bumpRel(g, 'Village', 12, 0); g.flags.boar = true; return ['+1 Murky beast core. You eat with the village: +40 satiety.']; },
        text: `They come out with carts. By sunset half of Ashfall is grilling ironhide, the children are carrying the tusks to the shrine in solemn procession, a grandmother who has watched you carve for every child in reach before touching a rib yourself is telling her neighbour, as a finding, that the stranger was raised by someone, and a white-bearded hunter kneels in the dust and formally presents you with his own boar spear, which you take to be the local knighthood. You accept. You have nowhere to keep a spear. Then you remember that you own an infinite closet.`,
        choices: [{ text: (g) => (g.flags.long && dayHour(g) < 16 ? 'Back to the village.' : 'Evening, and Mei Lin\'s table.'), time: 30, to: (g) => (g.flags.long ? (dayHour(g) >= 16 ? nextEvening(g) : hubOf(g)) : 'evening') }],
    },
    boar_lost: {
        id: 'boar_lost', title: 'Ironhide Wins', art: 'boar', place: 'Blackroot Wilds — the oak hollow',
        enter: (g) => { g.james.hp = Math.max(1, Math.floor(g.james.hp * 0.7)); return []; },
        text: (g) => byForm(g, 'The fight ends with you in a tree and the boar underneath it, losing interest. Eventually the two of you settle on a draw. You limp home to Ashfall carrying bark in places where bark has no business.', 'You end up up a tree. Yuki ends up across the hollow with a mouthful of ironhide bristle and nothing else. *It has armour,* says the bond. *I have standards.* The boar ends up bored. You both agree to call it a draw, and you limp back to Ashfall with bark in places bark should not go.', 'You finish the fight in one tree and Yuki in the next, her tail tucked up out of reach. The boar gets bored first. "A draw," she rules, and you limp back to Ashfall with bark where bark has no business.'), // v0.11.127 (LP1, FL; LQ2, TN: Fable's ALT A): the great root-kin's own
        choices: [{ text: (g) => (g.flags.long && dayHour(g) < 16 ? 'Back to the village.' : 'Evening, and Mei Lin\'s table.'), time: 30, to: (g) => (g.flags.long ? (dayHour(g) >= 16 ? nextEvening(g) : hubOf(g)) : 'evening') }],
    },
    evening: {
        id: 'evening', title: 'Dinner', art: 'dinner', place: 'Ashfall Hamlet — Mei Lin\'s house',
        enter: (g) => { const p = clockParts(g.minutes); if (dayHour(g) < 19) g.minutes = (p.day - 1) * 1440 + 19 * 60; /* v0.11.37: after midnight (24+) it is already evening: no jump back to 19:00 */ if (!g.flags.ate_dinner) { eat(g, 30); g.flags.ate_dinner = true; return ['Millet, greens and a little smoked fish: +30 satiety.']; } return []; },
        text: (g) => `${g.flags.ignored
        ? 'You find her house by asking. On her doorstep you apologise, properly, with the sarcasm left out. She lets you in, which you had not earned, and sets a bowl in front of you, which you had earned even less.'
        : g.flags.long ? 'Three weeks of suppers at Mei Lin\'s.' + ' Her mother serves you first now, which in Ashfall carries about the weight of a signed adoption certificate. The low music from your forearm she has ruled on as well: "It keeps time like a loom. A house can bear that."' : 'Mei Lin\'s house is two rooms and a herb loft, and her mother is a small, fierce woman who gives you one look and starts adding millet to the pot.'}

Afterwards her mother informs Mei Lin, in a low, severe voice pitched for you to overhear, that a respectable daughter does not drink plum wine with strange men under her mother's roof. Then she goes to bed. Mei Lin pours herself a second cup the moment the door shuts, and that leaves Mei Lin, a clay lamp, a jar of what may once have been plum wine, and you. Yuki has claimed the warmest place by the stove and is pretending to be asleep, convincing nobody.

The lamp makes Mei Lin's eyes bright. The white jacket is off, its red sash folded on the bench; under them she wears a thin linen shirt, and a collarbone to which your Parallel Cognition has, without consulting you, assigned a whole thread.

"So," she says. "Mycologist."

"Mycologist."

"Explain what that is. Slowly. I've had wine."`,
        choices: [
            { text: 'Tell her. Fungi, the forest that talks underground, the home you lost. Let it be honest.', do: (g) => { bumpRel(g, 'Mei Lin', 6, 6); g.flags.honest = true; return []; }, to: 'evening2' },
            { text: 'Flirt. Shamelessly. You\'re forty, not dead.', do: (g) => { bumpRel(g, 'Mei Lin', 3, 10); g.flags.flirted = true; return []; }, to: 'evening2' },
            { text: 'Thank her for dinner and sleep by the stove with Yuki.', to: 'tribute_dawn_sleep' },
        ],
    },
    evening2: {
        id: 'evening2', title: 'Lamplight', art: 'dinner', place: 'Ashfall Hamlet — Mei Lin\'s house',
        text: (g) => `${g.flags.honest
        ? 'You tell her about home: the grown cities, the Hearth Trees, the woods that sing back when you sing to them. The lab you had meant to leave out, and it comes anyway, along with not knowing whether anyone lived through the blast, and somewhere in there your voice gives up on sarcasm and stays broken for a sentence or two. She says nothing. She puts her hand on yours and leaves it there.'
        : 'You flirt. She flirts back as if it were a duel she has trained for since girlhood. At one point she leans across the table and informs you, in all seriousness, that your coat is ridiculous and she would like to see what is under it. Then she laughs at your face for a full minute, and checks her mother\'s door afterwards.'}

The lamp gutters. Neither of you gets up to trim it.

"They come tomorrow," she says quietly. "Gao Feng's friends. Worse, perhaps. Perhaps they take you, or me, or the boy you ${g.flags.healed ? 'saved' : 'tried to help'}." Her thumb moves slowly over your knuckles. "I don't want to spend tonight afraid of tomorrow."`,
        choices: [
            { text: 'Kiss her.', req: (g) => ((g.rel['Mei Lin']?.a || 0) >= KISS_MEI ? true : 'she isn\'t there yet'), do: (g) => { bumpRel(g, 'Mei Lin', 5, 15); g.flags.romance = true; return []; }, to: 'romance' },
            { text: '"Then don\'t be. Stay up and talk to me until it\'s not night any more."', do: (g) => { bumpRel(g, 'Mei Lin', 8, 4); return []; }, to: 'tribute_dawn_talk' },
            { text: 'Gently, regretfully, say goodnight.', do: (g) => { bumpRel(g, 'Mei Lin', 4, 0); return []; }, to: 'tribute_dawn_sleep' },
        ],
    },
    romance: {
        id: 'romance', title: 'Not Afraid', art: 'romance', place: (g) => (g.flags.loft_burned ? 'Ashfall Hamlet — the scorched loft' : 'Ashfall Hamlet — the herb loft') /* v0.11.248 (P18-A, LX1) */,
        text: (g) => romanceText(g),
        choices: [{ text: 'Sleep. For a few hours, the world is just this.', do: (g) => { sleepUntil(g, 5); return ['Slept until 05:00. HP and Qi full.']; }, to: 'tribute' }],
    },
    tribute_dawn_talk: {
        id: 'tribute_dawn_talk', title: 'Until It\'s Not Night', art: 'dinner', place: 'Ashfall Hamlet — Mei Lin\'s house',
        text: (g) => `You talk the lamp out, go on in the dark, and are still at it when the windows turn grey. Halfway through a sentence about a herb that flowers only in snow, sleep takes her, head on your shoulder. You keep perfectly still. ${byForm(g, "Yuki climbs into the gap between you as if she'd been invited.", "Yuki lies down across both your feet as if she'd been invited.", "Yuki sits down on your other side and takes the other shoulder, as if she'd been invited.")}`,
        choices: [{ text: 'Dawn.', do: (g) => { sleepUntil(g, 5); g.james.hp = Math.ceil(g.james.hp); return ['A few hours of sleep. HP and Qi full.']; }, to: 'tribute' }],
    },
    tribute_dawn_sleep: {
        id: 'tribute_dawn_sleep', title: 'By the Stove', art: 'dinner', place: 'Ashfall Hamlet — Mei Lin\'s house',
        text: (g) => `${byForm(g, "You sleep by the stove with a cat on your chest and the sound of somebody else's house breathing around you.", "You sleep by the stove with a cat's head on your chest, which is all of her that fits, and the sound of somebody else's house breathing around you.", "You sleep by the stove, back to back with Yuki, with the sound of somebody else's house breathing around you.")} Nothing on this world has felt as safe. It holds until dawn.`,
        choices: [{ text: 'Dawn.', do: (g) => { sleepUntil(g, 5); return ['Slept until 05:00. HP and Qi full.']; }, to: 'tribute' }],
    },

    /* ================= DAY 3 ================= */
    tribute: {
        id: 'tribute', title: 'The Collectors', art: 'collectors', place: 'Ashfall Hamlet — the tribute post',
        text: (g) => `They come with the sun: four men in crimson, walking up the road as if they owned it, which they do. At their head is a tall man in a deeper red, a long sword on his back and a face as still as a frozen pond. *Inner Disciple Lu Han*, the whisper runs down the line, and after it, lower, *Foundation*, said as other villages say *flood*. ${g.flags.gao_broken ? 'Gao Feng is with them, carried in a litter at the rear, his sword arm bound to his chest and his face grey; at its poles are two porters pressed from some village lower down the road, who are not in crimson and are counted by nobody. He sees you and says nothing. His eyes cover the rest.' : `Beside him, ${g.flags.gao_beaten ? 'bandaged, his face a mask of cold and formal hatred' : 'his face carefully blank and his eyes not'}, is Gao Feng.`}

Ashfall stands in line at the tribute post with its baskets of grass and grain. ${g.flags.healed === true ? 'The mother of the boy you healed has placed herself very close behind you. So has half the street.' : ''}

Lu Han's gaze goes over the baskets, over the people, and stops at you. Then at Yuki. There it stays.

${g.flags.sky_witness ? `${g.flags.sky_flew ? FW2.lh /* v0.11.282 (P50-A, LH) */ : FW.luHanSky}\n\n"Interesting."` : '"Interesting," he says.' /* v0.11.195 (F1, D1: LH; RV1 M3): the village watched the sky; a runner went up */} His Qi-sense reaches for you — it goes over you like a draught under a door — and finds nothing. "No root. No pill-smell. No cultivation at all. A mortal.${g.flags.sky_witness ? ` ${FW.luHanTail}` : ''}" The same sense moves on to Yuki and reads no realm there either. His gaze sharpens all the same. "${yukiMerLu(g)} A mortal holding a treasure he cannot possibly understand." He tilts his head. "Kneel, stranger, and come with us. The Sect Master will wish to dissect you personally. It is an honour. Few are offered it."

"I've been offered worse," you say. "Not recently."`,
        choices: [
            { text: 'Step forward. "I\'m not kneeling, and nobody\'s paying you today."', combat: collectorsFight, to: 'collectors_won' },
            { show: () => false /* v0.11.251 (owner pick P21-E, MT): after the won fight only (collectors_won); the place kept */, text: 'Bluff: a wandering senior of a hidden sect, testing the Crimson Lotus\'s manners. Let a little bone show.', qi: 4, check: { skill: 'GU', dc: 7, bonus: bluffBonus }, failDo: (g) => { g.flags.tribute_fail = 'bluff'; return []; } /* v0.11.131 (XB2, HP): which offer Lu Han called */, to: 'bluff_win', fail: 'bluff_fail' },
            { show: () => false /* v0.11.251 (MT): after the won fight only; the place kept */, text: 'Offer tribute they\'ve never seen: sing a wraithbone hairpin, flawless, and pay the village\'s due with it.', qi: 8, check: { skill: 'Convergence Use', dc: 5, bonus: (g) => -Math.floor((forestScale(g) + villageScale(g)) / 2) }, do: (g) => { addItem(g, 'hairpin', 1); return []; }, failDo: (g) => { g.flags.tribute_fail = 'hairpin'; return []; } /* v0.11.131 (XB2, HP) */, to: 'tribute_paid', fail: 'bluff_fail' },
        ],
    },
    bluff_fail: {
        id: 'bluff_fail', title: 'Called', art: 'collectors', place: 'Ashfall Hamlet — the tribute post',
        text: (g) => (g.flags.tribute_fail === 'hairpin' ? `The song goes wrong in the first bar. What comes up out of your palm is white, and that is the last thing it has in common with a hairpin: it droops, it has a lump where the leaves should begin, and one end of it is already coming off as powder. You hold it out anyway.

Lu Han does not take it. He looks at it for as long as courtesy requires, the way a magistrate looks at a petition written in the wrong hand, with something close to regret.

"No," he says. "The Sect's due is weighed, and it is whole.${byForm(g, '', " Nor does a mortal bargain with a trinket while the true treasure stands at his heel. That one would have paid for thirty years.", '')} You have failed your village in front of its own elders, and offered the Crimson Lotus sweepings." What is left of it falls out of your fingers without being asked. He draws his sword. "The second is the one that matters."${byForm(g, '', "\n\n*Thirty years,* says the bond, as a tiger's weight of the true treasure gets to its feet beside you. *I'd have said forty. He's rounding down.*", '')}` : `Lu Han hears the whole performance out without a word, as a judge sits through a defendant's perjury. At the end of it he shakes his head once. He looks nearly sorry.

"No." His voice is level. "A true senior has no need to announce himself.${byForm(g, '', " Nor is a great beast at a man's heel a senior's Qi. It is a treasure, and treasures are carried by servants.", '')} You have dishonoured yourself, and you have mocked the Sect." The sword comes out of its sheath. "Of the two, only the second matters."${byForm(g, '', "\n\n*Servant,* says the bond, as rather a lot of treasure gets to its feet beside you. *He's half right. You do carry things.*", '')}`), // v0.11.130 (YB1, BL; Fable's MAIN): the great root-kin at his heel; v0.11.131 (XB2, HP; RC2, L1 + M2; Fable's MAINs): the hairpin's own, a clear failure
        choices: [{ text: 'Fight.', combat: collectorsFight, to: 'collectors_won' }],
    },
    bluff_win: {
        id: 'bluff_win', title: 'Senior', art: 'collectors', place: 'Ashfall Hamlet — the tribute post',
        enter: (g) => { g.flags.ending = 'bluff'; bumpRel(g, 'Village', 25, 0); /* v0.11.252 (P22-A, FV; RV-A): was 20, the send's +25 */ return []; },
        text: bluffWinText, // v0.11.251 (MT): after the won fight (Fable's); RV-A (SM): its degree-3 sentences
        choices: [{ text: 'Breathe out.', to: 'epilogue' }],
    },
    tribute_paid: {
        id: 'tribute_paid', title: 'Heavenly Material', art: 'hairpin', place: 'Ashfall Hamlet — the tribute post',
        enter: (g) => { addItem(g, 'hairpin', -1); g.flags.ending = 'paid'; bumpRel(g, 'Village', 25, 0); /* v0.11.252 (P22-A, FV; RV-A): was 12, the send's +25 */ return []; },
        text: paidText, // v0.11.251 (MT): after the won fight (Fable's); RV-A (SM): its degree-3 sentence
        choices: [{ text: 'Breathe out.', to: 'epilogue' }],
    },
    /** v0.11.298 (owner pick P66-A, TW + CT-d): Ashfall's due paid with the collectors' own two cores (the Sect weighs cores like grain). */
    tribute_cores: {
        id: 'tribute_cores', title: TC.title, art: 'collectors_down', place: 'Ashfall Hamlet — the tribute post',
        enter: (g) => { addItem(g, 'beast_core', -2); g.flags.ending = 'cores'; bumpRel(g, 'Village', 25, 0); return ['−2 Murky beast cores.']; },
        text: coresText,
        choices: [{ text: 'Breathe out.', to: 'epilogue' }],
    },
    collectors_won: {
        id: 'collectors_won', title: 'Red Snow', art: 'collectors_down', place: 'Ashfall Hamlet — the tribute post',
        // v0.11.251 (owner pick P21-E, MT): the fight's end only; the speech moved word for word to collectors_sent, the Village's +25 with it;
        // lu_won keeps how badly he was outclassed (g.lastWin) for that speech
        enter: (g) => { g.flags.ending = 'fought'; g.flags.lu_won = g.lastWin?.next === 'collectors_won' ? g.lastWin.degree || 1 : 1; g.flags.lu_one = !!(g.lastWin?.next === 'collectors_won' && g.lastWin.one); delete g.flags.lu_fail; addItem(g, 'beast_core', 2); return ['+2 Murky beast cores.']; }, // v0.11.251 (RV-A): lu_one (XO), lu_fail (FL)
        text: (g) => withNetFree(g, `When it is over, the white bone lying like snow around the tribute post is speckled red, Lu Han is on his knees with your blade at his throat, and the other collectors are far down the road and have not stopped running.

Your hands are shaking. It isn't fear. It is that the thing worked.`),
        choices: [
            { text: TT.labels.send, to: 'collectors_sent' },
            { text: TT.labels.bluff, show: (g) => g.flags.tribute_fail !== 'bluff' /* RV-A (OS): an old save's called bluff */, qi: 4, check: { skill: 'GU', dc: 7, bonus: bluffBonus }, failDo: (g) => { g.flags.lu_fail = 'bluff'; return []; } /* RV-A (FL): the line opens collectors_sent */, to: 'bluff_win', fail: 'collectors_sent' },
            { text: TT.labels.pin, qi: 8, whole: () => true /* v0.11.252 (P22-A, PN; review C L2; RV-A): no thin haul, no double */, check: { skill: 'Convergence Use', dc: 5, bonus: (g) => -Math.floor((forestScale(g) + villageScale(g)) / 2) }, show: (g) => g.flags.tribute_fail !== 'hairpin' /* RV-A (OS) */, do: (g) => { addItem(g, 'hairpin', 1); return []; }, failDo: (g) => { g.flags.lu_fail = 'pin'; return []; } /* RV-A (FL) */, to: 'tribute_paid', fail: 'collectors_sent' },
            { text: TC.label, show: (g) => hasItem(g, 'beast_core', 2) /* v0.11.298 (owner pick P66-A, TW): the fight's own two; last, so the bots' first picks stay */, to: 'tribute_cores' },
        ],
    },
    /** v0.11.251 (MT): the victory's own screen, the old win texts' speech word for word by the degree of the won fight. */
    collectors_sent: {
        id: 'collectors_sent', title: TT.sentTitle, art: 'collectors_down', place: 'Ashfall Hamlet — the tribute post',
        enter: (g) => { if (g.flags.lu_won) bumpRel(g, 'Village', 25, 0); return []; }, // RV-A (OS): an old save's won screen already gave it
        text: (g) => `${g.flags.lu_fail === 'bluff' ? `${TT.failBluff}\n\n` : g.flags.lu_fail === 'pin' ? `${TT.failPin}\n\n` : ''}${sentText(g)}`, // RV-A (FL); v0.11.282 (P50-A, CS): sentText
        choices: [{ text: 'Breathe out.', to: 'epilogue' }],
    },
    collectors_lost: {
        id: 'collectors_lost', title: TT.titleLost /* v0.11.251 (RV-A, SM): was 'Kneel' */, art: 'collectors', place: 'Ashfall Hamlet — the tribute post',
        enter: (g) => { g.flags.ending = 'lost'; g.james.hp = 1; return []; },
        // v0.11.251 (owner pick P21-E, TK; the owner 01:33): Lu Han takes James to the Sect, the Coil ends there (Fable's text)
        text: (g) => TT.lost.replace('{yuki}', byForm(g, TT.lostYuki.cat, TT.lostYuki.great, TT.lostYuki.woman)),
        choices: [{ text: 'Get up.', show: (g) => !g.coil /* v0.11.251 (TK): no accepting it while the Coil turns; the place kept */, do: (g) => { advance(g, 120, { resting: true }); return []; }, to: 'epilogue' }],
    },
    epilogue: {
        id: 'epilogue', title: 'The Dead Tree', art: 'ridge', place: 'Blackroot Wilds — the ridge',
        enter: (g) => { g.minutes = Math.max(g.minutes, (clockDay(g) - 1) * 1440 + 19 * 60); return []; }, // v0.11.264 (owner pick RV-A, the P32-A review's H1): 19:00 of the one clock's day, never back (from 23:00 it went back to 19:00; from Day 44 00:30 on to Day 44 19:00, so Act 1 began on Day 45)
        text: (g) => `By evening you are up on the ridge, ${byForm(g, 'with Yuki on your shoulder', 'with Yuki pacing at your side', 'with Yuki at your elbow')} ${g.flags.romance ? 'and Mei Lin\'s hand in yours' : g.rel['Mei Lin']?.f > 10 ? 'and Mei Lin a step behind you' : 'and nobody else'}.

Down below, Ashfall lights its lamps, window by window. Beyond them the black forest rolls on to the horizon, and in the middle of it stands the thing you saw from this spot before: a dead tree, its corpse so vast that it scrapes the clouds.

Your Convergence *sings* across to it. Thin, mournful, not to be mistaken.

Your people raise whole cities out of trees of that kind. Ships, too. Homes. Hearth Trees. A dead one was never among the sights you expected to meet.

"Somebody lived there once," ${g.flags.romance || g.rel['Mei Lin']?.f > 10 ? 'Mei Lin says, watching your face' : 'you say to Yuki'}. "People, perhaps. People like us."

${byForm(g, 'Yuki\'s tail curls around your neck.', 'Yuki\'s tail curls around your wrist.', 'Yuki\'s tail curls around your wrist.')} Down the bond comes her answer, perfectly clear: *then let's go and find out who killed it.*

You are forty. Your assets: a fresh doctorate, ${byForm(g, 'a cat', 'a cat the size of a tiger', 'a cat who is currently a woman')}, an empty closet the size of a universe, and a gift nobody on this world has seen. Everything that lives here would like to eat you.

"Sure," you say. "I don't see how that could go wrong."

— **End of the Prologue.** —`,
        choices: [{ text: 'Act 1: The Hearth Tree.', do: (g) => { const d = clockDay(g); g.minutes = Math.max(d, calStart(g, 8) - 1) * 1440 + 6 * 60; /* v0.11.264 (owner pick P32-A, L3b): the day by the one clock (00:00–04:59 is the night before: Day 44 06:00, not 45) */ /* v0.11.203 (T1, TS1): Day 8, or 44 in the long calendar */ g.james.hp = Math.max(g.james.hp, 1); return []; }, to: 'fo_start' }],
    },
};

/** Morning meal on Day 2 (whatever food is left, cooked if there's a fire). */
function cookMealMorning(g) {
    const out = [];
    if (hasItem(g, 'hare_raw')) { addItem(g, 'hare_raw', -1); eat(g, g.flags.fire ? 35 : 18); out.push(`Breakfast: hare, +${g.flags.fire ? 35 : 18} satiety.`); }
    else if (hasItem(g, 'jade_bracket')) { addItem(g, 'jade_bracket', -1); eat(g, 15); out.push('Breakfast: fungus, +15 satiety.'); }
    else if (hasItem(g, 'crimson_berry', 3)) { addItem(g, 'crimson_berry', -3); eat(g, 8, { yuki: false }); out.push('Breakfast: berries, +8 satiety.'); }
    return out;
}

Object.assign(SCENES, MERIDIANS, WILDS, ASHFALL, FALLOUT, BLACKROOT, HEART, RETURN, LONGFOREST);

/* the way into the Long Forest (pre-prologue): from the Day 1 clearing */
/** The Long Forest's stock (its hauls fill the hammerspace with these). The one-button Long Forest (Story Mode) is gone since v0.11.41. */
export const LF_STOCK = ['hare_raw', 'jade_bracket', 'crimson_berry', 'spirit_grass', 'beast_core', 'fowl_raw', 'crab_meat', 'honeycomb', 'lizard_egg', 'river_cress', 'venison', 'ghost_gill', 'bone_meal', 'crow_feather'];
SCENES.clearing.choices.push({ text: 'Story Mode only (removed in v0.11.41).', show: () => false, to: 'clearing' }); // v0.11.41 (D2-a): Story Mode's one-step Long Forest; the place kept (choice indices)
installYukiPath(SCENES);

/* ---------- breakthrough: offered at calm moments whenever Saturation is 100% ---------- */
const VILLAGE_SCENES = ['village', 'ashfall', 'supper'];
/** v0.11.154 (owner pick PS1, RP1 push 2; Fable's, "ok for texts" 23:05): a breakthrough text for each realm from True Core (3) to Heavenly Immortal (14), each with its own closer
 *  by night and by day; Core Formation (2) keeps the old text. The village's closer (the prologue only) stays the old one, except
 *  on the two realms where the sky doesn't come (10, 11), which keep their own closer. (ST4) */
export const BT_REALMS = {
    3: { body: `True Core. The loop closes, and what was formed sets, the way a thing does when it stops being new.

The sky comes anyway. Fewer clouds than before, and the hum has dropped a tone. The lightning goes over you the way a man goes through his pockets for a key he already knows is on the table: thoroughly, and without hope. Then it goes. The air, when you try it, runs a little quicker under you than it did.`,
        night: `Yuki opens one eye, confirms the sky, and closes it. Out in the dark, something that had been coming closer does the arithmetic and turns round.`,
        day: `Yuki opens one eye, confirms the sky, and closes it.` },
    4: { body: `Golden Core. On this world it is the rung where people at last leave the ground, slowly, and with ceremony. You have been leaving the ground since Foundation; all that changes is how fast it falls away.

The sky makes an effort for this one. A proper bank of cloud, real thunder, the lightning pacing: the storm it keeps for people who matter. It searches you from end to end, finds the same clean nothing, and breaks up in the middle of a rumble, like a man who has lost the thread of his own sermon.`,
        night: `Yuki, risen beside you in the same breath, yawns at the last of the thunder. Nothing in the dark comes to see what the noise was.`,
        day: `Yuki, risen beside you in the same breath, yawns at the last of the thunder.` },
    5: { body: `Origin Core. The loop closes on its own tail, a rung further up. You are beginning to know the feeling the way you know a stair in your own house.

One cloud comes. It is a respectable cloud, dark and low, and it has plainly been sent alone. It hums for a while. A little lightning looks out of it, looks at you, and goes back in. The cloud leaves the way it came, and not quickly, in the manner of something that intends to say it searched.`,
        night: `Yuki's ear turns toward the cloud and back. That is the whole of her interest. The dark round you stays empty, and gives the impression of having chosen to.`,
        day: `Yuki's ear turns toward the cloud and back. That is the whole of her interest.` },
    6: { body: `Soul Embryo. Something small and exact takes shape at the centre of the loop, and the loop goes on turning round it, unbothered, as a garden goes on round a new seed.

The sky is late. The thing is done and you are already stretching your legs when the clouds arrive, out of breath, and find nothing left to interrupt. They hum anyway. A bolt is produced, held up, and put away again. You have seen clerks stamp a form with more conviction.`,
        night: `Yuki, who rose with you and was asleep again before the clouds turned up, has missed it entirely. Whatever hunts in this dark has learnt to miss it too.`,
        day: `Yuki, who rose with you and was asleep again before the clouds turned up, has missed it entirely.` },
    7: { body: `Nascent Soul. The small exact thing at the centre of the loop opens its eyes. They are yours, and the two of you agree at once about everything. Every door that was going to open has opened; the rest are wall now.

The sky has heard about this one. It brings the whole range: cloud to the horizon, thunder you feel in your knees, lightning in ranks. It is magnificent. It inspects you for four slow breaths, finds what it has found six times already, and stands down rank by rank, with the stiff dignity of an army sent to the wrong address.`,
        night: `Through the bond you feel Yuki rise with you, as always. She does not go back to sleep this time. In the dark, nothing moves at all.`,
        day: `Through the bond you feel Yuki rise with you, as always. She does not go back to sleep this time.` },
    8: { body: `Spirit Transformation. The name promises more than it delivers: you are transformed chiefly in that the air now gets out of your way before you ask.

After its last performance, the sky has thought again about expense. One bolt, no cloud, out of a clear sky and a good mile off, where it can be said to have been sent. You hear it some time after you see it. It sounds like a door being closed in another part of the house, by someone who would like you to know they closed it.`,
        night: `Yuki doesn't open her eyes. Her tail remarks on the thunder, once. Far out in the dark, something large changes its mind about the whole district.`,
        day: `Yuki doesn't open her eyes. Her tail remarks on the thunder, once.` },
    9: { body: `Immortal Ascension. By the name, this is where you are meant to leave: up through the roof of the world, to trouble it no further. The loop closes, and you stay where you were sitting, ascended and still here, which you put down to a filing error in your favour.

The sky sends no weather. Something passes over, very high up, as a figure passes a window, and there is one mutter of thunder with no lightning attached. It is the sound of a thing being noted.`,
        night: `Yuki sighs in her sleep, a realm higher than she lay down. The dark keeps a respectful distance; it has had practice.`,
        day: `Yuki sighs in her sleep, a realm higher than she lay down.` },
    10: { body: `Mahayana. A grand name for sitting very still while the loop does the work. It closes. You wait for the sky.

The sky does not come.

You give it a decent interval. No cloud, no hum, not so much as a change in the wind. Nine times it has come and looked and found nothing, and it has finally taken the hint. You are surprised to find that you are a little offended. A man likes to be suspected.`,
        night: `Yuki opens one eye, finds no storm to ignore, and looks at you as if you had forgotten to order it. The dark, at any rate, still keeps its distance.`,
        day: `Yuki opens one eye, finds no storm to ignore, and looks at you as if you had forgotten to order it.` },
    11: { body: `Earth Immortal. You try the phrase on, and it fits like the lab coat: slightly ridiculous, and yours. The earth, for its part, does not appear to have been told.

No sky again. It is sulking, and doing it thoroughly: such clouds as happen to be overhead have drawn off to the edges and left a bare patch above you, the way a street empties round a man nobody means to greet. You wave. Nothing waves back. It is the rudest thing Heaven has done to you yet, and the most honest.`,
        night: `Yuki stretches, a realm longer in the spine than she was a moment ago, and resettles. Nothing stirs in the dark. Word has got round.`,
        day: `Yuki stretches, a realm longer in the spine than she was a moment ago, and resettles.` },
    12: { body: `True Immortal. The loop closes with a sound you feel and do not hear, like a lid finding its jar.

And the sky, which has sulked through two realms, loses its temper. No clouds, no looking: one bolt, out of nothing, straight down. For the first time it does not miss. It takes you squarely between the shoulders.

It tastes of tin. That is all. The Ouroboros Axiom turns it over once, as it turns over everything this world hands you, and puts it to use. Somewhere very high up there is a silence, like a man looking at his own fist.`,
        night: `Every hair on Yuki is standing up. She looks at the sky, and then at you, and holds you responsible. For a mile round, the dark has been vacated.`,
        day: `Every hair on Yuki is standing up. She looks at the sky, and then at you, and holds you responsible.` },
    13: { body: `Golden Immortal. After True comes Golden; you stopped asking who names these some realms ago. The loop closes, and the air takes your weight like an old friend taking your coat.

The sky attends. That is the word for it. Cloud, at a great and careful height; no hum; the lightning kept well back, where it cannot be accused of anything. It has the manner of a man walking past a house where he once made a scene. It stays exactly as long as form requires. You tip it a hat you are not wearing. It pretends not to see.`,
        night: `Yuki watches it go with one eye, which is one more than it has had from her in some time. The dark is empty, and tidy with it.`,
        day: `Yuki watches it go with one eye, which is one more than it has had from her in some time.` },
    14: { body: `Heavenly Immortal. The last rung has Heaven's own name on it, and it goes to a man Heaven has failed to convict thirteen times. The loop closes, quietly.

The clouds come once more, and they bring no lightning. They gather, and hum, low, almost civil. Then they draw apart, directly overhead, and hold there. Through the gap the sky is clean: plain, and deep, and for a breath very like the one you were born under. It is not an apology. Heaven does not make them. But it is, you would swear to this in any court, a nod.

"Huh," you say. It seems to be traditional.`,
        night: `Yuki looks up at the gap and blinks at it, slowly, as she does at people she has decided to permit. The dark says nothing. It has been saying nothing for realms.`,
        day: `Yuki looks up at the gap and blinks at it, slowly, as she does at people she has decided to permit.` },
};
const BT_NO_SKY = [10, 11];
/** v0.11.185 (RV1, L2): realms whose own closer stays in a village too: no sky came (10, 11), or their text already ends in silence (12) or with the clouds holding (14). */
const BT_OWN_CLOSER = [...BT_NO_SKY, 12, 14];
/** v0.11.185 (owner picks BR1, D1; Fable's, Claude's cuts C1–C3): a breakthrough in the right place. Act 1's Ashfall (AW1, AW2):
 *  Foundation gets a witness block of its own, realms 2+ the village's closer (as the prologue's village; `sky_witness` is
 *  still set by the prologue's village only, so the Return's GU check is unchanged; RV1, M2: `a1_sky_seen` (a world flag, reset each Coil) gives the Return's street its line). Inside the Old Tree (HF): a frame line
 *  first (he climbs out to the sky), and the Foundation bolt lands in dead bark. Texts only: no flag, gain or check. */
export const BT_ASHFALL_A1 = ['fo_ashfall', 'rt_ashfall'];
export const BT_IN_TREE = ['heart_hub'];
export const BT_A1_WITNESS = `Ashfall, unfortunately, was looking. Every door on the street is open and has somebody standing in it, and the man from the house opposite stands with his head bowed and his hands folded, though nobody has died. The old women were counting the strokes, as is proper. They got as far as one, and it missed.

Old Wen walks out to the place where the bolt gave up. He studies it, then you, with the good eye and then the milky one, in case either is lying.

"Heaven came for this man and found no charge to bring," he tells the street, in the voice kept for boundary disputes. "The Elder will ask what Ashfall saw. We will say that, and nothing more. Let no one improve on it."

Nobody improves on it. A hunter bows to you, gravely, as one signs for a delivery nobody ordered. You nod back. It is cheaper than explaining.`;
export const BT_TREE_FRAME = 'Not in here. The Old Tree has had enough done to it under this roof. You go up the widest crack to where it opens on the sky, and find a level place on the lip.';
const BT_TREE_GROUND = 'dead bark';
/** v0.11.188 (owner picks N1, D1; Fable's, Claude's cuts C1–C4): Foundation away from a village while Mei Lin and Ya travel with
 *  him (TR): they saw it, so not "Nobody saw it except the trees". At a camp or on the road by night or day; in the Old Tree they
 *  come up the crack after it (the frame line). Texts only: no flag, gain or check. */
export const BT_PARTY = {
    night: `A few steps off, Mei Lin has not moved. She has watched tribulations burn people down to their sandals, and she is still counting on her fingers for strokes that are not coming. "It left," she says. "They don't leave."

Ya prods the scorched moss with her spear, sniffs it, and grins at you with all her teeth. "The sky ran from you, scholar. I have chased things for less."

"It had somewhere to be," you say.`,
    day: `Mei Lin is standing where she stood when the clouds came, a hand still raised to shield her eyes from the strike that never came. "I have seen that burn people," she says. "I have never seen it change its mind." Then she laughs, once, sounding surprised at herself.

Ya crouches over the scorched moss, pokes it, and looks you up and down, slowly. "Heaven sniffed you and walked off. What do you smell of, scholar?"

"Mostly cat," you say.`,
    tree: `Two heads come up through the crack below you, one after the other. Mei Lin takes in the sky, then the scorch in the dead bark, then you, unburnt and sitting. "I came up to collect what was left," she says. "I brought a cloth." She holds it up.

Ya hauls herself onto the lip, puts a bare foot on the scorch and finds it cold. "Do it again," she says. "I was climbing. I missed the good part."

"That was the good part," you say.`,
};
const BT_VILLAGE_CLOSER = 'Ashfall watches it go in total silence. Then, one by one, people bow — not to the sky. To you. You would very much prefer they didn\'t.';
/** v0.11.188 (owner picks N1, RV1, DB1; Fable's, part 2): Foundation at the Ashen Hills while Ya has walked off (M1): Mei Lin
 *  alone saw it. Texts only. */
export const BT_MEI = { // v0.11.246 (owner pick P16-A, LG): the night block removed (never shown: Ya is away by day only, `ahDay`)
    day: `Mei Lin has not lowered the arm she threw over her eyes. She looks under it at the empty sky, then at you, who are not on fire. "People die of that," she says. "I have carried what was left of them home." Then she laughs, helplessly. "Ya walked off and missed Heaven losing its nerve. She will never believe me."

"I barely do," you say. "And I was closer."`,
};
/** v0.11.189 (owner pick P1, PL; Fable's): realms 2+ with Mei Lin and Ya there (not a village): a line of theirs after the realm's
 *  Yuki line, by step (A realm 2, B 3, C 4–5, D 6–7, G 8–9, E 10–11 no sky, F 12–14; D1: G a second run, so D shows at two realms) and place (P the party at a camp or on the road,
 *  M Mei Lin alone at the Ashen Hills while Ya is away, T the Old Tree). Both away: Yuki's line alone, as before. Texts only. */
export const BT_LATE = {
    P: {
        A: `"Which rung?" Mei Lin asks. "Core Formation," you say. She sits down on her pack, hard. "That is the rung the Sect's elders stand on. They spent centuries on it. They get carried places." Ya eyes the clearing sky. "Can he beat an elder?" "Ask an elder," you say.`, // v0.11.246 (P16-A, CF; Fable's run SF): Mei Lin's line no longer repeats the rung's name
        B: `"True Core," you report, since neither of them can feel it. Mei Lin sits down where she is and laughs at the sky. "Elders die waiting for that one. Old, and waiting." Ya lowers her spear, disappointed in the lightning. "It patted you down and left. I wanted to watch it try."`,
        C: `"What is it now?" Mei Lin asks you. You tell her. She laughs until the sky has finished leaving. "Sect masters have words like that. It costs them lifetimes, and there are banners." Ya grins. "And they float up like old smoke. You'll go up like a thrown rock, scholar." "Thank you," you say.`,
        D: `"Say the name," Mei Lin says. You say it. She nods slowly. "That one is in the stories the old women tell. The man in it has a beard to his knees and a mountain." Ya looks you over. "You have glasses and a coat. Who would you lose to?" "Paperwork," you say.`,
        G: `"One thunder," Ya says. Mei Lin asks what this one is called. You tell her. She repeats it, as she would a price. "If the Sect heard that, it would bar its gates and claim to be a farm." "Does it help in a fight?" Ya asks. "It hasn't come up," you say.`,
        E: `You are still looking up when Mei Lin clears her throat. "Was that all of it? You sat. Nothing came." "It has stopped coming," you say. She starts to laugh and it turns into a stare. Ya spits to one side. "Then it is afraid of you. Good. I never liked it."`,
        F: `Mei Lin has kept her arms folded through whatever the sky did. "What is this one?" You tell her. "Immortal," she says, trying it on you. "I should bow. I can't. I watched you apologise to a mushroom." Ya plants her spear. "Fight me anyway, scholar. I want to say I lost to one."`,
    },
    M: {
        A: `Mei Lin prods your shoulder with one finger, checking it for heat. "Well? What are you?" "Core Formation," you say. She takes the finger back. "We kneel to those. I have knelt to one, holding a basket. And Ya chose this to sulk through." "I can describe it," you say. "It is mostly sitting."`,
        B: `"True Core," you tell her. Mei Lin counts it off on her fingers, mortal, disciple, elder, and runs out of people she has met. "I have no one to compare you to," she says, and laughs, and then looks at you as if that were not funny. "Ya would. She would say herself."`,
        C: `"Which one?" Mei Lin asks, and you tell her. She circles you, as she would a herb she can't name. "That is among the sect masters. I would not be let within a field of one. And Ya took her spear and her temper and missed it. I am going to enjoy telling her."`,
        D: `"What is this one called?" Mei Lin asks. You tell her. She laughs through her nose. "Nobody has that. That is carved over temple doors, with a beard." Then, quieter: "People would walk a month to see you sit there. Ya walked the other way." "She has a good sense of direction," you say.`,
        G: `"What is it called?" Mei Lin says. You tell her. She starts to say it back and laughs instead. "No. I am not saying that aloud. My mother would hear it from Ashfall and come to ask what I had done." She looks the way Ya went. "She will say you made it up."`,
        E: `You wait. Mei Lin waits with you, her arm half raised. Nothing arrives. "Is it late?" she says. "It isn't coming," you tell her. She lowers the arm and laughs at herself, then frowns upward. "It is supposed to come. It comes for everyone." "I think we've stopped speaking," you say.`,
        F: `Mei Lin lets out a breath she has kept through all of it. "Tell me." You do. "Immortal," she says. "There should be a mountain under you, and a thousand people on their faces." She looks round the camp. "There's me." She is smiling. "And Ya will come back wanting to fight one."`,
    },
    T: {
        A: `Mei Lin's head comes up the crack, braced for a corpse. She finds you sitting under a clear sky. "The storm was over this tree," she says. "I ran." Ya climbs past her and sniffs. "No burnt meat. Which rung, scholar?" "Core Formation." Mei Lin uses a word her mother never taught her.`,
        B: `They come up the crack arguing about who should look first. Ya wins, looks, and is annoyed. "Not a mark. Heaven went through you like a thief through an empty house." Mei Lin drops onto the dead bark. "True Core," you offer. She points at you. "Don't. Let me climb down before I understand that."`,
        C: `Ya climbs up first, spear in her teeth, and takes it out. "How high, scholar?" You tell her. "Sect masters do that on a peak, with a crowd. You did it in a dead tree." Mei Lin starts laughing, then looks at the sky for some while without any. "It had a vacancy," you say.`,
        D: `Mei Lin climbs up, finds you whole, and stares. "Name?" You give it. "That is a realm from the old stories," she says, not quite steadily. "In those the man stops answering when he is called." Ya's head appears at her elbow. "He'll answer," Ya says. "He owes me a hunt."`,
        G: `Mei Lin comes up the crack and looks you over for holes. "One thunder. We nearly didn't climb." Ya hauls herself onto the dead bark. "Name it, scholar." You name it. Ya tries the words, frowns, and gives them back. "Too long to shout in a fight. I'll keep 'scholar'." "It's shorter," you agree.`,
        E: `They come up the crack because nothing has happened for too long. Mei Lin studies the unmarked dead bark, then the sky. "No storm?" "It didn't come," you tell her. Ya laughs once, loudly, down into the hollow trunk. "You scared off Heaven, scholar. What is left for me to hunt?" "Smaller things," you say.`,
        F: `Ya comes up the crack with her spear ready, sees nothing to stab, and takes it personally. Mei Lin sits across from you. "Which is this?" You say it. "Immortal," she repeats. "In a hollow tree, in that coat." She isn't laughing. "Should we kneel?" "Please don't," you say. "I'd have to get up."`,
    },
};
/** PL: the step by realm (2 A, 3 B, 4–5 C, 6–7 D, 8–9 G, 10–11 E, 12–14 F). */
export const btStep = (realm) => (realm <= 2 ? 'A' : realm === 3 ? 'B' : realm <= 5 ? 'C' : realm <= 7 ? 'D' : realm <= 9 ? 'G' : realm <= 11 ? 'E' : 'F');
/** The party's block (TR; RV1): the Old Tree's; Mei Lin's own while Ya is away (M1); at a camp by night or day, the Return's camp
 *  counting as night from 19:00 (L7: it is entered at dusk, round the fire); the ground ash in the Ashen Hills (L4). */
function btParty(g, away, night) {
    if (BT_IN_TREE.includes(g.flags.bt_return)) return BT_PARTY.tree;
    const n = night || (g.flags.bt_return === 'rt_camp' && clockParts(g.minutes).hh >= 19);
    if (away === 'ya') return BT_MEI.day; // v0.11.246 (P16-A, LG): Ya is away by day only
    const t = n ? BT_PARTY.night : BT_PARTY.day;
    return g.flags.bt_return === 'ah_hub' ? t.replace('scorched moss', 'scorched ash') : t;
}
/** D1 (the merged text push, c1; Fable's, Claude's cuts): a later Coil, Yuki asks her question straight after a breakthrough the women
 *  saw (the Get up route below: no new form first, then ykAskNow); the next screen (YK_LATER.q) leads him out of hearing, so the
 *  women's line closes this one. P both, M Mei Lin alone, T on the Old Tree's lip. No flag: read from the breakthrough's own state. */
export const BT_ASK_WOMEN = {
    P: `Yuki walks off, tail up like a flag and no backward glance, which is a summons. "Go on, you're wanted," Mei Lin says, and Ya, still scowling at the sky on your behalf, tells you to shout if the cat wins.`,
    M: `Yuki walks off, tail up like a flag and no backward glance, which is a summons. "Go on," Mei Lin says. "I'll still be cross with the sky when you come back."`,
    T: `Yuki goes off along the lip and round the curve of the trunk, tail straight up, expecting to be followed. Ya flattens herself to the bark to let you by and says not to fall, she has only just got used to you; Mei Lin keeps her mouth shut and a firm hold of the tree.`,
};
/** The Get up route goes to her question (not to a new form's scene first). */
export const btAsksNext = (g) => !(g.james.realm >= 2 && !g.flags.yuki_tiger_seen) && ykAskNow(g); // RV1 (F2): ykAskNow already needs yuki_human_seen, so the human form's scene never comes first here
function btAskWomen(g) { const w = btWho(g); return w && btAsksNext(g) && btStep(g.james.realm) !== 'F' /* RV1 (L2): not after step F's smile (realms 12–14) */ ? `\n\n${BT_ASK_WOMEN[w]}` : ''; }
/** v0.11.190 (owner pick N1, L9; P1's test moved here): who of the women saw this breakthrough away from a village: 'T' the Old
 *  Tree, 'M' Mei Lin alone while Ya is away (the Ashen Hills), 'P' both at a camp or on the road; null in a village (the prologue's
 *  or Act 1's Ashfall), without the party, or with both away. */
export function btWho(g) {
    const r = g.flags.bt_return;
    if (!(g.flags.mei_party && g.flags.ya_party) || VILLAGE_SCENES.includes(r) || BT_ASHFALL_A1.includes(r)) return null;
    const away = r === 'ah_hub' ? (bothAway(g) ? 'both' : yaAway(g) ? 'ya' : null) : null;
    if (away === 'both') return null;
    return BT_IN_TREE.includes(r) ? 'T' : away === 'ya' ? 'M' : 'P';
}
function btText(g) {
    const seen = VILLAGE_SCENES.includes(g.flags.bt_return);
    const a1seen = BT_ASHFALL_A1.includes(g.flags.bt_return); // v0.11.185 (BR1, AW1 + AW2): Act 1's Ashfall saw it too
    const party = !!(g.flags.mei_party && g.flags.ya_party); // v0.11.188 (N1, TR): Mei Lin and Ya travel with him (the Blackroot, the Heart, the Return)
    const ah = g.flags.bt_return === 'ah_hub'; // RV1 (M1, L4): the Ashen Hills: who is away, and the ground is ash
    const away = party && ah ? (bothAway(g) ? 'both' : yaAway(g) ? 'ya' : null) : null;
    const knows = !!g.flags.lore1; // v0.11.231 (P4-2, BYb-g): the quote is the `lore` scene's line, so only after that scene (Old Wen's lesson or meeting her said nothing of it)
    const h = clockParts(g.minutes).hh;
    const night = h >= 20 || h < 6;
    const sky = night ? 'The stars go out one at a time, pinched like candles.' : 'Behind them the red sun goes out, a coin dropped into ink.';
    if (g.james.realm === 1) {
        const recognise = knows
            ? `This one you have a name for. Mei Lin described it once, in the tone she keeps for weather: *the sky decides you're impure and tries to burn you clean. Most people it just burns.* A tribulation. Heaven is handing down a verdict, and the name written on it is yours.`
            : `For this you have no word at all. You consult what you know of weather, of atmospheric charge, of the physics of a planet you have been on for under a week, and all of it returns a blank. Its outline you can read anyway. Lightning that drifts does not behave like that. This lightning is *aiming*. Somebody is being judged here, and it is you.`;
        const recogniseWen = `The rung you can name, and not the storm over it. Old Wen gave you the ladder and said that every step up is dearer than the one below; he never said who sends the bill, or how. You had assumed herbs, years, somebody else's village. The lightning overhead has finished looking, and what it found is you. The sky has come to collect.`; // v0.11.246 (owner pick P16-A, BYb-t; Fable's run SF): Old Wen's lesson heard, Mei Lin's word not (`lore_realms` without `lore1`)
        const witness = a1seen ? BT_A1_WITNESS : seen
            ? `Ashfall saw it. The whole village is out in the street with its faces turned up, and no one is speaking. Somebody's grandmother kneels in the dust with her forehead to the earth, praying in a fast, shaking whisper. The hunters grip their spears as though a spear had a say in this. What frightens them most is that they can't *feel* you. Everyone in Ashfall with any sense for Qi is reaching for you now — it brushes you like a dozen nervous fingertips — and finding what they have always found. Nothing. A mortal, sitting in the dust, while Heaven argues with him and loses.

Old Wen stands in his doorway, his pipe gone cold in his hand. When at last he looks at you, it is as a man revising, with great care, everything he believed he knew about Heaven.

"A tribulation that withdraws its own verdict," he says to no one, quietly and formally, as one reads out a death in the family. "A cloud over one roof and a few strokes: so Foundation is paid for. Never this. Not in the history of the mountain."

And someone, you suspect, is already running up the road to the Crimson Lotus.`
            : party && away !== 'both' ? btParty(g, away, night) // v0.11.188 (N1, TR; RV1 M1: Ya away, Mei Lin's own; both away, the trees)
            : night
                ? 'Nobody saw it except the trees and whatever lives in them. Out here, at night, a miracle without witnesses is the best kind.'
                : 'Nobody saw it except the trees. Out here, you suspect, a miracle without witnesses is the best kind.';
        return `You sit, and you let the loop close.

Saturation has been pressing on the inside of you like a held breath, and now you release it: not out but *down*, into the foundations. The Ouroboros Axiom turns once, slowly, a great wheel finding its rest. Everything you have taken in of this world's poisoned Qi, composted and made clean, settles into you as bedrock.

Then the sky notices.

Clouds arrive from nowhere: black and low, piling up over you, humming at a pitch you feel in your back teeth. ${sky} Lightning walks about inside them, looking.

${knows || !g.flags.lore_realms ? recognise : recogniseWen}

It looks.

It goes on looking.

And then — you would swear to this in any court — the storm more or less *shrugs*. It has found nothing impure to burn. Nothing to punish. One bolt comes down, strolls to the ground beside you and fizzles out in the ${seen || a1seen ? 'dust' : BT_IN_TREE.includes(g.flags.bt_return) ? BT_TREE_GROUND : ah ? 'ash' : 'moss'} with the sound of a disappointed sigh, and the clouds come apart and drift off in embarrassed directions.

"Huh," you say.

Yuki rose with you; you felt her meridians widen in the same breath as yours. She opens one eye, notes the clear sky, and goes back to sleep.

${witness}

${BT_CLOSER /* v0.11.195 (F1, D1: BT, the alt) */}`;
    }
    // v0.11.189 (P1, PL): Mei Lin and Ya after the realm's Yuki line, away from a village (the village's own closers stay as they were)
    const who = btWho(g); // v0.11.190 (N1, L9): the same test for Yuki's new-form scenes after it
    const late = who ? `\n\n${BT_LATE[who][btStep(g.james.realm)]}` : '';
    const own = BT_REALMS[g.james.realm]; // ST4
    if (own) return `${own.body}

${(seen || a1seen) && !BT_OWN_CLOSER.includes(g.james.realm) ? BT_VILLAGE_CLOSER : night ? own.night : own.day}${late}`;
    return `Once more the loop closes, a rung further up. ${realmName(g.james.realm)}.

The sky has another go, since apparently the sky is obliged to: clouds, the hum, lightning casting about for something to burn. Nothing turns up. It gives up sooner than last time, like something that can be taught.

${seen || a1seen
    ? BT_VILLAGE_CLOSER
    : night ? 'Yuki does not so much as open an eye. Off in the dark, something large thinks better of coming any closer.' : 'Yuki does not so much as open an eye.'}${late}`;
}
/** v0.11.246 (owner pick P16-A, FC with FC-o; Fable's run FC, Claude's cuts): the first flight, once a game: after the first
 *  Foundation breakthrough's "Get up." (the Coil in which `breakthrough` was first read). Out of sight in Ashfall (only Yuki sees
 *  it); Mei Lin and Ya see it in the Blackroot (Mei Lin alone while Ya is away). Yuki is the cat at Foundation.
 *  v0.11.282 (owner picks P50-A, D1; FC-w2; Fable's run P, Claude's cuts): in Ashfall the whole street watches it (`sky_flew`). */
export const FF = { open: { alone: "You get up, and the getting up does not stop where it usually does. Your boots clear the earth by the breadth of a palm and stay there. Nobody is about to witness this but Yuki, who has watched you do stupider things on purpose.", village: "You rise to your feet and the rising carries on, in the open street, with every face in Ashfall already turned your way. Clear air opens under your soles. Somebody drops a basket. Nobody picks it up.", party: "You stand. Mei Lin is asking whether you can walk, and stops halfway through a word. Ya's spear has swung round to point at your boots, and at the gap of plain air under them. You look down as well. It seems only polite.", mei: "Mei Lin offers you a hand up. You take it, out of manners, and rise rather further than she pulled. She lets go quickly and studies the space beneath your boots, then you, with the expression of a herbalist handed a plant that is in no book." }, body: `The Qi here runs in currents, and has all along; only now do you have anything to catch it with. You lean into one as a swimmer leans into a river, and it takes your weight without comment. There is no trick to learn. It is walking, with one thing fewer to push against.

You go up as far as seems reasonable, turn on a slow eddy and let a stronger flow carry you a dozen paces sideways. Your people do this from Foundation. Nobody at home would look up.

Yuki steps off your shoulder onto nothing and stays level with your face, tail steering. *Finally,* she says. *All this time, carried about by a pedestrian. Keep up.* She takes the faster current. Naturally.`, close: { alone: "You descend because you choose to, which is the whole difference. Yuki lands on your shoulder and washes one paw. *Adequate,* she says. *You held your arms out. Don't.* You had not noticed the arms.", village: "You sink back toward the street, where nobody has moved and several have forgotten to breathe. \"The Sect Master leaves the ground,\" Old Wen says, to the street and not to you. \"At Golden Core, slowly, with drums and a full court. I felt nothing rise.\" \"It was only a short one,\" you say. *Don't explain,* Yuki says. *It makes it worse.* Your boots find the dust, and Ashfall goes on standing round you, very carefully.", party: "Ya whoops, then scowls. \"Scholar. You never said you could do that.\" \"I couldn't, until just now.\" Mei Lin is watching the gap under your boots. \"Sect masters fly,\" she says quietly. \"Golden Core. Slowly, with attendants.\" \"I'll skip the attendants,\" you say, and drift down to them.", mei: "Mei Lin watches you the whole way down. \"Only Golden Core flies,\" she says, quite evenly. \"Old men. They burn incense beforehand.\" \"I didn't have any,\" you say. She laughs, against her better judgement, then checks the sky in case it heard." } };
export const ffPlace = (g) => (VILLAGE_SCENES.includes(g.flags.bt_return) || BT_ASHFALL_A1.includes(g.flags.bt_return) ? 'village' : ({ P: 'party', T: 'party', M: 'mei' }[btWho(g)] || 'alone'));
export const firstFlightNow = (g) => g.james.realm === 1 && g.seen?.breakthrough === (g.coil?.n || 1) && g.seen?.first_flight == null;
SCENES.breakthrough = {
    id: 'breakthrough', title: (g) => realmName(g.james.realm), art: 'tribulation', place: (g) => g.location,
    enter: (g) => {
        const r = breakthrough(g);
        if (VILLAGE_SCENES.includes(g.flags.bt_return)) g.flags.sky_witness = (g.flags.sky_witness || 0) + 1;
        if (BT_ASHFALL_A1.includes(g.flags.bt_return)) g.flags.a1_sky_seen = true; // v0.11.185 (RV1, M2): Act 1's Ashfall saw it; read by the Return's street only (no check)
        if (r.ok && r.realm === 1) g.flags.foundation_day = clockParts(g.minutes).day;
        return r.ok ? r.lines : [];
    },
    text: (g) => `${BT_IN_TREE.includes(g.flags.bt_return) ? `${BT_TREE_FRAME}\n\n${btText(g)}` : btText(g)}${btAskWomen(g)}`, // v0.11.185 (BR1, HF); D1 (c1)
    choices: [{ text: 'Get up.', to: (g) => {
        const back = g.flags.bt_return || 'stream';
        g.flags.yuki_return = back;
        if (firstFlightNow(g)) return 'first_flight'; // v0.11.246 (P16-A, FC): the first flight, once a game
        if (g.james.realm >= 2 && !g.flags.yuki_tiger_seen && SCENES.yuki_tiger_awaken) { g.flags.yuki_tiger_seen = true; return 'yuki_tiger_awaken'; }
        if (g.james.realm >= 7 && !g.flags.yuki_human_seen && SCENES.yuki_human_awaken) { g.flags.yuki_human_seen = true; return 'yuki_human_awaken'; }
        if (ykAskNow(g)) { g.flags.yk_back = back; return 'yk_choice'; } // v0.11.191 (owner pick Y1, AK): a later Coil's human shape: she asks again
        return back;
    } }],
};
SCENES.first_flight = {
    id: 'first_flight', title: "Off the Ground", art: 'tribulation', place: (g) => g.location,
    enter: (g) => { if (ffPlace(g) === 'village') g.flags.sky_flew = true; return []; }, // v0.11.282 (P50-A, FC-w2): the village watched it; a world flag (reset each Coil, carried into Act 1)
    text: (g) => `${FF.open[ffPlace(g)]}\n\n${FF.body}\n\n${FF.close[ffPlace(g)]}`,
    choices: [{ text: "Carry on.", to: (g) => g.flags.yuki_return || 'stream' }],
};
for (const id of ['stream', 'wilds', 'camp', 'night', 'village', 'ashfall', 'supper', ...B0, ...B1, ...B2, ...B3, ...B4]) {
    SCENES[id].choices.unshift({ text: 'Story Mode only (removed in v0.11.41).', show: () => false, to: 'breakthrough' }); // v0.11.41 (D2-a): Story Mode's "Break through" (the Meditate card since v0.9.5); the place kept
    SCENES[id].choices.push({ text: 'Story Mode only (removed in v0.11.41).', show: () => false, to: 'meridians' }); // v0.11.41 (D2-a): Story Mode's "Open a meridian" (the Meditate cards); the place kept
    SCENES[id].choices.push({
        text: 'Yuki: change form.',
        show: (g) => yukiForms(g).length > 1 && !!SCENES.yuki_form,
        do: (g) => { g.flags.yuki_return = g.scene; return []; },
        to: (g) => (SCENES.yuki_form ? 'yuki_form' : g.scene),
    });
}

/** v0.11.190 (owner pick N1, L9; Fable's, Claude's cuts C1, C2; RV1: M2, M3, L1–L4 Claude's cuts): Yuki's new forms after a breakthrough Mei Lin and Ya saw (`btWho`):
 *  their paragraph goes in while she is still great (before she shrinks back) and before she first speaks. P both (the Old Tree's
 *  too: they came up the crack after the breakthrough), M Mei Lin alone while Ya is away. Not from the Long Forest's hub. */
export const AWAKE_WOMEN = {
    tiger: {
        P: `Mei Lin's hands have gone to her herb bag, where nothing helps. "I moved her off my blanket. With one hand." Ya walks a slow half-circle, counting claws, and stops well short of the tail. "Throat's too high. I'd want a pit, and friends." "You'd want a different cat," Mei Lin says.`,
        T: `Mei Lin's hands have gone to her herb bag, where nothing helps. "I moved her off my blanket. With one hand." There is a tiger's worth of lip and the tiger has it; Ya, left a spear's width, puts her back to the trunk and counts claws from where she stands, which gets her as far as the near forepaw. "Throat's too high. I'd want the ground, a pit, and friends." "You'd want a wider ledge," says Mei Lin, who is not looking down.`, // D1 (c3; Fable's): no half-circle on the lip
        M: `Mei Lin takes one step back and then, being a healer, one step forward. She looks at the shoulders, the depth of the chest, the paws. "The joints took all that without a sound," she says. "Mine would have. I have questions."`,
    },
    human: {
        P: `Ya's spear comes halfway up and stays there, undecided. "That was a cat," she says. "It sat on my foot." Mei Lin is checking: fingers, the turn of an ear, the tail. "It's all real," she says, faintly.`,
        M: `Mei Lin starts to speak and, for once, has nothing. She gets as far as "Your cat," and stops, a healer's eyes going from wrist to ears to tail, hunting for the seam. She finds none.`,
    },
};
/** Where each paragraph goes: before these words in the scene's text; RV1 (M1): with the paragraph in, the sentence names her
 *  ("Then Yuki …": the paragraph ends on Mei Lin, so "she" would be hers). */
export const AWAKE_AT = { tiger: 'Then she is eleven pounds again', human: 'Then she looks at you and opens her mouth' };
/** The women's paragraph for this form scene, or null (reached from the breakthrough they saw). */
export const awakeWho = (g) => (g.flags.yuki_return && g.flags.yuki_return === g.flags.bt_return ? btWho(g) : null);
/** v0.11.193 (owner pick N1, GV; Fable's, G1's bow: it follows BT_VILLAGE_CLOSER's "people bow … To you"; RV1 H1: "spirit-beast", the locals' word
 *  (the mother's at supper, ashfall.js), not James's people's "root-kin"; RV1 L3: not after a realm with its own closer, BT_OWN_CLOSER): the great form after a breakthrough the prologue's
 *  Ashfall saw (the village's witness block): the street answers while she is still great. */
export const AWAKE_VILLAGE = `Nobody in the street runs. Running would be noticed. Mothers draw children behind them by the collar; the hunters study their own feet. Old Wen comes one step down from his doorway and bows again, to her this time, lower than he bowed to you. "Ashfall did not know it was housing a spirit-beast of rank," he says. "The fish she was given were small. This will be corrected." Yuki's ears turn at "fish".`;
/** The village saw the breakthrough this form scene follows (the prologue's village scenes only; Act 1's Ashfall is BT_ASHFALL_A1).
 *  RV1 (L2): 'supper' is in VILLAGE_SCENES but never a breakthrough's place (no Meditate card there), so only 'village' and 'ashfall' reach it. */
export const awakeVillage = (g) => !!g.flags.yuki_return && g.flags.yuki_return === g.flags.bt_return && VILLAGE_SCENES.includes(g.flags.bt_return) && !BT_OWN_CLOSER.includes(g.james.realm);
/** D1 (the merged text push, c2; Fable's, Claude's cuts): the great form after a breakthrough in Act 1's Ashfall (the Fallout or the
 *  Return; the street, whoever of the party is about): the street that has just watched the sky give up answers while she is still great. */
export const AWAKE_A1_ASHFALL = `The street, already silent, stays so in good order; nobody screams. A woman at the well finishes filling her bucket before she looks properly, and a grey hunter at the gate grounds his spear and salutes the cat, having judged that the safest of the errors open to him. "It is his," somebody says, with the weight of a ruling, and the street accepts the ruling. A small boy asks, very clearly, whether she has eaten the little one, and is removed.`;
export const awakeA1Ashfall = (g) => !!g.flags.yuki_return && g.flags.yuki_return === g.flags.bt_return && BT_ASHFALL_A1.includes(g.flags.bt_return) && !BT_OWN_CLOSER.includes(g.james.realm);
for (const [form, id] of [['tiger', 'yuki_tiger_awaken'], ['human', 'yuki_human_awaken']]) {
    const base = SCENES[id].text;
    if (typeof base !== 'string' || !base.includes(`\n\n${AWAKE_AT[form]}`)) throw new Error(`N1: ${id}'s text has lost its anchor`);
    SCENES[id].text = (g) => {
        const w = awakeWho(g);
        const para = w ? AWAKE_WOMEN[form][w === 'M' ? 'M' : w === 'T' && AWAKE_WOMEN[form].T ? 'T' : 'P'] : form === 'tiger' && awakeVillage(g) ? AWAKE_VILLAGE : form === 'tiger' && awakeA1Ashfall(g) ? AWAKE_A1_ASHFALL : null; // v0.11.193 (GV); D1 (c2, c3)
        // RV1 (L10): a function as the replacement, so a `$` in a text stays as written
        return para ? base.replace(`\n\n${AWAKE_AT[form]}`, () => `\n\n${para}\n\n${AWAKE_AT[form].replace(/^Then she/, 'Then Yuki')}`) : base;
    };
}
/** v0.11.192 (owner pick K1, M2b; Claude's word; v0.11.190's review M2b): after the women's paragraph, her shapes leave everyone less room, not "the two of you". */
export const AFTER_WOMEN = ['which leaves the two of you rather less room', 'which leaves everyone rather less room'];
/** v0.11.193 (owner pick N1, HA; Fable's, Claude's C1 in M): her last paragraph when the women heard her speak: not "I will choose
 *  who hears me", they have; the closing request stays word for word, so "Promise. No occasion." still answers it. */
export const AFTER_ANSWER = `"People say stupid things in front of cats," she adds. "It is very informative. So I will choose who hears me answer back, and when. Promise you won't make an occasion of it."`;
export const AFTER_ANSWER_WOMEN = {
    P: `"People are careless in front of a cat," she adds. "It is very informative. So to everyone else I stay one, and I choose who hears me answer back." Her gaze goes over Mei Lin and Ya, unhurried. "You two have heard. It can't be undone, so you are chosen. Don't be flattered." Ya shuts her mouth; Mei Lin nods, carefully. "And you," Yuki says to you. "Promise you won't make an occasion of it."`,
    M: `"People are careless in front of a cat," she adds. "It is very informative. So to everyone else I stay one, and I choose who hears me answer back." Her eyes move to Mei Lin. "You have heard already. It was not planned. Keep it." "Who would believe me?" Mei Lin says. Yuki turns back to you. "Promise you won't make an occasion of it."`,
};
{
    const base = SCENES.yuki_human_after.text;
    if (typeof base !== 'string' || base.split(AFTER_WOMEN[0]).length !== 2) throw new Error('K1: yuki_human_after has lost "the two of you"');
    SCENES.yuki_human_after.text = (g) => {
        const w = awakeWho(g);
        return w ? base.replace(AFTER_WOMEN[0], () => AFTER_WOMEN[1]).replace(AFTER_ANSWER, () => AFTER_ANSWER_WOMEN[w === 'M' ? 'M' : 'P']) : base;
    };
    if (base.split(AFTER_ANSWER).length !== 2) throw new Error('N1: yuki_human_after has lost its last paragraph');
}
/** v0.11.193 (owner pick N1, HQ; Fable's): her first question, when the women saw her turn human: they leave first.
 *  Only on the first question's text (YK_HERE.first comes only after yuki_human_after; a later Coil's question is its own).
 *  RV1 (M2; Claude's words): the first sentences are not a look (HA ends on her gaze, YK_HERE.first opens on one); (M1) after them
 *  the question's first sentence names her ("Yuki is in the tall shape"): "She" would be the woman who just left. */
export const ASK_AT = ['She is in the tall shape', 'Yuki is in the tall shape'];
export const ASK_WOMEN = {
    P: `Yuki waits, in Mei Lin and Ya's direction, with great patience. Mei Lin reads it first. "We're wanted elsewhere," she says, and takes Ya by the elbow. "I'm not," says Ya. "You are now." They go, Ya looking back twice.`,
    M: `Yuki says nothing to Mei Lin, pointedly. Mei Lin lifts both hands. "I know that silence. My mother has it." She is already walking. "I'll go and count my herbs. Slowly. Shout if he falls over."`,
};
{
    const base = SCENES.yk_choice.text;
    if (typeof base !== 'function') throw new Error('N1: yk_choice has lost its text function');
    if (!YK_HERE.first.startsWith(ASK_AT[0]) || YK_HERE.first.split(ASK_AT[0]).length !== 2) throw new Error('N1 (RV1 M1): YK_HERE.first has lost "She is in the tall shape"');
    SCENES.yk_choice.text = (g) => {
        const t = base(g);
        const w = t === YK_HERE.first ? awakeWho(g) : null;
        return w ? `${ASK_WOMEN[w === 'M' ? 'M' : 'P']}\n\n${t.replace(ASK_AT[0], () => ASK_AT[1])}` : t;
    };
}

installCoil(SCENES);
// v0.11.286 (owner picks G4-A, WR-a): the arcs' ends wake threads (after the Coil's wrappers on fo_start and a1_end)
installThreads(SCENES);
installArchive();
installOnce(SCENES); // v0.11.33: the task screens' one-off work, "Call it a day"
markWalks(SCENES); // v0.11.109 (MW1): the walks flown from Foundation

/* ---------- v0.10.1: the Long Forest in task mode — gated behind the first Coil, climbed one season at a time ---------- */
/** Task mode, the prologue's Coil 2 or later. Classic keeps the one-step button above. */
export const lfOpen = (g) => (g.coil?.n || 1) > 1 && (g.coil?.act || 0) === 0;
/** The skill rank a season lifts GU, Convergence Use, Yuki's Fight and Qi Use to (rank = 10·(T−1) + L): 7 per rung, T10 L10 at the top. */
export const lfRank = (r) => (r >= MAX_REALM ? 100 : 7 * r);
export const LF_SEASON_MINUTES = 120;
const rankOf = (s) => (s ? 10 * ((s.tier || 1) - 1) + (s.level || 1) : 0);
const fromRank = (n) => { const t = Math.floor((n - 1) / 10) + 1; return { tier: t, level: n - 10 * (t - 1), xp: 0 }; };
/** v0.11.175 (P8A, SS): one line per rung reached (index realm − 1: Foundation … the fourteenth); before, five lines in turn. */
export const SEASON_LINES = [
    "A season of sitting still on the ledge above the falls. By its end the ground has only a courtesy claim on you. You stay put. Flying can wait for somewhere to be.",
    "A season without a word spoken. Yuki calls it your best work, and says so through the bond, more than once. Toward the end your shoulder starts to complain of her weight.",
    "The rains come through and move on. What was poured soft at your centre has set. Yuki tests it through the bond, as one knocks on a melon.",
    "A hot season. Insects settle on you as on any warm stone, and learn otherwise, and tell the others. By the end you sit in a tidy circle of nothing.",
    "You sit through a season of fruit. It ripens, drops and ferments round you; the wasps get drunk and quarrelsome. Nothing in you is distracted. You find that slightly sad.",
    "Fog for a season. Somewhere in it you become aware of a second attention behind your own, small, and not yet opinionated. Yuki's view is that this will not last.",
    "Hard frost, none of it on you. When you stand, something inside stands half a beat later: quieter than you, and surer. You are now, technically, a committee.",
    "The season's birds nest, hatch, fledge and leave within arm's reach of you. Not one of them registers a man. You have been reclassified as terrain.",
    "A dry season. The stream drops, the grass yellows, and you sit through it without thirst, which you note, and without boredom, which Yuki notes, with suspicion.",
    "All season something undescribed fruits on the log at your back, peaks and rots. You, a mycologist, never open an eye. This, apparently, is progress.",
    "A season of gales. Old trees come down to left and right of you; none falls your way. The forest no longer holds opinions about you. It makes arrangements.",
    "Seeds sprout in the lee of you, a whole season's worth, leaning your way as they would toward a window. You get up carefully. Yuki walks through them anyway.",
    "The river floods up to where you sit, considers the matter, and goes round. At the season's end you are one dry fact in a wide field of mud.",
    "The last season is the quietest. Nothing gives, nothing breaks, nothing arrives. You simply run out of ladder, and sit a while longer on the top rung out of habit.",
];
export function lfSeason(g) {
    const j = g.james, y = g.yuki;
    if (j.realm >= MAX_REALM) return [];
    const was = j.realm;
    Object.assign(j, { primaries: 12, collaterals: 66, colSealed: false });
    Object.assign(y, { primaries: 12, collaterals: 66 });
    const r = was + 1;
    j.realm = r; y.realm = r; j.saturation = 0;
    const want = lfRank(r);
    const lift = (o, k) => { if (rankOf(o[k]) < want) o[k] = fromRank(want); };
    lift(j, 'gu'); lift(j.skills, 'Convergence Use'); lift(y, 'fight'); lift(y, 'qiUse');
    if (r >= 7) Object.assign(j, { extra8: 8, extraCollaterals: 28, junctions: 10 });
    else if (r >= EXTRA_FROM) j.extra8 = Math.max(j.extra8 || 0, Math.ceil((8 * (r - EXTRA_FROM + 1)) / (7 - EXTRA_FROM))); // v0.11.66 (G4): the vessels from Golden Core (3, 6, 8); Foundation before (2, 3, 4, 6, 7, 8)
    j.hp = jamesHpMax(g); j.qi = jamesQiMax(g); y.hp = yukiHpMax(g); y.qi = yukiQiMax(g);
    ensureBars(g);
    g.flags.lf_seasons = (g.flags.lf_seasons || 0) + 1;
    const s = j.gu;
    return [SEASON_LINES[Math.min(r, SEASON_LINES.length) - 1], `Realm: ${realmName(was)} → ${realmName(r)}. GU, Convergence Use, Yuki's Fight and Qi Use: at least T${s.tier} L${s.level}.`];
}
/** v0.11.37 (owner 12:59, pick A1): where James walked into the Long Forest, and when (flags `lf_from`, `lf_at`), for "Go back the way you came". */
const lfFrom = (from) => (g) => { g.flags.lf_from = from; g.flags.lf_at = g.minutes; return []; };
SCENES.clearing.choices.push({ text: 'Stay lost. (The Long Forest: climb the realms one season at a time.)', show: lfOpen, do: lfFrom('clearing'), to: 'lf_enter' });
SCENES.arrival.choices.push({
    text: 'You remember this. Stay lost. (The Long Forest.)', show: lfOpen, time: 30,
    do: (g) => { for (const f of ['bone_ok', 'sat_once']) g.flags[f] = true; lfFrom('arrival')(g); return ['The parts you know by heart you skip, and you walk away from the water instead of toward it.']; },
    to: 'lf_enter',
});
SCENES.lf_hub.choices.push({
    text: (g) => `Withdraw for a season: ${realmName(g.james.realm)} → ${realmName(g.james.realm + 1)}.`,
    show: (g) => g.james.realm < MAX_REALM, time: LF_SEASON_MINUTES, noFam: true /* v0.11.141 (FX1, CH): a season is the climb itself, no familiarity */, do: lfSeason, to: 'lf_hub',
});
const LF_FULL = 'The hammerspace is full: you leave with the Long Forest\'s whole pantry in it.';
const lfStock = (g) => { for (const id of LF_STOCK) g.inventory[id] = Math.max(g.inventory[id] || 0, itemCap(id)); };
{ // leaving in task mode: the hammerspace goes out full
    const exit = SCENES.lf_exit.choices[0];
    const was = exit.do;
    exit.do = (g) => { const out = was(g); lfStock(g); out.push(LF_FULL); return out; };
}
/** v0.11.37 (owner 12:59, pick A1): the second way out: back where he walked in (the clearing or the arrival), the clock as he left it. At the end of the list: the hub's card ids stay. */
SCENES.lf_hub.choices.push({
    text: 'Go back the way you came. (The calendar starts again where you walked in.)',
    show: (g) => ['clearing', 'arrival'].includes(g.flags.lf_from) && Number.isFinite(g.flags.lf_at),
    do: (g) => {
        g.flags.lf_active = false;
        g.minutes = g.flags.lf_at;
        { const w = wakeState(g); w.slept = clockParts(g.minutes).day; } // rested; the day count runs on, but the next night slept counts (Fable review: `slept` was left at the forest's last day)
        g.james.hp = jamesHpMax(g); g.james.qi = jamesQiMax(g); g.yuki.hp = yukiHpMax(g); g.yuki.qi = yukiQiMax(g);
        ensureBars(g);
        lfStock(g);
        return [`The Long Forest lets you out where it let you in. The calendar starts again where you left it: ${clockLabel(g.minutes)}.`, LF_FULL];
    },
    to: (g) => g.flags.lf_from,
});

/* ---------- v0.10.4: Bonesinger forms — Incremental Mode hides a choice until James can sing its form; four lines reworded ---------- */
{
    for (const sc of Object.values(SCENES)) for (const c of sc.choices || []) {
        if (typeof c.text !== 'string') continue;
        const hit = STORY_FORMS.find(([re]) => re.test(c.text));
        if (!hit) continue;
        const was = c.show, form = hit[1];
        const f = (g) => hasForm(g, form) && (was ? was(g) : true);
        if (was?.dailyKey) f.dailyKey = was.dailyKey;
        c.form = form; c.show = f;
    }
    const reword = (scene, re, text, out) => {
        const c = SCENES[scene].choices.find((x) => typeof x.text === 'string' && re.test(x.text));
        if (!c) throw new Error(`forms: no choice ${re} in ${scene}`);
        c.text = text; // v0.11.41: Incremental Mode's wording only (Story Mode's is gone)
        if (out) { const d = c.do; c.do = (g, r) => (d(g, r) || []).map((l) => (l === out[0] ? out[1] : l)); }
    };
    reword('night_attack', /^Bone wall between you/, (g) => (canFly(g) ? FW.jackalsRun : 'A pit and a few bone stakes in their path, then run for the water.' /* v0.11.252 (P22-A, JL; review C L7; Fable's): the spikes form, was the hedge */)); // v0.11.195 (F1, D1: NA, the alt): no flight in the prologue's fights
    SCENES.night_attack_forced.text = (g) => `The pit opens ankle-deep and the stakes come up four in number. The jackals walk round the lot without breaking step. So much for running.${byForm(g, '', NA_TIGER, '')}`; /* v0.11.252 (P22-A, JL; Fable's; RV L4): the spikes, was the hedge */ /* v0.11.131 (XB2, FL; Fable's MAIN): the great root-kin */
    reword('rt_ford', /bridge of bone/, 'Sing stepping-stones of bone from stone to stone.', ['A white bridge rises stone to stone, ribbed like a backbone. Mei Lin walks over it with temple manners, eyes down, feet careful.', 'White stepping-stones rise between the black ones, ribbed like vertebrae. Mei Lin walks over them with temple manners, eyes down, feet careful.']);
    reword('rt_ambush', /wall of bone/, 'A slab of bone between you and them, then down to the river.');
    reword('ring_chambers', /wall of bone/, 'Seal the fourth ring\'s doorway with a slab of bone and leave them to it.', ['A white wall, floor to ceiling. The chewing goes on behind it, disappointed.', 'A white slab, man-high, jammed into the doorway. The chewing goes on behind it, disappointed.']);
}

// v0.11.137 (owner pick TR1): Yuki's daily scene, appended last on every resting place (after every other choice above), so no position changes
installYukiTime(SCENES);
// v0.11.139 (owner pick MW1, MS): Old Wen's and Mei Lin's mother's daily scenes, after Yuki's card on Ashfall's three resting places
installHouseTime(SCENES);
// v0.11.181 (owner picks SP1, KG1; CM push 1): the cook-with-the-women cards, after the house cards on the prologue's and the Fallout's Ashfall
installKitchen(SCENES);
// v0.11.182 (owner picks RS1, D1; CM push 2): "Read to Ya" at the camp inside the Old Tree, appended last on heart_camp
installReading(SCENES);
// v0.11.174 (owner pick SL1, SC): the Selene story at the last camp, appended after everything else on rt_camp, so no position changes
installSelene(SCENES);
// v0.11.209 (owner pick TF1, roadmap-time.md TS4): "Smoke the catch." on the four stays, long calendar only, appended last, so no position changes
for (const [hub, camp] of [['wilds', true], ['ashfall', false], ['fo_ashfall', false], ['heart_hub', true]]) SCENES[hub].choices.push(preserveChoice(hub, { camp }));
// v0.11.249 (owner pick P19-A): romance's tier beats and remembered line close their carriers' texts (last, so they close them); AL last on fo_last_night
installRomance(SCENES);
// v0.11.291 (owner pick P59-A, WS): the Fallout's Workshop entry, appended last, so no position changes
installCrafting(SCENES);

export const START_SCENE = 'arrival';
