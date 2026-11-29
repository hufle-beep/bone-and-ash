| Fault | File | What it breaks | Result | Detail |
|---|---|---|---|---|
| F1 | js/core/gear.js | CL: a piece can be made again over the same grade | caught | 141 passed, 3 failed |
| F2 | js/core/gear.js | makeGear: a lower grade replaces a higher | caught |   FAIL  H: CL: the Archive: the felt "a better piece is held", the coat made |
| F3 | js/core/gear.js | the edge no longer on darts | caught | 142 passed, 2 failed |
| F4 | js/core/archive.js | Archive: the better state inverted | caught |   FAIL  H: CL: the Archive: the felt "a better piece is held", the coat made |
| F5 | js/story/crafting.js | the Scout's haul every time (not once a Coil) | caught | 143 passed, 1 failed |
| F6 | js/story/crafting.js | the Return's cards past 19:00 | caught | 143 passed, 1 failed |
| F7 | js/story/crafting.js | the Practice cards inserted before Enough (indices moved) | caught | 143 passed, 1 failed |
| F8 | js/story/act1_heart.js | no find on the seed's last-chance shard | caught | 143 passed, 1 failed |
| F9 | js/core/tasks.js | deadMenuHub reverted: a save in bl_train goes to rr_hub from every region | caught | 1803031 passed, 2 failed |
| F10 | js/core/coil.js | the Coil screen says the Workshop for an Act 1 recipe | caught |   FAIL  H: the Coil screen: an Act 1 recipe is made at a bench |
| F11 | js/story/crafting_texts.js | Fable's D1 text cut (a done line) | missed |  |
| F12 | js/story/crafting_texts.js | SCOUT_SHED changed (the test compares it with itself) | missed |  |
| F13 | js/core/coil.js | the Scout's flag kept across rewinds (once a game) | caught | 142 passed, 2 failed |

11 caught, 2 missed, 0 not applied (of 13).
