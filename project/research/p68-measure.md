# P68 measure: G6's last push, FN (footnote words) and the Long Forest's entries (2026-11-30, from v0.11.299)

## How

- The story as rendered: `node tools/textlint.mjs --corpus` (4,182 renders, 335 scenes, every sample state); a term counts for a scene when any render of its text holds it (labels and pools left out).
- The bots' screens: a scratch copy (/tmp/p68) with a recorder on scene entry (`go()` in js/core/story.js: the game's seed, Coil, scene), `tests/models.test.mjs --model M --games 100 --off 0 --workers 1`, four bots, 100 games each. "Screen draws" are scene entries with repeats of the same screen collapsed.
- `face` counted in its honour sense only (lose / save / cost face, "face is saved"); the body's face left out.

## The words in the prose (of 335 scenes)

Qi 40, tribute 32, Convergence 29, Crimson Lotus 23, the realms' names 17, hammerspace 15, meridian 10, Heaven 10, Hearth Tree 9, tribulation 8, face 6, beast core 5, Saturation 4, root-kin 3, Coil 2, spirit grass 0 (only in result lines and the hammerspace: SG-h).

- TS-12 (as offered, with spirit grass): 98 scenes, at most 5 on a screen. TS-16 (+ Convergence, meridians, Heaven, hammerspace): 130 scenes, at most 7.
- A game meets (of 12): Careful 10.0, Completionist 10.8, Rusher 8.9, Sociable 10.0; of 16: 14.0 / 14.8 / 12.9 / 14.0.

## The marks a game shows

| | Careful | Completionist | Rusher | Sociable |
|---|---|---|---|---|
| screen draws a game | 3,056 | 2,392 | 2,958 | 3,409 |
| MK-s: draws with a mark / marks | 1,205 / 1,697 | 918 / 1,255 | 916 / 1,278 | 1,246 / 1,742 |
| MK-f: words met / screens with a first mark | 10.0 / 9.0 | 10.8 / 9.8 | 8.9 / 7.7 | 10.0 / 9.0 |
| MK-f: words met in Coil 1 | 8.6 | 9.4 | 4.0 | 8.6 |

First met (the commonest screens): Qi the clearing, the scan, Yuki's check; Saturation the breakthrough; the Coil the Coil's end; the tribute and the Crimson Lotus Mei Lin on the slope; root-kin Yuki's form; Hearth Tree the hollow, the epilogue; the realms the meridians; beast cores the lore box, the jackals; face (honour) the tribute's loss, Ya; tribulation Mei Lin, the supper.

## The build's stop (SG-h)

Heaven: 10 scenes; met in 100 of 100 games for each bot, first at Mei Lin on the slope (63–66) or Old Wen (34–37); with it a game meets 9.9–11.8 of 12.

## The Long Forest

The bots never take "Stay lost" (0 of 400 games reach `lf_hub`). The packets' own runs (`tools/packet.mjs`): the falls in 26 games, the stag's choice from the forest's day 3, once (5 of 26). The deep zones are door cards on the camp's screen (`lf_trials` a door menu, its text never drawn).

## As built (RV-A)

`face` marks exactly the five honour texts (Mei Lin on the slope, Gao Feng talked down, Ya's three). No balance effect: nothing the bots, fights or checks read (the full check's numbers as v0.11.299's).
