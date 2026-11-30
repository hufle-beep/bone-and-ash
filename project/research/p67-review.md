# P67 cold review (Opus): v0.11.299, the Archive's two folds

Read from the three checklists; scratch copy `/tmp/p67r`; planted faults through `tools/mutate.mjs` (faults in `/tmp/p67rf/faults.json`, `faults2.json`). Reach figures from the builder's four bot runs in `/tmp/p67/*.json` (404 games).

Checks run in the scratch copy: `node tests/knows.test.mjs` 54/0; `bash tools/check.sh quick` **349 passed, 1 failed** (H1); android, appfiles, crafting, fonts, stances, data, faq, news, sect, update, rules all pass; text lint 0 changed; `tests/tools.test.mjs` timed out at 500 s (not judged).

## High

**H1. The build fails `check.sh quick`.** `tests/archive.test.mjs:183` reads the FAQ's "What carries over" with `/the Archive \(Insights, Coil marks, …/`. `js/core/faq.js:53` now says "the Archive (what James knows, the roads taken, Insights, …", so the test fails with `FAIL F: the FAQ: what carries over` and the quick check stops there. The same failure is in `/tmp/p67/quick1.log`. Fix: let the regex accept the new opening (`the Archive \((what James knows, the roads taken, )?Insights…`), then rerun the full check.

**H2. Ya in the lane: every fight also counts as "talked down".** `ya_won` and `ya_lost` each have one choice, and both lead to `ya_talk` (`js/story/act1_fallout.js:774`, `:788`). The talk-down check leads there too. So `g.seen.ya_talk` is set on every path through the lane. In the bot runs, 241 of 241 Ya fights went on to `ya_talk`. On the real engine, `ya_challenge → ya_won → ya_talk` gives "Ya in the lane: fought, and won (Coil 1); talked down (Coil 1)". That is a false road on the page in every Coil where James fights her. Fix: drop `ya_talk` from the fork (2 roads, 47 in all). From scenes alone, "talked down" can't be told apart, since the only marker is the flag `ya_brawl === 'talked'`, which has no Coil.

## Medium

**M1. The Blackroot fire: "up late with Mei Lin" is mostly a daytime walk.** `mei_bond` and `ya_romance` are also reached from the hub doors `talk_mei[2]` and `talk_ya[2]` (`act1_blackroot.js`; doors on all three Blackroot hubs, `task_hubs.js:99/116/134`). In the bot runs, 396 of 454 `mei_bond` reads came straight from `talk_mei`, and 26 of 434 `ya_romance` reads from `talk_ya`. Repro: `dw_hub → talk_mei → mei_bond` shows "The Blackroot fire: up late with Mei Lin". Fix: rename the fork to something not tied to the fire, such as "Nights in the Blackroot", and give `mei_bond` a label true on both roads (e.g. "Mei Lin, alone"); or drop the two shared branches.

**M2. "Bluffed, and called" can't be reached.** `bluff_fail`'s only way in is `tribute[1]`'s fail, and that choice has been `show: () => false` since v0.11.251 (`js/story/prologue.js:882`). The bots never reached it. The tribute row keeps a "?" no new Coil can fill and can never show 6 of 6. Also, the bluff (`bluff_win`) now comes only after a won fight (`collectors_won[1]`), so "bluffed, and believed" sits next to "fought, and …" rows that it actually belongs with. Fix: show `bluff_fail` only once read (old saves), or drop it (47 branches); relabel `bluff_win` as "fought, and bluffed".

**M3. `rr_scout`'s known line is false when James saw the lights.** With `g.flags.saw_lights` (set in the prologue, `wilds.js:149`), the scene says: "The lights walk here … I followed them once, when I was small. I didn't go in." (`act1_blackroot.js:959`). The known line says Ya "says the thing that walks it by night is no animal, and she will not follow it". Both the "no animal" and the "will not follow" parts are from the other branch. This breaks D1's "true whatever happened there". Fix (wording true in both branches): "Where the roots braid, a greener line of moss runs toward the forest's heart. Whatever walks it by night, Ya does not go in after it."

## Low

**L1. Some roads are stages, not alternatives.** `guardian_bypass` is offered only after a loss to the guardian (`act1_heart.js:230`, `guardian_lost_day`). `rt_duel_lost`'s only choice leads to `rt_taken`, and `rt_parley_fail` leads on to a duel. So one Coil names two roads in one fork; repro: "The guardian: fought, and thrown out (Coil 1); the long way round (Coil 1)". The labels are true, but "n of 48" counts stages. Fix: accept it and add a clause to `roadsNote` ("a Coil can take more than one"), or relabel `guardian_bypass` "thrown out, then the long way round".

**L2. Some heard lines show before the hub ever offers the place, and a few claim things that haven't happened.** An entry shows once its hub is read, but several hub choices are gated:
- `hot_spring` (`dw_hub[12]`, after `drowned_done`): "Ya has found a hot spring" can show before she has.
- `fo_workshop` (`anyCraft`): "I have bone-work…" can show with no recipe known.
- Also gated: `clinic` (`healed_try`), `sect_cut` (`sect_marks`), `ship_wreck` (`roots_done`), `scout` (village day 3 only).

Display only. Fix: reword the two false ones ("There is talk of a hot spring past the trunks"; "The smith has a bench he is not using") or accept.

**L3. "Gao Feng on the herb slope" names someone James hasn't met.** The fork shows once `dawn` is read. After `dawn → ridge_alone`, James has not met Gao Feng, yet the page shows the fork's name with "Left to it (Coil 1)". That goes against the spirit of "no names" for unread roads. Fix: a neutral fork name ("The scream at dawn") or show the fork from `herb_girl`.

**L4. Old saves show "Coil 1" for scenes whose Coil is unknown.** `seenFill` stores `0` for "read before the record" (`game.js:1888`), and `seenC` shows 0 as "Coil 1" (`knows.js` seenC). Test B pins junk as Coil 1. This only affects pre-v0.11.35 saves. Fix: for 0, name the road without a Coil.

**L5. One known line is over the brief's 35 words.** `hollow`'s known line is 36 words; the test allows 36 (`knows.test.mjs` E). Fix: trim one word and set the test to ≤ 35.

**L6. `sw.js:2` VERSION is still `bone-ash-0.11.298`** while `news.js` has 0.11.299. Bump it before the push (rule 7).

**L7. The drafts doc's numbers are for a different set of forks.** `/tmp/p67/p67-drafts-options.md` says "47 branches" with "the Blackroot fire (3)". Its measurement (`rm.mjs`: gao at `herb_girl`, the last night at `fo_farewell` with `fo_last_night` as a branch, the fire with `trio_kiss`) differs from what was built: 48, with `mei_raft` and `friends_watch`, gao at `dawn`, farewell at `fo_last_night`. The brief says 48. Before the owner picks RF-s, re-measure on the built set and fix the doc.

**L8. Three names appear twice.** "Old Wen" (`elder`, `rt_wen`), "Mei Lin's mother" (`fo_mother`, `rt_mother`) and "The clinic" (`clinic`, `fo_clinic`) each appear under two part headings. That works, but consider "Old Wen, again" or similar.

**Not a finding: the Long Forest has no entries.** It has places of its own (`lf_hub`, `lf_trials`), but the owner's pick names 41 entries, so this is open, options later.

## Q1 (seen on every way in): holds

`story.js go()` is the only place that sets a scene with `noteSeen` (line 126). The only other direct writes are meridians, in `meditate.js:108` and `tasks.js:633`. Work menus go through `goTo(card.menu)` (`tasks.js:405`), and door menus through `choose` on the hub's entry (`tasks.js:648`). `skipEnter` skips only the enter, not `noteSeen`. Rewinds keep `seen` (`coil.js:238`). No hub of one part offers a place of another. The test's `leadsTo` agrees with the scene graph for every listed hub. The other hubs that lead to an entry and aren't listed (`mire_won → mire`, `rt_elder`/`rt_parley_fail` → `'elder'`, the latter an id string, not a visit) are harmless.

## Q3 (texts): checked

I spot-checked the 41 known lines against the scenes and `lore.md`. "Forty unarmed gardeners" holds (lore: nobody aboard had held a weapon), as do the ledger sketch, the separate bathing days, the founder's cairn and "parable". The only falsehood found is M3. The elder's "can find no cultivation in me" is false with a kept realm, but the scene says the same thing (out of scope). No tics; the lint pool is clean.

## Q4 (UI): no defects

Every text goes through `esc`. Open state is kept per fold in `archOpen`, and the toggle listener is capture-phase and checks `isConnected`. A detached fold is ignored, and a redraw with `open` re-adds itself. At 360 px a row is `1fr auto` with the line in `.sub` across the full width, so a long heard line wraps under the name with no overflow. With nothing read, nothing is drawn.

## Test gaps (planted: 18, caught 9, missed 9)

Caught: heard/known switched, this Coil shown instead of the first, a branch moved between forks (both ways), a branch dropped, an extra branch, a detached toggle counted, `knows.js` not cached, 0 read as unread.

- **TG1. Hubs not checked for completeness** (missed R1: `village` dropped from `elder`; R2: `roots_dark`/`roots_won` dropped from `ship_wreck`). Test A checks only that the listed hubs lead to the entry. Add: the set of scenes with a choice leading to each entry equals `at`, with a named exception list (`mire_won`, and the `rt_elder`/`rt_parley_fail` id strings).
- **TG2. Branches not checked for exclusivity.** The test would have found H2 and M1. Add: no branch of a fork leads to another branch of the same fork, and no branch is led to from a scene the fork can't reach (or list the known stage cases from L1 explicitly).
- **TG3. Labels unpinned** (missed R5: Ya's won and lost swapped). Pin every fork's labels by scene id, or at least one per fork.
- **TG4. Open state per fold** (missed R8: the roads fold reads `open.has('knows')`). The test opens both folds together. Open each one alone.
- **TG5. Row markup** (missed R9: "?" on a known place; R11: untaken road not dimmed; R10: fork names not escaped; R14: roads hidden when no place is known). Assert no "?" span on a known row, `dim` on "?" roads, fork names through `esc` (the `[…]` stub), and the roads fold alone (e.g. `{ tribute: 1 }`).
- **TG6. CSS marker** (missed R16: `display: list-item` → `block`). Pin the rule, not just the selector.
- **TG7. Word cap** (L5): ≤ 35 as in the brief.
- **TG8. The FAQ wording change wasn't run against `archive.test.mjs`** (H1). Run `check.sh quick` before handing the build to review.
