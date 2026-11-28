# P60-A + D1 — the cold review's brief (v0.11.292; owner picks P60-A, 2026-11-28 17:36: "P60-a"; D1, 17:45: "d1")

You review a change you have not seen being built. Repo: /home/claude/bone-and-ash, `main` with the change uncommitted (`git diff`; also
`/tmp/p60-diff.patch`, mostly `tools/text-baseline.json`; new files `js/story/lore_texts.js`, `js/story/faq_yuki_texts.js`, this brief,
`project/research/p60-faults.json`). Do not commit, push or edit any file outside `project/research/`. Read `CLAUDE.md` (the hard rules),
`project/review-checklist-code.md` and `project/review-checklist.md` first; read excerpts only (grep, line ranges), never whole story or
test files. Do not run the full check, the models or the tasks test (Claude runs them); single unit tests are fine
(`node tests/archive.test.mjs` takes seconds; `node tests/story.test.mjs --games 2 --workers 1` a few minutes, at most once). The
machine has 2 cores. For experiments make your own scratch copy (`cp -r` to /tmp/rv60). The story texts' packet (what each changed scene
shows, when, its choices and what follows): `/tmp/p60-review-packet.txt`; canon: `project/canon-card.md`.

## What was picked (`claude/p60-options.md`, `claude/p60-drafts-options.md` in the claude.ai project; numbers below)

- **KM-bs, the 4 Insights with a scene** (design.md's table): `root_memory` (Root memory, a sit, found on entering `meditate1`, the
  prologue's first sit, day 1), `wyrm_lore` (a foe's blow, `rr_end`, the split at the Root Road's end), `drowned_rites` (a sit,
  `dw_after`, after the drowned), `cinder_lore` (a foe's blow, `ah_ridge_end`, the last pass). Each is a flag set in the scene's `enter`,
  a `REMEMBER` line (`coil.js`), an `INSIGHTS` entry (`archive.js`), an `INSIGHT_KIND` (`game.js`); power from the Coil after (WH-n,
  `remember()` at the rewind). With all 17: a foe's blow −90%, a sit +90% (was −60% / +60% with 13). All four are in scenes every player
  passes (the bot run: 87–100 of 100 games). Measured before the pick (300 games each, the long calendar): as placed (Root memory from
  Coil 2, the other three from Coil 4) Careful T3 4.45, the Sociable 4.37 (base 4.46 / 4.38); upper bound (all 4 from Coil 2) 3.87 / 3.76;
  T1 unchanged (Coil 1 holds none).
- **YV, Yuki's FAQ asides:** `FAQ_YUKI` by question, one for each of the 24 entries; `faqList` gives `y`; `main.js` `renderFaq` draws
  `<p class="faq-yuki"><b>Yuki:</b> <i>…</i></p>`.
- **LB, the Journal's lore boxes:** `archive.js` `LORE_ARCS` (11 arcs), `loreBoxes(g)`, `loreHtml`; texts `LORE_TEXT`. A box shows once
  its arc is reached = the Coil mark of the arc before (`stats.marks` bits, ARCS's order, kept for the game); the Clearing and the Wilds
  from the start. **D1 (LG-f):** the Heart's box also waits for `ship_found`, the Return's for `log_heard` (each this Coil's flag or
  remembered in `coil.known`), Shen Qiu's for an Act 1 ending (`stats.ends` 'a:' keys).
- **UI/SV:** the Archive 13 → 17; the feat "Every Insight" needs 17 (a save that noted it keeps it); the FAQ's Journal entry names Lore;
  What's new 0.11.292; CSS `.lore-box`, `.faq-yuki`; `sw.js` lists both new files. The save: 4 new flags and `coil.known` keys, no new field.
- **Texts:** Fable's, with Claude's cuts (runs shared with other scenes reworded; box 7's shrine sentence cut).

## Checks so far
Archive test 322 checks (section R); story, data, faq, news, crafting, tools, part (blackroot, fallout) pass; `check.sh quick` passed.
Claude's planted faults F1–F11 (`project/research/p60-faults.json`): 11 of 11 caught by `node tests/archive.test.mjs`.

## What to look at
Correctness of the gates and flags (a flag set in `enter`: re-entry, rewinds, Act 1's snapshot `coilSnap`, the Fallout's and the Long
Forest's paths, old saves); the memory record (`noteMemory`) for an Insight found by `enter` with no reply; anything that counts the
Insights (13 assumed anywhere: feats, limits, the Archive's text, the FAQ, the bots); the lore boxes' gating against the story (does any
box show ahead of what James knows? do the marks mean what the gating assumes?); the texts against canon and the tone rules (a fact that
contradicts a scene; Yuki's asides true to their entries; time words on every visit); escaping; balance (−90% blow with all 17).
Write your findings to `project/research/p60-review.md`: severity (High / Medium / Low), the scenario, the fix you propose, and test
gaps (TG) as checks to add; then plant your own faults for the gaps in `project/research/p60-faults-review.json` (the `tools/mutate.mjs`
format; never by hand) and run `node tools/mutate.mjs project/research/p60-faults-review.json --cmd "node tests/archive.test.mjs"`.
Reply with a short summary (findings by severity, one line each).
