# P65 measure: G5's last areas (2026-11-29 ~18:50–19:05, from v0.11.296, 5e69c6c)

Reading and simulating only: a scratch copy in /tmp/p65 with counters in `tests/models.test.mjs` (the Eat and Rest card taps, rests below 60% HP, the idle "Rest an hour", the salve's uses in `smartAction`, Gao Feng's and the tribute's state when the tribute is reached, the beast cores held then) and in `js/story/common.js` `eatBest` (the food eaten, dry runs and forecasts counted). The bots: `--games 40 --off 0 --workers 1` (the long calendar); the kept pass `--kept --games 20`.

## The threads' standing rules (#47)

| | Careful, first pass | the Sociable, first pass | Careful, kept pass | the Sociable, kept pass |
|---|---|---|---|---|
| taps a game | 898 | 1,151 | 2,585 | 2,270 |
| Eat card taps | 4.7 | 6.2 | 0.8 | 1.0 |
| rests below 60% HP | 0.5 | 0.5 | 0.0 | — |
| "Rest an hour" when idle (not HP) | 0 | — | 87.3 | 71.2 (all rests) |
| the plan's `hungry` stops (no food) | 2 | 2 | 0 | 0 |
| the plan's `hurt` stops | 0 | 0 | 0 | 0 |
| thread runs a game | — | — | 45.9 | 51.6 |

The salve (the bots at 35% of max HP): 0.88 a game (Careful). The food the routine eats (Careful, 40 games, dry runs counted): glassback hare 14,322, smoked meat 6,884, fowl 324, honeycomb 218, dried bracket 134, jade bracket 72, river cress 65, venison 52: the brackets 0.9% of the meals. The day's meals are already the routine (v0.11.204, `tasks.js` `dayMeal`). Deaths: none in the kept pass; the bots already play the rules, so 0 change by construction. Closed as accepted (SR-x).

## The Sect's state when the tribute is reached (FR-d)

Gao Feng's flag | the tribute's ending, counts of tributes reached (a Coil each):

- Careful (114): humiliated|lost 40, none|lost 23, humiliated|fought 18, none|fought 16, broken|lost 11, broken|fought 5, broken|bluff 1. Gao humiliated 51%, untouched 34%, broken 15%; lost 65%, fought 34%, bluff 1%, the hairpin 0%.
- The Sociable: the same (its dice are Careful's until a talk door).
- The Completionist (71): humiliated|lost 18, humiliated|fought 16, humiliated|bluff 10, none|lost 10, none|fought 4, broken|fought 4, broken|lost 3, broken|bluff 2, none|bluff 2, spared|bluff 1, spared|fought 1.
- The Rusher (77): humiliated|lost 19, none|lost 15, broken|fought 12, none|fought 12, humiliated|fought 10, broken|lost 7, broken|bluff 2.

Act 1's endings (of 40): Careful accord 38, revelation 2; the Sociable accord 34, revelation 6; the Completionist accord 16, victory 15, revelation 9; the Rusher (36) accord 16, revelation 11, victory 9. Taken: 0 in every model.

Beast cores held when the tribute's ending is recorded (the fought ending's +2 included): Careful 0.84, the Completionist 5.89, the Rusher 1.95 (for the open canon calls, cores for bribes and the tribute).

## Perk shapes (PS-r)

18 Insights (`archive.js` INSIGHTS), each set by a story line (a scene's flag, or `coil.js` endCoil for the stances): a foe's blow 6, Saturation a sit 6, Fed's drain 3, skill XP 2, a stance 1.
