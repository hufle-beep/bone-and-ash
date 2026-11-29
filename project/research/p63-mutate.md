| Fault | File | What it breaks | Result | Detail |
|---|---|---|---|---|
| F1 | js/core/gear.js | the heal at 30% | caught |   FAIL  I: the FAQ: Brace, the salve, the trade, the heal |
| F2 | js/core/forms.js | the salve more than once a fight | caught | 208 passed, 1 failed |
| F3 | js/core/forms.js | the salve in a spar | caught | 208 passed, 1 failed |
| F4 | js/core/game.js | the salve not spent | caught | 208 passed, 1 failed |
| F5 | js/core/game.js | only the first blow of a braced round halved | missed |  |
| F6 | js/core/game.js | a 3-round wait | caught | 207 passed, 2 failed |
| F7 | js/story/crafting.js | both finds on the first good drill | caught | 207 passed, 2 failed |
| F8 | js/story/crafting.js | the trade in the Coil of the find | missed |  |
| F9 | js/core/gear.js | the salve card past two held | caught | 208 passed, 1 failed |
| F10 | tests/lib/smartfight.mjs | the bots at 50% | caught | 208 passed, 1 failed |
| F11 | js/story/act1_heart.js | L3r undone | caught | 207 passed, 2 failed |
| F12 | js/story/crafting.js | no trade in the Fallout | caught | 208 passed, 1 failed |
| F13 | js/core/game.js | the Brace silent | caught | 205 passed, 4 failed |

11 caught, 2 missed, 0 not applied (of 13).

After the two test gaps were closed (crafting test I: the trade not in the Coil of the find; two foes in a braced round): F5 and F8 rerun: 2 caught of 2. Total 13 of 13.

## The cold reviewer's faults (`project/research/p63-faults-review.json` (copied from `/tmp/p63rev/faults.json`)), rerun after RV-A and its test gaps

| Fault | File | What it breaks | Result | Detail |
|---|---|---|---|---|
| R1 | js/core/gear.js | the salve card shown at 2 held | caught | 241 passed, 1 failed |
| R2 | js/story/crafting.js | the trade with no hold cap | caught | 241 passed, 1 failed |
| R3 | js/story/crafting.js | the trade in the Coil of the find | caught | 241 passed, 1 failed |
| R4 | js/story/crafting.js | charm and salve found on one screen | caught | 240 passed, 2 failed |
| R5 | js/core/game.js | the salve heals past max HP | caught | 241 passed, 1 failed |
| R6 | js/core/game.js | the salve round does not give ground (no guard) | caught | 241 passed, 1 failed |
| R7 | js/core/game.js | the Brace spent on a blow that lands nothing | caught | 241 passed, 1 failed |
| R8 | js/core/forms.js | the salve open in Bao's unarmed brawl | missed |  |
| R9 | js/core/game.js | the Brace after the big blow's doubling (pick: before) | not applied | find not in the file |
| R10 | js/core/game.js | a weapon piece braces too | missed |  |
| R11 | js/core/game.js | the heal floored, not rounded | missed |  |
| R12 | js/story/crafting.js | (a fix, not a fault: the trade refuses with no core; should pass) | not applied | find not in the file |
| R13 | js/story/crafting.js | (a fix candidate for H2: the trade paid at its start; should pass) | missed |  |
| R14 | js/core/game.js | the salve action without guard (UI tag, fightAction's guardish, the lunge cover) | caught | 241 passed, 1 failed |
| R15 | tests/lib/smartfight.mjs | (neutral: bots skip in styled fights; should pass) | missed |  |
| R16 | js/story/crafting.js | (a fix candidate for H1 is elsewhere; this is inert: CRAFT's numbers pinned by JSON) | caught | 241 passed, 1 failed |

After TG6 (below max HP), TG7 (a weapon or a charm never braces) and TG8 (at 24 max HP): R8, R10, R11 rerun: 3 caught of 3. R9 no longer applies to the code (its find text moved); its fault is caught by J TG7's braced big blow. R12, R13, R15 are fixes or neutral, as the reviewer said.
