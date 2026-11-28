# P59 planted faults (tools/mutate.mjs), v0.11.291

Claude's F1–F14 and the review's R1–R11 against `node tests/crafting.test.mjs`, after the review fixes (RV-A). F2 and R9 can't change anything (the blast never reaches the bonus; the jade clinic card can't be failed: GU T1 L1 checks 2.5 against its DC 2); R1 caught after G's added check.

| Fault | File | What it breaks | Result | Detail |
|---|---|---|---|---|
| R1 | js/story/crafting.js | a craft that makes nothing (materials gone by the end of a week's work) still prints the made line (H1's path) | missed |  |
| R2 | js/story/ashfall.js | a failed prologue drill teaches the charm (test C's 'a failed drill teaches nothing' is !flag \|\| text, so it passes) | caught | 96 passed, 1 failed |
| R3 | js/story/coil_scenes.js | the Coil screen's recipe sentence says WH-a (same Coil); only coilReport is tested, not the rendered line | caught |   FAIL  G: TG4: the Coil screen says next Coil, and what James remembers |
| R4 | js/core/coil.js | an Act 1 Coil whose snapshot carries the prologue part's rc_ flags says 'A recipe learned this Coil' every Coil | caught | 96 passed, 1 failed |
| R5 | js/core/gearview.js | the Archive calls a recipe found this Coil 'can be made' (WH-n says next Coil) | caught |   FAIL  G: TG4: the Archive: found this Coil reads "from the next Coil" |
| R6 | js/story/crafting.js | the felt card below RL's 60 min (test D checks only felt <= 120) | caught | 96 passed, 1 failed |
| R7 | js/story/crafting.js | the charm costs no Qi (RL: a Convergence check, Qi); no Qi cost is pinned | caught | 96 passed, 1 failed |
| R8 | js/core/coil.js | Act 1's 'wake at the start of the whole game' keeps the pieces (GR: the rewind takes them); only the act rewind is tested | caught | 96 passed, 1 failed |
| R9 | js/story/ashfall.js | a failed clinic card (jade) teaches the felt; no clinic failure is tested | missed |  |
| R10 | js/story/act1_fallout.js | a failed Fallout drill teaches the charm; no fo_drill failure is tested | caught | 96 passed, 1 failed |
| R11 | js/story/crafting.js | the edge's Convergence check can't fail (DC 0); no DC is pinned | caught | 96 passed, 1 failed |
| F1 | js/core/gear.js | charm +4 | caught | 94 passed, 3 failed |
| F2 | js/core/gear.js | edge on the blast | missed |  |
| F3 | js/core/gear.js | WH-a: same Coil | caught | 96 passed, 1 failed |
| F4 | js/core/gear.js | no stand-in | caught | 94 passed, 2 failed |
| F5 | js/core/gear.js | dried first | caught | 96 passed, 1 failed |
| F6 | js/core/coil.js | recipes not kept | caught | 88 passed, 9 failed |
| F7 | js/story/crafting.js | found again each Coil | caught | 94 passed, 3 failed |
| F8 | js/story/ashfall.js | two finds on one result | caught | 95 passed, 2 failed |
| F9 | js/story/crafting.js | failure makes it | caught | 96 passed, 1 failed |
| F10 | js/core/archive.js | r: keys in memories | caught | 96 passed, 1 failed |
| F11 | js/story/crafting.js | empty Workshop shows | caught | 95 passed, 2 failed |
| F12 | js/core/game.js | felt does nothing | caught | 96 passed, 1 failed |
| F13 | js/story/act1_fallout.js | prologue text in Act 1 | caught | 96 passed, 1 failed |
| F14 | js/core/gearview.js | rows hidden until a piece | caught | 96 passed, 1 failed |

22 caught, 3 missed, 0 not applied (of 25).
