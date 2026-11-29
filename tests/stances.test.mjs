// Run: node tests/stances.test.mjs — v0.11.296 (owner picks P64-A + SA-C + D1; `claude/p64-options.md`, `p64-start-options.md`,
// `p64-drafts-options.md`): the stances (research.md #58; js/core/game.js STANCES).
// A when they open: the Insight known (`coil.known`), a fight, not a spar or a brawl, Act 1 or after (never the prologue, also on a
//   whole-game pass); setStance (free, a second id replaces, null drops, a bad id or a shut fight changes nothing).
// B what they do, on fixed foes (no dice): Striking ×1.5 a hit and defence −1; Rooted −1 a hit, DR +1 on a blow, Guard +1; Flowing an
//   attack 1 harder and defence +1; none: as before. The take and drop lines, once a change, at the next round's start.
// C the Insight (SA-C): James's first Coil end gives the flag, any act; the rewind keeps it; the Coil screen and the Archive show it
//   (Fable's name and line; no power kind); none once known; an old save with a rewind behind it gets it at load.
// D the bots' rule (BR): Striking with a heavy foe or darts from the air at foes that can't fly, else Rooted; taken once, at the first
//   move; a stance already taken is kept.
// E the texts (D1) and the UI (the stance row, its hold text, the cards' numbers, the FAQ and its gate, Yuki's aside, What's new).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from '../js/core/game.js';
import * as A from '../js/core/archive.js';
import { endCoil, rewind, coilReport, REMEMBER } from '../js/core/coil.js';
import { SCENES } from '../js/story/prologue.js';
import { goTo, choose, sceneView } from '../js/core/story.js';
import { calMinutes } from '../js/core/calendar.js';
import { smartAction, smartStance } from './lib/smartfight.mjs';
import { FAQ, FAQ_TEST } from '../js/core/faq.js';
import { FAQ_YUKI } from '../js/story/faq_yuki_texts.js';
import { NOTES } from '../js/core/news.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => readFileSync(path.join(ROOT, p), 'utf8');
let pass = 0, fail = 0;
const assert = (c, l) => { if (c) { pass++; console.log('  PASS ', l); } else { fail++; console.error('  FAIL ', l); } };
const game = (seed = 5) => { const g = G.newGame(seed, { closed: true }); G.ensureBars(g); return g; };
/** A game in Act 1 (Day 8 after the tribute) that knows the stances. */
const act1 = (seed = 5, known = true) => { const g = game(seed); g.flags.ending = 'fought'; g.minutes = calMinutes(g, 8, 6) + 60; G.startActCoil(g, 1); if (known) g.coil.known.push('stances'); return g; };
const foe = (o = {}) => ({ id: 'test_p64', intro: 'In.', band: 'standard', enemies: [{ name: 'Brute', hp: 999, dc: 1, atk: 5, dmg: 2, ...o }], win: 'stream', lose: 'stream', flee: 'stream' });
const strong = (g) => { g.james.gu = { tier: 3, level: 1, xp: 0 }; g.james.skills['Convergence Use'] = { tier: 3, level: 1, xp: 0 }; g.james.qi = 999; return g; };

// A: when they open
{
    const p = game(); p.coil.known.push('stances'); G.startCombat(p, foe());
    assert(!G.inAct1(p) && !G.stanceOpen(p) && !G.setStance(p, 'striking') && p.combat.stance === undefined, 'A: the prologue: shut, even known');
    const u = act1(6, false); G.startCombat(u, foe());
    assert(!G.stanceOpen(u) && !G.setStance(u, 'rooted'), 'A: Act 1 without the Insight: shut');
    const a = act1(7); assert(!G.stanceOpen(a), 'A: no fight: shut');
    G.startCombat(a, foe());
    assert(G.stanceOpen(a) && G.setStance(a, 'rooted') && a.combat.stance === 'rooted', 'A: Act 1, known, a fight: open; taken');
    assert(G.setStance(a, 'striking') && a.combat.stance === 'striking', 'A: another replaces it');
    assert(!G.setStance(a, 'dancing') && a.combat.stance === 'striking', 'A: a bad id changes nothing');
    assert(G.setStance(a, null) && a.combat.stance === null && G.stanceNow(a) === null, 'A: null drops it');
    const r0 = a.combat.round; G.setStance(a, 'flowing'); assert(a.combat.round === r0, 'A: free: no round passes');
    const s = act1(8); G.startCombat(s, { ...foe(), style: 'spar' }); s.combat.stance = 'striking';
    assert(!G.stanceOpen(s) && !G.setStance(s, 'rooted') && G.stanceNow(s) === null, 'A: a spar: shut, and a stance on its state does nothing');
    const b = act1(9); G.startCombat(b, { ...foe(), style: 'unarmed' }); assert(!G.stanceOpen(b), 'A: a brawl: shut');
    assert(JSON.stringify(G.STANCE_IDS) === '["rooted","flowing","striking"]', 'A: three stances, in that order');
    const n = act1(10); G.startCombat(n, foe()); G.setStance(n, 'rooted'); n.combat = null; G.startCombat(n, foe()); assert(n.combat.stance === undefined, 'A: not kept between fights');
}

// B: what they do (fixed foes, no dice)
{
    const hit = (st, move = 'blade') => { const g = strong(act1(20)); G.startCombat(g, foe({ atk: 0, dmg: 0 })); g.combat.yukiOut = true; if (st) G.setStance(g, st); const h0 = g.combat.enemies[0].hp; G.combatStep(g, move); return h0 - g.combat.enemies[0].hp; };
    const plain = hit(null), sk = hit('striking'), rt = hit('rooted'), fl = hit('flowing');
    assert(plain > 0 && sk === Math.round(plain * 1.5) && rt === plain - 1, `B: a hit: Striking ×1.5 (${sk}), Rooted −1 (${rt}), none ${plain}`);
    assert(fl === plain, `B: Flowing: the same hit when it lands (${fl})`);
    // P64 fault F7: a glancing hit takes the stance too (after the halving, as measured)
    const glance = (st, dc) => { const g = strong(act1(27)); G.startCombat(g, foe({ dc, atk: 0, dmg: 0 })); g.combat.yukiOut = true; if (st) G.setStance(g, st); const h0 = g.combat.enemies[0].hp; const ls = G.combatStep(g, 'blade').lines; return { d: h0 - g.combat.enemies[0].hp, glanced: ls.some((x) => /a glancing blow/.test(x)) }; };
    let gdc = null; for (let dc = 1; dc <= 60 && gdc == null; dc += 0.5) if (glance(null, dc).glanced && glance(null, dc).d >= 2) gdc = dc;
    const g0 = gdc != null ? glance(null, gdc) : { d: 0 }, gs = gdc != null ? glance('striking', gdc) : { d: -1 }, gr = gdc != null ? glance('rooted', gdc) : { d: -1 };
    assert(gdc != null && gs.glanced && gs.d === Math.round(g0.d * 1.5) && gr.d === g0.d - 1, `B: a glancing hit: Striking ×1.5 (${g0.d} → ${gs.d}), Rooted −1 (${gr.d}) (DC ${gdc})`);
    const check = (st) => { const g = strong(act1(21)); G.startCombat(g, foe({ atk: 0, dmg: 0 })); if (st) G.setStance(g, st); const l = (G.combatStep(g, 'blade')?.lines || []).find((x) => /^[A-Z][^:]*: GU [\d.]+ \/ DC/.test(x)) || ''; return Number((l.match(/ ([\d.]+) \/ DC/) || [])[1]); };
    const c0 = check(null), cf = check('flowing'), cs = check('striking');
    assert(c0 - cf === 1 && cs === c0, `B: Flowing's attack 1 harder (${c0} → ${cf}); Striking's the same (${cs})`);
    const taken = (st, move = 'blade') => { const g = act1(22); G.startCombat(g, foe({ dc: 99, atk: 99, dmg: 6 })); if (st) G.setStance(g, st); const h0 = g.james.hp; G.combatStep(g, move); return Math.round((h0 - g.james.hp) * 10) / 10; };
    const t0 = taken(null), tr = taken('rooted');
    assert(t0 > 0 && tr === Math.round((t0 - 1) * 10) / 10, `B: Rooted: a blow 1 less (${t0} → ${tr})`);
    const defv = (st, move = 'guard') => { const g = act1(23); G.startCombat(g, foe({ dc: 99, atk: 99, dmg: 6 })); if (st) G.setStance(g, st); const l = (G.combatStep(g, move)?.lines || []).find((x) => /^Brute attacks/.test(x)) || ''; return Number((l.match(/defend \(GU ([\d.]+)/) || [])[1]); };
    const d0 = defv(null), dr = defv('rooted'), df = defv('flowing'), ds = defv('striking'), d0b = defv(null, 'blade'), drb = defv('rooted', 'blade');
    assert(Math.round((dr - d0) * 10) === 10 && Math.round((df - d0) * 10) === 10 && Math.round((d0 - ds) * 10) === 10, `B: guarding: Rooted +1, Flowing +1, Striking −1 (${d0} / ${dr} / ${df} / ${ds})`);
    assert(drb === d0b, `B: Rooted's +1 only on a Guard (${d0b} / ${drb})`);
    assert(G.stanceDef(act1(24), true) === 0 && G.stanceHit(act1(24), 5) === 5 && G.stanceAtk(act1(24)) === 0 && G.stanceDr(act1(24)) === 0, 'B: no fight: nothing changes');
    // the lines: at the next round's start, once a change
    const g = strong(act1(25)); G.startCombat(g, foe({ atk: 0, dmg: 0 }));
    const r1 = G.combatStep(g, 'blade').lines; G.setStance(g, 'rooted');
    const r2 = G.combatStep(g, 'blade').lines, r3 = G.combatStep(g, 'blade').lines; G.setStance(g, 'striking');
    const r4 = G.combatStep(g, 'blade').lines; G.setStance(g, null); const r5 = G.combatStep(g, 'blade').lines;
    const says = (ls, t) => ls.filter((x) => x === t).length;
    assert(!r1.some((x) => Object.values(G.STANCE_TEXT.take).includes(x) || x === G.STANCE_TEXT.drop), 'B: no stance: no line');
    assert(says(r2, G.STANCE_TEXT.take.rooted) === 1 && r2[0] === G.STANCE_TEXT.take.rooted && says(r3, G.STANCE_TEXT.take.rooted) === 0, 'B: the take line once, first in the round');
    assert(says(r4, G.STANCE_TEXT.take.striking) === 1 && says(r5, G.STANCE_TEXT.drop) === 1, 'B: a change says the new one; a drop says the drop line');
    const q = strong(act1(26)); G.startCombat(q, foe({ atk: 0, dmg: 0 })); G.setStance(q, 'rooted'); G.setStance(q, null); assert(!G.combatStep(q, 'blade').lines.includes(G.STANCE_TEXT.drop), 'B: taken and dropped before a round: nothing to say');
}

// C: the Insight (SA-C)
{
    const g = game(30); endCoil(g, 'beast');
    assert(g.flags.stances === true, 'C: the prologue\'s first Coil end gives it');
    const rep = coilReport(g); assert(rep.known.includes(REMEMBER.stances), 'C: the Coil screen lists it under James remembers');
    rewind(g); assert(g.coil.known.includes('stances') && !g.flags.stances, 'C: the rewind keeps it; the flag goes');
    endCoil(g, 'beast'); assert(!g.flags.stances, 'C: once known, no flag again');
    const w = act1(31, false); endCoil(w, 'choice'); assert(w.flags.stances === true, 'C: Act 1\'s first Coil end gives it too (a tribute won on Coil 1)');
    assert(A.INSIGHTS.some((x) => x.f === 'stances' && x.name === 'Old footing') && A.INSIGHTS.length === 18, 'C: the 18th Insight, Fable\'s name');
    assert(REMEMBER.stances === 'how to stand in fights nobody but Yuki remembers', 'C: Fable\'s line with CN-Y (the P64 review\'s M3)');
    assert(!(G.INSIGHT_KIND.stances) && G.insightsHeld(g, 'blow') === 0, 'C: no power kind (its power is the stances)');
    const row = A.archiveView(g).insights.find((x) => x.f === 'stances' || x.name === 'Old footing');
    assert(row && row.kind === 'stance' && A.ARCHIVE_TEXT.gives(row.kind, 15) === A.ARCHIVE_TEXT.stance && row.held, 'C: the Archive\'s row says what it gives, held');
    // an old save with a rewind behind it gets it at load; one without, not
    const o = game(32); o.coil.n = 3; o.coil.known = ['roots']; G.archiveFill(o); assert(o.coil.known.includes('stances'), 'C: an old save past a rewind: filled at load');
    const f = game(33); G.archiveFill(f); assert(!f.coil.known.includes('stances'), 'C: a first Coil: not filled');
    const k = game(34); k.coil.n = 2; k.coil.known = ['stances']; G.archiveFill(k); assert(k.coil.known.filter((x) => x === 'stances').length === 1, 'C: never twice');
}

// D: the bots' rule (BR)
{
    const rk = act1(40); G.startCombat(rk, foe()); assert(smartStance(rk) === 'rooted', 'D: a plain foe: Rooted');
    const hv = act1(41); G.startCombat(hv, { ...foe(), enemies: [{ name: 'Brute', hp: 99, dc: 1, atk: 5, dmg: 6 }] }); hv.combat.enemies[0].heavy = true;
    assert(smartStance(hv) === 'striking', 'D: a heavy foe: Striking');
    const ar = act1(42); ar.james.realm = 1; G.startCombat(ar, foe());
    assert(G.airFights(ar) && smartStance(ar) === 'striking', `D: darts from the air at foes that can't fly: Striking (air ${G.airFights(ar)})`);
    const fl = act1(43); fl.james.realm = 1; G.startCombat(fl, foe({ flies: true }));
    assert(smartStance(fl) === 'rooted', 'D: a flyer: Rooted');
    const b = act1(44); G.startCombat(b, foe()); smartAction(b); assert(b.combat.stance === 'rooted', 'D: taken at the first move');
    b.combat.enemies[0].heavy = true; smartAction(b); assert(b.combat.stance === 'rooted', 'D: once a fight (not changed after)');
    const pl = act1(45); G.startCombat(pl, foe()); G.setStance(pl, 'flowing'); smartAction(pl); assert(pl.combat.stance === 'flowing', 'D: a stance already taken is kept');
    const pr = game(46); pr.coil.known.push('stances'); G.startCombat(pr, foe()); smartAction(pr); assert(pr.combat.stance === undefined, 'D: the prologue: no stance');
    assert([rk, hv, ar, fl, b, pl].every((x) => smartStance(x) !== 'flowing'), 'D: the bots never take Flowing (the P64 review\'s TG10: on real states)');
}

// F: the P64 review's test gaps (RV-A): the stance's place in the round on fixed foes (TG1), a whole-game pass (TG2), a flyer among
// walkers (TG3), the flag alone (TG6), the real Coil-end paths (TG8); M1-a (the run's bite, the round's DR line)
{
    // one round from a set-up state; James's own hits ("<foe> takes n." after his move's line), his HP lost, the lines
    const round = ({ st = null, foes = [{}], move = 'blade', cu = [3, 1], gu = [3, 1], realm = 0, rounds = 1, setup = null } = {}) => {
        const g = act1(60); g.james.gu = { tier: gu[0], level: gu[1], xp: 0 }; g.james.skills['Convergence Use'] = { tier: cu[0], level: cu[1], xp: 0 }; g.james.qi = 999; g.james.realm = realm;
        G.startCombat(g, { id: 'test_p64f', intro: 'In.', band: 'standard', enemies: foes.map((o, i) => ({ name: `Brute ${i + 1}`, hp: 999, dc: 1, atk: 0, dmg: 0, ...o })), win: 'stream', lose: 'stream', flee: 'stream' });
        g.combat.yukiOut = true; if (setup) setup(g); if (st) G.setStance(g, st);
        let out = null; const h0 = g.james.hp, losses = [];
        for (let r = 0; r < rounds; r++) { const hr = g.james.hp; out = G.combatStep(g, typeof move === 'function' ? move(r) : move); losses.push(Math.round((hr - g.james.hp) * 10) / 10); }
        const ls = out.lines, mine = []; let inMove = false;
        for (const l of ls) { if (/^[A-Z][^:]*(→ [^:]+)?: (GU|Convergence Use) [\d.]+ \/ DC/.test(l)) inMove = true; else if (/^Your bone construct|^Yuki/.test(l)) inMove = false; const m = l.match(/^ {2}\S.* takes (\d+(\.\d+)?)/); if (m && inMove) mine.push(Number(m[1])); }
        return { g, mine, lost: Math.round((h0 - g.james.hp) * 10) / 10, losses, ls };
    };
    // an odd raw hit, so rounding up (×1.5) and down can be told apart
    let odd = null; for (let T = 1; T <= 3 && !odd; T++) for (let L = 1; L <= 10 && !odd; L++) for (let dc = 1; dc <= 40 && !odd; dc++) { const r = round({ cu: [T, L], foes: [{ dc }] }); if (r.ls.some((l) => / — hit$/.test(l)) && r.mine[0] % 2 === 1) odd = { cu: [T, L], dc }; }
    const oraw = odd ? round({ cu: odd.cu, foes: [{ dc: odd.dc }] }).mine[0] : 0;
    assert(odd && oraw % 2 === 1 && round({ cu: odd.cu, foes: [{ dc: odd.dc }], st: 'striking' }).mine[0] === Math.round(oraw * 1.5), `F TG1: an odd hit rounds up (${oraw} → ${Math.round(oraw * 1.5)}; R4)`);
    const cu = [2, 1], raw = round({ cu }).mine[0];
    const ar = round({ cu, foes: [{ dr: 2 }] }).mine[0], ars = round({ cu, st: 'striking', foes: [{ dr: 2 }] }).mine[0];
    assert(ar === raw - 2 && ars === Math.round(raw * 1.5) - 2, `F TG1: before the foe's armour (${ar}, ${ars}; R3)`);
    const pr = round({ cu, foes: [{ moods: true }], rounds: 3, move: (r) => (r < 2 ? 'guard' : 'blade') });
    const prs = round({ cu, st: 'striking', foes: [{ moods: true }], rounds: 3, move: (r) => (r < 2 ? 'guard' : 'blade') });
    assert(pr.mine[0] === raw * 2 && prs.mine[0] === Math.round(raw * 1.5) * 2, `F TG1: a proud round doubles the stance's hit once (${pr.mine[0]}, ${prs.mine[0]}; R13)`);
    const hu = round({ cu, st: 'striking', foes: [{ moods: true }], rounds: 2, move: (r) => (r < 1 ? 'guard' : 'blade'), setup: (g) => { g.combat.enemies[0].hp = 500; } });
    assert(hu.g.combat.enemies[0].hp === 500 + Math.round(raw * 1.5), `F TG1: a hungry round feeds it the stance's hit (${hu.g.combat.enemies[0].hp})`);
    const bl = round({ cu, move: 'blast' }).mine[0], bls = round({ cu, move: 'blast', st: 'striking' }).mine[0];
    assert(bl > 0 && bls === Math.max(0, Math.round(bl * 1.5)), `F TG1: the Qi blast takes it (${bl} → ${bls}; R16)`);
    const dt = round({ cu: [4, 1], move: 'dart', foes: [{}, {}] }), dts = round({ cu: [4, 1], move: 'dart', foes: [{}, {}], st: 'striking' });
    assert(dt.mine.length === 2 && dts.mine.length === 2 && dts.mine.every((x, i) => x === Math.round(dt.mine[i] * 1.5)), `F TG1: darts at two foes: each (${dt.mine} → ${dts.mine})`);
    const fl = round({ cu, move: 'flail', foes: [{}, {}] }), fls = round({ cu, move: 'flail', foes: [{}, {}], st: 'rooted' });
    assert(fl.mine.length === 2 && fls.mine.every((x, i) => x === fl.mine[i] - 1), `F TG1: the flail's two: each (${fl.mine} → ${fls.mine})`);
    // Yuki's and the construct's hits: no stance
    const yk = (st) => { const g = act1(61); G.startCombat(g, { id: 'test_p64y', intro: 'In.', band: 'standard', enemies: [{ name: 'Brute', hp: 999, dc: 1, atk: 0, dmg: 0 }], win: 'stream', lose: 'stream', flee: 'stream' }); if (st) G.setStance(g, st); const ls = G.combatStep(g, 'guard').lines; const i = ls.findIndex((l) => /^Yuki/.test(l)); return ls[i + 1]; };
    assert(yk(null) === yk('striking') && /takes/.test(yk(null) || ''), `F TG1: Yuki's hit unchanged (${yk(null)}; R1)`);
    const ct = (st) => round({ cu: [7, 1], move: 'guard', st }).ls.find((l) => /^Your bone construct/.test(l));
    assert(ct(null) && ct(null) === ct('striking'), `F TG1: the construct's hit unchanged (${ct(null)})`);
    // the blows: Rooted's DR after the blow Insights, before the half-landing halving, once on the big blow
    const blow = (o = {}) => round({ move: 'blade', foes: [{ dc: 99, atk: 99, dmg: 9, ...(o.foe || {}) }], st: o.st, setup: o.setup, rounds: o.rounds || 1, gu: o.gu || [3, 1] });
    const b0 = blow(), b1 = blow({ st: 'rooted' });
    assert(b0.lost > 1 && b1.lost === Math.round((b0.lost - 1) * 10) / 10, `F TG1: a blow 1 less (${b0.lost} → ${b1.lost})`);
    const ins = (g) => { g.coil.known.push('lore1', 'bone_sung'); };
    const i0 = blow({ setup: ins }), i1 = blow({ setup: ins, st: 'rooted' });
    assert(i0.lost < b0.lost && i1.lost === Math.max(0, Math.round((i0.lost - 1) * 10) / 10), `F TG1: after the blow Insights (${i0.lost} → ${i1.lost}; R6)`);
    let half = null; for (let a = 1; a <= 60 && !half; a += 0.5) { const r = blow({ foe: { atk: a } }); if (r.ls.some((l) => /it only half lands/.test(l))) half = a; }
    const h0 = half ? blow({ foe: { atk: half } }) : null, h1 = half ? blow({ foe: { atk: half }, st: 'rooted' }) : null;
    assert(half && h0.lost === Math.floor(b0.lost / 2) && h1.lost === Math.floor((b0.lost - 1) / 2), `F TG1: a half-landing blow: Rooted's 1 before the halving (${h0?.lost} → ${h1?.lost} of ${b0.lost}; R5)`);
    const big = (st, shield = false) => round({ move: (r) => (r === 2 && shield ? 'qshield' : 'blade'), cu: shield ? [1, 1] : [3, 1], foes: [{ dc: 99, atk: 99, dmg: 9, hp: 999 }], st, rounds: 3, setup: (g) => { g.james.hp = 999; } });
    const bg0 = big(null).losses[2], bg1 = big('rooted').losses[2];
    assert(bg0 === b0.lost * 2 && bg1 === (b0.lost - 1) * 2, `F TG1: the big blow doubles once, Rooted's 1 before (${bg0} → ${bg1}; R15)`);
    const sh0 = big(null, true).losses[2], sh1 = big('rooted', true).losses[2];
    assert(sh0 > 0 && sh1 === Math.max(0, Math.round((sh0 / 2 - 1) * 10) / 10) * 2, `F TG1: with the Qi shield, soaked first (${sh0} → ${sh1})`);
    const br0 = blow({ rounds: 2, setup: (g) => { g.gear = { armour: 'felt' }; } }), br1 = blow({ rounds: 2, setup: (g) => { g.gear = { armour: 'felt' }; }, st: 'rooted' });
    const bf = br0.losses[1];
    assert(bf > 1 && br1.losses[1] === bf - 1 && br0.losses[0] === Math.floor(bf / 2) && br1.losses[0] === Math.floor((bf - 1) / 2), `F TG1: with the Brace: Rooted's 1 before it (${br0.losses} → ${br1.losses})`);
    // M1-a: the round's line shows the DR with the stance; the failed run's bite takes it too
    const dl = (st) => (blow({ st }).ls.find((l) => /\(DR [\d.]+\)/.test(l)) || '').match(/\(DR ([\d.]+)\)/)?.[1];
    assert(Number(dl('rooted')) === Number(dl(null)) + 1, `F M1-a: the line's DR with Rooted (${dl(null)} → ${dl('rooted')})`);
    const run = (st) => { const g = act1(62); G.startCombat(g, { id: 'test_p64r', intro: 'In.', band: 'standard', enemies: [{ name: 'Brute', hp: 999, dc: 1, atk: 999, dmg: 9 }], win: 'stream', lose: 'stream', flee: 'stream' }); g.combat.yukiOut = true; if (st) G.setStance(g, st); g.james.gu = { tier: 1, level: 1, xp: 0 }; const h = g.james.hp; G.combatFlee(g); return Math.round((h - g.james.hp) * 10) / 10; };
    const rn0 = run(null), rn1 = run('rooted');
    assert(rn0 > 1 && rn1 === Math.round((rn0 - 1) * 10) / 10, `F M1-a: the failed run's bite 1 less with Rooted (${rn0} → ${rn1})`);
    // TG2: a whole-game pass after a won clear: the prologue stays shut, Act 1 opens
    const w = act1(63); w.stats.clears = 1; endCoil(w, 'clear'); rewind(w, { to: 'game' });
    assert((w.coil.act || 0) === 0 && w.coil.known.includes('stances'), 'F TG2: a whole-game pass knows the stances');
    G.startCombat(w, foe()); assert(!G.stanceOpen(w) && !G.setStance(w, 'striking'), 'F TG2: and its prologue stays shut (R7)');
    // TG3: a flyer among walkers: Rooted
    const mx = act1(64); mx.james.realm = 1; G.startCombat(mx, { ...foe(), enemies: [{ name: 'Walker', hp: 9, dc: 1, atk: 1, dmg: 1 }, { name: 'Flyer', hp: 9, dc: 1, atk: 1, dmg: 1, flies: true }] });
    assert(G.airFights(mx) && smartStance(mx) === 'rooted', 'F TG3: a flyer among walkers: Rooted (R8)');
    // TG6: the flag alone (the Coil that found it) opens nothing
    const fg = act1(65, false); fg.flags.stances = true; G.startCombat(fg, foe());
    assert(!G.stanceOpen(fg) && !G.setStance(fg, 'rooted'), 'F TG6: the find\'s flag alone opens nothing (R17)');
    // TG8: the real Coil-end paths: Not yet takes the find back; a collapse and a lost tribute through endCoil give it
    const ny = game(66); goTo(ny, SCENES, 'stream'); endCoil(ny, 'choice', 'stream'); goTo(ny, SCENES, 'coil_end');
    const nyc = SCENES.coil_end.choices.findIndex((c) => c.text === 'Not yet.'); choose(ny, SCENES, nyc);
    assert(!ny.flags.stances && !ny.coil.stancesNew && !A.archiveView(ny).insights.some((x) => x.name === 'Old footing'), 'F TG8 + L1: Bite, then Not yet: the find taken back');
    const cl = game(67); endCoil(cl, 'collapse'); goTo(cl, SCENES, 'coil_end'); const clt = sceneView(cl, SCENES).text;
    assert(cl.flags.stances && clt.includes(REMEMBER.stances) && /The stances among them wait for Act 1's fights\./.test(clt) && !/(is|are) new this Coil/.test(clt), `F TG8 + L4: a collapse in the prologue: listed, waiting for Act 1, not "from the next Coil"`);
    choose(cl, SCENES, 0); assert(cl.coil.known.includes('stances'), 'F TG8: its bite keeps it');
    const v0 = A.archiveView(cl).insights.find((x) => x.name === 'Old footing'); assert(v0 && v0.wait && v0.held, 'F L4: the Archive row in the prologue: waits for Act 1 (no "from the next Coil")');
    const tb = game(68); endCoil(tb, 'tribute'); goTo(tb, SCENES, 'coil_end'); assert(tb.flags.stances, 'F TG8: a lost tribute\'s Coil end gives it');
    const a1 = act1(69, false); a1.coil.known = []; endCoil(a1, 'shen'); goTo(a1, SCENES, 'coil_end'); const a1t = sceneView(a1, SCENES).text;
    assert(a1.flags.stances && /One of these is new this Coil|of these are new this Coil/.test(a1t) && !/wait for Act 1/.test(a1t), 'F TG8: in Act 1 it counts from the next Coil, as any Insight');
    const nn = game(70); nn.coil.known = ['stances', 'roots']; endCoil(nn, 'beast'); goTo(nn, SCENES, 'coil_end');
    assert(/Nothing new this Coil: the way the moss smells\./.test(sceneView(nn, SCENES).text), 'F L3: nothing new: the moss line');
    // L7: only the three ids
    const j = act1(71); G.startCombat(j, foe()); assert(!G.setStance(j, 'toString') && !G.setStance(j, 'constructor'), 'F L7: a built-in name is not a stance');
    j.combat.stance = 'toString'; assert(G.stanceNow(j) === null && !G.combatStep(j, 'guard').lines.some((l) => /function/.test(l)), 'F L7: an edited save\'s junk stance does nothing and prints nothing');
}

// E: the texts (D1) and the UI
{
    const T = G.STANCE_TEXT;
    assert(T.name.rooted === 'Rooted' && T.name.flowing === 'Flowing' && T.name.striking === 'Striking', 'E: the names');
    assert(T.tag.rooted === 'You stand as if planted: harder to hurt, and worse at hurting back.' && T.tag.flowing === 'You keep moving: harder to hit, and harder to hit from.' && T.tag.striking === 'You lean into every blow and leave yourself open behind it.', 'E: the taglines (D1, CF1)');
    assert(T.take.rooted === 'Your feet find the ground and settle, as if they had stood here before.' && T.take.flowing === 'Your weight comes up onto your toes, and you are already somewhere else.' && T.take.striking === 'Your shoulders drop, your cover goes, and your hands remember the rest.', 'E: the take lines (D1)');
    assert(T.drop === 'You let the stance go and fight as you did before you had one.', 'E: the drop line (D1, CF2)');
    assert(JSON.stringify(G.STANCES) === '{"rooted":{"dr":1,"guard":1,"dmg":-1},"flowing":{"def":1,"atk":-1},"striking":{"mul":1.5,"def":-1}}', 'E: the numbers as measured');
    const e = FAQ.find((x) => x[0] === 'Stances'); const txt = e?.[1]?.() || '';
    assert(e && e[2] === 'stance' && /first rewind/.test(txt) && /from Act 1 on/.test(txt) && /<b>Rooted<\/b> gives armour \(DR\) \+1 and Guard \+1 more, but his hits deal 1 less/.test(txt) && /×1\.5/.test(txt) && /unless he changes or drops it/.test(txt) && /reach him/.test(txt), 'E: the FAQ entry (CF3, CF4), its numbers from the table');
    const i = FAQ.findIndex((x) => x[0] === 'Stances'); assert(FAQ[i - 1]?.[0] === 'Fights', 'E: under Fights');
    assert(!FAQ_TEST.stance(game()) && FAQ_TEST.stance(act1(50)), 'E: the FAQ shows once the stances are known');
    assert(FAQ_YUKI.Stances === 'Nobody taught him these. He was hit until they stayed, which is slower, and he calls it remembering.', 'E: Yuki\'s aside (D1)');
    const m = read('js/main.js');
    assert(/data-stance="\$\{id\}"/.test(m) && /b\.dataset\.stance\) \{ if \(setStance\(g, g\.combat\?\.stance === b\.dataset\.stance \? null : b\.dataset\.stance\)\)/.test(m), 'E: the stance row and its tap (a second tap drops)');
    assert(/STANCE_TEXT\.tag\[b\.dataset\.stance\]/.test(m) && /stanceTag\(/.test(m), 'E: the hold text: the tagline, then the numbers');
    // the P64 review's TG4: each place on its own
    assert(/: weaponMastery\(g, kk\) \+ stanceAtk\(g\)\)\)\); \/\/ v0\.11\.296/.test(m), 'E: the attack card\'s check with the stance');
    assert(/· \$\{stanceHit\(g, Math\.round\(\(d\[0\] \+ d\[1\]\) \/ 2\)\)\} dmg/.test(m), 'E: the attack card\'s damage with the stance');
    assert(/\$\{a\.guard \? `\$\{showChecks \? 'GU ' : ''\}defence \+\$\{n1\(guardBonus\(g\) \+ stanceDef\(g, true\)\)\} this round/.test(m), 'E: the Guard card\'s defence with the stance');
    assert(/'Guarding'\}: defence \+\$\{n1\(guardBonus\(g\) \+ stanceDef\(g, true\)\)\} this round\./.test(m), 'E: the Guard hold text\'s defence with the stance (R9)');
    assert(/\$\{n1\(stanceHit\(g, d\[0\]\)\)\}–\$\{n1\(stanceHit\(g, d\[1\]\)\)\} damage\./.test(m), 'E: the attack hold text\'s damage range with the stance (M2)');
    assert(/b\.dataset\.act \|\| b\.dataset\.stance \|\| b\.dataset\.flee/.test(m), 'E: the stance taps inside the double-tap guard (L8)');
    assert(/const mem0 = memKeys\(g\);[\s\S]{0,400}endCoil\(g, tabWhy\(g\), g\.scene\);[\s\S]{0,400}noteMemory\(g, mem0,/.test(m), 'E: the tab\'s Bite keeps a memory (L2)');
    assert(/x\.held \|\| x\.wait \? '' :/.test(m), 'E: the Archive row in the prologue: no "from the next Coil" (L4)');
    assert(/\.cards\.stances \{ display: grid; grid-template-columns: repeat\(3, 1fr\)/.test(read('css/style.css')), 'E: three in a row');
    const wn = (NOTES.find(([v]) => v === '0.11.296') || [])[1] || '';
    assert(/Rooted \(DR \+1, Guard \+1, his hits 1 less\)/.test(wn) && /Flowing \(defence \+1, his attacks 1 harder\)/.test(wn) && /Striking \(his hits ×1\.5, defence −1\)/.test(wn) && /Tap it again to drop it/.test(wn) && /from Act 1 on/.test(wn), 'E: What\'s new, its numbers (the P64 review\'s TG5)');
    assert(/Old footing gives the stances, from Act 1/.test(FAQ.find((x) => x[0] === 'What carries over')[1]()) && /A foe's stance before its worst blow is a warning, not one of these\./.test(txt), 'E: the FAQ\'s carry-over line and the two stances (L5, L6-f; TG11)');
}

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
