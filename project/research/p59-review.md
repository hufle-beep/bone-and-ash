# P59 review: the Opus cold review of v0.11.291 (bone-work crafting), 2026-11-28

From `project/review-checklist.md`, a helper agent on Opus that had not seen the build (brief: the scope, the diff, the packet, Claude's planted faults). Its report as returned in its hand-back (the tool refused a report file from a subagent, so Claude saved it here). The owner's pick: RV-A (13:01), `claude/p59-review-options.md`.

---

Done: 1 H, 1 M, 5 L, 7 TG. `/tmp/review/faults.json` written (R1–R11, not run).

**What ran:** `crafting.test.mjs` (80/0), `faq` (63/0), `data` (2709/0), `archive` (267/0), plus scratch scripts in `/tmp/rv/` (carry.mjs, felt.mjs, ool3.mjs). No repo change.

## Findings

**H1 — a carried (week's work) craft card can end in "success" with no piece, and in the prologue its card then closes for the Coil.** `js/story/crafting.js:35` with `js/core/tasks.js:398–425, 456, 605–611`. On the long calendar a Workshop card on a stay is a week's work (familiarity 0: 16 h 20 min for the charm, 30 h 20 min for the edge or felt). Qi is spent at the start, but `makeGear` runs only when the last "Go on" ends, and `show` / `req` aren't re-checked then; the materials aren't set aside. At the result `noteOnce` runs first (`oo:workshop#i`; the Workshop is a once-a-Coil menu), then `makeGear` finds the materials missing and returns `[]`. Case (`/tmp/rv/carry.mjs`, seed 5, Ashfall day 4 08:00, `r:edge` + `r:charm` known, 3 fangs, 1 core, 1 feather): start the edge (carried; the core still held), the charm card still passes `req`, start it (both carried); the edge ends and spends the core; the charm ends "Convergence Use 25.5 / DC 2 — a double haul", +37 XP, no line, no piece, `oo:workshop#5` set: gone for the rest of the Coil. The felt the same way (its 20 bracket is food: eaten, spoiled or spent at the clinic while carried). The packet's "(no line)" on every craft success is this empty result. Fix: pay the materials at the card's start (as `foodCard` cards), or re-check at the result and turn a lack into a failure with its own line and no `noteOnce`; and hide a craft card while another carried card holds one of its materials.

**M1 — "Call it a day" stays blocked for the rest of the prologue's Coil by a hidden craft card.** `js/story/oneoff.js:70` (`oneOffLeft`) counts a once-menu card as open work from `show` alone (`craftShows`), ignoring `req`: a known recipe whose materials are missing is hidden on the task screen but counts as work left. Case (`/tmp/rv/ool3.mjs`): Ashfall, every Clinic/Workshop/Drill card done, the felt known, no bracket: the Workshop holds "Call it a day" (without the recipe it doesn't); only a Workshop visit that day lifts it, and in task mode that needs a card, so it stays blocked for the stay. Fix: put `!gearLacks(g, id).length` in the card's `show` (drop `req`), or have `oneOffLeft` use `choiceOpen`.

**L1 — a failed craft doesn't cost "only the time".** `js/core/faq.js:53` and the `CRAFT_FAIL` lines ("Only the hours are gone.", "The hours cannot."): the Qi (3/2/2) is spent up front whatever the roll; RL says "a failure costs the time only". Fix: reword ("the time and the Qi, never the materials") or refund the Qi in `failDo` (a balance call).

**L2 — two notes say every rewind takes the pieces.** `js/core/gearview.js:11` ("made again each Coil (a rewind takes it…)") and `js/core/archive.js:146` ("A rewind takes the pieces."): in Act 1 a piece made before the crossing is in the snapshot and comes back every Act 1 Coil; only the FAQ says "(Act 1's from its start)". Fix: add that bracket.

**L3 — the Fallout's Workshop entry can show when no card can be taken.** `js/story/crafting.js:44`: `anyCraft` doesn't check Qi or whether the one craftable card is already carried ("busy"); the entry then shows with no open card (and blocks "Call it a day" via `oneOffLeft`). Fix: include each card's `choiceOpen` and not-carried state.

**L4 — canon: a "chapter" on a fungus James had never seen.** `js/story/crafting_texts.js:11`: "You wrote a chapter on its tensile strength": "its" reads as jade bracket, but the prologue's forage says it appears "in none of the field guides you own". Fix: "on mycelium leather's tensile strength". The other new texts fit the scenes and items (eight hunters, two white-beards, the boy of twelve; Old Hu; the item names; the smith keeping his distance).

**L5 — an import comment moved.** `js/main.js:20`: the P55-A / P57-A comment now sits on the `crafting_texts.js` import, not the `archive.js` one.

## Test gaps

- **TG1:** every craft run uses `runNow` (familiarity 40), skipping the week's work: nothing walks a carried craft card to its result, two carried cards sharing a core, or materials spent mid-carry (H1). Planted: R1.
- **TG2:** "Call it a day" (`oneOffLeft`) isn't tested with a known recipe and no materials (prologue, M1), or with Qi short or a carried card (Fallout, L3).
- **TG3:** "a failed drill teaches nothing" (`tests/crafting.test.mjs:131`) is `!flag || text`: it passes even when a failure teaches the recipe with its text; no clinic failure or Fallout-drill failure is tested. Planted: R2, R9, R10.
- **TG4:** neither the Coil screen's rendered recipe sentence (`coil_scenes.js`) nor the Archive's "can be made from the next Coil" status is pinned. Planted: R3, R5.
- **TG5:** the felt has no 60-minute floor in the tests; no Qi cost or DC is pinned. Planted: R6, R7, R11.
- **TG6:** the whole-game rewind from Act 1 (`to: 'game'`) taking the pieces is untested. Planted: R8.
- **TG7:** `freshR` is tested only with no known recipes; an Act 1 Coil wakes with the prologue part's `rc_` flags from its snapshot, which is what the known filter is for. Planted: R4.

## Checked and fine

IDs: the craft cards after the Workshop's exit (`workshop:4–6`), the Fallout's entry last on `fo_ashfall` (index 22; `main.js` runs no installers), `fo_workshop` a new scene, the data pin updated. Rewind and save: `g.gear` in `coilSnap` (the prologue's rewind clears it, Act 1's restores Day 8's); `remember` adds the `r:` keys at the rewind (WH-n), `startActCoil` carries them; Insights, memories (`knownOf`), feats and `insightsHeld` ignore `r:` keys. Effects: DR and max HP only through `jamesDr` / `jamesHpMax`; the edge on darts, blade, spear, flail, not the blast (it returns before the bonus: Claude's F2 changes nothing). Wiring: fresh bracket before dried; item names from the merged ITEMS; the task screen honours the entry's `show` and the `req` lock; no craft card or find can come out partial; no Yuki lines; `sw.js` lists the four new files. For the owner, not findings: on the long calendar RL's "60–120 min" are 16–30 h of week's work, as every Workshop card; leaving the Long Forest fills the felt's and the charm's materials (`LF_STOCK` holds jade bracket, beast cores and rot-crow feathers).

## Planted faults (`/tmp/review/faults.json`, 11, not run)

R1 crafting.js: the made line prints even when nothing is made. R2 ashfall.js: a failed prologue drill teaches the charm. R3 coil_scenes.js: the Coil screen's recipe sentence says the same Coil. R4 coil.js: `freshR` counts recipes already known. R5 gearview.js: a recipe found this Coil reads "can be made". R6 crafting.js: the felt takes 30 minutes. R7 crafting.js: the charm costs no Qi. R8 coil.js: the whole-game rewind keeps the pieces. R9 ashfall.js: a failed jade clinic card teaches the felt. R10 act1_fallout.js: a failed Fallout drill teaches the charm. R11 crafting.js: the edge's check has DC 0.

## For the checklist (not added: `review-checklist-code.md` is at its 12 KB cap)

- A cost checked at a card's start and paid at its end (H1): on the long calendar a work card can be a week's work, its result after the last "Go on"; anything it spends must be paid at its start (`foodCard`, `paysAtStart`) or checked again at its result, and two carried cards must not count the same item twice.
- A hidden card that still counts as work (M1): a card hidden by `req` is still open to `oneOffLeft`'s `show`-only test; a lock that hides a card belongs in its `show`.
