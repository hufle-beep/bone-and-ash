# P70 SR: G7's status read (v0.11.302, owner pick P70-A; read 2026-11-30 from v0.11.301 by code grep, one line of evidence each)

The three systems lines of `roadmap-2.md` section 4 ("Group e's design lines"): 46 items. **Done** = built, or built in another shape that covers it; **part** = some of it built; **open** = nothing found in the code. Where the open ones go: open, options later (G7's next push).

## Relationship and text systems from the dating sims and visual novels (#95–#120, 20 items)

| Item | State | Evidence |
|---|---|---|
| Beats across Coils (#95) | part | `remember.js` memory lines for each talk beat (RL), `romance.js` remembered lines; `mei_talks` still resets every Coil |
| Fold per paragraph (#96) | done | v0.11.133 FP (`g.read`) |
| Line picker order (#97) | done | v0.11.134 LP (`core/lines.js`) |
| Pool kinds (#98) | part | in order and cycles of six by hand (`% 6`), no declared kind |
| A story beat opens the next tier (#99) | part | `romance.js` TB tier beats (closing paragraphs at tiers), no gate |
| Tell them what you know (#101) | open | two one-off tells (`told_hearth`), no card |
| Friendship perks by tier (#102) | open | none (balance) |
| The Coil screen's numbered Yuki lesson (#105) | open | `coil_scenes.js` Yuki lines fixed |
| A beat scheduler (#106) | part | TB: one beat a carrier a day |
| Shared meals (#107) | part | the communal pot (v0.11.181, `kitchen.js`) |
| Gifts with tastes (#108) | open | none (balance) |
| Yuki's lines never repeat in a save (#109) | open | the Coil screen's "Expect to hear it quoted" fixed |
| Person pages (#110) | open | What James knows has places and people's places, no person pages |
| A visible lock naming what is missing (#111) | open | `req` strings only ("needs 10 Qi") |
| A neglect warning (#113) | open | none (owner's call in the line) |
| Status in words beside numbers (#114) | open | the James tab's numbers; the Sect row (v0.11.297) is the only word row |
| Introductions by skill (#115) | done | moot: Old Hu dropped |
| Meanwhile pages (#117) | open | none |
| A looper's detail added to a known talk (#119) | part | EC echo scenes, RL remembered lines, memory lines |
| A rival track (#120) | open | none (balance) |

## Realm flavour and text systems from the cultivation games (#121–#141, 12 items)

| Item | State | Evidence |
|---|---|---|
| The realm sheet | done | v0.11.164 RS (`lore.md`) |
| Realm flavour by evidence (#122) | part | `sky_witness`, `a1_sky_seen` lines; locals by realm partly (v0.11.185, v0.11.189) |
| James senses others by realm (#124) | open | none |
| Heaven's verdict ladder (#121) | done | `prologue.js` `BT_REALMS` (each realm's breakthrough text) |
| Others' breakthroughs (#125) | open | none (Act 2 in `research-2.md`) |
| Work cards led by a named person (#128) | open | none (balance) |
| Echo scenes (#129) | done | `romance.js` EC |
| Face-slap rules for Fable (#130) | open | not in `lore.md` or `canon-card.md` (docs only) |
| A lost deadline names the shortfall (#131) | open | `coil_scenes.js` lines by `why`, no shortfall |
| Something unusual every Coil / while you were away (#139) | open | none (balance) |
| The beaten young master returns (#140) | open | none (or Act 2) |
| The world before the tribulations (#141) | open | none (canon call) |

## Text systems from the games (#48–#83, 14 items)

| Item | State | Evidence |
|---|---|---|
| The line picker (#48) | done | v0.11.134 LP |
| Story ladders per card (#49) | done | the rewrite's SW / SR (v0.11.168–170): the silent work cards' successes by day |
| Foreknowledge choices (#50) | part | `KEEP_FLAGS` knowledge kept; a few choices read it (`replayExplore`, `told_hearth`) |
| The Coil screen by cause and count (#51) | part | `coil_scenes.js` text by `why`; no count |
| The Journal stored as ids (#57) | open | not found (unverified by a save read) |
| Village happenings by seed (#59) | open | none (balance) |
| Yuki's take on jobs, levels per Coil (#60) | open | `yukiJobLabel` only (balance) |
| Favour across Coils (#61) | done | the head start and the ×3 catch-up (v0.11.16 C1) |
| The hub line follows the act (#68) | open | not found |
| Lines only loopers see (#69) | part | memory lines, RL, EC |
| "Has something to tell you" (#70) | open | none |
| The first-time text marked (#71) | part | the fold by paragraph shows new paragraphs open; no mark |
| Hunger lines at Fed thresholds (#82) | part | one line under 30 (`wilds`, the hubs) |
| Scratch Yuki (#83) | open | none |

**Totals:** done 9 (the realm sheet, #96, #97, #48, #121, #129, #61, #49, #115); part 12 (#95, #98, #99, #106, #107, #119, #122, #50, #51, #69, #71, #82); open 25 (balance 7: #102, #108, #120, #128, #59, #139, #60; canon or Act 2 3: #125, #140, #141; text or UI 15). P70's options said 11 part and 26 open: #71 (the first-time text marked) read again while writing this, part (the fold shows a new paragraph open, with no mark).

**The other five design lines** (whose relationships; the repeating replies; relationship cards and texts in sequence; story beats, cooking and music; the realm-flavour story pass): done, moved word for word to `roadmap-done-7.md` in v0.11.302 (DS-r2), each with its closing note.
