# P68 planted faults (tools/mutate.mjs; cmd: the words, knows and faq tests)

## The reviewer's 18, on the code as reviewed

| Fault | File | What it breaks | Result | Detail |
|---|---|---|---|---|
| R1 | js/core/words.js | marks inside tags | caught | 53 passed, 1 failed |
| R2 | js/core/words.js | visit does not keep marks | caught | 53 passed, 1 failed |
| R3 | js/core/words.js | marks every match | caught | 51 passed, 3 failed |
| R4 | js/main.js | met words never stored on the phone | missed |  |
| R5 | js/main.js | met never kept: every word marked on every screen | missed |  |
| R6 | js/main.js | box never shown | missed |  |
| R7 | js/main.js | tap does nothing | missed |  |
| R8 | js/core/faq.js | Words gate never opens | caught | TypeError: Cannot read properties of undefined (reading 'a') |
| R9 | js/core/faq.js | w not written | caught | TypeError: Cannot read properties of undefined (reading 'face') |
| R10 | js/core/words.js | body face marked | caught | 53 passed, 1 failed |
| R11 | js/story/words_texts.js | D1 text changed (tribute) | missed |  |
| R12 | js/story/knows_texts.js | D1 text changed (stag heard) | missed |  |
| R13 | js/core/knows.js | stag entry offered from a scene that does not offer it | caught | 52 passed, 2 failed |
| R14 | js/core/words.js | Qi matched inside words | missed |  |
| R15 | js/core/words.js | box has no close button | caught | 53 passed, 1 failed |
| R16 | js/main.js | Enter also runs hotkeys (no stopPropagation) | missed |  |
| R17 | js/core/words.js | Words entry lists every word | caught | 49 passed, 5 failed |
| R18 | js/core/knows.js | deep zone shown only from the never-drawn door menu | caught | 52 passed, 2 failed |

10 caught, 8 missed, 0 not applied (of 18).

## The reviewer's 18 again, after RV-A

| Fault | File | What it breaks | Result | Detail |
|---|---|---|---|---|
| R1 | js/core/words.js | marks inside tags | caught | 76 passed, 1 failed |
| R2 | js/core/words.js | visit does not keep marks | caught | 76 passed, 1 failed |
| R3 | js/core/words.js | marks every match | not applied | find not in the file |
| R4 | js/main.js | met words never stored on the phone | not applied | find not in the file |
| R5 | js/main.js | met never kept: every word marked on every screen | caught | 76 passed, 1 failed |
| R6 | js/main.js | box never shown | caught | 76 passed, 1 failed |
| R7 | js/main.js | tap does nothing | caught | 76 passed, 1 failed |
| R8 | js/core/faq.js | Words gate never opens | caught | TypeError: Cannot read properties of undefined (reading 'a') |
| R9 | js/core/faq.js | w not written | caught | TypeError: Cannot read properties of undefined (reading 'face') |
| R10 | js/core/words.js | body face marked | not applied | find not in the file |
| R11 | js/story/words_texts.js | D1 text changed (tribute) | not applied | find not in the file |
| R12 | js/story/knows_texts.js | D1 text changed (stag heard) | missed |  |
| R13 | js/core/knows.js | stag entry offered from a scene that does not offer it | not applied | find not in the file |
| R14 | js/core/words.js | Qi matched inside words | missed |  |
| R15 | js/core/words.js | box has no close button | caught | 76 passed, 1 failed |
| R16 | js/main.js | Enter also runs hotkeys (no stopPropagation) | missed |  |
| R17 | js/core/words.js | Words entry lists every word | caught | 72 passed, 5 failed |
| R18 | js/core/knows.js | deep zone shown only from the never-drawn door menu | caught | 74 passed, 3 failed |

10 caught, 3 missed, 5 not applied (of 18).

## After RV-A: the changed lines planted again, and Claude's C1–C3 (/tmp/p68/faults2.json)

| Fault | File | What it breaks | Result | Detail |
|---|---|---|---|---|
| R3b | js/core/words.js | marks every match | caught | 75 passed, 3 failed |
| R4b | js/main.js | met not stored | caught | 77 passed, 1 failed |
| R10b | js/core/words.js | face marks any face | caught | 76 passed, 2 failed |
| R11b | js/story/words_texts.js | tribute line changed | caught | 76 passed, 2 failed |
| R12 | js/story/knows_texts.js | stag heard line changed | caught | 77 passed, 1 failed |
| R13b | js/core/knows.js | stag shown from the camp | caught | 75 passed, 3 failed |
| R14 | js/core/words.js | Qi without word boundaries | caught | 77 passed, 1 failed |
| C1 | js/main.js | every draw a new visit | caught | 77 passed, 1 failed |
| C2 | js/core/words.js | marks the dropped capital | caught | 77 passed, 1 failed |
| C3 | js/main.js | the box outlives its screen | caught | 77 passed, 1 failed |

10 caught, 0 missed, 0 not applied (of 10).
