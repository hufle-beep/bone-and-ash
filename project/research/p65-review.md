# P65 cold review (Opus): v0.11.297, the Crimson Lotus row and the perk shapes

Read: the diff, `sect_texts.js`, `tests/sect.test.mjs`, the three checklists, and the scenes that set the flags (excerpts only). Ran: `sect` 108/0, `faq` 63/0, `archive` 348/0. I also rendered the row in headless Chrome with `css/style.css`, loaded both old Act 1 saves, and walked an Act 1 rewind and a whole-game rewind in a script. Nothing in the working copy was edited. (`project/research/p65-measure.md` is untracked; it came from the build, not from me.)

**Totals: 0 High, 2 Medium, 6 Low, 8 TG.** Planted faults: Claude's 11 were all caught (I re-ran them). Of my 8, all 8 were missed.

## Medium

**M1. At 360 px the row breaks its label in every state** (`js/main.js:855`, `css/style.css:146`; `.row.sect` has no CSS). The row uses a `1fr auto` grid, and the value takes the `auto` column, so "Crimson Lotus" is squeezed to its min-content width.
- Measured with real fonts: at 360 px all 12 lines (the 11 states and the human-form line) draw "Crimson / Lotus" on two lines, with the value left-aligned in two ragged lines. At 390 px it is 12 of 12, at 412 px 9 of 12.
- The People rows above it keep their values flush right, so this row breaks the column.
- The People heading does show when the Sect's row is the only one (`rel || sectRow`). Example: the spared path, where `gao_spared` changes nobody's numbers.
- Fix: either put the words on a full-width `.sub` line under the label (the `.row .sub` pattern already exists), or add `.row.sect span:first-child{white-space:nowrap}` with `span:last-child{text-align:right}`. Then pin the markup in D.

**M2. The 'spared' line, "a grudge Gao Feng carried home", contradicts night 5 on the turned path** (`sect_texts.js:18`; `ashfall.js:668–686`).
- The line shows from the slope until the tribute.
- On night 5 (vday 2), every spared Gao comes to the window, bows fully and says "You left me my life. That is a debt."
- On "Go home, Gao" (`gao_turned`) he tells James everything, including that Lu Han "takes you for the heir of a hidden sect".
- The game itself drops the grudge for a turned Gao. The tribute's "He forgives nothing" paragraph is skipped when `gao_broken || gao_turned` (`tribute_texts.js:66`).
- "Warned" still fits the line.
- Fix options: a turned variant in `sectWords` (a new Fable line, so it needs the owner's pick and is a canon or text call), or accept it as the Sect's view rather than Gao's.

## Low

**L1. "The Village, last" is now false** (`faq.js:54`, the People entry: "the <b>Village</b>, last, has friendship only").
- The Sect's row now comes after the Village.
- The new FAQ entry and What's new say "after the Village". On Days 2–3, before Ashfall, `g.rel.Village` doesn't exist yet, so the row follows Mei Lin or stands alone.
- Fix: say "the Village, after the people" in the People entry, and "after the people" in the new texts.

**L2. Old Act 1 saves with `ending: 'lost'`.** Loading `saves/v0.8.5-act1-start.json` (scene `fo_start`, act 1) gives `shamed` → "an insolent mortal on a slope".
- The row keeps that wording through Act 1 and through every Act 1 Coil, because the snapshot taken when the save loaded keeps 'lost'.
- In that save the FAQ's "only the tribute's outcome carries into Act 1" doesn't hold.
- This follows the pick ('lost' falls through). New games can't reach it, because `collectors_lost`'s "Get up." needs `!g.coil`.
- Options: accept (old saves only), or show no row in Act 1 when the ending is 'lost'.

**L3. The human-form line reads Yuki's current form, not her form at the fight.**
- The player can change her form freely. A cat-form loss to Gao, followed by switching to her human form, would read "the woman is another matter".
- It only matters in the prologue, and only with Yuki at realm 7 or higher, which needs a kept realm of 7 or more. Accept, or note it.

**L4. `design.md` names the wrong test file.** The new "Perk shapes" paragraph says `tests/archive.test.mjs` (PS) fails an Insight with no shape. The check is actually `tests/sect.test.mjs` E.

**L5. A comment moved to the wrong import** (`faq.js:20–21`). The P60 YV comment ("Yuki's aside under each entry") now trails the `SECT_TEXT` import, and the `FAQ_YUKI` import lost it.

**L6. Wording notes on the lines** (suggestions for Fable or the owner, not faults):
- 'broken', "in debt by one cultivator": "in debt by" is unidiomatic. Gao also lives; he is crippled "for more seasons than he will want to count".
- 'revelation', "protected, by an Elder who wept": what the scene protects is Ashfall and the grove ("Whoever touches this grove answers to me"), not James. The comma also splits the phrase.
- 'bluff', "a hidden Senior, per the report": on Day 21, `rt_parley` (`act1_return.js:698`) has Shen Qiu knowing about the bluff from "Lu Han's report", while the envoy and Old Wen's tea treat James as a senior. That tension was already in the story. "per the report" holds either way.

## Test gaps

- **TG1 (R6): the real paths are never walked.**
  - All of A works from flags set by hand. A fault that makes the real "Let him crawl home" choice also set `gao_broken` (so the row says broken on a spared path) passed `sect`, `faq`, `archive`, `stances` and the full default `story.test` (6 min).
  - Fix: walk `herb_girl` → fight won → each choice (`choose`), plus `gao_talked`, `gao_fled` and a lost fight; then the tribute's real scenes.
  - Also walk the rewinds. I checked them by script and they are right today, but untested: prologue end 'bluff' → Act 1 'victory' → Act 1 rewind 'bluff' (no `a1_outcome`) → whole-game rewind `null`.
- **TG2 (R7): E's setter regex matches comments.**
  - With `told_hearth`'s only setter commented out, the Insight can no longer be found, yet every test above passed.
  - Fix: strip comments before matching, or require the setter to sit inside a scene's `do` or `enter`.
  - A flag set only in a test is correctly caught, since tests aren't read. A new Insight with no shape is caught too (shape null, and the 18 count).
- **TG3 (R1, R3): Fable's picked words aren't pinned.** Only the form rules are checked: six words, lower case, no full stop. Pin a word or two of each line (or a hash of `SECT_TEXT`), and Yuki's whole aside (`archive.test` pins only "They form a new").
- **TG4 (R4): no test with a stored form she can't hold.** Changing `sectWords` to read the raw `g.yuki.form` passes. Add a test with `form:'human'` at realm < 7.
- **TG5 (R2): the FAQ's claim "only the tribute's outcome carries into Act 1" isn't pinned.** Pin it and test it against a real Act 1 rewind.
- **TG6 (R5): the FAQ gate is tested with `gao_spared` alone.**
  - A gate on Gao's flags only passes, though with it a tribute-only state (Gao never met, `dawn` → `ridge_alone`) or an Act 1 ending alone opens no entry.
  - Fix: assert `FAQ_TEST.sect === !!sectState` for every state, and for the tribute and Act 1 states without any Gao flag.
- **TG7 (R8): D only matches regexes on `main.js`.** Drawing the row twice passes. Pin that `${sectRow}` occurs once, and pin the layout fix from M1.
- **TG8: the row lines and the FAQ entry aren't in textlint's POOLS** (checklist, part 2), so tics and reused phrasing in them go unchecked. The FAQ asides were already missing.

## The brief's questions

1. **Can the row show a state that isn't true for this Coil, or miss one that is?**
   - Rewinds: a prologue rewind starts from a snapshot with no flags. An Act 1 rewind keeps `ending` and has no `a1_outcome`. A whole-game rewind uses a fresh game. `KEEP_FLAGS` holds none of the flags the row reads. All correct.
   - A lost tribute shows Gao's words for one screen, until the bite.
   - The Long Forest and a bluff with Gao never met are fine.
   - After `gao_lost`, Gao is met again only at the tribute, and from then on the tribute's state wins.
   - Old saves: see L2.
2. **Is the order right against the story?**
   - Spared and broken can't both be set: they are exclusive choices, and `gao_dead` (or an old save's `gao_dead`) only adds broken.
   - `gao_beaten` is set only by `gao_won`'s `enter`, and that screen always offers the choice.
   - `rt_duel_lost` shows the tribute's words for one screen, whose only choice leads to `rt_taken`. That is acceptable.
3. **Do the words hold?**
   - "a mortal who cannot have won" fits: Shen Qiu's own sense still finds "a mortal in a strange coat" after a flight.
   - "the cat" fits the great form ("A tiger's weight of white cat").
   - The accord's "quiet" fits ("before the Sect Master hears your name").
   - See M2 and L6 for the lines that don't hold as well.
4. **The UI at 360 px:** see M1. The heading does show with only the Sect's row.
5. **The FAQ entry:** the gate, its place and its person are right. Its accuracy: see L1 and L2.
6. **The perk-shapes test:** it catches a new Insight with no shape. It would wrongly pass one whose only setter is a comment (TG2).

## Planted faults (`/tmp/p65rv/faults.json`)

R1–R8 were run against `sect`, then against `faq && archive && stances`. R6 and R7 were also run against the default `story.test`. All 8 were missed by every command.

| Id | What it breaks |
|---|---|
| R1 | the spared line reworded within the rules |
| R2 | the FAQ's claim about Act 1 made false |
| R3 | Yuki's aside after its pinned opening |
| R4 | `sectWords` reads the raw stored form |
| R5 | the FAQ gate on Gao's flags only |
| R6 | the real spare choice also sets broken |
| R7 | an Insight whose only setter is a comment |
| R8 | the row drawn twice |
