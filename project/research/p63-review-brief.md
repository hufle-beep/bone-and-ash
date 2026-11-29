# P63 cold review brief (Opus): v0.11.295, G5's eighth push, crafting's rest

You have not seen this build. Review it cold, from `project/review-checklist.md` (how to read, the text lists), `project/review-checklist-code.md` (code and tests) and the new `project/review-checklist-3.md` (crafting, menus, finds: this push's area). Report high / medium / low findings and test gaps (TG), each with file:line, a reproduction where you can, and a fix proposal in your own words. Do not edit the working copy; scratch copies under /tmp only. Planted faults: write them as a faults file and run `node tools/mutate.mjs <file> --jobs 2` (the format in `tools/mutate.mjs`'s head); report which the tests miss.

## What the owner picked (fixed; review the build against it)

- **P63-A** (`claude/p63-options.md`, numbers in `project/research/p63-measure.md`): SV-15 + CC-s + GM-a + MT + PK.
  - **SV-15, the bracket salve:** a medicine (`gear.js` RECIPES.salve, `medicine: true`, no gear slot). Made at the Workshop (prologue and Fallout), from the Coil after the find, 10 jade bracket (dried counts) into 2, while fewer than 2 are held; 2 Qi, DC 2, 60 min, paid at the start. In a fight the move "Put on the salve" (`game.js` COMBAT_ACTIONS.salve; `forms.js` actionOpen): once a fight while one is held, not in a spar or a brawl, no check and no Qi, James gives ground that round, heals 15% of max HP (rounded, at least 1, never above max). The bots (`tests/lib/smartfight.mjs`) use it first at or under 35% of max HP.
  - **SH-H (the stop):** the hunters teach it: a second find on a good drill (`drill:0`, `fo_drill:0` with Old Hu's words) once the charm's was found (`crafting.js` drillFind). Once in the whole game.
  - **CC-s:** the hunters' trade on both drill menus, appended after the exit (`drill:3`, `fo_drill:3`): one murky beast core for two salves, from the Coil after the find, while a core is held and fewer than 2 salves; 10 min.
  - **GM-a:** any armour piece (the felt vest, the wyrm-scale coat) braces by itself once every 4 rounds: the first blow that lands that round, and any after it that round, is halved again (after the half-landing halving, before the big blow's doubling); one line after that blow's line. Measured as used whenever ready; it costs no round, so it fires itself.
  - **MT:** CK3 (the checklist's third part), KL (two stale keep-list entries removed), RC (forced reach tests for `ring_lost` and `arson_start`), L3r (ring_won's quieter shard find).
  - **PK:** GM-w, GM-c, FB (#66) and the salve as a thread's domain measured +0.00: parked on `roadmap-act2.md` (docs, in the push's docs).
- **D1:** Fable's 15 texts with Claude's CF1–CF4 (`claude/p63-drafts-options.md`).

## Where to look

`git diff` (the working copy against HEAD). The packet of the changed lines: `/tmp/p63review/packet.txt` (`node tools/packet.mjs drill:0 drill:3 fo_drill:0 fo_drill:3 workshop:7 fo_workshop:3 ring_won`). Tests: `tests/crafting.test.mjs` I, `tests/story.test.mjs` (RC, the re-pins), `tests/tools.test.mjs` (CK3, KL). The canon card: `project/canon-card.md`.

## Questions worth your time

1. Can a salve be used, made or bought where the pick says it can't (a spar, a brawl, the Coil of the find, past 2 held), or not where it should (a save from before, Act 1 with salves held at the crossing)?
2. Does the Brace fire where it shouldn't (the Qi shield soaking all, a blow avoided, a flyer kept off by the air, a spar) or skip where it should; is its wait counted right across rounds with no landing blow?
3. The drill's second find: can the charm's or the salve's find be lost, shown twice, or shown under a failed drill; does Old Hu's line hold if the prologue already taught it?
4. The cards appended to `drill` and `fo_drill` (the trade) and the Workshops (the salve's card): any way-in gate, "Call it a day" hold-back, task-mode draw or index problem (checklist part 3).
5. The texts against the canon card and their screens (packet); the FAQ and What's new against the code's numbers.
