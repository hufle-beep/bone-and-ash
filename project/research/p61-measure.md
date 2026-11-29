# P61 measure: G5's seventh push, crafting's second part, the Act 1 tier (v0.11.292 → v0.11.293)

## Before the options (2026-11-28 ~21:05–21:55, v0.11.292, scratch copy /tmp/p61)

Env switches in a scratch copy: `P61=ub` (the three pieces held from Act 1's first Coil), `P61=pl` (as placed: a piece held from the
moment its materials are held in a Coil after the first gathering), `P61_W=1` (the Root Road's Scout gives 2 antler + 4 scales on
arrival, once a Coil), `P61_WG=1` (the same on a good "Learn it properly"), `P61_ONLY` (one slot), `P61_C` (composting a piece made that
Coil at a rewind: weapon and armour +1 at 2 points, the charm +1 HP a point, up to +3). `node tests/models.test.mjs --model M --games 200
--off 0 --workers 1` (the long calendar). Base (v0.11.292): Careful T3 4.35, the Sociable 4.29; Completionist T1 23%. Band 3.63–5.13.

What the base shows (Careful, 200 games): every lost Act 1 Coil is the rot-ape (281 of 281; it wins 41.8% of 479 fights). Act 1
rewinds holding a piece: the felt 247 of 281 (from the prologue's snapshot), the edge and the charm 0. Act 1 gathering: elk antler 0,
wyrm scale 1 (in 200 games), hull-shards 2 a Coil at the Heart (day ~81, after the rot-ape), cores 2.

| Variant | Careful T3 | Sociable T3 | rot-ape won | Careful Act 1 C4 dead |
|---|---|---|---|---|
| base | 4.35 | 4.29 | 41.8% | 48.4% |
| ub (all three from Act 1 Coil 1) | 3.77 | 3.96 | 55.1% | 0% |
| pl, materials from the fights only (MS-f) | 4.35 | — | 41.8% | 48.4% |
| pl + MS-w (Scout on arrival) | **4.00** | **4.06** | 48.8% | 11.7% |
| pl + MS-w, the edge alone | 4.00 | — | 48.8% | 11.7% |
| pl + MS-w, the coat alone | 4.34 | — | 41.8% | 48.6% |
| pl + MS-w on a good "Learn it properly" (as built) | **4.00** | **4.06** | 48.8% / 47.5% | 11.7% |
| CP-n (composting at a rewind) | 4.35 | — | 41.8% | 48.4% |

Completionist with pl + MS-w: T1 23% (unchanged: a recipe needs the Coil after its find). Composting: Careful held a piece made that Coil
at 31 of 676 rewinds (21 of 395 prologue, 10 of 281 Act 1), all the felt.

## The stop (SB-r, 2026-11-28 23:47)

The hull-shards come at the Heart, after the region hubs, and a rewind takes them: with WB-t alone the charm could not be made in Act 1.
SB-r adds the same three cards on the Return's last day (`rt_ashfall`, under 19:00). T3 the same (the measurement made each piece where
its materials were held; the charm adds 0 for Careful).

## The drafts (D1)

Fable's one run (22 texts); `node tools/packet.mjs --check`: tic 0, runs 0, time 1 ("still", holds), pairs 14. Claude's seven changes in
`claude/p61-drafts-options.md`.
