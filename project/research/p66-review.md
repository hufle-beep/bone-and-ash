# P66 cold review (Opus): v0.11.298, the tribute paid in cores

Read cold from `review-checklist.md`, `-code.md` and `-3.md`, against the picks in the brief (TW + CT-d, D1, NX-l, AR-k, WK-a). Sources: `git diff`, `/tmp/p66/review-packet.md`, excerpts around each change, and renders in a scratch script (`/tmp/p66rev/render.mjs`). I couldn't read `claude/p66-options.md` or `claude/p66-drafts-options.md` (they aren't on disk), so I judged D1 against `/tmp/p66/drafts.json`. Fable's draft matches TC word for word, apart from Claude's cut to the opening's last sentence ("watches him out of sight" became "watches until he is gone").

**Counts: 0 high, 1 medium, 5 low, 8 test gaps.**

Checks run (single files, as the brief asks): `tests/news`, `sect`, `archive` (19, 156 and 350 passed, 0 failed); `tests/story.test.mjs --games 10 --workers 1` (1,401,345 passed, 0 failed); `tools/textlint.mjs --corpus`. Planted faults went through `tools/mutate.mjs --jobs 2`: 16 faults, 10 caught, 6 missed. The fault files are `/tmp/p66rev/faults-story.json` and `faults-fast.json`, and the tables are `/tmp/p66rev/fast.md` and `story.md`.

## Question 1: every reader of `flags.ending`

I grepped every reader in `js/`. Each one handles `cores` correctly:
- **Act 1's opening:** `act1_fallout.js:334` shows `TC.opening`.
- **The next scene:** `:338` goes to `fo_letter`.
- **The letter:** `:343` shows LETTER.fought, as NX-l asks.
- **The tea line:** `:385` shows "A man of no sect…".
- **The parley:** `act1_return.js:702` gives +1. On `:698`, `luBeaten` is true because `lu_won` is set, so "He knows you bled his disciples" shows, as it does for paid.
- **Act 1 stomp texts:** `stomp_act1.js:14` keeps Lu Han away because `lu_won` is set.
- **The Coil screen:** `coil.js:56/211` are generic.
- **The Crimson Lotus row:** `sectState` uses `slice(4, 8)`.
- **The Archive:** `noteEnds`, `endsOf` and `archiveView` are generic.
- **The FAQ and lore boxes:** they list no outcomes.

The NX-l chain renders cleanly: cores opening → fo_letter ("lifted its hand against the Sect") → fo_elder_named. I found no text in Act 1 that says the due went unpaid.

## Medium

**M1. At degree 3, the still face "cracks" and then "holds" one screen later.**
- Where: `tribute_texts.js:77` (TC.text ¶2), after `stomp_prologue.js:102`.
- What happens: in the degree-3 win, collectors_won draws "He looks up at you out of the dust… and the still face cracks at last. 'You have no cultivation,' he whispers." The next screen, `tribute_cores`, swaps only its first sentence (`coresText`), so ¶2 still reads "The still face holds, at some cost."
- Reproduce: render `tribute_cores` with `lu_won: 3` after a `lastWin` of degree 3.
- The bluff route already handles this beat at degree 3 ("The still face mends", with `bluffOpen3` and `bluffBow3`); the cores route doesn't.
- Fix: a second degree-3 swap for that sentence (for example, "What is left of the still face holds"). Fable should draft it under rule 10. Add a test that the degree-3 render doesn't contain "still face holds".

## Low

**L1. Old saves keep "Every ending seen" while the Archive shows 8 of 9.**
- Where: `archive.js:181` (`ends_all`).
- `noteSet` never takes back a feat it has noted. A save that reached all 8 endings before this push keeps the feat, but the Archive now shows "Endings seen: 8 of 9" (the same applies to an old save's fill marked 0).
- This may be intended under AR-k, but it needs the owner's word. Either accept it and say so in the news note, or note the feat again on load when the count is short.

**L2. Stale counts in a comment and a test message.**
- `archive.js:56` still says "shown, not counted among the 8"; it should say 9.
- `tests/archive.test.mjs:550`'s message still says "8 endings' screens" (see TG5).

**L3. CT-d isn't on the canon card, and nothing on screen tells James.**
- `canon-card.md` and `lore.md` don't have CT-d yet; I grepped `project/*.md` for it and found nothing.
- James's "I'm told the Sect counts these toward a village's due" has no source on any screen. I grepped the story for cores as the Sect's currency and found none; the nearest is `act1_heart.js:496`, "The pills. The herbs. The cores." in the log, which comes later.
- The hearsay is acceptable as written. But until CT-d is on the card, later Fable briefs won't know the rule (rule 6). Fix: add one line to `canon-card.md` (Crimson Lotus) in this push's docs.

**L4. The +2 cores are shown on the screen before the text that finds them.**
- collectors_won's result line "+2 Murky beast cores." already puts the cores in the hammerspace. `tribute_cores` ¶1 then narrates finding them ("you go through what his disciples dropped…").
- It reads as fetching them, so I'd accept it. The clean fix would be text, and that would be Fable's.

**L5. A grandmother reacts on three consecutive screens.**
- Degree 3, with `sky_witness`: the stomp text has "a grandmother drops a basket of millet", ¶5 has "somebody's grandmother begins… to count", and the next morning has "A grandmother touches your sleeve".
- Same family of habit as checklist M4. Accept, or ask Fable to vary ¶5.

**Not findings:**
- **TRIBUTE_SCENES:** adding `tribute_cores` there changes nothing. The status line returns '' once `flags.ending` is set, and `tribute_cores`'s `enter` sets it before any draw. The planted fault A5 was missed for that reason; it's harmless either way.
- **The cores route beats the other two:** it needs no check and no Qi, yet it matches the bluff and the pin on Village +25 and the parley's +1, and the fight always gives the two cores. That makes the bluff and the pin worth taking only for their text and the Archive. This is a design consequence of TW, which the owner picked and measured as no balance change.
- **Not in the diff yet (process):** `sw.js` VERSION is still `bone-ash-0.11.297` while `news.js` adds 0.11.298, and `tests/README.md` and the four docs aren't updated. I assume the docs step covers these.

## Question 2: can the choice show or be taken wrongly?

- **Fewer than two cores:** hidden (tested).
- **A redraw or a reload:** the choice has no `enter`-side state of its own, so a reload on collectors_won keeps the cores and the choice.
- **The bluff or the pin failing:** they go to `collectors_sent`, not back to collectors_won, so a second way can't be taken.
- **Task mode:** collectors_won is a story screen.
- **Indices:** the choice is appended last, so the old indices hold (tested).
- **A critical roll:** the choice has no `do` or check, so `setLootMult` never doubles anything.
- **The degree-3 regex:** `/^[^.!?]*[.!?]/` cuts exactly at "belt." (rendered at degrees 1–3: 909 / 909 / 952 characters, 5 paragraphs each).
- **Old saves:** a save resting on collectors_won without the fight's +2 (from before that award existed) shows the choice only if it holds two cores of its own; then the label's "his men left behind" is slightly off. That case is rare; I'm noting it, not raising it.

## Question 3: texts against the canon and the scenes around them

- Lu Han's "This one…" matches his voice in the paid and bluff texts.
- None of the tic list appears.
- No reused five-word runs: I checked all four TC strings against the textlint corpus with the TC texts taken out (`/tmp/p66rev/runs.mjs`).
- The hour fits: the opening shows at 06:00 ("before the dew is off", "By sunrise").
- The opening's beats deliberately mirror the fought opening (rider, lacquered tube, the measured bow); only one of them shows in any game.
- The row line "paid, in the Sect's own cores" has 6 words, starts lower case and has no full stop.
- M1 and L3–L5 are the exceptions.

## Question 4: the Archive

- There are 9 endings, `t:cores` sits after `t:paid`, and `memLabel` reads it.
- Its memory: taking the choice moves to `tribute_cores`, and `noteMemory` keeps that screen's text under "Legal Tender". `t:fought` was already noted at collectors_won, as on every won route (unchanged).
- **`tribute_c1`:** in a real game it is already noted at collectors_won, because `ending = 'fought'` is set on `enter`. Adding `cores` to WON_T only matters for states set directly.
- **`tribute_3`:** uses WON_T3, as AR-k asks.
- **`ends_all`:** needs all 9.
- **Memory budget:** 36 keys. With the cores screen the key screens come to 16,624 characters, under the 17,000 cap (15,715 without it).
- **Old saves:** see L1.

## Question 5 (planted faults) and the test gaps

Caught:
- **Story test:** the choice shown with 1 core (S1), −1 core (S2), the ending set to `paid` (S3), the parley's +1 dropped (S4), the next scene set to `fo_lu_han` (S5), Village +20 (S8).
- **Archive and sect tests:** WON_T without cores (A1), `tribute_3` reading WON_T (A2), no `t:cores` ending (A3), `slice(4, 7)` (A4).

Missed: S6, S7, S9, S10, S11, and A5 (equivalent, see above).

**TG1, from S6: the degree-3 render isn't checked as a whole.**
- With `/^[^:]*:/` the cut takes only the first clause, so the render shows open3 followed by "two beast cores, murky, warm…" a second time. The test still passes, because it checks only `startsWith(open3)` and `endsWith(rest)`.
- Fix: `v.text === TC.open3 + TC.text.slice(TC.text.indexOf('belt.') + 5)`, or a count of "warm from somebody else's belt" equal to 1.

**TG2, from S7: degree 2 isn't walked.**
- `lu_won >= 2` gives degree 2 "the halves of his sword", though at degree 2 his sword is never broken. Fix: loop over degrees 1, 2 and 3, and assert that degree 2's text equals TC.text.

**TG3, from S9: the cores opening is tested only on a bare state.**
- The cores morning is tested only with `sky_witness`, `gao_broken` and `gao_turned` all unset. A fault that drops `TC.opening` when `sky_witness` is set renders "undefined…" and passes.
- Fix: render `fo_start` for `cores` across those flags. Check it starts with TC.opening and contains no "undefined".

**TG4, from S10 and S11: Fable's words and Claude's cut aren't pinned.**
- The tests compare the renders with TC itself, so they pin nothing about the words: a changed title or a reverted cut passes.
- Fix: pin the label, the title, the first words of the text, open3 and the opening, plus "watches until he is gone". This matches the sect row, which is already pinned word for word.

**TG5: the memory budget doesn't count the cores screen.**
- `tests/archive.test.mjs:548`'s `KEY_SCREENS` lacks `tribute_cores` (and `collectors_sent`), and its message says "8 endings".
- Fix: add it; the measured total is 16,624, still under 17,000.

**TG6: the text lint never reads the cores opening or the degree-3 sentence.**
- No textlint sample sets `flags.ending`, so `tools/textlint.mjs` never renders `TC.opening` or `TC.open3` (both absent from `--corpus`; the OPENING family is absent too, which predates this push). The standing tic and five-word-run checks never read them after this build's one-time `packet.mjs --check`.
- Fix: add a sample per ending (for `cores`, with `lu_won: 3`), or a pool.

**TG7: the Act 1 walks never use the new ending.**
- `tests/part.test.mjs:47` draws the ending from `['fought', 'bluff', 'paid', 'lost']`, so the Fallout and Return walks never run with `cores`.
- Fix: add `'cores'` (it moves which runs get which ending; measure the walks).

**TG8: nothing checks the degree-3 continuity (M1).**
- Fix: once M1 is fixed, assert that the degree-3 render doesn't contain "still face holds".
