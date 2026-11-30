# P66 cold review brief (Opus): v0.11.298, the tribute paid in cores

You have not seen this build. Review it cold, from `project/review-checklist.md` (how to read, the text lists), `project/review-checklist-code.md` (code and tests) and `project/review-checklist-3.md` (menus, finds). Report high / medium / low findings and test gaps (TG), each with file:line, a reproduction where you can, and a fix proposal in your own words. Do not edit the working copy (`/home/claude/bone-and-ash`); scratch copies under /tmp only. Planted faults: write them as a faults file and run `node tools/mutate.mjs <file> --cmd "<test>" --jobs 2` (the format in `tools/mutate.mjs` and `project/research/p65-faults.json`); never plant by hand. Read excerpts (grep, line ranges), not whole story files. Write your report to `/tmp/p66/review.md` (under 12 KB).

## What the owner picked (fixed; review the build against it)

- **P66-A** (`claude/p66-options.md`): **TW + CT-d**, PF and AP closed/parked (docs only), GB closed.
  - **TW:** after the won tribute fight (`collectors_won`, which gives +2 murky beast cores on enter), a fourth choice, listed last, shown with 2 cores or more: pay Ashfall's due with them. New scene `tribute_cores`: −2 cores, `flags.ending = 'cores'`, Village +25 (as the other won endings), then the epilogue.
  - **CT-d (canon):** the Crimson Lotus counts beast cores toward the due, weighed like grass and grain.
  - The ending `cores` carries: the Crimson Lotus row's 13th state (`SECT_STATES`, after `paid`); an Archive ending `t:cores` ("The tribute: the cores"), its memory screen; the Shen Qiu parley's +1 (as paid and bluff; fought −1); Act 1's opening `TC.opening`.
- **D1:** Fable's texts as in `claude/p66-drafts-options.md` (label, title "Legal Tender", the screen, its degree-3 first sentence, Act 1's opening with Claude's cut, the row line).
- **NX-l:** after the cores opening, Act 1 goes to the Sect's letter (`fo_letter`, the fought letter), not Lu Han's visit.
- **AR-k:** the record "won on the first Coil" counts the cores; "won all three ways" stays the three named (fought, bluff, paid); "every ending" needs all 9.
- **WK-a:** the music test's random walks key the Long Forest's uncounted days apart.

No balance change intended (measured worst case, bots always paying: Careful Act 1 mean Coil 3.64 → 3.62; Completionist whole game on Coil 1 22% → 22%). No save field; a new value of an existing flag.

## Where to look

`git -C /home/claude/bone-and-ash diff`. Code: `js/story/prologue.js` (`tribute_cores`, `collectors_won`'s last choice), `js/story/tribute_texts.js` (`TC`, `coresText`), `js/story/act1_fallout.js` (the opening and its next scene), `js/story/act1_return.js` (the parley bonus), `js/core/game.js` (`SECT_STATES`, `sectState`), `js/story/sect_texts.js`, `js/core/archive.js` (`ENDINGS`, `WON_T`, `WON_T3`, `TRIBUTE_SCENES`), `js/core/news.js`. Tests: `tests/story.test.mjs` (search "P66-A", and the CM2 walk key "WK-a"), `tests/sect.test.mjs`, `tests/archive.test.mjs`. The packet of the changed screens: `/tmp/p66/review-packet.md`. Canon: `project/canon-card.md`.

## Questions worth your time

1. Every reader of `flags.ending`: does any place still assume the four old values (fought, bluff, paid, lost) and now does the wrong thing for `cores` (Act 1's openings and next scenes, the Fallout's lines, Shen Qiu's lines, the Coil screen, the stomp texts, the Archive, the FAQ)?
2. Can the choice show or be taken wrongly: fewer than two cores (an old save on `collectors_won`, a reload), a redraw, task mode, the bluff or pin failing back, the degree-3 text's first-sentence replacement (does the regex cut exactly the first sentence)?
3. Do the texts hold against the canon card and the scenes around them (who knows what; Lu Han's voice; the tone rules; the hour shown)?
4. The Archive: the 9th ending, its memory screen, the records (`tribute_c1`, `tribute_3`, `ends_all`), the memory budget; old saves with all 8 endings.
5. Do the tests catch a broken build (plant faults: the choice's show condition, the −2, the ending value, the parley bonus, the row state, the next-scene map)?
