# P71 cold review (Opus): v0.11.303, the Coil screen (P71-A + D1 + SF-a)

Read: the diff (coil_scenes.js, coil_texts.js, coil.js, news.js, sw.js, archive.test.mjs block U), the packet, the brief, `prologue.js` (tribute, collectorsFight, collectors_won/lost), `act1_return.js` (elderFight, rt_parley, rt_truth, rt_parley_fail, rt_duel_lost), `game.js` (loseTo, combatStep, combatFlee, combatYield, plainFight, checkValue, noDiceDc, actingCheck/Name, startCombat), `story.js` (choose: Qi spent before the check), `coil.js` rewind, `startActCoil`.
Ran (scratch `/tmp/p71r`): archive 395/0, news 19/0; my scripts in `/tmp/p71s` (repro.mjs, old.mjs, runs.mjs); 17 planted faults.

**Counts: High 0 · Medium 3 · Low 6 · TG 5.** Planted: 8 caught, 9 missed of 17.

What holds: `coil.lost` cannot go stale on the wrong screen. Written only for `collectors`/`elder`, only while the Coil turns; neither fight can be lost and then fought again in the same Coil (collectors_lost and rt_duel_lost lead only to the bite / rt_taken); `startActCoil` builds a new coil (the crossing drops it); both rewinds delete it; `plainFight` nulls the hook (checked: a dry run of the elder fight on a copy leaves no `coil.lost`); yield and flee don't reach `loseTo` for these fights (no `style`, no `flee`); "Not yet" only after choice/clear, where the row is off; `LOST_FIGHTS[id] === why` blocks the other deadline. The parley/truth numbers use the real `checkValue` + bonus and `noDiceDc` (the dc as a function too). Lessons: one per Coil number over 12 real rewinds incl. a whole-game rewind from Act 1 (`1:0:1 … 3:1:3 4:0:4 … 9–11 none in the prologue, 12:0:12`). Short texts: no five-word run from their long versions; 23–29 words; tribute has no Axiom line; shen keeps both choices. All 39 saves in `saves/` render the Coil screen as tribute/shen/beast with no `undefined`/`NaN`/`null`. No balance change; VERSION is bumped with the docs (news test allows the next patch).

## Medium

**M1. The truth's Qi (and every check value) is read when the Coil ends, not when the attempt was made.** `coil_scenes.js:91-94`. `story.js:314` spends the 12 Qi before the check, pass or fail. Repro (`repro.mjs` 1): Act 1, Coil 5, Qi 14, strong grove → rt_truth → its check fails → rt_parley_fail → Kneel → bite. Before the attempt the row read "the truth: your Convergence Use check 2.5 against 6"; after it the truth ranks at min(…, 3/12) and the row names "the parley: your GU check 2.5 against 7" (0.36), though the truth (0.42) was nearer and was actually tried. Had it been picked it would read "Qi 3 of 12", which is false: he had 14. The same applies after a lost duel (Qi spent in the fight) and to hunger (`actingCheck` −1/−2 at the end) and XP from the failed check. Fix: (a) no save change: leave out the Qi factor and the Qi part when the truth was tried this Coil (`g.seen` and `g.picked` span every Coil, so this needs a per-Coil marker); (b) record the attempt (value, DC, Qi before) in `coil.lost`-like data at rt_truth/rt_parley's check, which is a save change and an owner pick; (c) word it as "now": "with what you have now, …". Owner call: it's outside the SF-a field.

**M2. The tribute's "beast cores N of 2" says nothing true after a lost fight.** `coil_scenes.js:83-84`. The cores choice (`tribute_cores`) shows only on `collectors_won`, and winning gives +2 cores (`prologue.js` collectors_won enter), so the cores held never decide the tribute: after a lost fight no number of cores would have helped. Cores come from the jackals, Gao Feng and the boar too, so a player can read "**Short of:** beast cores 2 of 2 · the fight: Lu Han 9 of 20 HP" (repro 3, with 3 cores held), which says he lacked nothing. It also suggests "collect cores" as the way past Day 7. This is the picked wording (#131), so it needs the owner: (a) drop the cores part (the fight alone); (b) keep it only for an old save without `coil.lost` (still not true); (c) keep it as picked.

**M3. Lesson 5 misstates the tribute.** `coil_texts.js:14`: "Day 7 and the tribute have more than one answer: fight, pay, bluff, or pay the collectors with two of their own beast cores." Since v0.11.251 (MT) the post has one shown choice, the fight (`prologue.js:881-883`: bluff and hairpin are `show: () => false`); send, bluff, pin and cores all come after a won fight (`collectors_won`). The lesson reads as if he could pay or bluff instead of fighting, which is false. The error is in the brief's item 5, which Fable followed. A canon/text call: Fable redraft (rule 10), meaning e.g. "the tribute is a fight first; win it, and you choose how they leave: sent home, bluffed, paid in bone, or paid in their own two cores."

## Low

**L1. "Short of" when nothing was short.** `coil_scenes.js:97-98`. The nearest way can be one that would pass (r ≥ 1): "Go with him" (`offered_self`) without trying, or a failed truth with an untried parley (the parley can't be retried from rt_parley_fail). Repro 2: "**Short of:** the nearest way past Shen Qiu, the parley: your GU check 29.5 against 7." Fix: when `best.r >= 1`, e.g. "the parley would have passed: GU 29.5 against 7" (owner's wording pick).

**L2. Lesson 11: "takes 12 Qi in hand and a strong grove".** The grove is only a bonus on the check (+1 any grove, +2 strong, `act1_return.js:734`); only the 12 Qi gates the way (`:688` req). From the brief's item 11. Fable redraft, e.g. "goes far better with a strong grove".

**L3. A long ending is never read the first time.** `whyText` goes short from Coil 4 by the Coil count, so the first won Act 1 (target Coil 6) and usually the first Shen Qiu ending show only the short text, never "You did this once, start to finish… A thread wakes to hold it." As picked ("from the fourth Coil screen on"); an option for the owner: short only for an ending already seen (`stats.ends` exists).

**L4. Comment moved.** `coil.js:255`: the v0.11.26 note ("older saves keep the fields; nothing reads them") now trails `delete base.coil.lost`, as if it were about `lost`. Keep it on line 254.

**L5. Skill label.** `coil_scenes.js:90,94` print `check.skill` raw; the game's own check line uses `actingName` (GU when James lacks the skill, `game.js:263`). Use `actingName(g, skill)`.

**L6. HP rounding.** `coil_scenes.js:182` `Math.round(e.hp)`: foe HP can be fractional (Striking ×1.5, `game.js:1511`), so a foe left at 0.4 HP reads "down" although the fight was lost to him. `Math.ceil` (or one decimal). Rare.

## Test gaps

**TG1.** `SHORT_FROM` and `LESSON_ACT1` are checked only against the module's own constants (R1 → 5, R2 → {9,10} missed). Pin 4 and [9,10,11] as literals.
**TG2.** The Shen Qiu numbers aren't pinned to the real check (R12 raw DC, R13 no bonus, R17 no parley, R8/R16 the truth's Qi all missed; the test's regex accepts either way and any numbers). Assert the parley's `v`/`dc` equal `rollCheck` (or `choiceTag`'s "GU v / DC d") on the same state; a state with Qi < 12 → "Qi N of 12;" and the min() ranking.
**TG3.** The cores' cap at 2 is never tested (R11 `[1,0]` missed): 3 cores → "2 of 2" (if M2 keeps the part).
**TG4.** The real elder fight's loss writing `coil.lost` (Lu Han present, `foes[0]` Shen Qiu) isn't tested, only the collectors'. Repro 5 shows it works: `{"id":"elder","foes":[["Outer Elder Shen Qiu",27,27],["Lu Han",10,10]]}`.
**TG5.** The lessons over real rewinds (a whole-game rewind from Act 1, lessons 9–11 skipped in the prologue) are only tested with `w.coil.n` set by hand. R7 (plainFight keeps the hook) was missed by archive.test but is guarded by tasks.test TX1 (the save untouched), so it's covered elsewhere.

## Planted faults (`/tmp/p71/faults-review.json`, `node tools/mutate.mjs … --cmd "node tests/archive.test.mjs" --jobs 2`, 19 s)

Caught (8): R3 D1 dropped, R4 great form in quotes, R5 rewind keeps `lost`, R6 hook never writes, R9 duel ratio inverted, R10 "0 of N HP", R14 farthest way, R15 short from Coil 5.
Missed (9): R1 SHORT_FROM 5, R2 LESSON_ACT1 {9,10}, R7 plainFight keeps the lose hook (tasks.test's job), R8 truth's Qi never shown, R11 cores capped at 1, R12 raw DC, R13 bonus dropped, R16 truth ranked without Qi, R17 parley never offered.
