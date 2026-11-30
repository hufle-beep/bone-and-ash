# P67 measure: G6, the knowledge pages (2026-11-30, from v0.11.298)

Scratch copy (/tmp/p67): a recorder on scene entry (`go()` in js/core/story.js: Coil, act, scene, minutes, `calBl`), dumped at exit. `tests/models.test.mjs --model M --games 100 --off 0 --workers 1`, four bots, 100 games each (full games from the start). The pages read `g.seen` (kept by every rewind since v0.11.35), so the logs give what each page would show at a game's end.

## Before the pick (the options)

| | Careful | Completionist | Rusher | Sociable |
|---|---|---|---|---|
| Coils a game | 4.66 | 2.78 | 7.47 | 4.95 |
| prologue rewound / Act 1 rewound | 100% / 76% | 78% / 0% | 100% / 72% | 100% / 100% |
| optional places and people never visited (of 41) | 21.0 | 7.5 | 18.1 | 19.7 |
| forks reached (of 13) / branches seen (of 50), the measured set | 11.0 / 17.8 | 11.0 / 17.8 | 10.4 / 17.6 | 11.0 / 19.0 |
| dated events lived (of 29) | 26.9 | 27.7 | 25.2 | 26.9 |
| a later Coil misses, of the events lived before | 0.55 | 0.12 | 1.40 | 0.50 |

Story day of the events (by the clock): Act 1's on their day every time (the Heart's three all on Day 16, the Ashen Hills' end on 15); the prologue's move with its counters (the Rusher's tribute on story day 5: 66, 6: 12, 7: 111; night 5's village night on days 2–6).

Footnote terms in the story files: Coil 244, face 220, Qi 209, tribute 167, Convergence 123, root-kin 68, Foundation 59, Crimson Lotus 53, meridian 49, Heaven 40, hammerspace 38, beast core 32, Saturation 27, tribulation 26, Hearth Tree 20, spirit grass 7.

## The build's stop: the route map's scope

Night 5's five choices go on to `village_morning`, Wren's log's four to `log_comfort`: no scene of their own; `g.picked` keeps a choice's position, no Coil. RF-s (scenes only), as first measured: 11 forks, 47 branches; forks reached Careful 9.98, Completionist 9.93, Rusher 9.40, Sociable 9.98; branches 14.3 / 14.2 / 14.5 / 15.1.

## As built (RF-s, D1; js/core/knows.js on the same logs)

The build moved Gao Feng's fork to `dawn` (the ridge is chosen there, before the slope), the Fallout's last night to `fo_last_night` (its branches Mei Lin, Ya, Yuki) and the Blackroot fire's branches to its own scenes (Ya, Mei Lin up late, the raft, the watch): 11 forks, 48 branches.

| at the game's end | Careful | Completionist | Rusher | Sociable |
|---|---|---|---|---|
| What James knows: known / heard of (of 41) | 20.0 / 18.0 | 33.5 / 7.5 | 22.9 / 14.3 | 21.3 / 16.7 |
| The roads taken: forks shown / roads taken / roads in the forks shown | 10.00 / 14.03 / 46.0 | 10.00 / 13.17 / 46.0 | 9.47 / 13.45 / 43.5 | 10.00 / 13.93 / 46.0 |

No balance effect: nothing the bots, fights or checks read.
