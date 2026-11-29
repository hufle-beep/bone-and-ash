/**
 * v0.11.291 (owner picks P59-A, 07:33, D1, 07:52: "D1 go", and B1, 08:53, the bench find): bone-work crafting's texts, Fable's run with Claude's five cuts
 * (`claude/p59-drafts-options.md`; `tools/packet.mjs --check`: 1 note, the "sing … bone" pair). The finds are shown once in the
 * whole game (story/crafting.js learnRecipe); the craft cards are in both Workshops (the prologue's and the Fallout's).
 * v0.11.293 (owner picks P61-A, SB-r, D1, 2026-11-28 23:55: "d1 go"): the Act 1 tier's texts (antler, scale, shard; SCOUT_SHED), Fable's run
 * with Claude's seven changes (`claude/p61-drafts-options.md`; `--check`: tic 0, runs 0).
 */
export const FIND = {
    edge: "When every hook is counted, the smith sets a jackal's fang on the bench as other men set down a deed. His grandfather, he says, seated such teeth along a cutting line of iron. Iron is beyond Ashfall. Bone is not beyond you. He describes the seating once, exactly, from the doorway: Ashfang fangs and a murky core, sung in while the bone is soft. Then he bows. You have, apparently, been apprenticed.",
    charm: 'When the drill breaks up, the two white-beards confer, then approach, the other six falling in behind. The elder of them unwinds a cord from his own arm: a rot-crow feather bound to a murky core, dark with years of sweat. A hunter who wears it, he informs you, does not bleed out before he is carried home. He shows you the knot twice. The boy of twelve watches your hands and corrects you, respectfully, on the second turn.',
    charmA1: 'Old Hu dismisses the lines and remains, at attention, until you understand that he is waiting for leave to speak. You give it. From his sleeve he produces a rot-crow feather lashed to a murky core, the binding black with age. Ashfall\'s hunters have worn it for longer than anyone has kept count, he says, and those who wear it are not lost to bleeding. He ties the knot slowly, so that you may copy it. It is plainly a rank. You try to stand accordingly.',
    feltBench: 'You are sorting hooks by size when the mycologist in you, long unemployed, clears his throat. Jade bracket has hyphae running in all directions. Press it, fresh or dried, layer over layer, and it locks into a felt where no edge finds a grain to follow. Stitched into a vest, it turns a blow. You say so aloud. The smith considers this from the wall, and nods as one nods at weather.',
    felt: 'Rinsing the lancet, you find yourself thinking about prevention, which is cheaper than you are. Jade bracket, pressed flat and dried in layers, mats into a felt: mycelium leather, tough along every grain at once. Enough of it stitched into a vest would turn a blow that a shirt merely records. You wrote a chapter on mycelium leather\'s tensile strength. Four people read it. The doctorate, it appears, was in tailoring all along.',
    antler: "Ya has watched the antler vanish into nowhere, and disapproves. \"That's not for keeping, scholar. That's for cutting.\" She tips her spear to show you the point: bone, with a pale strip of antler laid along it, grain running to the tip. Elk grow the stuff to hit other elk, she says. It doesn't chip and it doesn't sulk in the wet. Two tines would face every edge you make. Her people need sinew and a week. You, she supposes, will hum at it, next time you sit down to work.",
    scale: "Ya holds up one of the scales and raps it with her knuckle. It is grey, as wide as a pot lid, and rings like fired clay. \"Four of those, lapped like roof slates, over the parts you'd miss,\" she says. A coat of them once turned a boar's tusk. She does not say whose coat, or how the boar felt about it. Your Convergence runs one thread through the plate and finds no fault to fix, which is irritating. A coat, then, when there is a bench and a few quiet hours.",
    shard: "Somewhere in all this a shard of hull-wood has come into your keeping, and you find you have not put it down. The omnitool gives it a hardness above tool steel and a temperature two degrees over the air's, and offers no reason for either. Your Convergence offers one: the grain is still listening. Wood like this was grown to keep people alive in vacuum. Two pieces, joined and worn against the skin, might be talked into keeping one more. That is a hypothesis. It wants a bench.",
    salve: /* v0.11.295 (owner picks CN-H + C1): the hunters' method, James's fungus (the review's M3) */ "The drill holds, and afterwards the two white-beards reach a decision about you. The elder sets down a clay pot and a bundle of spirit-herb and lays out the hunters' wound salve as he would a verdict: crushed, boiled until it clings to the spoon, and bound over whatever a hunt has opened. The method is sound; the herb is superstition with a stalk, and you resolve, privately, to put jade bracket in its place. The boy of twelve supplies the measures from behind the elder's elbow, unasked, and is not corrected.", // v0.11.295 (owner picks P63-A + SH-H + D1): the hunters' salve, on a good drill after the charm's
    salveA1: "The line holds twice running, and Old Hu, having dismissed it, asks leave to instruct you. The hunters' wound salve, he says: spirit-herb pounded in a mortar, simmered thick, and tied over anything that has been bitten, clawed or speared. He recites the measures and has you return them word for word, like an oath. You return them faithfully and change one word in your head: where he says spirit-herb, jade bracket, which unlike the herb has met an infection and won.",
    shardQuiet: "The omnitool reads the shard unasked, and under its numbers your Convergence hears the grain, awake. Two such pieces, joined and worn, would be a charm. You have one. You put it away with care.", // P63-A (L3r): ring_won's find, under the Tamsin cup
    shardTwo: "Somewhere in all this two shards of hull-wood have come into your keeping, and you find you have not put them down. The omnitool gives them a hardness above tool steel and a temperature two degrees over the air's, and offers no reason for either. Your Convergence offers one: the grain is still listening. Wood like this was grown to keep people alive in vacuum. Two pieces, joined and worn against the skin, might be talked into keeping one more. That is a hypothesis. It wants a bench.", // v0.11.293 (P61 review L3): plural, under the guardian's +2
};
export const CRAFT_LABEL = {
    edge: 'Sing Ashfang fangs into the edge of your bone weapons.',
    charm: "Bind the hunters' charm: feather, core and the proper knot.",
    felt: 'Press jade bracket into felt and layer it into a vest.',
    antler: "Face every bone weapon you sing with bone-elk antler.",
    scale: "Lace root-wyrm scales into a coat, overlapped as Ya showed you.",
    shard: "Sing two hull-shards into one charm and test the hypothesis.",
    salve: "Pound jade bracket and boil it down into the hunters' salve.", // P63-A (D1)
};
export const CRAFT_DONE = {
    edge: 'The fangs seat as you sing and hold when the bone sets, a row of small bad intentions. Every dart, blade and spear you sing comes out toothed. The smith inspects one from his chosen distance and bows.',
    charm: 'Feather to core, cord over both, the knot as taught. On your arm it is a cord with a feather on it. You feel, against the whole of your training, slightly harder to kill.',
    felt: "A heap of bracket becomes thin green sheets of felt, pressed, dried and stitched in layers into a vest. It smells faintly of forest floor. You hit it with the smith's hammer. The hammer loses interest.",
    antler: "The antler lies down along the bone as if it had been waiting for the offer, and the join disappears. Whatever you sing from now on comes out with a pale, hard line down its edge; any fang seated there before is crowded out and goes back to being plain bone. Ya's test would be to hit something with it. You concede the method.",
    scale: "Four scales, lapped downward so that rain and tusks both run off, sung fast to a bone lattice no thicker than a fingernail. It weighs less than the lab coat and goes on under it. You look exactly as unarmoured as you did before, which is the design.",
    shard: "The two shards meet and the seam closes by itself; you only suggested it. Against your sternum the charm sits a little warmer than you are, and your pulse, taken twice, has slowed by four beats. Hypothesis supported, sample size one.",
    salve: "It boils down green and thick, enough for two pots. It smells like a pond with ambitions, which the hunters would call proof.", // P63-A (D1)
};
export const CRAFT_FAIL = {
    edge: 'The fangs will not seat; the bone closes crooked around them. You prise them out whole. Only the hours are gone.',
    charm: 'The knot slips, and slips. Feather and core are none the worse. The hunters, mercifully, are not here to watch.',
    felt: 'The sheets dry unevenly and peel apart. The bracket can be pressed over. The hours cannot.',
    antler: "The antler refuses the note and sits on the bone like a guest who will not take off his coat. You lift it away intact, poorer by some hours.",
    scale: "The second row overlaps upward, which is how one builds a gutter. You unpick all of it; the scales are unmarked, and the time is where time goes.",
    shard: "The shards decline to join and lie next to each other, warm and separate. A null result: both keep, and it cost the sitting.",
    salve: "The boil will not thicken, and you strain the bracket back out." /* P63 review L5: no time named, nothing dried */, // P63-A (D1)
};
export const GEAR_NAME = { edge: 'Fang edge', charm: "Hunters' charm", felt: 'Bracket-felt vest', antler: "Antler edge", scale: "Wyrm-scale coat", shard: "Hull-shard charm", salve: "Bracket salve" };
/** v0.11.295 (owner picks P63-A + SH-H + D1): the salve in the hammerspace, and the hunters' trade (CC-s: a murky core for two salves). */
export const SALVE_ITEM = { name: GEAR_NAME.salve, note: "The hunters' method with your fungus in it: jade bracket where the spirit-herb used to go, which is the one change and the entire point." };
export const TRADE = { label: "Offer the hunters a murky core for two pots of their salve.", done: "The elder white-beard receives the core in both hands and passes it to nobody. Two pots of salve are brought out, wrapped, and presented with a bow of the depth reserved for funerals.", labelA1: "Trade Old Hu one murky beast core against two salves.", doneA1: "Old Hu weighs the core on his palm, closes his hand, and names it a debt of Ashfall's hunters. He hands over the two salves himself, at attention; you manage not to salute." };
export const GEAR_NOTE = {
    edge: 'Jackal teeth, set in bone. The smith approves, from the farthest corner of the room.',
    charm: 'A feather and a core on a cord. You are not superstitious. You are wearing it.',
    felt: 'Mycelium leather, layered. The only peer review it gets is being hit.',
    antler: "Elk antler, faced onto bone. Grown for hitting other elk; reassigned.",
    scale: "Root-wyrm scales on a bone lattice. Ya was right about the armour. She has been informed, and was unbearable.",
    shard: "Two shards of grown hull, joined. Warmer than you are. You have stopped asking it why.",
};
export const FO_WORKSHOP_TEXT = "The smith has cleared his bench before you reach the door: tools squared, the floor swept to a standard usually kept for shrines. He bows and withdraws to the yard, where he can supervise through the window without standing near anything you sing. Ashfall's hands are all on stakes and timber. The bench is yours, and so is whatever you make on it.";
/** P61-A (MS-w): the Root Road's Scout, a good "Learn it properly", once a Coil (story/crafting.js scoutShed). */
export const SCOUT_SHED = "On the walk back Ya stops twice: at a trunk a bone-elk has scraped two old tines against, and at a crack in the root holding four scales of an old skin. \"Wyrm,\" says Ya of the second lot, and nothing more. She loads both lots into your arms without comment, as one hands a child its shoes.";
/** P61 review L2: before the scale's find when both finds come at the Scout (the reviewer's wording). */
export const SCALE_BRIDGE = 'She keeps one scale back.';
