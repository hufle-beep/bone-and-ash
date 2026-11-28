/**
 * v0.11.291 (owner picks P59-A, 07:33, D1, 07:52: "D1 go", and B1, 08:53, the bench find): bone-work crafting's texts, Fable's run with Claude's five cuts
 * (`claude/p59-drafts-options.md`; `tools/packet.mjs --check`: 1 note, the "sing … bone" pair). The finds are shown once in the
 * whole game (story/crafting.js learnRecipe); the craft cards are in both Workshops (the prologue's and the Fallout's).
 */
export const FIND = {
    edge: "When every hook is counted, the smith sets a jackal's fang on the bench as other men set down a deed. His grandfather, he says, seated such teeth along a cutting line of iron. Iron is beyond Ashfall. Bone is not beyond you. He describes the seating once, exactly, from the doorway: Ashfang fangs and a murky core, sung in while the bone is soft. Then he bows. You have, apparently, been apprenticed.",
    charm: 'When the drill breaks up, the two white-beards confer, then approach, the other six falling in behind. The elder of them unwinds a cord from his own arm: a rot-crow feather bound to a murky core, dark with years of sweat. A hunter who wears it, he informs you, does not bleed out before he is carried home. He shows you the knot twice. The boy of twelve watches your hands and corrects you, respectfully, on the second turn.',
    charmA1: 'Old Hu dismisses the lines and remains, at attention, until you understand that he is waiting for leave to speak. You give it. From his sleeve he produces a rot-crow feather lashed to a murky core, the binding black with age. Ashfall\'s hunters have worn it for longer than anyone has kept count, he says, and those who wear it are not lost to bleeding. He ties the knot slowly, so that you may copy it. It is plainly a rank. You try to stand accordingly.',
    feltBench: 'You are sorting hooks by size when the mycologist in you, long unemployed, clears his throat. Jade bracket has hyphae running in all directions. Press it, fresh or dried, layer over layer, and it locks into a felt where no edge finds a grain to follow. Stitched into a vest, it turns a blow. You say so aloud. The smith considers this from the wall, and nods as one nods at weather.',
    felt: 'Rinsing the lancet, you find yourself thinking about prevention, which is cheaper than you are. Jade bracket, pressed flat and dried in layers, mats into a felt: mycelium leather, tough along every grain at once. Enough of it stitched into a vest would turn a blow that a shirt merely records. You wrote a chapter on mycelium leather\'s tensile strength. Four people read it. The doctorate, it appears, was in tailoring all along.',
};
export const CRAFT_LABEL = {
    edge: 'Sing Ashfang fangs into the edge of your bone weapons.',
    charm: "Bind the hunters' charm: feather, core and the proper knot.",
    felt: 'Press jade bracket into felt and layer it into a vest.',
};
export const CRAFT_DONE = {
    edge: 'The fangs seat as you sing and hold when the bone sets, a row of small bad intentions. Every dart, blade and spear you sing comes out toothed. The smith inspects one from his chosen distance and bows.',
    charm: 'Feather to core, cord over both, the knot as taught. On your arm it is a cord with a feather on it. You feel, against the whole of your training, slightly harder to kill.',
    felt: "A heap of bracket becomes thin green sheets of felt, pressed, dried and stitched in layers into a vest. It smells faintly of forest floor. You hit it with the smith's hammer. The hammer loses interest.",
};
export const CRAFT_FAIL = {
    edge: 'The fangs will not seat; the bone closes crooked around them. You prise them out whole. Only the hours are gone.',
    charm: 'The knot slips, and slips. Feather and core are none the worse. The hunters, mercifully, are not here to watch.',
    felt: 'The sheets dry unevenly and peel apart. The bracket can be pressed over. The hours cannot.',
};
export const GEAR_NAME = { edge: 'Fang edge', charm: "Hunters' charm", felt: 'Bracket-felt vest' };
export const GEAR_NOTE = {
    edge: 'Jackal teeth, set in bone. The smith approves, from the farthest corner of the room.',
    charm: 'A feather and a core on a cord. You are not superstitious. You are wearing it.',
    felt: 'Mycelium leather, layered. The only peer review it gets is being hit.',
};
export const FO_WORKSHOP_TEXT = "The smith has cleared his bench before you reach the door: tools squared, the floor swept to a standard usually kept for shrines. He bows and withdraws to the yard, where he can supervise through the window without standing near anything you sing. Ashfall's hands are all on stakes and timber. The bench is yours, and so is whatever you make on it.";
