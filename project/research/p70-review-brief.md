# P70 cold review brief (Opus): v0.11.302, G7's first push (the P60 review's text notes, the lint's leftovers)

You have not seen this build. Review it cold, from `project/review-checklist.md` (how to read, the text lists), `project/review-checklist-code.md` (code and tests) and `project/review-checklist-3.md`. Report high / medium / low findings and test gaps (TG), each with file:line, a reproduction where you can, and a fix proposal in your own words. Do not edit the working copy (`/home/claude/bone-and-ash`); scratch copies under /tmp only (copy it to /tmp/p70r first). Planted faults: write them as a faults file and run `node tools/mutate.mjs <file> --cmd "<test>" --jobs 2` (the format in `tools/mutate.mjs` and `project/research/p65-faults.json`); never plant by hand. Read excerpts (grep, line ranges), not whole story files. Write your report to `/tmp/p70/review.md` (under 12 KB).

## What the owner picked (fixed; review the build against it)

- **P70-A** (`claude/p70-options.md` in the claude.ai project; summary here), the story-text part:
  - **TX-a:** the P60 review's M2 rest. Four Journal lore boxes (`js/story/lore_texts.js`; shown by `js/core/archive.js` LORE_ARCS from the arc's mark for the whole game) reworded by Fable so each names only what the player has seen by the screen where it first shows: the Clearing and the Wilds from the game's first screen (`arrival`, then `clearing`), the Fallout from `fo_start`, the Root Road from `bl_start`. Later things only as plans, guesses or worries, never as findings. The box rule (LB: a box from its arc) unchanged.
  - **TX-b:** the M3 rest: the rot-ape's even / hard opening (`js/story/stomp_act1.js`, `pick(d, …)`'s first) "You set your feet." → "You keep your knees loose." (the P60 reviewer's wording), and the root-wyrm's "Ya plants her feet." → "Ya goes loose in the knees.", after Ya's lessons (`rr_end` "Go loose …", `ah_ridge_end`'s hill rule "you roll").
  - **TX-c:** L4 closed as accepted: the Heart box shows from `ship_found`, before the log, and ends "I am about to read it", so "the ship" stays.
  - **TX-d:** L7: `ah_ridge_end`'s last two paragraphs swapped, the hill rule then the meat plan, so the plan sits above its label "Ya's plan. Lure it with the meat; hit it from above."; the tags "Ya says, very low" / "she adds".
  - **TX-e1:** the supper's "the weather" ×4 closed as accepted (the scene's joke). **TX-e2:** `tools/textlint.mjs` and `tools/packet.mjs` gain sample states with the night events' flags (`night_ev`, `bl_ev`), so `night_event` and `bl_night_event` are drawn (lint unrendered 2 → 0).
- **D1:** the drafts as built (`claude/p70-drafts-options.md`; the other versions there too).
- No save field, no balance change. Docs parts of the push (restore points, roadmap moves, checklist) are not in this build yet.

## Where to look

`git -C /home/claude/bone-and-ash diff`: `js/story/lore_texts.js`, `js/story/stomp_act1.js`, `js/story/act1_blackroot.js` (`ah_ridge_end`), `tools/textlint.mjs`, `tools/packet.mjs`, `tests/archive.test.mjs`, `tests/tools.test.mjs`. Canon: `project/canon-card.md`. The packets Fable drafted from: `/tmp/p70/pk/` (arrival, clearing, stream, fo_start, bl_start, rr_end, ah_ridge_end).

## Questions worth your time

1. Does each box still name anything the player has not seen when it first shows (every route: a later Coil, an act started by a rewind, a box read again after the thing is met)? Is anything now false later in the game (the box stays all game; dated field notes are the accepted form)?
2. Canon and tone: "lab accident", "one lab coat", the Crimson Lotus's envoy, "my lie about a hidden sect", Mei Lin's mother's order, "I know of one thing that grows roots this size" (a guess at a Hearth Tree, unnamed) against the canon card and the scenes.
3. The fight lines in all four degrees and three forms; the wyrm's paragraph reads right with "goes loose in the knees" before "That's all of it"; the ape's line against the hill rule.
4. `ah_ridge_end`: the speech tags and the flow from Mei Lin taking Ya's hand to the hill rule; the label's fit; the fold by paragraph (`g.read`) after a swap (a returning player's folded paragraphs).
5. The lint and packet states: do they render the right texts (each event's text, both companions along) without breaking other samples; does the tools test catch a sample state removed?
6. Do the tests catch a broken build (plant faults: an old box text back, the swap undone, the old fight lines back, a night sample removed)?
