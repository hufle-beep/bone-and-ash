# P71 planted faults (v0.11.303)

The reviewer's 17 (`p71-faults-review.json`) after RV-A, on `node tests/archive.test.mjs`; then the 5 not applied and the fixes planted again (`p71-faults-new.json`, C1–C13): first run 9 caught, 4 missed (C1, C2, C10, C12), four tests added (TG2's truth with its Qi and its ranking, the rewind with coil.tried set, L5's label), second run 13 of 13. R7 (plainFight keeps the hook) is guarded by tasks.test TX1, as the reviewer noted.

## The reviewer's 17 after RV-A

| Fault | File | What it breaks | Result | Detail |
|---|---|---|---|---|
| R1 | js/story/coil_texts.js | short endings one Coil late (the test reads the constant) | caught | 414 passed, 13 failed |
| R2 | js/story/coil_texts.js | lesson 11 (Shen Qiu's truth) shows in the prologue (the test reads the constant) | caught | 425 passed, 2 failed |
| R3 | js/story/coil_scenes.js | D1 dropped: lessons 9-11 in the prologue | caught | 423 passed, 4 failed |
| R4 | js/story/coil_scenes.js | the great root-kin speaks aloud | caught | 426 passed, 1 failed |
| R5 | js/core/coil.js | the rewind keeps a stale coil.lost | caught | 426 passed, 1 failed |
| R6 | js/story/coil_scenes.js | the hook never writes coil.lost | caught | 424 passed, 3 failed |
| R7 | js/core/game.js | dry runs (plainFight) keep the Coil's lose hook: a threat preview writes coil.lost and ends the Coil on the copy | missed |  |
| R8 | js/story/coil_scenes.js | the truth's Qi part never shows | not applied | find not in the file |
| R9 | js/story/coil_scenes.js | the duel's nearness inverted (HP left, not taken) | caught | 426 passed, 1 failed |
| R10 | js/story/coil_scenes.js | a downed foe reads 0 of N HP | caught | 426 passed, 1 failed |
| R11 | js/story/coil_scenes.js | the cores capped at 1 of 2 | not applied | find not in the file |
| R12 | js/story/coil_scenes.js | Short of shows the raw DC, not the no-dice DC the check uses | caught | 426 passed, 1 failed |
| R13 | js/story/coil_scenes.js | Short of drops the check's bonus (grove, palisade...) | caught |   FAIL  U TG2: the parley's and the truth's numbers are the real checks' (GU 0.5/7 = GU 3.5/7; Convergence Use 0.5/6) |
| R14 | js/story/coil_scenes.js | the farthest way, not the nearest | caught | 424 passed, 3 failed |
| R15 | js/story/coil_scenes.js | short from the fifth screen | not applied | find not in the file |
| R16 | js/story/coil_scenes.js | the truth ranked without its Qi | not applied | find not in the file |
| R17 | js/story/coil_scenes.js | the parley never offered as a way | not applied | find not in the file |

11 caught, 1 missed, 5 not applied (of 17).

## C1–C13 (second run)

| Fault | File | What it breaks | Result | Detail |
|---|---|---|---|---|
| C1 | js/story/coil_scenes.js | R8 again: the truth's Qi part never shows | caught | 429 passed, 1 failed |
| C2 | js/story/coil_scenes.js | R16 again: the truth ranked without its Qi | caught | 428 passed, 2 failed |
| C3 | js/story/coil_scenes.js | R17 again: the parley never offered | caught | 427 passed, 3 failed |
| C4 | js/story/coil_scenes.js | R15 again: short from the fifth screen | caught | 418 passed, 12 failed |
| C5 | js/story/coil_scenes.js | M2-d undone: the cores back | caught | 426 passed, 4 failed |
| C6 | js/story/coil_scenes.js | L3-h undone: short by count alone | caught | 423 passed, 7 failed |
| C7 | js/story/coil_scenes.js | M1-r undone: the kept numbers ignored | caught | 427 passed, 3 failed |
| C8 | js/story/coil_scenes.js | M1-r: the screens never keep their numbers | caught | 428 passed, 2 failed |
| C9 | js/story/coil_scenes.js | L1 undone: Short of when it would have passed | caught | 429 passed, 1 failed |
| C10 | js/core/coil.js | the rewind keeps coil.tried | caught | 429 passed, 1 failed |
| C11 | js/story/coil_scenes.js | the duel by Shen Qiu's HP alone | caught | 429 passed, 1 failed |
| C12 | js/story/coil_scenes.js | L5 undone: the raw skill name | caught | 429 passed, 1 failed |
| C13 | js/story/coil_texts.js | M3 undone | caught | 428 passed, 2 failed |

13 caught, 0 missed, 0 not applied (of 13).
