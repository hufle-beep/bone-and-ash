# P64 cold review brief (Opus): v0.11.296, G5's ninth push, the stances

You have not seen this build. Review it cold, from `project/review-checklist.md` (how to read, the text lists), `project/review-checklist-code.md` (code and tests) and `project/review-checklist-3.md` (menus, finds). Report high / medium / low findings and test gaps (TG), each with file:line, a reproduction where you can, and a fix proposal in your own words. Do not edit the working copy (`/home/claude/bone-and-ash`); scratch copies under /tmp only. Planted faults: write them as a faults file and run `node tools/mutate.mjs <file> --cmd "node tests/stances.test.mjs" --jobs 1` (the format in `tools/mutate.mjs`'s head; use another `--cmd` where a fault needs another test); report which the tests miss. Claude's own 9 faults are in `/tmp/p64review/faults.json` (all caught; plant your own). Do not run `tools/check.sh` or the bot models (the machine is busy); single test files are fine. Read excerpts (grep, line ranges), not whole story files.

## What the owner picked (fixed; review the build against it)

- **P64-A** (`claude/p64-options.md` in the project; the numbers summarised here): **ST-a1 + BR + PK.**
  - **ST, stances** (`js/core/game.js` STANCES and the helpers after it; the round in `stepNoDice`): Rooted DR +1, Guard +1 more, his hits −1; Flowing defence +1, his attacks 1 harder (the check's bonus −1); Striking his hits ×1.5 (rounded), defence −1. Taken in a fight at any time, free (no round), held until changed or dropped, not kept between fights (`g.combat.stance`); not in a spar or a brawl; never in the prologue (also on a whole-game pass: `inAct1`). The hit's stance part comes after the glance halving and before the foe's armour and moods; Rooted's DR after the 'blow' Insights. A line at the next round's start when the stance changed (take or drop), once.
  - **BR, the bots' rule** (`tests/lib/smartfight.mjs` smartStance, smartAction's first line): Striking while a heavy foe is in the fight or darts can be thrown from the air at foes that can't fly, else Rooted; taken once at the fight's first move; a stance already taken kept.
  - **PK:** clean or barbed parked on `roadmap-act2.md` (docs, written after this review).
- **SA-C (a stop while building, `claude/p64-start-options.md`):** the Insight `stances` is given at the end of James's first Coil, any act (`coil.js` endCoil sets the flag; the rewind adds it to `coil.known` as every Insight), usable from Act 1 on. An old save with a rewind behind it (`coil.n > 1`) gets it at load (`game.js` archiveFill). The measured T3: Careful 3.90 → 3.71, the Sociable 3.94 → 3.94; the prologue and the tribute unchanged.
- **D1:** Fable's 14 texts with Claude's CF1–CF4 (`claude/p64-drafts-options.md`): STANCE_TEXT in game.js, REMEMBER.stances in coil.js, the Insight's name "Old footing" in archive.js, the FAQ entry "Stances" (faq.js, numbers from the table) and Yuki's aside (faq_yuki_texts.js).
- UI (`js/main.js` renderCombatCards and the hold text; `css/style.css`): a Stance row of three buttons above the Fight cards when open; a tap takes, a second tap drops; the attack cards' check and damage and the Guard card's defence include the stance. The Archive's row for the stances (no power kind: archive.js `ARCHIVE_TEXT.stance`). What's new 0.11.296 (news.js).

## Where to look

`git -C /home/claude/bone-and-ash diff` (the working copy against HEAD). Tests: `tests/stances.test.mjs` (new), `tests/archive.test.mjs` (the 18th Insight, the finds now including the stances at a first Coil end), `tests/faq.test.mjs` (25 entries), `tests/tasks.test.mjs` MA3's pin. The canon card: `project/canon-card.md`.

## Questions worth your time

1. Can a stance be taken or still act where the pick says it can't (the prologue, a whole-game pass's prologue, a spar or a brawl, a saved fight from before, a fight after one where a stance was held), or not where it should (Act 1 after a Coil-1 tribute win, the Long Forest, an old save)?
2. Are the effects applied exactly once and in the measured place (glance, double, proud and hungry moods, the Qi blast, darts at several foes, the flail's sweep, the needle, the field, Yuki's and the construct's hits, the Qi shield, the Brace, the big blow, a failed run)? Does any number shown on a card or hold text disagree with what the round does?
3. The Insight at the first Coil end: every way a Coil ends (collapse, beast, tribute, Shen Qiu, choice, clear, "Not yet" back), the Coil screen's "new this Coil" counts, the Archive, feats and memories (18 Insights now), the kept pass.
4. The bots' rule against the measured rule (heavy at the start, the air, flyers); any test or tool that now plays differently (the fight lab, the threat word, `plainFight`).
5. The texts against the canon card and where they show; the FAQ and What's new against the code.
