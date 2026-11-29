# Cold review brief: v0.11.293 (P61-A + SB-r + D1), Bone and Ash

You are the cold reviewer (Opus). You have not seen the build. Repo: /home/claude/bone-and-ash (working tree = the build, uncommitted). NEVER edit the working copy; use a scratch copy (cp -r to /tmp/...) for any render or experiment. Read `project/review-checklist.md` first and follow it (and the files it points to by kind, read cheaply: grep and line ranges, never whole story files).

## What the owner picked (the scope)
- P61-A (`claude/p61-options.md`, text below): the Act 1 crafting tier, second grades: antler edge (every bone weapon +2, 2 elk antler), wyrm-scale coat (DR +2, 4 wyrm scales), hull-shard charm (+6 max HP, 2 hull-shards). Learned on the material's first gathering (a find text, once in the whole game); made from the Coil after (WH-n). MS-w: the Root Road's Scout also gives the materials on a good "Learn it properly" (2 antler + 4 scales, once a Coil). WB-t: bench cards in the region hubs' Practice (`bl_train`). CL: the better grade replaces the lower piece in a slot. UI/SV: Gear rows, Archive, FAQ, What's new; save: 3 new `r:` keys and `rc_` flags, new piece ids in `g.gear`, nothing renamed.
- SB-r (mid-build stop): the same three cards also on the Return's last day (`rt_ashfall`, under 19:00), since hull-shards come after the region hubs.
- D1: Fable's texts as drafted and checked (in `js/story/crafting_texts.js`).
- Measured before the build (bots, 200 games, a scratch copy approximating making as soon as the materials are held): Careful Act 1 mean Coil (T3) 4.35 → 4.00, Sociable 4.29 → 4.06, Completionist T1 23% unchanged; rot-ape wins 41.8% → 48.8%. Careful Act 1 C4 dead 48.4% → ~11.7%.

## Material
- `/tmp/p61r/diff.patch`: the code and test diff (docs are not done yet: the tools test's doc checks fail by design until the docs step).
- `/tmp/p61r/packet.md`: the context packet of the changed lines (rr_scout:0, rr_elk_won, wyrm_won, ring_won, guardian_won, heart_core_after, bl_train:5–7, rt_ashfall).
- `project/canon-card.md` for tone and tics.

## What to report
Write `/tmp/p61r/review.md`: findings High / Medium / Low (each: where, what, why it matters, a suggested fix in your own wording), then test gaps (TG). Plant faults with `tools/mutate.mjs` (write `/tmp/p61r/faults.json`, run `node tools/mutate.mjs /tmp/p61r/faults.json --jobs 2 --out /tmp/p61r/mutate.md`; aim for 8–12 faults across gear.js, crafting.js, the finds, the cards' show, the Archive, tasks.js deadMenuHub) and report the missed ones as TGs. Check especially: the grades' effects and CL (can a lower grade ever replace a higher; the Archive states), the finds' once-in-the-game rule across rewinds and acts, the Scout's once-a-Coil flag, the cards' indices (appended last, nothing moved), `deadMenuHub`'s change, the coil screen's bench sentence, the texts against canon (Ya teaches the edge and coat, the charm James's own, the ship never named), time words, and that the save stays loadable (old saves, `saves/`). Keep the report under ~10 KB. Reply with a 5-line summary.
