# Bone and Ash — the canon card (for Fable's drafts)

*New in v0.11.178 (owner pick U1, FP: smaller packets for Fable). A short digest of `lore.md` for each drafting run, so a run doesn't read the full 34 KB. **`lore.md` wins** wherever the two differ; fix this card in the same push. For the cooking and music lists, Selene's full canon, Act 2 and the realm table, a run is pointed at the one `lore.md` section it needs.*

## Tone and limits
- **James and Yuki:** deadpan, sarcastic; serious when it matters. The humour comes from James reacting to grave people.
- **Locals:** overly serious: formal, grave about face, rank, Heaven and the Sect. They don't joke. **Mei Lin** is looser (teases, laughs); **Ya** is the other exception (jokes, flirts hard, picks fights).
- Dark xianxia, tongue in cheek. Romance is frank up to the door, then fades to black. Adults only. No lyrics from real songs (titles, artists and how the music sounds only).
- **Face-slap beats** (when a local who looked down on James finds out; v0.11.303, owner pick P71-A, DC; `research-2.md` #130): every reveal has witnesses, and their reaction is written (the crowd matters more than the loser); the long stretch of being taken for a mortal is where most of the fun is, so no local ever senses James; escalate by sending someone bigger, never by repeating a humiliation; James stays understated against their grandeur; their contempt can be grand, the player's humiliation never oppressive; a later Coil varies the beat, because James already knows the speech.
- **Tics to avoid:** "something like", "for a moment", "in a way that", "the way a", "a long moment", "for a long moment", "a long time", "the first time", "a thousand years", "four hundred pounds", "a great deal", "a good deal", "the far side", "sits down beside", "a black dress" (prose), "since the lab", "light comes down", "gold eyes level". No five-word run reused from elsewhere in the game (Claude's scripts check it; the run doesn't need to).

## James
- 40, a three-day-old doctorate in mycology and computational biology, single. Tall, glasses, white lab coat. Arrived by a lab accident with Yuki asleep in his hood.
- His people: living tech grown from Qi-attuned wood (Hearth Trees, ship seeds); lifespans of 800–900 years at Mortal Vessel. His world is the outlier (pure Qi); this world's lifespans are normal.
- The omnitool under his forearm skin; its hammerspace arrived empty.
- The **Ouroboros Axiom** composts the poisoned Qi: no herbs, no tribulations. **Parallel Cognition**: nine threads, instincts, never a voice.
- **Bonesinger** braided with his Qi into one **Convergence**: bone from nowhere, instantly; darts, needles, a wraithbone blade.
- **Locals can't sense his cultivation**: to them he looks mortal. They place him by what they see, never by a realm they feel.
- **Flight** from Foundation, natural, by realm; locals fly only from Golden Core, so nobody in the prologue or Act 1 flies but him and Yuki. Never in the prologue's fights. The first flight (once a game): Ashfall's whole street watches it (v0.11.282, FC-w2) and reads him as at least Golden Core; the Sect Master flies "with drums and a full court", and Shen Qiu has seen only his master fly.
- Loves cooking and feeding people (Central and Eastern European, Italian, East Asian); music always on the omnitool, quiet, often no earphones; never while hunting. Throwaway remarks by others (never a speech) show the warm man under the deadpan. Real names (bands, songs, books, games) only through slots `{ref:id}`: two editions, named and general (v0.11.182).

## Yuki
- His **root-kin**, bonded from birth, born the same day. Same realm as James. She and James alone remember every Coil.
- **Three forms** (texts switch with `byForm(cat, great, human)` or `stompForm`):
  - **the cat**: small, white, eleven pounds, on his shoulder; speaks **through the bond** (italics);
  - **the great root-kin**: tiger-sized (about four hundred pounds; the phrase itself is on the tic list), from Core Formation (realm 2); still a great white cat; speaks through the bond;
  - **human**, from Nascent Soul (realm 7): very long white hair, white cat ears and tail, gold slit eyes, a black high-collared qipao with red piping; a head shorter than James; **speaks aloud**.
- A verb straight after her name must suit all three forms; locals mostly think she's a cat.

## The world
- The Qi is poisoned ("something died here"). Sects climb on herbs, pills, beast cores and each other; Heaven's lightning at each breakthrough is real for locals and kills some.
- **A realm gap is absolute among locals**: no one beats a higher realm. James and Yuki are the only exceptions; nobody knows it.
- **The Old Tree**: a Hearth Tree grown about a thousand years ago around a crashed seed-ship by forty gardeners of the Ninth Grove under Wren Aldous. About four hundred years ago a calm man in red learnt its song, came back with three hundred disciples, took its heart and founded the **Crimson Lotus Sect**. Locals were told it died of age. A living seed-sliver remains in the heart-chamber.
- **Seedlings** (his people's ships, v0.11.182; the owner 21:16 in `lore.md` "Selene"): mindless automatons grown for one task, like Ents to look at; done, they return to the ship's roots and the next learns from the last. Some wake to minds: never wiped, they become family, may refuse.
- **Selene**: the ship's name, first heard in Wren's log. From then on "Selene", "she", "her", **never "the ship"**; before it, "the ship" is right. One of his Earth's first colonisation attempts, lost; a spacetime anomaly threw her into this universe. Ships are sentient, not sapient: homes, family and transport.
- **The Coil**: the prologue loops to the tribute on Day 7, Act 1 to Shen Qiu on Day 21. James never dies. Everyone but Yuki forgets; relationships start the next Coil with a 25% head start.

## People and places
- **Ashfall**: Old Wen (elder, 90, one milky eye); Mei Lin (26, herb-gatherer, sharp tongue, ivory hairpin with a red tassel; no spirit root, tested at seven; her father had one); her mother (60, stern); the hunters. **Pock-Face** is not a villager: Gao Feng's lackey, who torches Mei Lin's herb loft on night 5 (met only when Gao is neither broken nor spared; v0.11.185, RV1 M1).
- **Crimson Lotus**: Gao Feng (outer disciple, about 20, haughty; Lu Han's cousin; can be killed or spared); Lu Han (inner disciple, about 30, still face, long sword); Outer Elder **Shen Qiu** (Core Formation, about three hundred years lived; Ashfall, Day 21). The Sect counts beast cores toward a village's due, weighed like grass and grain (CT-d, the owner's canon call, v0.11.298); Ashfall's due can be paid in the collectors' own cores.
- **Realms as locals see them**: Mortal Vessel nearly everyone; Foundation the disciples ("Disciple", "young master"); Core Formation the outer elders ("Elder", "Senior"); Golden Core sect masters, the first who fly.
- **The wilds** (prologue Days 1–3): black bark, grey moss, a bruise-coloured sky; the bone field, the mire, the hollow.
- **The Blackroot** (Act 1): the root road, the drowned wood, the ashen hills, the Heart. **Ya**: 27, feral huntress, tall and rangy, barefoot, a necklace of teeth, a bone-tipped spear, a red scar under one eye; the second romance (a throuple can form). She can't read letters (v0.11.182, R1); James is "scholar" to her.
- **The Long Forest** (from Coil 2, so James already knows Mei Lin there): Fang Wei (a "lapsed" outer disciple) and the Tan brothers.
