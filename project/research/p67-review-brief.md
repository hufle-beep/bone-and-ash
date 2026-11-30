# P67 cold review brief (Opus): v0.11.299, the Archive's two folds (G6: What James knows, The roads taken)

You have not seen this build. Review it cold, from `project/review-checklist.md` (how to read, the text lists), `project/review-checklist-code.md` (code and tests) and `project/review-checklist-3.md` (menus, finds). Report high / medium / low findings and test gaps (TG), each with file:line, a reproduction where you can, and a fix proposal in your own words. Do not edit the working copy (`/home/claude/bone-and-ash`); scratch copies under /tmp only (copy it to /tmp/p67r first). Planted faults: write them as a faults file and run `node tools/mutate.mjs <file> --cmd "<test>" --jobs 2` (the format in `tools/mutate.mjs` and `project/research/p65-faults.json`); never plant by hand. Read excerpts (grep, line ranges), not whole story files. Write your report to `/tmp/p67/review.md` (under 12 KB). A quick check may be running in the working copy; don't run tests there, use your scratch copy.

## What the owner picked (fixed; review the build against it)

- **P67-A** (`claude/p67-options.md` in the claude.ai project; summary here): of G6's four knowledge pages, **WB** (#104, "What James knows") and **RM** (#116, the route map, here "The roads taken") now, as **two folded sections at the top of the Archive tab** (no new tab); FN (footnote words) next push; CA (the act's calendar) closed as accepted. No save field, no balance change: both read `g.seen` (every scene read, with the Coil it was first read in; kept by every rewind since v0.11.35, `js/core/story.js` noteSeen, `js/core/coil.js`).
  - **WB:** one entry per optional place or person (41), grouped by part (prologue, Fallout, Blackroot, Heart, Return). Shown once a hub that offers it has been read in any Coil: its name, "?" and a heard line; once the place itself has been read, its known line instead. The pinned lead was left out.
  - **RM:** the story's forks; a fork shows once read; a branch read in any Coil is named with the Coil first read; the rest "?" (no names; no jumping).
- **RF-s (pending the owner's pick; recommended):** the forks built from scenes only: 11 forks, 48 branches. Night 5 and Wren's log are left out (their branches are choices that lead to one scene; `g.picked` keeps no Coil).
- **D1 (pending the owner's pick; recommended):** Fable's texts (`js/story/knows_texts.js`), per entry the version without a repeated run or a doubt, with four cuts by Claude. Fable's brief asked: heard ≤ 18 words, no spoilers; known ≤ 35 words, true whatever happened there (no outcome), in any later Coil, act and Yuki form; James's first-person notes, deadpan.

## Where to look

`git -C /home/claude/bone-and-ash diff` and the new files: `js/core/knows.js` (KNOWS, ROUTES, the views, `knowsHtml`), `js/story/knows_texts.js`, `js/main.js` (renderArchive, `archOpen`, the toggle listener), `css/style.css` (`.arch-fold`), `sw.js`, `js/core/news.js` (0.11.299), `js/core/faq.js` (What carries over), `tools/textlint.mjs` (pool `knows`), `tools/check.mjs`, `tests/knows.test.mjs`, `tests/README.md`. Canon: `project/canon-card.md`. The drafts with the other versions: `/tmp/p67/p67-drafts-options.md`. The context packets Fable drafted from: `/tmp/p67/pk/g1.txt` … `g6.txt` (each scene's whole text, choices, results and the hub label leading in).

## Questions worth your time

1. Are the hubs right: does each entry's hub really offer it (in classic and task mode; work menus vs story choices; hubs that offer it only on some days or flags), and does a hub read in one act wrongly reveal a place of another? Is `g.seen` set for every way a place is visited (work menus, doors, task mode, thread runs, the Coil's rewind scenes, `skipEnter`)?
2. The forks: is each branch really reached only by that road (shared scenes, a fight's lose scene also reached another way, a branch also reachable from elsewhere), and are the labels true to the scenes? Does the RF-s set miss a fork that is clearly scene-based?
3. The texts against the scenes and canon: anything not true whatever happened there, in a later Coil or act, or in another Yuki form; spoilers in heard lines or names shown before a visit; tone; tics.
4. The UI: escaping, the folds' open state across redraws and tab changes, the 360 px layout of a row with a long heard line, empty states, the counts in the headings.
5. Do the tests catch a broken build (plant faults: a hub missing, the heard/known switch, the Coil shown, a branch in the wrong fork, the fold's place in the page, the open state, the cache list)?
