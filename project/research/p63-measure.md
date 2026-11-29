# P63 measure: G5's eighth push, crafting's rest (v0.11.294 → v0.11.295)

## Before the options (2026-11-29 ~08:10–09:20, v0.11.294, scratch copy /tmp/p63)

Env switches in a scratch copy of `js/core/game.js`: `P63_SV=n` (a salve a fight at or under 35% of max HP, n a Coil in each act, from
Coil 2; heals `P63_SVH` of max HP, default 0.3; the round given ground), `P63_CC` (a murky core buys two more when none are left),
`P63_GMW=4` (a held weapon piece doubles one swing every 4 rounds), `P63_GMA=4` (a held armour piece: the first blow that lands that
round, and any after it, halved again, every 4 rounds), `P63_GMC=4` (a held charm: Yuki's landing strike staggers every 4 rounds),
`P63_FB=1` (+1 damage on a held weapon piece). `node tests/models.test.mjs --model M --games 200 --off 0 --workers 1` (the long
calendar). Base (v0.11.294): Careful T3 4.00, the Sociable 4.07; prologue 2.96. Band 3.63–5.13. T1 / T2 unchanged by construction.

| Variant | Careful T3 | Sociable T3 | prologue | tribute C2 won | tribute C3 won | Act 1 C4 dead | salves used |
|---|---|---|---|---|---|---|---|
| base | 4.00 | 4.07 | 2.96 | 15% | 87.6% | 11.8% | — |
| SV 30%, 2 a Coil | 3.71 | 3.79 | 2.58 | 43% | 97.4% | 2.2% | 445 |
| SV 30%, 1 a Coil | 3.71 | — | 2.58 | 43% | 97.4% | 2.2% | 445 |
| SV 30%, unlimited | 3.71 | 3.79 | 2.58 | 43% | 97.4% | 2.2% | 445 |
| SV 15%, 2 a Coil | 3.82 | 3.92 | 2.73 | 32% | 92.6% | 6.5% | — |
| CC alone (cores only) | 3.98 | — | 2.92 | — | — | 11.4% | 215 |
| GM-a | 3.92 | 3.98 | 2.88 | 15% | 97.1% | 2.8% | — |
| GM-w | 4.00 | — | 2.96 | 15% | 87.6% | 11.8% | (1,348 uses) |
| GM-c | 4.00 | — | 2.96 | — | — | 11.8% | (0 uses) |
| FB | 4.00 | 4.07 | 2.96 | 15% | 87.6% | 11.8% | — |
| SV 15% + GM-a | 3.77 | 3.87 | 2.68 | 32% | 100% | 0% | 429 |
| SV 30% + GM-a | 3.69 | — | 2.57 | 43% | 100% | 0% | — |

The rot-ape is binary (a trace of three fights): with the antler edge Careful's darts kill it from the air untouched; with the felt
alone its ground hits leave it at 27 of 29 for 30 rounds. Cores: 2.0–2.1 a Coil (prologue 325 in 153 Coils, Act 1 318 in 159).

## The stop (SH-H, 2026-11-29 09:16)

Old Hu is the Fallout's hunters' elder, not at the well. Re-measured with the find's real timing (SV 15% + GM-a, the salve from the
Coil after the named recipe is known): after the charm (the hunters: SH-h) 3.79 / 3.87, prologue 2.69, tribute C2 won 30.5%, 407
used; after the felt (the well: SH-c) 3.89 / 3.96, prologue 2.85, C2 15%, 202 used. Careful learns the edge and the charm on Coil 1,
the felt on Coil 2.

## The drafts (D1)

Fable's one run (15 texts); `node tools/packet.mjs --check`: 4 notes as written (tic 0, pair 1, run 2, time 1), 1 after Claude's
CF1–CF3 (the pair "both … hands", log only); CF4 while building (the fail line, the P61 review's L4 rule). `claude/p63-drafts-options.md`.
