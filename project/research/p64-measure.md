# P64 measure: G5's ninth push, the fight ideas: the stances (v0.11.295 → v0.11.296)

## Before the options (2026-11-29 ~14:30–15:50, v0.11.295, scratch copy /tmp/p64)

Env switches in a scratch copy of `js/core/game.js` (set at `startCombat` when `coil.n >= P64_FROM` (2) and, with `P64_ACT1`, `coil.act === 1`;
not in a spar or a brawl): `P64_ST` (strike | root | flow | auto: heavy → Striking else Rooted | auto2: and Striking from the air at foes
that can't fly), `P64_SDM` (Striking's ×), `P64_CB` (clean | barbed, on darts, blade, needle, spear and flail: clean Qi ×`P64_CQ` 0.75 and
`P64_CATK` to hit; barbed Qi ×1.25 and a landed hit bleeds max(`P64_BMIN`, round(`P64_BF` × the hit)) for `P64_BR` rounds). The fight lab
(`tools/fightlab.mjs --games 300`, 6,227 states) with tactics sS / sR / sF / sA (smart + a stance held all fight) and sC / sC2 / sC3 / sB /
sB2 / sB3 (clean / barbed variants), every one on the same states. The models: `node tests/models.test.mjs --model M --games 200 --off 0
--workers 1` (the long calendar). Base: Careful 3.90, the Sociable 3.94; prologue 2.85; tribute C2 won 15%; the rot-ape 48.9% / 47.7%.

**The fight lab (win % on the same 6,227 states; median HP left on a win):** none 79.0% (85); Striking 81.0% (82); Rooted 81.5% (87);
Flowing 77.6% (90); the best per fight 86.0% (83.9% without Striking); auto (heavy → Striking, else Rooted) 85.3%. Rooted beats Striking in
1,971 states, Striking beats Rooted in 548; Flowing beats Striking in 1,718, Striking Flowing in 556. By fight (none / Striking / Rooted /
Flowing): mire 78 / 73 / 94 / 80; jackals 45 / 48 / 60 / 38; boar 46 / 63 / 37 / 46; collectors 66 / 72 / 38 / 68; gao 94 / 91 / 100 / 99.
Clean (−25% Qi only) 78.9% (better than barbed in 0 states); clean +0.5 to hit 80.7%; clean +1 83.3%; barbed (2 rounds, 25%, min 1) 84.6%
(beats clean +1 in 153 states, loses 66); barbed flat 1 for 1 round 82.5% (clean +1 better in 139, barbed in 90).

| Variant (models, 200 games) | Careful T3 | Sociable T3 | prologue | tribute C2 won | Careful Act 1 C3 dead | rot-ape (Careful) |
|---|---|---|---|---|---|---|
| base | 3.90 | 3.94 | 2.85 | 15% | 89.5% | 48.9% |
| auto, both acts | 3.65 | 3.81 | 2.29 | 71.5% | 56% | — |
| auto2, both acts (ST-2) | 3.50 | 3.73 | 2.29 | 71.5% | 50.5% | 45% |
| auto2, Act 1 only (ST-a1) | 3.71 | 3.94 | 2.85 | 15% | 70.5% | 53.9% |
| auto, Act 1 only | 4.11 | 4.12 | 2.85 | 15% | 90% | 44.3% |
| Striking ×1.25, auto, both | 4.12 | 4.12 | 2.86 | 15.5% | 89.8% | 44.2% |
| clean +1, both | 3.81 | 3.81 | 2.81 | 19.5% | 80.5% | 50% |
| clean +1, Act 1 only | 3.85 | 3.85 | 2.85 | 15% | 85% | 50% |
| barbed 1 round, both | 3.48 | 3.64 | 2.27 | 73.5% | 47.5% | 45.2% |
| barbed 1 round, Act 1 only | 3.73 | 3.94 | 2.85 | 15% | 72.5% | 53.3% |
| auto2 + clean +1, Act 1 | 3.01 | 3.06 | 2.85 | 15% | 1% | 86.2% |
| auto2 + barbed 1 round, Act 1 | 3.67 | 3.94 | 2.85 | 15% | 66.5% | 55.1% |

The Sociable's Act 1 is the same game to the card with ST-a1 and with barbed in Act 1 (0 Coils moved).

## The stop (SA-C, 2026-11-29 16:14)

The Coil count carries over from the prologue into Act 1 (one count per save, v0.11.26), and both bots lose the tribute on Coil 1, so
"`coil.n >= 2` in Act 1" was really "from Act 1's first fight". Measured on the build itself (200 games): SA-a (the Insight at the first Act 1
Coil end) 3.90 / 3.94, the same games to the card; SA-b (known from Act 1's start, a copy /tmp/p64b) 3.71 / 3.94, Careful Act 1 C3 dead
89.5 → 70.5%, the rot-ape 48.9 → 53.9%, the prologue and tribute unchanged. SA-c (the first rewind, usable from Act 1) is SA-b for both
bots. `claude/p64-start-options.md`.

## The drafts (D1)

Fable's one run (14 texts); `node tools/packet.mjs --check`: 6 notes as written (pair 3, run 1, time 2), 2 after Claude's CF1–CF3 (time:
"already" in a round, "first" in the FAQ: both hold); CF4 (the FAQ's first sentence for SA-C) 1 note (time, "first"). CN-Y's line 0 notes.
`claude/p64-drafts-options.md`.

## The review (Opus, cold; `p64-review.md`)

0 High, 3 Medium, 9 Low and a reminder, 11 test gaps; the reviewer's 17 faults: 13 missed before the test gaps were closed, all caught
after (R12 and R14 re-planted on the changed lines as R12b, R14b); Claude's 9 + 2: all caught. `claude/p64-review-options.md`.
(The options doc said 94.5% for Careful's base Act 1 C3 dead: that was the Sociable's; Careful's is 89.5%.)
