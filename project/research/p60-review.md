# P60-A + D1 — the cold review (Opus, v0.11.292, uncommitted working copy)

Read: the brief, `CLAUDE.md`, both checklists, `git diff`, the packet, the canon card, and excerpts around each change (grep, line
ranges). Ran: `node tests/archive.test.mjs` (322 passed), one scratch experiment (`/tmp/rv60`, the real tap path into `dw_after`),
`tools/mutate.mjs` on my 7 faults with the archive test, and R4 once with `tests/story.test.mjs --games 2 --workers 1`.

**Checked and sound:** the four flags set in `enter` (a rewind's wake and "Not yet" skip `enter`, the flag is already set; Act 1's
snapshot carries `root_memory` when the crossing Coil sat, and `remember()` never doubles it; the act crossing keeps `coil.known`;
the whole-game rewind needs a new sit); `meditate1` is optional (`sat_once`), so Root memory is too, as the bot's 87 of 100 says;
the marks LORE_ARCS reads mean what the gating assumes (ARCS bit i = arc i finished = arc i+1 reached; REGION_DONE included);
D1's three waits; nothing else counts 13 (the Archive reads `INSIGHTS.length`, the FAQ has no count, no tool or bot reads the
Insights); escaping (`esc` on the box name and text and on the aside; the FAQ search reads only the first `<p>`, so asides are not
searched); the −90% / +90% numbers (6 blow, 6 sit at 15%).

## Medium

**M1 — Drowned rites' memory keeps the walk line, not the rite (measured).** Both ways into `dw_after` are marked walks
(`walks.js`: `dw_drowned_won` [0] quiet, `dw_drowned_lost` [0]). From Foundation with Mei Lin and Ya along, the tap's reply is the
flight line, and `noteMemory`'s H1-k rule ("an Insight is found in the reply") keeps it. Scratch run (seed 5, Act 1, realm 1, both
in the party): memory `i:drowned_rites` = "Yuki weighs what a cat weighs and carries what a cat carries, which isn't Ya. So everyone
walks: 40 min. Alone you'd have flown it in 20." The same from `dw_drowned_lost`. At realm 0 it keeps `dw_after`'s text, as it should.
Most players are Foundation by the Drowned Wood, so most games keep the wrong words for good. The other three are not hit today
(`meditate1`'s way in replies nothing; `rr_end` and `ah_ridge_end` are not walks), but any reply line on those taps would do the same.
*Fix:* an Insight found by a screen's `enter` keeps that screen's text: e.g. `archive.js` `INSIGHT_AT = { root_memory: 'meditate1',
wyrm_lore: 'rr_end', drowned_rites: 'dw_after', cinder_lore: 'ah_ridge_end' }`; `noteMemory` gets `scene` (main.js passes
`g.scene`), and when `moved` and every fresh `i:` key has `INSIGHT_AT[f] === scene`, `x = text`.

**M2 — Lore boxes run ahead of the story inside their arc.** A box shows when its arc is reached, but several texts state what James
learns later in the arc, or never learns in some games:
- `tribute` (from the first tribute, Coil 1): "The founder's seal is on the tribute post." Nobody says so until Mei Lin in the Heart
  (`act1_heart.js:185`, "That's the founder's seal... It's on the tribute post.", the clue that the Sect killed the tree); the
  prologue shows only "red lotus banners" (`prologue.js:746`). This one spoils an Act 1 reveal from the prologue, and Mei Lin's line
  then repeats the Journal.
- `ashen_hills` (from the scene after `ah_enter`, day 4): "Ya says the last pass belongs to a rot-ape, and that her mother tried to
  get by it when Ya was small." `ah_hub` names the rot-ape only from `bday ≥ 5` (`act1_blackroot.js:1301`); the mother is said at the
  pass itself (`ah_ridge_end` ¶3, "She swallows"). The box gives the scene's beat away a day early.
- `wilds` (from the arrival, Day 1, Coil 1): the bone field "that answer my Convergence" (the `bone_sung` Insight), "a hollow with roots
  running under it" (the `roots` Insight), the honey tree, the mushroom ring, the mire, the wolves: all before any is found.
- `clearing` (from the arrival): the Qi "tastes of grief and old blood" (`meditate1`) and "Bone comes when I call it" (`first_bone`),
  before either scene.
- `fallout` (from `fo_start`, Day 8 dawn): Ya's arrival, the council and Shen Qiu, all on later screens and days.
- `drowned_wood`: "Also a hot spring" (offered only after `drowned_done`, `act1_blackroot.js:1069`); "corrupted Qi keeps them" is
  the fight's line (`:1166`).
- `root_road` (from `bl_start`): the Hearth Tree's song from `rr_roots`, an optional door (`task_hubs.js` doors); a player who never
  listens reads it anyway.
- `shen_qiu`: "He has seen one person fly in his life, his master" is Shen Qiu's line only with `sky_flew` (`act1_return.js:676`,
  `FW2.shen`); the box shows after any Act 1 ending.
*Fix (proposed):* cut or reword the sentences that name later things: the seal (e.g. "Red lotus banners hang on the tribute post."),
the rot-ape and the mother, the hot spring and the corrupted Qi, Shen Qiu's master line (or say it only with `sky_flew`). The
Clearing, Wilds, Fallout and Root Road boxes need either rewording to their first screen or a later gate (the arc's own mark, a scene
seen): that changes the picked LB rule, so it is the owner's call: open, options later.

**M3 — The two blow Insights contradict the fight screen right after them.** The rot-ape's posture (`stomp_act1.js:216–219`), which
opens the fight after both labels, says at an even or hard fight (`pick`, d < 2) "You set your feet. This will hurt." directly after
Ya's new "you don't plant your feet... My mother planted her feet."; and its "That's the one my mother didn't come back from" makes
Ya's mother three times in two screens (¶3, ¶6, posture). The root-wyrm's posture (`stomp_act1.js:122`) opens with "Ya plants her
feet." right after her new "Don't brace." *Fix:* reword the ape's first pick (e.g. "You keep your knees loose. This will hurt.") and
Ya's wyrm stance; drop one of the mother beats (¶6's last sentence or the posture's). Old texts outside the pick: owner's call.

## Low

- **L1** `dw_after`: "afterwards" twice on one screen (¶3 "afterwards you sit by the water", ¶6 "Afterwards her fingers stay").
- **L2** The two blow lessons share one beat and nearly one phrase: `rr_end` "go where it sends you, keep your feet under you",
  `ah_ridge_end` "you fall where it's sending you and roll". Worth a different second lesson (the cloud) or a different verb.
- **L3** Yuki's asides repeat their entry's words right above them: Flight ("as ordinary as walking", verbatim), Meridians ("The
  crossing ashed his channels shut", the entry's first sentence), Saving ("on this phone only"), the Long Forest ("Nobody counts the
  days" under "the days aren't counted").
- **L4** The Heart box keeps "the ship" ("The ship is still in its heart", "The ship kept a log") beside the Return box, after
  Wren's log; canon: from the log on, Selene / she, never "the ship". A dated note may be fine: owner's canon call.
- **L5** Old saves in Act 1 that crossed without the new sit can find Root memory only by "The whole game again" (Act 1's rewinds wake
  on Day 8); the Archive shows "x of 17" and "Every Insight" waits until then. A note for the owner, not a bug.
- **L6** No ceiling on the blow kind: `insightBlow` with a percent above 100 gives a negative blow (a heal; `hpAfterBlow` then raises
  HP, and nothing caps it). Safe at 6 × 15 = 90%; a seventh blow Insight would cross it silently. Clamp (`Math.max(0, …)` or a cap)
  and test it.
- **L7** `ah_ridge_end` now ends on the hill rule, so "Ya's plan. Lure it with the meat" sits two paragraphs from the plan.
- **L8** Stale comments: `game.js:32` "4: −60%", "4: +60%"; `archive.js:6` "the 10 of design.md's 14 ... plus the 3".
- **L9** `sw.js` VERSION is still `bone-ash-0.11.291` in the working copy while What's new has 0.11.292 (rule 7 bump at the push).

## Test gaps (checks to add)

- **TG1 (M1):** the real tap path: `choose` from `dw_drowned_won` [0] and `dw_drowned_lost` [0] at realm 1 with the party, `landParts`,
  `noteMemory(..., moved: true)`: the `i:drowned_rites` memory holds "a breath for each one", not the walk line; realm 0 too; and
  each of the four found by its real way in (`clearing` [1], `rr_hub`'s split, the ah_hub pass), not by `goTo`.
- **TG2 (M2):** for each box, the words it may not hold before its scene (after the fix: no "seal" in `tribute`, no "rot-ape" or
  "mother" in `ashen_hills`, no "hot spring" in `drowned_wood`, …), so a later redraft can't bring them back.
- **TG3 (R1, missed):** pin each aside to its entry (a word per aside, or a shared key word with the entry), not `faqList` against
  the constant it reads.
- **TG4 (R2, missed):** pin each box's opener or a place word.
- **TG5 (R3, missed):** pin the four remember lines' words.
- **TG6 (R4, missed by the archive and the story test):** `dw_after`'s gains unchanged around the new flag (Mei Lin +0/+2, Ya +0/+2).
- **TG7 (R5, missed):** the 17's order pinned (the flags joined).
- **TG8 (R6, missed):** each new paragraph pinned at both ends ("reach down for it" … "the longer you sit"; "Don't brace" … "hold
  still"; "a breath for each one" … "the subject of hands"; "Hill rule" … "planted her feet").
- **TG9 (L6):** with every Insight, the blow percent stays under 100 and `insightBlow` is never negative.
- **TG10 (M3):** render the wyrm's and the ape's postures at d = 1 after the new paragraphs once reworded.

## Planted faults (`project/research/p60-faults-review.json`, `node tools/mutate.mjs … --cmd "node tests/archive.test.mjs"`)

| Fault | What it breaks | Result |
|---|---|---|
| R1 | Flight's aside under Yuki's job | missed |
| R2 | the Drowned Wood's box about the Ashen Hills | missed |
| R3 | Wyrm lore's remember line reworded | missed |
| R4 | `dw_after` loses Ya's +2 affection | missed (also missed by `tests/story.test.mjs --games 2 --workers 1`) |
| R5 | Root memory after Saw the lights | missed |
| R6 | ¶6's last sentence cut | missed |
| R7 | Shen Qiu's box on mark 8 (control) | caught ("the marks as placed") |

1 caught, 6 missed of 7. M1 is a live bug, not a fault: TG1 fails on today's code.
