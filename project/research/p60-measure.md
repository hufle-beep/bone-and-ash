# P60 measure: G5's sixth push, the text area (v0.11.291 → v0.11.292)

## Before the options (2026-11-28 ~17:00–17:50, v0.11.291, scratch copy /tmp/p60)

`insightsHeld` given extra Insights of a kind from a Coil on (env `KM_EXTRA`, `KM_FROM`, `KM_AT`); `node tests/models.test.mjs --model M
--games 300 --off 0` (the long calendar). Base (v0.11.291 as built): Careful T3 4.46, the Sociable 4.38; Completionist T1 23%. Target
4.38 ± 0.75 (band 3.63–5.13).

| Kinds of the 4 | From | Careful T3 | Sociable T3 | Careful prologue |
|---|---|---|---|---|
| 2 blow + 2 sit (KM-bs) | Coil 2 (upper bound) | 3.87 | 3.76 | 2.33 |
| 2 blow + 2 sit (KM-bs) | Coil 4 | 4.45 | — | 2.95 |
| KM-bs as placed: Root memory a sit from Coil 2; 2 blow + 1 sit from Coil 4 | | **4.45** | **4.37** | 2.95 |
| 2 sit + 2 fed (KM-sf) | Coil 2 | 4.40 | 4.31 | 2.91 |
| 4 fed (KM-ff) | Coil 2 | 4.41 | 4.30 | 2.90 |
| 4 sit (KM-ss) | Coil 2 | 3.53 | — | 2.84 |

The fed Insights add little: 3 fed are −45%, the cap −50% with the marks (any one mark fills it). T1 unchanged (Coil 1 holds none).
The FAQ: 24 entries, 27,940 characters of text. The Journal: 11 arcs (the prologue's 4, Act 1's 7).

## The drafts (D1)

Fable's three runs (the Insights, the asides, the boxes); `node tools/packet.mjs --check`: tics 0; five-word runs shared with a scene
2 (the Insights) and 8 (the boxes), reworded by Claude (CT); the alternates 7. The host scenes in the bot run (100 games): `meditate1`
87, `rr_end`, `dw_after`, `ah_ridge_end` 100. LG-f: boxes 9, 10, 11 wait for the ship found, the log heard, an Act 1 ending.

## In the build

The archive test's section R; Claude's planted faults F1–F11 (`p60-faults.json`): 10 of 11 caught, F6 (a box one mark early) missed,
then 11 of 11 with a check of each box against its own mark. `check.sh quick` passed (858 s).

## The review (Opus, cold; `p60-review.md`) and its fixes (under PG)

0 High, 3 Medium, 9 Low. M1 (Drowned rites' memory kept the walk line from Foundation) fixed as proposed (`INSIGHT_AT`, `noteMemory`'s
`scene`); M2 (boxes ahead of their arc's scenes) and M3 (the new lessons against the fight openings) by cuts to the new texts; L1–L3
cuts; L6 `insightBlow` capped at −90%; L8 comments. TG1–TG10 in the archive test's S (348 checks). Planted faults after the fixes:
Claude's F1–F14 14 of 14; the reviewer's R1–R7 7 of 7 (R2, R6 re-planted on the cut texts).

## As built (the full check, after the fixes; 2,108 s, every step passed)

Careful T3 4.35, the Sociable 4.30 (target 4.38 ± 0.75); Completionist T1 23.5%, the Cultivator 34% (near); T2 0 / 0. Sanity 130
compared, 0 drifted, 3 moved more than 5 (the Rusher's tribute C3 won 17.9% → 11%, lost 81.1% → 89%, C4 lost 50% → 55.4%); the long
calendar 237 compared, 0 drifted, 3 noted (Careful Act 1 C3 dead 100% → 89.9%; the Sitter's tribute C2 ±5.5); 0 invariants failed.
Baselines not re-saved.
