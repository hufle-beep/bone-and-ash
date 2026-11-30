# P68 cold review (v0.11.300: footnote words + the Long Forest in What James knows)

Scope: the diff, `js/core/words.js`, `js/main.js` (proseHtml, openWord, the handlers, renderFaq), `js/core/faq.js`, `js/core/knows.js`, both text files, the tests; the corpus (`/tmp/p68/corpus.json`) scanned with the live regexes; packets lf1/lf2. Tests run: words 54/0, knows 74/0, faq 63/0. Planted faults: 18 through `tools/mutate.mjs --jobs 1` (words + knows + faq tests).

**No High findings.** Markup is safe. `md` escapes every `& < > "` before marking, so no word regex can match inside an entity (`&quot;`, `&amp;`). The split on `(<[^>]*>)` keeps matches out of tags and attributes. A word is removed from `todo` after its first mark, so nothing is marked twice. `\b` stops a match inside a longer word, and nothing matches across a `<br>`. Fights, replies, memory and music lines are never marked. The tap returns before any button handling. The hold-tip only listens on `button.card`, `button.choice` and the bars, so a word tap can't start it. Enter and Space aren't hotkeys. "Read it all again", the menu, tabs, a new game and skip all behave as specified (skipped scenes are never drawn, so their words are never met).

## Medium

**M1 `js/core/words.js:144`: `face` misses the honour sense where the game first uses it.** The corpus has 5 honour uses. The regex marks only Ya's three (Act 1). It misses:
- `herb_girl` (Day 1, the scene that introduces the idea): "…an outer disciple of the Crimson Lotus. **Face is owed.**" The capital F isn't matched, and nothing in the regex covers "is owed".
- `gao_talked`: "…will cost him **what face** he has left." "cost him what" is not in the lookbehind.

As a result the honour sense is first dotted in the Blackroot, while the prologue uses it unmarked. Suggested regex, measured on the whole corpus: it marks exactly those 5 texts and none of the body uses ("her face", "still face", "Pock-Face", "his whole face", "Give the god a new face"):
```
re: /(?<=\b(?:[Ll]ose|[Ll]oses|[Ll]ost|[Ll]osing|[Ss]ave|[Ss]aves|[Ss]aved|[Ss]aving|[Gg]ain|[Gg]ained|[Gg]iving|[Cc]ost|[Cc]osts) (?:his |her |their |your |its |my )?)face\b|(?<=\b[Cc]osts? (?:him|her|them) what )face\b|\b[Ff]ace(?= (?:is|was) (?:saved|lost|owed)\b)/
```

**M2 `js/core/knows.js:98` + `knows_texts.js` lf_white_stag: the heard line gives away a gated, rare encounter.** The entry shows from the first read of `lf_hub`. The stag's choice, though, shows only from `lfDays(g) >= 3`, before 17:00, and once (`lf_stag`; `longforest.js:281`). The bots met it in 5 of 26 games. So from the Long Forest's first morning the Archive says "Something white keeps to the trees past camp. It is not Yuki, and does not run from me", and many players will never be offered the stag. Fix: list the stag only once read, `{ s: 'lf_white_stag', p: 'forest', at: ['lf_white_stag'] }`, and add `lf_white_stag: ['lf_hub']` to the knows test's TG1 `EXTRA`. Then it appears with its known line only. The alternative is a heard line that names nothing, which is the owner's call. The other nine are fine: their choices show from day 1, with the usual hour and daily limits.

## Low

**L1 `js/main.js:244`: marks drop on the way back from a meta scene.** `againView` counts a return from `breakthrough` or a TIMELESS scene (`yuki_form`, `meridians`, `ns_warn`, `col_warn`, …) as the same visit (`META_BACK`, newVisit false). But `wordsVisit.id` was replaced by the meta scene's id, so `wordsVisit.id !== v.id` resets it. Example: lf_hub → change Yuki's form → back, and lf_hub's dotted words are now plain. MK-f says marks stay "while that visit lasts". Fix: reset only on `a.newVisit`, and don't let a META_BACK scene take over the set (e.g. keep `{ id, on }` per id, or skip the reset when `META_BACK(v.id)` or when returning from one).

**L2 Early knowledge in three word lines at their first screen.**
- `realms` is first dotted at `yuki_check` (Day 1, before any local): "Mine can't be sensed here, so I am filed under "mortal"". He learns this at `herb_girl` / `mei_lin`.
- `lotus` is first dotted at `herb_girl`, which never names Ashfall: "Ashfall pays it…".
- `tribute` is first dotted at `herb_girl`. "A calendar and a post" comes before the post is seen (`village`). "Grass, grain and children" is Old Wen's triad near verbatim (`wen_lesson`, `pool:sky_flew`), shown a scene before `lore` tells of the children.

Suggested texts:
- tribute: "A protection racket with a due date. The villages pay the Sect in kind; nothing I can identify comes back."
- lotus: "Government, church and landlord under one flower. The villages pay it, fear it and would be offended if I said so aloud."
- realms, second sentence: "Here each one is also a rank, and everyone can feel who stands where." (owner/Fable call).

**L3 Drop cap (`css/style.css:82`).** `ns_warn` and `col_warn` ("Saturation …"), and the Nascent Soul `breakthrough` text, start their first paragraph with a marked word. The floated `::first-letter` gets no propagated text-decoration, so the dots start at the second letter. Fix: skip a match at offset 0 of the first `<p>` (the word is dotted at its next match or on the next screen), or accept it.

**L4 The box outlives its screen (`js/main.js:1139`).** `#tip` closes only on ✕, Esc, resize, a scroll in PC "beside" mode, or a tab change. After a word tap and then a story tap, the box stays over the next screen. On a phone that is the bottom bar (up to 50vh, over the cards). On a PC it floats where the word was. Hold-tips share this, but a tap is the casual gesture and day 1 has several words. Fix: hide `tipEl` when `render()` draws a new screen key, or on a view click outside `[data-fn]`.

**L5 The FAQ gate lags one render (`js/main.js` render).** `faqUpdate()` runs before `renderStory()`, so the first word met opens `words` (and the FAQ tab's dot) only on the next tap. Fix: call `faqUpdate()` from `wordsOn` when `r.added.length`.

**L6 Accessibility.** `#tip` keeps `aria-label="Card details"` for a word box, and focus stays on the word. Fix: set `tipEl.setAttribute('aria-label', wordName(k))` in `openWord`, and reset it in the hold path.

**L7 Repeated joke on one FAQ entry.** The face line ends "less peer review", and Yuki's aside under the same entry is "Mine is under review, and failing." Suggest changing the face line's last sentence to "I have published papers on thinner evidence." (owner call; the aside is YA-a).

**L8 Nits in the LF entries.**
- `lf_bone_depths`: the heard line says "bone field" while the name and scene say "Bone Field".
- `lf_old_roots` k: "they still hold the tune" against the scene's "Not a song. The memory of one."
- `lf_tree_view` k: "I am not going yet." stays in the Archive after the Heart.

All are acceptable as written. The canon checks passed: the falls (an hour upstream, success or −4 HP), the seclusion cave, the Hearth note, the river, the poacher and the Tan brothers (every form), the deep zones' foes, and "Heaven's verdict" are outcome-proof against every branch in lf1/lf2. None of the 12 word lines conflicts with the canon card (James never dies, no tribulation for him, locals can't sense him, Yuki born the same day).

**L9 `tests/story.test.mjs:7340`.** The fold pin now accepts the old OR the new line, so reverting the `wordsOn` wrap passes the story test. The words test E still pins it, so this is a note only.

## Test gaps

- **TG1 (M1):** mark the real texts.
  `const t = SCENES.herb_girl.text(ga); assert(marks(markWords(paras-like(t), all).html).some(([k]) => k === 'face'))`, the same for `gao_talked`. Then over every scene text on ga and gb: every `face` mark lies in `herb_girl | gao_talked | ya_challenge | ya_won | ya_lost`.
- **TG2 (R4–R7 missed):** the main.js wiring. Pin by source:
  - `markScreen(html, st.w || (st.w = {}), wordsVisit.on)` and `if (r.added.length) faqSave();`
  - `if (fn) { openWord(fn); return; }` and `tipEl.innerHTML = h; tipEl.hidden = false; placeTip(el);`

  Add a browser part: tap a `.fn` → `#tip` visible with `<b>Qi</b>`; Enter on a focused `.fn` does the same; reload → the same screen's word is plain and `boneash.faq.v1`'s `w.qi === 1`. (mutate can't measure the browser test.)
- **TG3 (R11, R12 missed):** pin every D1 line, not 2 of 12 and 2 of 10. Map each key to its first four words, e.g. `{ qi: 'What I breathe in,', tribute: 'A protection racket with', … }`, and for each LF entry `h` and `k`, `startsWith`.
- **TG4 (R14 missed):** word boundaries.
  `assert(markWords('<p>Qilin, Coiled, Heavenly, Tributary, Foundations, Hearth Treeless</p>', all).marked.length === 0)`.
- **TG5 (M2):** with `seen: { lf_hub: 2 }` the stag row is absent (after the fix). Or, if the heard line stays, a real game at `lfDays` 0 shows no stag row.
- **TG6 (L1):** a return from a META_BACK scene keeps the marks. This is easiest if the reset rule moves into `words.js` as a pure `visitSet(prev, id, newVisit)` that the test can drive: lf_hub → yuki_form → lf_hub keeps `on`; lf_hub → lf_falls → lf_hub resets it.
- **TG7:** a real-engine walk. A Coil-2 game taken into the Long Forest by its real choice: `g.seen.lf_hub` is set and `knowsView` shows the forest part with its rows. Then the Bone Field door card run through task mode marks `lf_bone_depths` known. Today G only fakes `seen`.

## Planted faults (`tools/mutate.mjs --jobs 1`, cmd: words + knows + faq tests)

| Fault | What it breaks | Result |
|---|---|---|
| R1 | markWords scans tags too (`i += 1`) | caught |
| R2 | the visit doesn't keep marks | caught |
| R3 | every match marked (no splice) | caught |
| R4 | `faqSave` dropped from wordsOn (met not stored) | **missed** (TG2) |
| R5 | wordsOn passes `{}` as met (every word on every screen) | **missed** (TG2) |
| R6 | openWord never unhides the box | **missed** (TG2) |
| R7 | the tap does nothing | **missed** (TG2) |
| R8 | faqCheck doesn't pass `st` (gate never opens) | caught |
| R9 | faqText drops `w` | caught |
| R10 | `face` marks any face | caught |
| R11 | tribute line changed | **missed** (TG3) |
| R12 | stag heard line changed | **missed** (TG3) |
| R13 | stag entry's hub wrong | caught |
| R14 | `Qi` without `\b` | **missed** (TG4) |
| R15 | box without a close button | caught |
| R16 | Enter without stopPropagation | missed, harmless (Enter and Space aren't hotkeys) |
| R17 | the Words entry lists every word | caught |
| R18 | deep zone only via the never-drawn door menu | caught |

10 caught, 8 missed (7 real gaps, 1 harmless). Faults file: `/tmp/p68/rvw/faults.json`; report: `/tmp/p68/rvw/mut.md`.
