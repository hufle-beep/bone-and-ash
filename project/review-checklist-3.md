# Bone and Ash — the cold review checklist, part 3: crafting, menus and finds (Opus)

*New in v0.11.295 (owner pick P63-A, CK3): the third part of `review-checklist.md`, under the same 12,000-byte cap; the kinds of fault the P59–P61 reviews found (`project/research/p59-review.md`, `p60-review.md`, `p61-review.md`), which the two full parts had no room for. Read `review-checklist.md`'s "How to read" first; this part for a push that adds or changes cards, menus, finds, recipes or anything a rewind keeps. Each review adds its new kinds of fault to the part they belong to, in the same push.*

## Menus and their cards
- **A way-in gate that hides what is appended to it:** a hub's entry to a menu (or task mode's `doneToday` / `choiceOpen` skip) can close the menu while a card appended later is still takeable. Walk every appended card through each hub that leads to its menu, in task mode, after the menu's other cards are done for the day (P61 M1).
- **An entry with nothing behind it:** a menu's entry shown when no card in it can be taken (its Qi not held, the one card already carried as a week's work) (P59 L3).
- **"Call it a day" held back by a card the player can't take:** `oneOffLeft` and kin count a card as work left from `show` alone; check `req`, the Qi, a card already carried, the hour (P59 M1, P61 L6).
- **A choice's `to` that can be undefined:** a builder that takes `to` as an argument, called without it, leaves `to: undefined`, which a reader takes as a scene id (P61's build). Every appended choice names its `to`.
- **Indices:** a card appended after a menu's exit keeps every older card's index (familiarity, picks and plan keys are by index); a card inserted before it moves them.

## Cards paid at the start
- **A carried card that "succeeds" with nothing made:** a card that pays its check, materials and result at the start (`paysAtStart`) must make its thing then, and the week runner's carried path must not re-check or re-pay it (P59 H1).
- **A fail line that says "only the time":** if the card's Qi is spent at the start whatever the roll, no fail line, FAQ entry or note says the time was all it cost (P59 L1, P61 L4).

## Finds and what they teach
- **Taught where it can't be used:** a recipe, a medicine or a lesson found on a path where its materials or its use can't be reached in that Coil on every route (the shards only with the guardian killed: P61 M2). Count the routes that reach the find against the routes that hold what it needs.
- **A find's tone blind to its screen:** a find appended to a result shows under every branch of that screen, the heavy ones too; read it under each (P61 L3; the pool kind in part 1).
- **Two finds on one screen:** a second find on the same card (after the first is learned) must read on its own, and two on one result must be joined (P61 L2).
- **A find recorded with the wrong screen:** a find made in a screen's `enter` keeps that screen as where it was read; a walk line or the next screen is not the memory (P60 M1).
- **Ahead of the story:** a box, note or memory shown once its arc is reached may state what James learns later in that arc; check each against the scene that teaches it (P60 M2, L4).
- **A lesson against the screen after it:** a find's advice that the fight or scene right after it contradicts (P60 M3).

## What a rewind keeps
- **"Every rewind takes it":** in Act 1 a piece or item held at the crossing is in the act's snapshot and comes back; notes and FAQ lines say which (P59 L2).
- **A number with no ceiling:** a sum of percents or bonuses that can pass 100% turns a cost into a gain (a negative blow heals); every such sum has a cap and a test at the cap (P60 L6).
- **Old saves:** a save from before the push that sits past a new find or card: can it still reach the find, or is it reachable only by "The whole game again"? Say which (P60 L5).

## Paths, roads and checks on samples (v0.11.302, owner pick P70-A, CK4: the kinds the P64–P68 reviews found, `project/research/p64-review.md` … `p68-review.md`)
- **A modifier missing on one path:** a bonus, cut or Insight applied where a fight or card is reached one way and not another (a door, a carried card, task mode, a thread run). Walk every path into the changed code (P64 M1).
- **Two sentences joined with no space:** a clause or line appended to a text whose end has no space or a new paragraph; render each branch and read the seam (P66 TG6).
- **A shared next scene read as a road of its own:** two choices that lead to one scene are one road, however their labels differ; a fight's lose scene may also be reached another way. Check each road against every way into its scene (P67 H2).
- **A branch dead since an older change:** a branch, label or road whose condition no game can meet any more (an older push changed its flag or scene); force it in a test or name it unreachable (P67 M2).
- **A pattern checked on samples instead of the real texts:** a rule (a word's sense, a mark, a regex) tested on made-up lines can miss what the game's own texts do; run it over every text it will see (P68 M1).
- **The Archive ahead of a gated offer:** a heard line, place or word listed from a hub before the hub can offer it (a day, a flag, a companion); list it once offered, as seen (P68 M2).
- **A visit broken by a meta screen:** a first-visit or once-a-visit rule that a Journal, FAQ or Coil screen in between resets or skips; the visit crosses meta screens (P68 L1).
