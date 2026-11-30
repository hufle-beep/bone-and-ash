# P66 measure: cores for bribes and the tribute (2026-11-30, from v0.11.297)

Scratch copy (/tmp/p66): a counter on scene entry (`go()` in js/core/story.js) recorded the cores held at herb_girl, arson_start, tribute, collectors_won/lost/sent, bluff_win, tribute_paid, rt_elder, rt_parley, rt_accord. Variants added choices first, so the bots took them every time they showed (the worst case). `tests/models.test.mjs --games N --off 0 --workers 1`, same seeds base vs variant.

## Cores held (40 games a bot)

| at | Careful | Completionist | Rusher |
|---|---|---|---|
| herb_girl (Gao Feng's slope), ≥1 / ≥2 | 3% / 0% | 93% / 41% | 96% / 28% |
| tribute (start), mean; ≥1 / ≥3 / ≥5 | 0.15; 15% / 0% / 0% | 4.77; 100% / 93% / 58% | 1.04; 76% / 1% / 0% |
| rt_elder (Shen Qiu), mean | 3.79 | 10.21 | 6.67 |

arson_start (night 5, Pock-Face): 0 entries in 120 games.

## Variants (100 games, paired)

| variant | Careful Act 1 mean Coil | Completionist whole game on Coil 1 | Rusher prologue cleared | uses |
|---|---|---|---|---|
| base | 3.64 | 22% (mean Coil 1.78) | 92% (lost tributes 97) | — |
| TW (after the won fight, 2 cores) | 3.62 (with GB, 6 GB uses) | 22% (1.78) | — | Careful 84 of 102 won tributes |
| GB (Gao's face-money, 1 core) | — | 19% | 86% (lost tributes 122) | Completionist ~49, Rusher ~97 |
| TB-3 (pay before the fight, skip it) | (never holds 3) | 83% | — | Completionist 100 |
| TB-5 | — | 69% | — | — |

Cores at Shen Qiu with TW taken every time: Careful 3.75 → 2.30, Completionist 10.25 → 8.26. Every parley reached ended in the accord (Careful 95 of 95, Completionist 43 of 43).

Owner pick P66-A: TW + CT-d (built), PF closed, AP parked with Act 2, GB closed; then D1 + NX-l + AR-k + WK-a.
