# P67 planted faults (tools/mutate.mjs, --cmd "node tests/knows.test.mjs")

The reviewer's 18 (p67-faults-review.json) after the RV-A fixes and TG1–TG8:

| Fault | File | What it breaks | Result | Detail |
|---|---|---|---|---|
| R1 | js/core/knows.js | a hub missing (village) | caught | 72 passed, 1 failed |
| R2 | js/core/knows.js | the ship's two other hubs missing | caught | 72 passed, 1 failed |
| R3 | js/core/knows.js | heard/known switched | caught | 68 passed, 5 failed |
| R4 | js/core/knows.js | this Coil shown, not the first | not applied | find not in the file |
| R5 | js/core/knows.js | labels swapped | caught | 72 passed, 1 failed |
| R6 | js/core/knows.js | a branch in the wrong fork (eve gets collectors_lost) | caught | 69 passed, 4 failed |
| R6b | js/core/knows.js | (paired with R6: done as one in R7) | not applied | find not in the file |
| R8 | js/core/knows.js | roads fold open state read from knows | caught | 71 passed, 2 failed |
| R9 | js/core/knows.js | ? shown on a known place | caught | 72 passed, 1 failed |
| R10 | js/core/knows.js | fork name unescaped | caught |   FAIL  G TG5: fork names, the note and the Coil through the page's escape |
| R11 | js/core/knows.js | untaken road not dimmed | caught |   FAIL  G TG5: a road not taken "?" and dimmed; a road taken capitalised with its Coil |
| R12 | js/main.js | a detached fold's toggle counted | caught | 72 passed, 1 failed |
| R13 | sw.js | knows.js not cached | caught | 72 passed, 1 failed |
| R14 | js/core/knows.js | roads hidden without a place | caught | 69 passed, 4 failed |
| R15 | js/core/knows.js | 0 (before the record) read as unread | not applied | find not in the file |
| R16 | css/style.css | the fold loses its marker | caught | 72 passed, 1 failed |
| M1 | js/core/knows.js | collectors_lost moved from the tribute to the eve | not applied | find not in the file |
| M2 | js/core/knows.js | ya_talk moved to the farewell | not applied | find not in the file |
13 caught, 0 missed, 5 not applied (of 18).

The five not applied (their lines changed with RV-A), planted again on the new code (p67-faults-new.json):

| Fault | File | What it breaks | Result | Detail |
|---|---|---|---|---|
| R4n | js/core/knows.js | this Coil shown, not the first (on the new code) | caught | 66 passed, 7 failed |
| R15n | js/core/knows.js | 0 (read before the record) read as unread (on the new code) | caught |   FAIL  G L4: a road with no Coil known: no Coil drawn |
| M1n | js/core/knows.js | collectors_lost dropped from the tribute | caught | 67 passed, 6 failed |
| M2n | js/core/knows.js | the old bluff shown to every save | caught | 70 passed, 3 failed |
| L4n | js/core/knows.js | an unknown Coil drawn as Coil 1 | caught | 72 passed, 1 failed |
5 caught, 0 missed, 0 not applied (of 5).

Before the fixes (the reviewer's run): 9 caught, 9 missed.
