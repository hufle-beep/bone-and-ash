# Cold review: v0.11.293 (P61-A + SB-r + D1), Opus

Read: the brief, both checklists, the diff, the packet (rr_scout, rr_elk_won, wyrm_won, ring_won, guardian_won, heart_core_after, bl_train, rt_ashfall), canon-card, and only the scenes around each change (grep, line ranges). Ran in a scratch copy: crafting 144/0, saves 1601/0 (39 files), archive 348/0, faq 63/0, news 19/0. The tasks test did not finish within 600 s on this 2-core box, so it was not measured. Experiments: /tmp/p61r/exp/t1.mjs (task cards), t2.mjs (splitLine and tics on every new line: only the haul line is a gain, no tics).

## High
None.

## Medium

**M1. The Blackroot bench cards disappear once the day's drills are done** (act1_blackroot.js:746 `Train.` show; tasks.js taskCards `if (!doneToday && !choiceOpen(g, entry)) continue`).
Task mode only draws a menu's cards while the hub's way into that menu is open. The way into Practice (`Train.`) shows only when `!late(g) && trainLeft(g)`, and `trainLeft` checks only the four once-a-day drills (spar, darts, needle, footwork). The craft cards are not counted. Measured (t1.mjs, rr_hub at 09:00, antler and scale known, materials held): fresh day `bl_train:5:open, bl_train:6:open`; after the four drill day-marks are set: `[]`. The same happens on any day Ya is away and the other three drills are done.
Why it matters: WB-t says "a bench card in the three region hubs' Practice … shown while a known recipe's materials are held". In play, a player who does the drills first, or who comes back later in the day, never sees the bench. Their only chance left is the Return's last day. The bots' 4.00 / 4.06 came from a scratch copy where pieces were made "as soon as the materials are held", which doesn't go through this gate, so the real build may come out weaker than measured.
Suggested fix: count the craft cards in the entry's gate, e.g. `trainLeft = … || BL_TRAIN_CRAFT.some((c) => c.show(g))`. Check first that importing from crafting.js doesn't create an import cycle. Add a test that goes through `T.taskCards` on rr_hub with every drill done.

**M2. The hull-shard charm can only be made on the path where the guardian is fought and killed** (act1_heart.js:277, 727, 787; gear.js `shard.need: { ship_shard: 2 }`).
Where shards come from: ring_won gives 1, guardian_won gives 2, and heart_core_after gives 1 only when none is held. guardian_calmed (the sung ending) and guardian_lost give none. So the most a Coil can collect without guardian_won is 1, and the charm needs 2. guardian_won shows in 72 of 200 bot games (the packet), so the charm is reachable in at most about 36% of Coils, and never by a player who always sings the guardian to rest. The find still teaches it on those paths: heart_core_after's find fires exactly when the player holds 0 shards and will end up with 1, and its text says "Two pieces …". The Archive then lists the recipe as "can be made" for good.
The options file says "Completionist: shards 2 a Coil" and puts the charm's effect at 0 for Careful (it comes after the rot-ape), but it doesn't list this path split. It is a balance and canon call (a reward for killing the guardian), so it goes to the owner.
Choices for the owner: give 1 shard on guardian_calmed (its scene already treats the frame as kept: "Keep it …"), or lower the cost to 1 shard plus a core. Either way it is a balance change and needs numbers first.

## Low

**L1. James names the root-wyrm before he has met it or heard of it** (crafting_texts.js SCOUT_SHED: "four scales of a root-wyrm's old skin").
The Scout runs on days 65–68 and the wyrm on day 70 (the packet), so the Scout always comes first. The first mention of the wyrm in play is a day-2 quiet morning ("Still there," she says of the wyrm), and rr_end's "It lives in the split" is written as news. Day 1's Scout narration gets there first (canon: "nobody knows what they had no way to see"). The Results line names the item too, which can't be helped.
Fix: give the name to Ya ("'Wyrm,' says Ya of the second lot, and nothing more") or describe the scales without naming the beast.

**L2. The Scout's reply puts two Ya lectures in a row, and both end on the same beat** (scoutShed: SCOUT_SHED, then FIND.antler, then FIND.scale).
FIND.antler ends "…will hum at it, next time you sit down to work", and FIND.scale ends "A coat, then, when there is a bench and a few quiet hours". It is also a little out of order: the antler "vanishes into nowhere", then Ya "holds up one of the scales" that went into James's arms in the same breath.
Fix: when both finds come together, end the first one before its closing line, or join them with a bridge ("She keeps one scale back.").

**L3. The find sits under heavy scenes.** FIND.shard ("That is a hypothesis. It wants a bench.") is the reply under ring_won's Tamsin cup ("You hold it for longer than you would want anybody to see") in 159 of 200 games. It also sits under guardian_won (a dog killed for guarding its house) and under the seed's "finished" beat. This is the "pool blind to its scene" kind from the checklist. On guardian_won it also says "a shard … you have not put it down" (one shard) directly under "+2 Hull-shards".
Fix: a quieter variant for these three scenes, or open the find with the cup or the frame. At least make it plural where two shards were just taken.

**L4. Two fail lines contradict the Qi cost.** CRAFT_FAIL.antler says "poorer by some hours and nothing else", and CRAFT_FAIL.shard says "it cost only the sitting". A failure also spends 3 Qi (paid at the start, `qi: 3`), and the FAQ says so ("a failure costs the time and the Qi"). P59's fail lines already do the same ("Only the hours are gone").
Fix: drop "and nothing else" and "only".

**L5. The Coil screen's bench sentence when both tiers are fresh** (coil.js benchR, coil_scenes.js). If a prologue recipe and an Act 1 recipe are both learned in the same Coil, the screen says "2 recipes learned this Coil: made from the next Coil, at a bench." That is loosely true of the Workshop too, so it isn't wrong.
Fix if wanted: "at a bench or the Workshop" when both kinds are fresh.

**L6. A craft card holds back "Call it a day" on rt_ashfall** (oneoff.js oneOffLeft: `c.to === hubId && c.check` returns true). While materials are held and the slot is lower, the button doesn't come, even when Qi is under 3. The palisade does the same (`qi: 8`), so it is consistent. Noting it so it is a choice, not an accident.

Checked and fine:
- CL: `craftShows` uses `<` and `makeGear` refuses a lower grade. F2 and F1 below confirm this. The Archive's three states (made, a better piece is held, can be made) are correct. A lower grade can come back only from the Act 1 snapshot, as GR intends.
- The finds are once in the whole game (`recipeLearned` reads `coil.known` or the flag; the rewind carries the keys).
- `rr_shed` is a world flag and not in KEEP_FLAGS. It is redundant with ONCE_MENUS `rr_scout` in task mode, which does no harm.
- The cards are appended last: bl_train 5–7 come after "Enough.", and rt_ashfall's three come after mother_time.
- deadMenuHub: bl_train is the only menu shared by several hubs, and `c.to !== g.scene` skips every card that stays in the menu. The story test's P9A loop catches the old code (F9).
- splitLine on every new line: only the haul line is a gain. No tics.
- Canon: Ya teaches the edge and the coat, the charm is James's own, the ship is never named, no "Selene", and the lab coat is canon.
- Saves: old saves load (saves 1601/0), and nothing is renamed.

## Planted faults (tools/mutate.mjs, `--cmd "node tests/crafting.test.mjs && node tests/story.test.mjs --games 50 --workers 1"`, /tmp/p61r/mutate.md)
11 caught, 2 missed, out of 13.
- Caught: F1 `<=` in craftShows; F2 makeGear without the grade guard; F3 the edge off darts; F4 the Archive's `better` inverted; F5 the Scout's haul every time; F6 the Return's cards up to 21:00; F7 the cards inserted before "Enough."; F8 no find on the seed's shard; F9 deadMenuHub reverted; F10 benchR `every`; F13 `rr_shed` in KEEP_FLAGS.
- Missed: **F11** (a cut to CRAFT_DONE.shard) and **F12** (a change to SCOUT_SHED).

## Test gaps
- **TG1 (M1):** no test reaches the bench cards through task mode. Section H calls `show()` and `do()` directly. Add: rr_hub (and dw_hub, ah_hub) with the recipe known and the materials held, all four drills marked → `taskCards` lists `bl_train:5`. Also test it at 19:00 (it should be gone: `late`).
- **TG2 (F11, F12):** the D1 texts are pinned only by being present, and SCOUT_SHED is compared with its own constant (`out[0] === SCOUT_SHED`), which pins nothing (checklist v0.11.243 TG-C1). Pin a word or two of each text the owner picked (e.g. "sample size one", "hands a child its shoes", "roof slates", "vacuum"), or a hash of the three tiers' texts.
- **TG3:** the crafting texts (FIND, CRAFT_DONE/FAIL, GEAR_NOTE, SCOUT_SHED) are not in textlint's POOLS. Its result sampler doesn't hold the materials or the scenes' enter lines, so the game's own tic and reused-run lint never sees them (checklist v0.11.181 TG4). This was already true since P59. Add them as a pool.
- **TG4 (M2):** nothing tests the shards a Coil can collect on each guardian path (won / calmed / lost × ring done or not). One test makes the owner's call visible.
- **TG5 (L6):** "Call it a day" on rt_ashfall with a craft card open is untested either way.
- **TG6:** the H section's Scout test calls `lp.do(x)` directly. A `runTask(g, SCENES, 'rr_scout:0')` from rr_hub would also cover ONCE_MENUS and the menu text drawn above the reply.
