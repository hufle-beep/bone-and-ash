# P70 cold review (Opus): v0.11.302, P70-A (TX-a … TX-e2), D1

Read: the diff, the three checklists, canon card, packets in /tmp/p70/pk, and excerpts of fo_start / OPENING (act1_fallout.js 243–340), epilogue (prologue.js 945–960), bl_start, rr_end, ah_ridge_end, wilds.js night_event, act1_blackroot.js bl_night_event, archive.js LORE_ARCS, again.js fold keys.
Ran (scratch /tmp/p70r; baseline /tmp/p70base = HEAD): archive.test 354/0; textlint; tools.test (stopped by my 900 s timeout after two FAILs, see M1); packet for night_event / bl_night_event; mutate.mjs (12 + 4 story faults on archive.test, 3 lint faults on an E1 stand-in). The working copy was not touched.

## High

**H1. The Fallout box is true on the bluff route only. On the other four tribute endings it describes a morning that never happened** (`js/story/lore_texts.js:10`).
The box shows from mark 2 (`fo_start`) for the whole game. Its new text ("A gong at dawn… a young man in crimson silk, two attendants, a canopy… The whole village is kneeling in the road… my lie about a hidden sect") is the `bluff` opening, `OPENING.bluff` (act1_fallout.js:254). `fo_start` picks its text by `ending(g)` (act1_fallout.js:334), and `ending` defaults to 'bluff' (line 65). That default is why the packet (drawn with no `ending` flag) showed only this route.
Repro (`/tmp/p70rs/fo.mjs`: a new game, `startActCoil(1)`, `flags.ending` set, `goTo fo_start`, `loreBoxes`). The box shows on every route, but what the player actually meets on each route is:
- fought: a single rider with a lacquered tube; no gong, no kneeling.
- paid (both `lu_won` cases): "Lu Han comes back alone. No collectors, no banners, **no gong**." This contradicts the box outright.
- cores: the village's doors; the letter.
- lost: Lu Han's boot print; a rider.
- On none of these four did James lie about a hidden sect. The bluff is one of four picks after the won fight (prologue.js:926), and 'lost' never gets there.
The old box ("The Sect has answered…") was route-neutral. Fable's packet carried one route only, and the review checklist's "every route" was not drawn.
Fix options (owner's call):
- (a, my pick) Fable rewords the box route-neutral: the Sect has answered the tribute, sooner than hoped, and Ashfall reads it the way it reads bad weather; "I expect it to be thorough." Nothing route-specific (no gong, scroll, canopy, envoy, rider, tube, Lu Han, lie, hairpin, cores).
- (b) A box text for each ending (`LORE_TEXT.fallout` keyed by `flags.ending`, chosen in `loreBoxes`). Code and five drafts, and the text would change in a later Coil that takes another route.
Add the test from TG2 either way.

## Medium

**M1. The text-lint snapshot is not saved, so `tests/tools.test.mjs` fails E1 and LR as handed.**
`node tools/textlint.mjs` reports "0 unrendered; **17 changed** against the snapshot". The new samples also render other scenes: fallout variantWords 31774→31831, favScenes in four areas, all favourites 48→50.
In my scratch run, tools.test gave `FAIL E1 … 17 changed` and `FAIL LR: a template leftover in a memory line …`. LR asserts no "NOTE text: all …" lines, and the stale snapshot prints "all unrendered 2 → 0".
Fix: show the owner the 17 notes, then `node tools/textlint.mjs --save` (tools/text-baseline.json) in this push, then run the full check. With the snapshot saved (/tmp/p70m), the lint reads "0 changed".
My tools.test run hit my own 900 s cap right after these two FAILs, so I have no pass total for the rest of that file. `check.sh quick` with faults also ran past my 580 s cap, so the planted story faults were measured on archive.test only.

## Low

**L1. "Ya goes loose in the knees." can read as fear** (`js/story/stomp_act1.js:122`).
"Loose / weak in the knees" is an idiom for legs giving way. Here it comes right before her awed "That's all of it… I never saw all of it", so a reader can take it as Ya's knees going at the size of the wyrm. That is the opposite of her (at the ape, "There is no fear in hers"). The ape's "You keep your knees loose" reads fine, since "keep" makes it a choice.
Fix: make the stance plainly deliberate, e.g. "Ya drops low and loose, the way she told you."
The paragraph otherwise flows. It is identical in all four degrees and three forms; only Mei Lin's line varies, and it fits.

**L2. The Root Road box plays coy about what the player already knows** (`lore_texts.js:11`).
"I know of one thing that grows roots this size. It has no business here." The epilogue, two screens before `bl_start`, already has James name the dead tree a Hearth Tree, and Act 1 is titled "The Hearth Tree".
This is canon-safe: no "song", no "middle cut out", no ship, Selene unnamed. But "It has no business here" restates a fact he met at the epilogue as if it were new.
Optional fix: point at the known tree ("The dead tree's, then. We are walking on it already."), or accept it as James's understatement.
The other checks pass on every route: the send-off, the millet cakes and "Bring her back" (an order, matching "a clause"), four of them counting Yuki, Ya ahead, "pale as bone", and the Convergence "up a key".

**L3. The new night states draw only the cat form and only the day-1 texts** (`tools/packet.mjs:137–140`, `tools/textlint.mjs:114–125`).
The new states pass no `form` or `k`. The packet for `night_event bl_night_event` therefore never draws:
- the great and human branches of rain, rats and gift;
- any later `byDay` text: "Wings again", "Tonight's offering", "They have smelled the cat again", "The lights are back", "Rain again on the black water", "A slow scrape", and the drowned, mei and warm seconds, except where a bot run happened to show them.
The forest night states just above already use `FORMS.flatMap` and `{ k }`. TX-e2's scope (unrendered 2 → 0) is met, but a later packet for these scenes would hand Fable or a reviewer a fraction of the text (checklist-code: "states fixed at one day index … draw none of a cycle's later texts").
Fix: `FORMS.flatMap` × `k` 0/1 in the packet. For the lint, one extra form is enough.

**L4. The Clearing box (shown from `arrival`) names bone-calling one screen before the clearing introduces the gift** ("find out whether bone still comes when I call it").
The brief allows it because it is a plan, the arrival's later-Coil skip says "the bone still sings", and "one lab coat" plus "lab accident" match arrival ¶1 and ¶5 and the canon card. Noted only; I'd accept it.

Checked and fine:
- **Wilds box:** everything in it is on arrival (bark, moss, bruise sky), the rest are plans or worries, and "No people yet" is accepted as a dated note.
- **Canon tics:** none in the four boxes. No five-word run found in the scenes from their distinctive phrases.
- **`ah_ridge_end` (TX-d):** tags and flow are right. "she" after Ya's hill-rule paragraph can only be Ya. The plan now sits directly above "Ya's plan. Lure it with the meat; hit it from above."
- **Fold (`g.read`):** it is keyed by paragraph text (again.js:88), so both swapped paragraphs (their tags changed) are new keys. A returning player sees ¶1–4 folded and ¶5–6 open, with nothing wrongly folded. Insight memories (`noteMemory`) keep the old screen text as recorded. That is a record and fine.
- **Night samples:** the lint and packet samples render each event's own text with both companions' flags and `on:` scoped to their scene. Lint tics stay at 1 (TX-e1's supper, accepted) and broken at 0.

## Test gaps (planted with tools/mutate.mjs; faults in /tmp/p70rs/f/)

**Results.** On `node tests/archive.test.mjs`: 11 of 12 caught (story.json), 0 of 4 caught (story2.json).
- Caught: the old Clearing finding back (F1); the old Fallout opening back (F6); the swap undone (F7); either tag reverted (F8, F9); the old ape and wyrm lines (F10, F11); "digs in her heels" (F12).
- Missed: F2, F3b, F4b, F5b, F13 (below).
- Lint faults, measured on an E1 stand-in (`/tmp/p70rs/e1.sh`: lint "0 unrendered; 0 changed", RD 0, the forest list source pin) with the snapshot saved: 3 of 3 caught (a forest event removed, a Blackroot event removed, the companions dropped).

**TG1. TG2's ban-lists miss any leak that avoids their exact words.** Missed:
- F2: wilds "The bone field answers my Convergence." (`/bones/` doesn't match "bone field")
- F3b: fallout "The scroll names an Elder." (fo_envoy's news)
- F4b: root_road "my Convergence hearing a Hearth Tree, cut."
- F5b: root_road "Someone killed it here."
My first versions of F3–F5 were "caught" only by the 30–75-word cap (`R LB`), by accident.
Fix: pin each box's whole drafted text (a hash per key, as the checklist's "pin the owner's fixed words / Claude's cuts" asks), and keep the ban-lists for intent.

**TG2. Nothing renders the Fallout box against each tribute ending.** F13 (the box rewritten as the fought route's rider and tube) passes. That is how H1 got through.
Fix: for each of fought / bluff / paid (lu_won 0/1) / cores / lost, walk to `fo_start` and assert the box holds none of the route words (gong, scroll, canopy, silk, rider, tube, Lu Han, hairpin, lie, kneel).

**TG3. The packet's new states have no test** (tools.test reads `P.STATES` for other states, lines 1333–1394, none for the night events). Removing a Blackroot state, or the whole block, passes.
The lint's Blackroot list has no source pin either (only the forest list has one). Once the snapshot is saved (M1), a removed Blackroot sample is still caught by "0 changed", so the gap is only the packet's.
Fix: assert that a `the Blackroot's night event:` state exists for each event in `NIGHTS` and a forest one for each of the six, and that the packet text for `bl_night_event` holds each event's opener.

## Counts
High 1 · Medium 1 · Low 4 · Test gaps 3.
Not in this build (as the brief says): VERSION in sw.js and the docs parts. Remember the bump and the snapshot save (M1) before the full `check.sh`.
