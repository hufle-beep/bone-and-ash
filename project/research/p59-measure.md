# P59 measure: G5's fifth push, bone-work crafting (v0.11.290 → v0.11.291)

## Before the options (2026-11-28 ~06:30–07:40, v0.11.290, scratch copies in /tmp)

The bots: `node tests/models.test.mjs --model M --games 300 --off 0` (the long calendar). Base: Careful T3 4.81, prologue mean Coil 3.44; Completionist T1 23%.

- **Items:** 26, 15 not food, 9 with no use (cores, fangs, bone-meal, feathers, spines, antler, wyrm scale, Ya's tooth, spirit grass).
- **Gathered a Coil** (addItem counted, 100 games): Completionist, prologue Coil 1: cores 5.3, fangs 3.5, bone-meal 1.0, rot-crow feathers 1.0, spines 1.2; Act 1 Coil 1: cores 4.0, ship shards 2.0, antler 3.5, wyrm scales 4.0. Careful: fangs 0, bone-meal 0, feathers 0, cores 0.2–2.3 a prologue Coil; jade bracket 55 (Coil 1's prologue), 163 (Coil 2).
- **A piece held all game from Coil 1** (Careful T3 / Careful prologue / Completionist T1): every bone weapon +1 4.68 / 3.44 / 21%; the blade alone +1 4.81 / 3.44 / 21% (the bots throw darts and the spear); DR +1 4.41 / 2.42 / 48%; +3 max HP 4.74 / 3.24 / 44%; all three 4.41 / 2.36 / 60%; all three from Coil 2: 4.40 / 2.36.
- **With the trophy costs** (a piece "made" while its materials are held): from the next Coil T1 23%, Careful T3 4.81 (it held a recipe's materials in 0 of 1,444 Coils); at once T1 38.7% (Completionist holds the edge's materials in 89% of Coil 1s, the armour's 49%, the charm's 29%).
- **The other ready area (P59-B, not picked):** the 4 Insights without a scene, from Coil 2 (upper bound, Careful T3): 2 blow + 2 sit 4.43; 2 sit + 2 skill XP 3.17; 4 skill XP 2.14. The FAQ: 23 entries, 24,126 characters. No Map tab; 11 arcs.

## In the build (the stop, ST)

As picked (P59-A + D1), 300 games: Careful T3 4.81, the Sociable 4.78, Completionist T1 23%: unchanged. Two causes: (1) at Ashfall Careful carries 45–52 dried bracket and no fresh (fresh spoils in 4 days; Smoke the catch dries it): the options had counted bracket gathered, not held; (2) the prologue's clinic opens only after the coughing house (a door), which Careful never takes: it found the felt at the Fallout's well, Coil 4–5. The stop's sub-items (Careful / Sociable T3; Careful's prologue):
- SB-d (dried counts for fresh) + FL-c (the clinic only): 4.74 / 4.76; 3.44.
- SB-d + FL-w1 (the Workshop's first good needles card, both finds on one result): 4.28 / 4.23; 2.38.
- **SB-d + FL-w2 (the next good needles card after the edge's): 4.46 / 4.38; 2.95 (picked, ST-A).**
- SB-d + FL-o (the clinic open without the door): 4.19 / 4.14; 2.86; Completionist T1 23%.

## As built (v0.11.291, 300 games each)

Careful T3 4.46, prologue 2.95; the Sociable 4.38, prologue 2.95; Completionist T1 23%, prologue 1.77; the Cultivator T1 32.3% (v0.11.290's full check: 34%). The bench line's check (B1): 0 notes. No save field but `g.gear` (absent until the first piece) and the `r:` keys in `coil.known`.

## The full check (after RV-A)

3,107 s; every step but sanity passed (the tasks step with a coverage visit for the Fallout's "Call it a day", DR-A: 0 of 35,683 offers in 100 games before this push, 0 of 35,020 after). Sanity: 130 compared, 0 drifted; the long calendar 233 compared, 8 drifted: Careful tribute C3 won 24.7% → 87.6% (lost 75.3% → 12.4%), Careful Act 1 C4 dead 84% → 45.5%, Careful (Yuki off) tribute C4 won 16.7% → 59.2% (lost 83.3% → 40.8%), the Sociable tribute C3 won 24.7% → 87.6% (lost 75.3% → 12.4%), Act 1 C4 dead 80.5% → 37.5%; 8 noted (the Rusher's tribute C3 won 2.2% → 51.1%, C4 14.3% → 82.2%; collectors fights +5 to +17); 0 invariants failed. T1 23.5% / 34% near, T2 0 / 0, T3 4.46 / 4.38. Baselines re-saved (`sanity --update --last`, DR-A).
