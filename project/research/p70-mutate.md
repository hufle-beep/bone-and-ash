# P70 planted faults (v0.11.302)

The reviewer's 16 (`p70-faults-review.json`) after RV-A, on `node tests/archive.test.mjs`; then the 8 whose lines RV-A changed planted again on the new lines (`p70-faults-new.json`, C1–C8). The reviewer's 3 lint faults: 3 of 3 caught on its E1 stand-in (review, Test gaps).

## The reviewer's 16 after RV-A

| Fault | File | What it breaks | Result | Detail |
|---|---|---|---|---|
| F1 | js/story/lore_texts.js | clearing: the old finding back | caught | 359 passed, 2 failed |
| F2 | js/story/lore_texts.js | wilds: a later find (the bone field) not in NOT | caught |   FAIL  TG1: the 11 boxes as drafted and picked, word for word (wilds) |
| F3 | js/story/lore_texts.js | fallout: the next screen (fo_envoy) leaked | not applied | find not in the file |
| F4 | js/story/lore_texts.js | root_road: the hand-on-root find leaked | caught | 360 passed, 1 failed |
| F5 | js/story/lore_texts.js | root_road: a later finding (the killing) | not applied | find not in the file |
| F6 | js/story/lore_texts.js | fallout: old opening back | not applied | find not in the file |
| F7 | js/story/act1_blackroot.js | ah_ridge_end: swap undone | caught |   FAIL  S TG8 + M3 + L2: Cinder lore whole; no feet planted, Ya's mother once on the screen |
| F8 | js/story/act1_blackroot.js | hill rule tag | caught | 360 passed, 1 failed |
| F9 | js/story/act1_blackroot.js | meat tag | caught |   FAIL  S TG8 + M3 + L2: Cinder lore whole; no feet planted, Ya's mother once on the screen |
| F10 | js/story/stomp_act1.js | ape old line | caught | 360 passed, 1 failed |
| F11 | js/story/stomp_act1.js | wyrm old line | not applied | find not in the file |
| F12 | js/story/stomp_act1.js | wyrm: another braced stance | not applied | find not in the file |
| F3b | js/story/lore_texts.js | fallout: the next screen (fo_envoy) leaked, same length | not applied | find not in the file |
| F4b | js/story/lore_texts.js | root_road: the hand-on-root find leaked, same length | caught | 360 passed, 1 failed |
| F5b | js/story/lore_texts.js | root_road: a later finding, same length | not applied | find not in the file |
| F13 | js/story/lore_texts.js | fallout: another route as the only one (no test on route-neutrality) | not applied | find not in the file |

8 caught, 0 missed, 8 not applied (of 16).

## C1–C8, on the new lines

| Fault | File | What it breaks | Result | Detail |
|---|---|---|---|---|
| C1 | js/story/lore_texts.js | F3 again: fallout, the next screen (fo_envoy) leaked | caught | 353 passed, 8 failed |
| C2 | js/story/lore_texts.js | F5 again: root_road, a later finding | caught | 360 passed, 1 failed |
| C3 | js/story/lore_texts.js | F6 again: the old opening back | caught | 358 passed, 3 failed |
| C4 | js/story/stomp_act1.js | F11 again: the wyrm's old line | caught | 360 passed, 1 failed |
| C5 | js/story/stomp_act1.js | F12 again: another braced stance | caught | 360 passed, 1 failed |
| C6 | js/story/lore_texts.js | F3b again: same length | caught | 353 passed, 8 failed |
| C7 | js/story/lore_texts.js | F5b again: same length | caught | 360 passed, 1 failed |
| C8 | js/story/lore_texts.js | F13 again: one route's morning as the only one | caught | 353 passed, 8 failed |

8 caught, 0 missed, 0 not applied (of 8).
