# P64 cold review (Opus): v0.11.296, the stances

Read cold from the diff (working copy against 825ec2d), the brief, the three checklists, `claude/p64-options.md`, `p64-start-options.md`, `p64-drafts-options.md`, the measuring copy `/tmp/p64` (its `P64_ST=auto2` switch), and excerpts of `game.js`, `coil.js`, `coil_scenes.js`, `archive.js`, `faq.js`, `main.js`. Probes ran from `/tmp/p64rv/` against the working copy, which I did not change. Tests run: `tests/stances.test.mjs` (59/0), `tests/archive.test.mjs` (348/0), `tests/faq.test.mjs` (63/0). I did not run `check.sh` or the bots.

**What matches the pick.** The round code is the measuring copy's code. The hit's stance part comes after the glance halving and before the foe's armour and moods. Rooted's DR comes after `insightBlow` and before the Qi shield, the half-land, the Brace and the big blow. The defence part is `guard ? guardBonus + st.guard : 0` plus `st.def`. BR matches `auto2` (heavy, or `airFights` with every foe unable to fly). `inAct1` keeps the stances out of the prologue and out of a whole-game pass, because a fresh `newGame` snapshot has no `ending`. A spar and a brawl are shut by `!c.style`. `startCombat` builds a fresh `g.combat`, so nothing carries into the next fight. Every Coil end goes through `endCoil` (collapse in both death hooks, beast, tribute, Shen Qiu, `a1_again`, and the tab's Bite). `archiveFill` runs on every load before `fillHook.records`, so feats see the 18th Insight. The threat word (`plainFight`) never calls `smartAction`, so it plays as before.

## High

None found.

## Medium

**M1. Rooted's "DR +1" is not DR everywhere a blow lands, and the log hides it.**
- `js/core/game.js:1712` (`combatFlee`): the failed run's bite has no `- stanceDr(g)`.
- `game.js:1566`: the round's line prints `(DR ${jamesDr(g)})`, without the stance.
- The FAQ ("gives armour (DR) +1"), What's new ("DR +1") and the stance tag ("DR +1") all promise it.
- Repro (`/tmp/p64rv/probe1.mjs`, Act 1, foe dmg 6):
  - Without a stance: "it lands: 5 (DR 1)". With Rooted: "it lands: 4 (DR 1)".
  - A failed run bites "−5 HP" with or without Rooted.
- The measuring copy left the run alone too, so the build matches what was measured. This is a mismatch between the words and the game, not a drift.
- Fix, option a: `Math.max(0, insightBlow(…) - stanceDr(g))` in `combatFlee`, and `(DR ${jamesDr(g) + stanceDr(g)})` in the line. The bots don't change: `smartAction` never runs, and the random bots, which do run, never take a stance. It is still a small balance change, so the owner sees the numbers first.
- Fix, option b: keep the code and word Rooted as "a blow that lands is 1 lighter" in the FAQ, What's new and the tag.

**M2. With Show checks on, an attack's hold text gives a different damage number from its card under Striking or Rooted.**
- `js/main.js:1073`: ``${a.skill} · ${d0}–${d1} damage`` is the raw range.
- `main.js:456`: the card shows `stanceHit(g, mean)`.
- Repro (`/tmp/p64rv/probe4.mjs`, an Act 1 start, the blade): with Striking the card says "· 8 dmg" and the hold says "3–6 damage". With Rooted: "· 4 dmg" against "3–6".
- Fix: build the hold's range with `stanceHit(g, d0)`–`stanceHit(g, d1)`, and pin it in E.

**M3 (canon; the owner's call, since D1 is a picked text). The first Coil screen contradicts itself.**
- `REMEMBER.stances` ("how to stand in fights nobody else remembers", `coil.js:39`) shows on every first Coil screen.
- Four paragraphs later the same screen says "Yuki remembers all of it, through the bond, as she always has." (`coil_scenes.js:84`). The canon card says "She and James alone remember every Coil."
- Repro: `/tmp/p64rv/probe3.mjs` (a beast loss on Day 1, Coil 1). Fable's note in the drafts says the line "holds either way". On this screen it doesn't.
- Fix: a canon call for the owner. One way is "fights nobody but Yuki remembers". Another is "fights that never happened" (the options doc's own wording).

## Low

**L1. "Bite the tail" from the tab, then "Not yet", gives the Insight without a Coil ending.**
- `coil.js:74` sets `flags.stances` inside `endCoil`. The tab's Bite calls `endCoil` before the Coil screen. "Not yet" (`coil_scenes.js:96`) clears only `why`.
- Repro (`/tmp/p64rv/probe2.mjs`): on Day 1, Coil 1, Bite, then Not yet. Back on `stream`, `flags.stances === true` and `known` is []. The Archive lists "Old footing" as this Coil's (`held: false`), and `i:stances` counts toward the "Every Insight" feat.
- There is no fight effect: `stancesKnown` reads `coil.known` only.
- Fix: note the flag in `endCoil` (for example `c.newStances = true`), and in Not yet's `do` delete `flags.stances` when that note is set.

**L2. The Old footing memory is never kept when the first Coil ends by the tab's Bite.**
- `main.js:1335` calls `endCoil` and `goTo` with no `relSnap` and no `noteMemory`. From then on every snapshot taken before a tap already holds `i:stances`, so the key is never new.
- A story-choice bite does keep it, through `land`: there the memory is the Coil screen's text.
- Fix: take `memKeys(g)` before the tab's `endCoil`, and call `noteMemory` after the `goTo`, with the Coil screen's view, as `land` does.

**L3. The moss line is now dead text.**
- `coil_scenes.js:72`, "the way the moss smells. Not much else worth writing down.", shows only when `r.known` is empty.
- Every Coil end now lists the stances, either as found or as known (old saves past a rewind are filled at load).
- It can now show only on a pre-push save resting on its first Coil screen.
- Fix: accept the loss, or give the line a new condition (for example: nothing found this Coil).

**L4. The stances' start is misstated after a prologue Coil end.**
- After a prologue Coil end the Coil screen says "its power starts with the next Coil (the Archive)", and the Archive row adds "· counts from the next Coil".
- The stances work only from Act 1. The same row's "gives" column says "from Act 1", so the row contradicts itself.
- One item also reads "One of these is new this Coil" (an old wording that is now on every first Coil screen).
- Fix: in `coilReport`, leave `stances` out of `fresh` while `actOf(g) === 0`, or add a clause for it. Skip `T.next` for the stance row in the prologue.

**L5. The FAQ's "What carries over" is now wrong for one Insight.**
- `faq.js` says "each Insight gives one thing from the Coil after it is found: 15% off a foe's blow, … or 15% more skill XP".
- That holds for 17 of the 18. The stances' Insight gives the stances, from Act 1.
- Fix: add "(Old footing gives the stances, from Act 1)".

**L6. One word, two meanings on Act 1's people fights.**
- "Stance" already means a foe's tell: FOE_TRAITS.heavy.person "settles into a stance … Watch for the stance.", STANCE_READ_OF, and the FAQ's "reads Lu Han's stance".
- It now also names James's Stance row, on the same screen.
- Fix: an owner or Fable call, for example the foe's word to "form" in new texts. Or just note it in the FAQ.

**L7. A junk or prototype stance id is accepted.**
- `setStance(g, 'constructor')` returns true, and `STANCES[id]` is a lookup that inherits.
- A save with `combat.stance: 'toString'` pushes a function into the round's lines. Probe: line[0] is `function toString() { [native code] }`.
- It is reachable only from an edited or corrupted save.
- Fix: `Object.hasOwn(STANCES, id)` in `setStance` and `stanceNow`, and in the main.js hold branch.

**L8. A double tap on a stance takes it and drops it.**
- Stance taps sit outside the 400 ms double-tap guard (`main.js:1239`), which every fight card has.
- Fix: add `b.dataset.stance` to that guard list.

**L9 (note only, not a fault). The bots take Striking from the air even when no darts are sung.**
- `smartStance` reads `airFights(g)` and doesn't check that darts are open, for example a kept realm on a Coil whose Convergence Use is below the darts. It then fights on the ground at defence −1.
- This is the measured `auto2` rule. The doc comment ("the darts can be thrown from the air") says more than the code does.

**L10 (reminder).** `sw.js` still has `VERSION = 'bone-ash-0.11.295'`, so the 0.11.296 What's new note shows only after the bump.

## Test gaps

- **TG1. The measured place isn't pinned anywhere except a plain blade hit.**
  - B uses one foe with no armour, no mood, no Insights, a full miss on defence (no half-land), no big blow, no shield, no Brace and no Yuki.
  - Its plain hit is even (and so is the glance), so `Math.round` and `Math.floor` can't be told apart.
  - Missed faults: R1 (stance on Yuki's hits), R3 (after the foe's armour), R4 (floor), R5 (Rooted after the half-land), R6 (Rooted inside `hitDamage`, before the Insights), R13 (again on a proud foe's doubling), R15 (again on the big blow), R16 (no stance on the Qi blast).
  - Add fixed-foe rounds for: a `dr: 2` foe with Striking; a proud and a hungry round; a Qi blast; darts at T≥4 on two foes; the flail; one blow at ratio 0.5–1 with Rooted; a big blow, with and without a shield; two blow Insights known; Yuki's and the construct's hits unchanged; an odd base hit.
- **TG2. A whole-game pass on the real path isn't tested.** Shutting the prologue is tested on a fresh game only. R7 (open after a won clear) was missed. Test it with `rewind(g, { to: 'game' })` from Act 1 with `stats.clears` 1, and with a fight on the pass's prologue.
- **TG3. BR's mixed fight isn't tested.** No case has a flyer among foes that can't fly. R8 (`some` for `every`) was missed.
- **TG4. The UI is pinned by loose regexes.** E's `/guardBonus\(g\) \+ stanceDef\(g, true\)/` matches the card or the hold, so the hold could lose it unnoticed (R9 missed). Nothing checks the hold's damage range (M2). Pin each place on its own line, or render `tipFor` and `renderCombatCards` from text in a small harness.
- **TG5. What's new isn't pinned beyond the word "stance".** A wrong number passes (R10). Pin "DR +1", "×1.5" and "Tap it again".
- **TG6. Nothing tests "not usable in the Coil that finds it" beyond `coil.known` empty.** R17 (the flag read as known) was missed, and with L1's Not yet it would open the stances in Coil 1. Test it with the flag set and `known` empty in Act 1.
- **TG7. STANCE_TEXT isn't in textlint's POOLS.** `tools/textlint.mjs:272` walks TELL_TEXT, SAY_TEXT, FOE_TRAITS and GEAR_FIGHT_TEXT only, so tics and reused runs in the take and drop lines and the taglines go unchecked. The checklist's TG4 is the same gap P63's TG11 closed for the Brace. Add STANCE_TEXT (`take`, `drop`, `tag`), and if the pools allow it REMEMBER.stances and FAQ_YUKI.Stances.
- **TG8. The real Coil-end paths aren't walked.** C calls `endCoil` directly. Walk the tab's Bite with Not yet (L1), its memory (L2), the death hook's collapse, and `collectors_lost` and `a1_again` through `choose`.
- **TG9. No browser check of the Stance row at 360 px** (three columns, the long Rooted tag with "held: tap to drop", `aria-pressed`).
- **TG10. One check in D is vacuous.** `!Object.values(G.STANCES).some((x) => x === undefined)` is always true, so only the `toString` half tests anything.
- **TG11. Nothing pins L4's and L5's texts** (the Coil screen's "next Coil" clause for the stances; the FAQ's "each Insight gives one thing").

## Planted faults

17 faults are in `/tmp/p64review/review-faults.json` (built in `/tmp/p64rv/`), each run through `tools/mutate.mjs --jobs 1`:
- 15 against `node tests/stances.test.mjs`.
- The missed ones again against `stances + archive + faq + news + crafting` (R13 rewritten, R16 and R17 added).

| Fault | What it breaks | stances test | with archive, faq, news, crafting |
|---|---|---|---|
| R1 | the stance's hit on Yuki's hits too | missed | missed |
| R2 | the stance's hit twice (again after armour) | caught | — |
| R3 | the stance's hit after the foe's armour | missed | missed |
| R4 | Striking rounds down | missed | missed |
| R5 | Rooted's DR after the half-land halving | missed | missed |
| R6 | Rooted's DR inside `hitDamage` (before the blow Insights) | missed | missed |
| R7 | stances in the prologue of a pass after a won clear | missed | missed |
| R8 | BR: Striking from the air with a flyer among the foes | missed | missed |
| R9 | the Guard hold text without the stance | missed | missed |
| R10 | What's new says DR +2 | missed | missed |
| R11 | no drop line | caught | — |
| R12 | no stances from a Coil ended by choice | caught | — |
| R13 | the stance's hit again on a proud foe's doubling | — | missed |
| R14 | a failed run's bite takes Rooted's DR (twice) | missed | caught (archive's source pin on the run's line) |
| R15 | Rooted's DR taken again off the big blow | missed | missed |
| R16 | no stance on the Qi blast | — | missed |
| R17 | the flag read as known (usable in the finding Coil) | — | missed |

3 caught by the stances test, 1 more by the archive test, 13 missed. Closing TG1–TG6 should catch all 13. R14 is caught only by a source regex, so after M1's fix give the run its own test.

Claude's 9 (`/tmp/p64review/faults.json`): all 9 caught on the second run (F7 needed the glance test that was added).
