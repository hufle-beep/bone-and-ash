# P63 cold review (Opus): v0.11.295, crafting's rest (SV-15 + CC-s + GM-a + MT + PK, D1)

Read cold from `git diff` (working copy against HEAD), the packet `/tmp/p63review/packet.txt`, the three checklists and excerpts of the scenes
around each change. Probes and an instrumented copy live in `/tmp/p63rev` (nothing in the working copy was touched apart from this file).

## High

**H1. In task mode a good salve craft makes 4 salves, not 2, and the gain line still says +2.** `js/core/tasks.js:461` (`workResult`)
sets `setLootMult(2)` on every `double` band, with no `gives(c)` / `isWhole` check (story.js:370 has both). The craft card's `do`
(`js/story/crafting.js:38`) goes through `makeGear`, and the medicine branch (`js/core/gear.js`, `spend(r.item, -r.makes)` → `addItem(+2)`)
is multiplied. So the screen shows `+2 Bracket salves.` and then `Double haul — in total: +4 Bracket salve.` (the singular name too).
- Reproduction: `/tmp/p63rev/probe1.mjs`: a Coil-2-strength James at `ashfall`, `workshop:7`, familiarity 40: `Convergence Use 5.5 / DC 0.5
  — a double haul`, `+2 Bracket salves.`, `Double haul — in total: +4 Bracket salve.`, `bracket_salve` 4. A fresh James (band `full`) gets 2.
- Measured in the bots (scratch copy `/tmp/p63rev/repo`, a counter in `makeGear`, `node tests/models.test.mjs --model careful --games 40
  --off 0 --workers 1`): 102 batches made, 408 salves: every batch doubled. Story Mode is not hit (`gives(c)` reads `[]` from the card's
  source, so no crit there); threads don't hold Workshop cards.
- Against the pick: "10 jade bracket into 2". The cap of 2 is overshot to 4 (5 from 1 held). `CRAFT_DONE.salve` ("enough for two pots")
  and the FAQ ("two at a time") are then wrong as well.
- Fix: in `workResult` only multiply what a card hauls, as `choose` does (`band === 'double' && gives(c).length && !isWhole(g, c)`), or mark
  the craft cards `whole: true` and read `isWhole` there (it already means "a made thing, not a haul"). Build the medicine's gain line from
  the change in the inventory, not from `RECIPES[id].makes`.

**H2. The core trade, carried as a week's work, pays at its end without checking that a core is still held or that fewer than 2 salves are held.**
`tradeChoice` (`js/story/crafting.js:78`) is a work card in a drill menu, so on the long calendar it is a week's card (`weekCard`), and it
is not `paysAtStart`. Started after about 11:00 it does not fit before 16:00 and is carried (`paid: false`, `tasks.js:415`). The "Go on"
card then runs `do` with no `show`: `addItem(g, 'beast_core', -1)` on an empty stock just deletes the key, and `+2` salves go on top of
whatever is held.
- Reproduction: `/tmp/p63rev/probe6.mjs`: the trade at 11:00 on day 4 is `4 h 40 min in all, 40 min still to go`, core still held, no salves.
  I spend the core and add 2 salves, and the next morning's "Go on" prints the trade's done line and `−1 Murky beast core, +2 Bracket
  salves.`: cores 0 → 0, salves 2 → 4. That is two free salves, past the cap. It is P59 H1 the other way round (part 3, "Cards paid at the start").
- Fix: `paysAtStart: true` on the trade, so the core goes and the salves come at the tap (planted as R13: the tests still pass). Its `do`
  could also refuse when no core is held. M1 has the related question of whether a trade should be a week's work at all.

## Medium

**M1. Task mode treats the trade, and in the prologue the salve card too, as once-a-Coil drill work, not as what the pick describes.**
- `drill` and `workshop` are in `ONCE_MENUS` (`js/story/oneoff.js:18`); `fo_workshop` is not. In task mode, after one success `oo:drill#3`
  and `oo:workshop#7` close the trade and the prologue's salve card for the rest of the Coil, while Story Mode (and the Fallout's Workshop)
  shows them again whenever fewer than 2 are held (`/tmp/p63rev/probe2.mjs`: after a trade and two salves used, the task card is gone while
  `DRILL_TRADE.show` is true; `probe4.mjs`: the same for `workshop:7`, while `fo_workshop:3` comes back). The pick says "while fewer than
  2", with no once-a-Coil limit. In the Careful run the bots traded 36 times in 40 games.
- Time: a 10-minute trade is a week's card. At familiarity 0 it is `(10 + 10) × 2 × 7` = 280 min ("A week's work: 4 h 40 min, done.").
- Familiarity: `learn` (`tasks.js:387`, `card.drill`) gives the trade +1 on itself (a Mastery row for a hand-over), +0.3 to `drill:0`/`drill:1`
  and DRILL_SHARE 0.2 to all nine work cards of the Clinic and the Workshop (`probe2.mjs`, "fam changed"). A trade teaches the hub.
- Fix: say which you want. If the pick holds, the trade should not be a drill work card: a choice with `once: false` / a `trade` flag that
  `noteOnce`, `weekCard` and `learn` skip (or keep it out of the drill menu). And either take `workshop:7` out of the once rule (as
  `fo_workshop` is) or say in the FAQ that it is once a Coil in the prologue.

**M2. "Call it a day" is held back by the trade whenever a core is held, and in the Fallout by the salve card every time a salve is used.**
`oneOffLeft` (`oneoff.js:70`) counts any open once-menu work, and the trade is open whenever the recipe is known and a core is held, which
is nearly always (2.0–2.1 cores a Coil, `p63-measure.md`). In the Fallout `fo_workshop` is a plain menu (`oneoff.js:72`), so its entry
(`WORKSHOP_ENTRY`, shown while `anyCraft`) holds the button whenever 10 bracket is held and fewer than 2 salves. The salve card repeats, and
"Call it a day" means "nothing but repeatable work".
- Reproduction (`/tmp/p63rev/probe3.mjs`, `probe7.mjs`, every other card closed): ashfall and fo_ashfall hold for the trade with a core held;
  fo_ashfall holds with 45 dried bracket and 0 or 1 salves, and not with 2.
- The player has to spend a core they may want for the edge or the charm, or brew salves, to get the button back (part 3, P59 M1 / P61 L6).
- Fix: leave the trade out of `oneOffLeft` (it is an exchange, not work), and count the salve card as repeatable (in `REPEAT_MENUS`-like
  handling, or `anyCraft` without medicine for the hold).

**M3. Canon: the hunters' "ancient" jade-bracket salve contradicts the coughing house and the clinic.** `FIND.salveA1`
(`crafting_texts.js:18`): "The hunters of Ashfall have carried the salve for as long as they have carried spears". The prologue `FIND.salve`
("states the matter as law"), `SALVE_ITEM.note` ("the hunters swear by it") and both TRADE texts all assume a known village remedy. In the
prologue, though, the mother packs her son's infected wound with "spirit-herb paste" (`prologue.js:778`), James is the only one who knows the
fungus is antibiotic, the mother looks at two shelves of it "as if you had brought her the moon", and "Ashfall will remember it". The clinic
reads "Fifteen years of mycology, and it comes down to a stone well and a queue" (`ashfall.js:790`). A village whose hunters have always had a
bracket wound-salve would have used it on the boy. "Jade bracket" is also James's name for the fungus, in Old Hu's mouth.
- Fix (a canon call for the owner): the hunters teach the method (pound, boil, lay on the cut) for their own herb, and James puts jade bracket
  into it; or the salve's bracket is the hunters' new habit since James's clinic. Either way, cut "for as long as they have carried spears"
  and have the elder name his old herb, not "jade bracket".

## Low

- **L1. The salve can be used at full HP:** it opens whenever one is held (`forms.js:72`), and at full HP prints "+0 HP." and spends a salve
  (`probe4.mjs`). Fix: open it only below max HP (`g.james.hp < jamesHpMax(g)`), or say "+0" can't happen.
- **L2. The fight card doesn't say what the salve does.** `main.js:455` draws every `guard` action's tag as "defence +N this round"; the hold
  text (`main.js:1057`) says "Braces: defence +N this round." Neither gives the heal, the count held or "once a fight". "Braces" in the guard's
  hold now also names the armour's new Brace. Fix: a salve branch before `a.guard` (`heals N · M held · once a fight`), and another verb for
  the guard's hold.
- **L3. The Brace line skips `foeFill`:** `game.js:1521` uses `.replace('{foe}', e.name)`, so it prints "as The Bog-Mother lands" (also The
  Heartless and The Gardeners'…). Fix: `foeFill(GEAR_FIGHT_TEXT.brace, e.name)` after the piece.
- **L4. The Brace fires in spars and in Bao's unarmed brawl** ("Your bracket-felt vest locks rigid as Ya lands" / "as Bao lands": `probe4.mjs`).
  The pick barred the salve there and said nothing about the Brace, and the guard's label code says "no armour in a spar" (`forms.js:85`).
  Gear DR already applies in spars, so this may be fine; it needs one word from the owner, and a test either way.
- **L5. `CRAFT_FAIL.salve` names a time and a state the code doesn't keep:** "you strain the bracket back out to dry: an hour gone." In task
  mode on the long calendar the card at familiarity 0 is a week's work (`probe9.mjs`: "16 h 20 min in all" for a failure), and no bracket is
  dried (fresh stays fresh and spoils in 4 days). The other fail lines keep the time vague ("poorer by some hours"). Fix: drop "an hour" and
  "to dry".
- **L6. `fo_workshop`'s "Not today." moved from index 3 to 4** (`act1_fallout.js:505–506`). The comment at `crafting.js:35` and the test at
  `crafting.test.mjs:391` ("no index moved") say otherwise. Harmless by grep: an exit stores no familiarity, `oo:`, carry or gain key. Fix:
  correct the comment and the test name, or append the salve's card after the exit as in the prologue.
- **L7. Salves held at the crossing come back on every Act 1 rewind** (`probe5.mjs`: three rewinds, 2 salves each time). That is the
  hammerspace rule, but the FAQ's salve sentence and the Bone-work note speak only of "pieces" (part 3, P59 L2). Fix: half a sentence in the
  FAQ ("salves held when Act 1 began come back with it").
- **L8. `tests/tools.test.mjs:1964` lost its `${`:** it now prints the literal "(((Date.now() - t0) / 1000).toFixed(1)} s)". It looks like a
  stray edit. Fix: restore the old line.
- **L9. `tests/lib/smartfight.mjs:40`:** the new JSDoc for `SMART_SALVE_AT` sits between `smartAction`'s long doc comment and the function,
  so that comment now documents the constant. Fix: put the constant above the old comment.
- **L10. The Archive's `recipesNote` (`archive.js:152`)** says "one piece a slot a Coil… A rewind takes the pieces", and it now lists a salve
  that isn't a piece. The FAQ's salve sentence leaves out "not in a spar or a brawl". Fix: one clause in each.
- **N1 (a note, not a fault).** In the real build the Careful bots used 37 salves in 40 games (0.93 a game; 36 trades, 102 batches). The
  measure's SH-h line has 407 in 200 (2.0 a game). The sample is small and H1/M1 change the supply, so read the full check's numbers against
  `p63-measure.md` before the baseline moves.

## Test gaps

- **TG1 (H1):** the salve card is only tested through `card.do(g)`. Run `workshop:7` / `fo_workshop:3` with `T.runTask` on a double band
  and assert exactly 2 salves and a gain line that matches.
- **TG2 (H2):** no `runTask` test of the trade. Carry it (start at 11:00 on the long calendar), spend the core, run "Go on", and assert no
  salves come without a core.
- **TG3 (M2):** no `oneOffLeft` test with the trade open, or with the Fallout's salve card after one salve is used.
- **TG4 (M1):** nothing pins whether the trade and the prologue salve card repeat in a Coil in task mode, or what familiarity the trade
  gives; write the intended rule into a test.
- **TG5 (R6, R14 missed):** nothing asserts the salve round gives ground: the guard bonus on the defence roll, a big blow avoided, a shown
  lunge at Yuki covered, and `fightAction` turning a stale salve tap into `guard` / `cover`.
- **TG6 (R8 missed):** only the spar is tested; add Bao's `unarmed` brawl (the salve closed, `cover` in its place).
- **TG7 (R7, R9 missed):** the Brace's edges: a blow that lands 0 after the half-landing must not spend it; the big blow halved before the
  doubling (an odd blow, e.g. 3 → 1 → 2, not 3 → 6 → 3); the Qi shield soaking all; a non-flyer kept off by the air (no Brace, wait not
  spent); a flyer that lands.
- **TG8 (R11 missed):** the heal is tested at one max HP where round and floor agree; add one where they differ (max 30: round 4.5 → 5, floor 4).
- **TG9 (R3 missed):** the trade's "from the Coil after" is tested only through `coil.known`. Set `flags.rc_salve` alone (the Coil of the
  find) and assert the trade is hidden.
- **TG10 (L7):** no test of salves held at Act 1's start through an Act 1 rewind.
- **TG11:** `GEAR_FIGHT_TEXT` (salve, brace) and `SALVE_ITEM.note` are in no textlint pool (`tools/textlint.mjs:272`, `:290`: `fight` walks
  TELL/SAY/FOE_TRAITS only; `craft` takes GEAR_NOTE but not the salve's item note). The trades reach `results` only through the sampler.
- **TG12 (M3):** pin the owner's canon call once made (a word from the coughing house's premise against the salve finds).

## Planted faults

Faults file `/tmp/p63rev/faults.json`, run with `node tools/mutate.mjs … --jobs 2`, first with `--cmd "node tests/crafting.test.mjs"`
(`/tmp/p63rev/mut1.md`), then the misses with the default story test (50 games, `/tmp/p63rev/mut2.md`).

| Fault | What it breaks | crafting.test | story.test (50) |
|---|---|---|---|
| R1 | the salve card at 2 held | caught | — |
| R2 | the trade with no hold cap | caught | — |
| R3 | the trade in the Coil of the find (`recipeLearned`) | **missed** | **missed** |
| R4 | the charm and the salve found on one screen | caught | — |
| R5 | the salve heals past max HP | caught | — |
| R6 | the salve round doesn't give ground (no `guard = true`) | **missed** | **missed** |
| R7 | the Brace spent on a blow that lands 0 | **missed** | **missed** |
| R8 | the salve open in Bao's unarmed brawl | **missed** | **missed** |
| R9 | the Brace after the big blow's doubling | **missed** | **missed** |
| R10 | a weapon piece braces too | missed | caught |
| R11 | the heal floored, not rounded | **missed** | **missed** |
| R14 | the salve action without `guard: true` | **missed** | **missed** |
| R12, R13, R15 | neutral or fix candidates (the trade refuses without a core; the trade `paysAtStart`; the bots skip styled fights) | pass, as expected | — |
| R16 | `whole: true` on CRAFT.salve | caught (CRAFT pinned by JSON) | — |

7 real faults are missed by both commands (R3, R6, R7, R8, R9, R11, R14); R10 only by the crafting test. The builder's own
`project/research/p63-faults.json` was not rerun here.
