/**
 * ACT 1, PART 1 — "Fallout" (Days 8–10). The Crimson Lotus answers the tribute; Outer Elder Shen Qiu is named for
 * Day 21. Ashfall prepares. On Day 9 Ya walks out of the Blackroot. On Day 10 the expedition to the Old Tree is
 * planned, and at dawn on Day 11 it leaves (→ 'bl_start').
 */
import { learnRecipe, craftChoices, drillFind } from './crafting.js'; // v0.11.291 (owner picks P59-A + D1): bone-work crafting
import { FIND, FO_WORKSHOP_TEXT } from './crafting_texts.js';
import { FW2 } from './flight_texts.js'; // v0.11.282 (owner picks P50-A, D1): the village saw the first flight
import { addItem, eat, condense, advance, sleepUntil, jamesHpMax, hasItem, awardYukiFightXp, yukiForm, nightRest, nightTo } from '../core/game.js';
import { daily, markDaily, hour, day, eatBest, pantry, foodCount, byForm, byDay, dayReply } from './common.js';
import { encounter, rel, likesMei, likesYa, trioStep, bumpRel, KISS_YA } from './act1_common.js';
import { TT, TC } from './tribute_texts.js'; // v0.11.251 (RV-A, HL); v0.11.298 (P66-A): TC
import { textDay, coilStamp, seqText, dayIndex } from '../core/lines.js'; // v0.11.232 (P5-B, V3b): dayIndex // v0.11.224 (TX2, V3a): seqText
import { storyDay, storyDayOf, calStart, calEnd, blSpan, elderLeft, departLeft, daysWord, DaysWord, dayWord, countsFill, numWord, dayTitle, titleCase } from '../core/calendar.js'; // v0.11.224 (TX2, TS6): the counts // v0.11.203 (owner pick T1, TS1): the long calendar // RV1 (FX); v0.11.188 (N1, L7): coilStamp
import { potLine } from './kitchen.js'; // v0.11.181 (SP1, PS)
import { SONG_AT } from './songs.js'; // v0.11.188 (N1, L7): the song of fo_elder_named, by key (no song named here)

/* v0.11.136 (owner pick NC1, NT1's push 2): replies by day (js/core/lines.js dayReply): the first text is the old reply, the rest Fable's, one for each later day of a Coil. */
const DR_PALISADE_F = dayReply("fo_palisade:0:f", [
    "Every other stake crumbles at a mallet's first tap. The hunters cut pine for the gaps, wordlessly, and the silence says the rest.",
    "Too many of the stakes ring dull when you tap them. The hunters pull those and set timber in the gaps, and Old Hu thanks you for the rest, formally, with a bow. You would have preferred to be shouted at.",
    "Somewhere along the row the song goes flat, and the stakes with it: chalk to the core. The hunters have pine cut and waiting before the last one crumbles. They brought it with them this morning, and nobody mentions why.",
]);
const DR_COUNCIL_F = dayReply("fo_council:0:f", [
    "The words come out lame. The council takes the meaning regardless, and bows a finger's width short.",
    "It comes out in the wrong order, the end before the reasons. They wait for you to finish, with perfect courtesy, and bow as the form requires. No further than that.",
    "You lose your place in the middle and go back for it, aloud. The council waits out the search without a cough. The bow, when it comes, is correct in every joint, and addressed slightly to your left.",
]);
const DR_FO_SPAR_F = dayReply("fo_drill:1:f", [
    "Yuki wins. Decisively.",
    "They wanted to see fast. They saw it. You mostly heard it.",
    "Over before the hunters have finished forming their circle. Old Hu asks, with respect, whether it could be shown again, slower. Yuki regards that as a question for you.",
]);
const DR_FO_CLINIC_F = dayReply("fo_clinic:0:f", [
    "Mostly. You'll check the split scalp again tonight.",
    "Nearly all of it. One of the torn hands worries you; you'll look in on it after dark.",
    "All but the last of the line. A crushed foot is more than one sitting mends; he goes home on a neighbour's back, with a splint, and a boy to recite your instructions.",
]);

/* v0.11.170 (owner pick NX2, SR; Fable's texts, rule 10): the hub's cards (Days 8–10) answered every success, and three failures,
 * with the same line on every day; now a line by day (the first text the old reply, rewritten): the successes by the story's day
 * (RV1, SD, below), the failures (which can be tried again) by the count of days, like the other failures. */
/** v0.11.170 (owner pick RV1, SD; Fable's review M1): a success closes its card for the rest of the Coil (oneoff.js ONCE_MENUS), so a
 * count of days (dayReply) only ever reached the first text. The eight success lists go by the story's day instead (Day 8, 9, 10 →
 * the first, second, third text); the list is registered as before (the lint and the tests read DAY_REPLIES). No save field. */
const onStoryDay = (key, list) => { dayReply(key, list); return (g) => { const t = list[Math.max(8, Math.min(10, storyDay(g))) - 8]; /* v0.11.262 (owner pick P30-A, D1): foDay, was storyDay; v0.11.263 (P31-A, FD): storyDay (from 05:00, the pin kept) */ return typeof t === 'function' ? t(g) : t; }; };
const DR_FO_SING = onStoryDay("fo_palisade:0", ["The stakes come up white and even, humming one note between them. The hunters lay a palm on the nearest, as on a doorpost.", "The old bone lies sorted by length, ready. The stakes come up dead on the chalk; Old Hu sights down the row and finds nothing to straighten.", "The whole stretch comes up on one breath of song, and every stake rings true. A grandmother ties red thread round the last one, and nobody objects."]);
const DR_FO_PITS = onStoryDay("fo_palisade:1", ["Ugly pits, at the jackals' own angle. They will work, and nobody here asked for handsome.", "You show the angle once. The hunters dig the rest of the stretch to it, and correct one another by bowing at the offending stake.", "The jackals' angle turns out to be teachable. The pits go in faster than you can inspect them; one stake is a finger off true, and three men apologise for it."]);
const DR_FO_PITS_F = dayReply("fo_palisade:1:f", ["Under a foot of soil the ground is solid stone. You find this out with a mattock, and with both wrists.", "Today's stretch crosses an old field drain. The pits fill with water as fast as they are dug, and the hunters take it as a judgement.", "The angles come out wrong: stakes leaning in, toward the houses. They will have to come up again, and the jackals are not here to ask."]);
const DR_FO_COUNCIL = onStoryDay("fo_council:0", ["The council bows to you, one elder after another, in order of age. It takes as long as it takes. Nobody hurries.", "Nobody at the table calls it madness. Old Wen nods once, and the oldest hunter tells his cup that his grandfather would have wished to hear this.", "The bows begin before you have finished. The woman with three grandchildren says the village will keep until you are back, and makes it an order."]);
const DR_FO_LISTEN = onStoryDay("fo_council:1", ["Old Wen marks your silence, and approves of it. The surest way to be approved of here, it turns out, is to say nothing, formally.", "You keep silent, and follow the form, if not the grandfathers: who speaks after whom, and why the bow comes before the objection. Old Wen has your cup refilled.", "Before the hour is out you can tell which way a matter will fall from who stands first. Old Wen catches you at it, and almost nods."]);
const DR_FO_DRILL = onStoryDay("fo_drill:0", ["The line closes, opens and closes again without a word spoken. One animal, grim and silent, with a great many spears.", "The shields lock on the call, and stay locked when you walk into them, twice. Old Hu permits himself one nod, at the ground.", "Halfway through you stop calling the changes, and the line makes them anyway, to a count Old Hu taps on his spear. It will not need you tomorrow, which is the point."]);
const DR_FO_DRILL_F = dayReply("fo_drill:0:f", ["A spear goes through a bone shield and all but through a cousin. Nobody laughs. Nobody here was ever going to.", "The line holds until the first feint, and then becomes a dozen separate opinions. Old Hu apologises to you for each of them, by name.", "Someone grounds his spear on someone else's foot, and the line comes apart around the injury, politely. You send the foot to the well."]);
const DR_FO_SPAR = onStoryDay("fo_drill:1", [
    (g) => byForm(g, "Not a hunter breathes until it is over. Then Old Hu bows to the cat.", "Not a hunter breathes until it is over. Then Old Hu bows to the great beast, from a distance he has plainly measured.", "Not a hunter breathes until it is over. Then Old Hu bows to Yuki, and to nobody else."),
    (g) => byForm(g, "Yuki goes over your blade, off your shoulder and onto the butt of Old Hu's spear, and sits. The hunters reconstruct the route afterwards, with pebbles.", "Yuki slows down for them, which is still faster than you. The hunters learn what a charge looks like from the side, and are grateful for the side.", "Yuki fights with her hands in her sleeves until the last exchange. Afterwards she tells the line, aloud, which three of them blinked."),
    (g) => byForm(g, "Three passes, and on the third you very nearly catch her tail. The hunters breathe out together. Yuki washes the tail, pointedly.", "You turn her charge instead of leaving its path. Once. The line marks it with a grunt; Yuki marks it by sitting on you.", "You last four exchanges before she takes your blade away and hands it back across her sleeve. Old Hu has the younger hunters memorise the fourth."),
]);
const DR_FO_CLINIC = onStoryDay("fo_clinic:0", ["Everyone walks home. The boy with the scythe cut goes last, being the youngest, and goes on his own feet.", "Torn hands, mostly, from the stakes. You clean, stitch and bind them in strict order of age, and every one of them will close on a spear again.", "The man the beam fell on can tell you his name, the day, and to whom he owes millet. You send him home walking, slowly, with a grandson on each side."]);
const DR_FO_BOY = onStoryDay("fo_clinic:1", ["The old woman watches you break the order as she would watch a temple burn. Mei Lin, passing with her basket, catches your eye and very nearly smiles.", "You take the youngest first. The old woman lodges her objection in full, standing, and then holds the child's head steady while you stitch.", "The youngest goes first. The old woman turns her back on the sight, formally, for as long as the stitching takes. Afterwards a boiled egg appears at your elbow, unexplained."]);
const DR_FO_BOY_F = dayReply("fo_clinic:1:f", ["You reach the boy first. It helps less than you wanted it to.", "You take the youngest first, and the cut is deeper than it looked. It is closed. Whether it stays clean is a question for the night.", "The child goes home bandaged and much too quiet. The old woman says nothing about the order, which is worse than if she had."]);

const P = 'Ashfall Hamlet';
const late = (g) => hour(g) >= 19;
const ending = (g) => g.flags.ending || 'bluff';
const meiLovers = (g) => !!g.flags.romance;
/** v0.11.122 (owner pick LG1, BC; text by Fable, B5): the bridge into Ya's night when both liked him and he chose Ya on the roof (g.flags.fo_pick). */
const FO_YA_STAY = `"Ya," you say. "Stay."

Mei Lin is on her feet before the word has finished, brushing thatch from her skirt with great dignity. "Good. I intend to walk tomorrow, and one of us should have slept." At the loft window she stops, one hand on the frame. "The floor is thin and my mother sleeps lightly. I say this as the one who has to look her in the eye in the morning." Then, to Ya, with the laugh still in her voice: "Don't break him. He carries the basket."

"No promises," says Ya.

The ladder creaks, and then nothing. Ya looks at you with eyes that catch the starlight like an animal's, takes your wrist, and pulls you in through the window after her.`;
const yaHere = (g) => !!g.flags.ya_met;
/** v0.11.239 (owner pick P12-A, FS6, read as the social supper; Fable's runs S8 and S9, Claude's cuts D1; RV1: the reviewers' and Claude's wording, T M1, M2, L1, L3, L4, L6): each story day's supper a sequence of six
 *  on the long calendar (`seqText` below: the old three, then these): FS8 the first week's texts 4–6 (a shared text, Yuki's passage by form in
 *  `{yuki}`), FS9 the second's (Ya at the table; `away`, the line without her). */
export const FS8 = [
    { t: "Hands are to be shown before the grace tonight, backs and then palms, as they were when Mei Lin was small. Her mother passes yours without remark. Mei Lin's have rope burns across both palms; these get a longer look, and a jar of salve set down by her bowl unexplained.\n\nMei Lin says the rope started it. Her mother says the rope is not at this table, and neither is that tone. You could tell them both what grows in a salve jar a whole household dips into, and are asked instead whether in your country they wash. {yuki}", y: ["Yuki, from your shoulder, extends one forepaw over the bowls to be inspected. The mother inspects it. *Passed,* Yuki informs you. *She spent less on yours. I would think about that.*", "Yuki sets one forepaw on the table's edge, where it takes up the room of three bowls. The mother inspects it gravely, between the toes as well, and passes it. *Thorough,* says Yuki. *I approve of her.*", "Yuki, from the place of honour, presents both hands unasked, front and back. The mother bows over them without looking. \"She did not check,\" you say. \"She was being polite,\" says Yuki. \"You were being inspected.\""] },
    { t: "Old Wen has told the house that you are a scholar, and the house has been thinking it over. Midway through the millet Mei Lin's mother lays down her chopsticks, squares them, and asks you which day is auspicious for the hanging of a gate.\n\nThe timber is green and standing in wet clay. You know which rot will take it at the ground line, and in which year, and what a bucket of lime would do about that. You know nothing about days. \"A dry one,\" you say. Mei Lin chokes on her tea and is looked at until she stops. The mother nods, once, as to a physician. {yuki}", y: ["*She asked the mushroom man about the calendar,* Yuki observes, from the top of the grain chest. *Tell her about the rot.* She studies the mother's face. *No. Tell her when she has slept.*", "Yuki, filling the floor between the table and the grain chest, opens one eye. *The mushroom man, consulted on the calendar. Mention the rot.* The eye goes to the mother, and closes. *Not tonight. She has had enough news.*", "\"He means that the clay should not be wet when the timber goes in,\" says Yuki, and takes more of the pickled greens. The mother thanks her formally for the commentary. You had not meant that. It is better than what you meant."] },
    { t: "The coat was white once. Mei Lin's mother has ruled that it does not sit at her table in its present state, and it waits by the door, where it can think about the clay. You eat in a jacket she laid out without a word. The sleeves stop well short of your wrists.\n\nMei Lin takes in the sleeves, says the scarecrow has come in for his supper, and laughs properly, which this table has not heard lately. Then she sees whose jacket it is. Her mother serves the millet in the usual order and takes no notice of either thing, at some cost. {yuki} You eat very carefully.", y: ["Yuki comes down from your shoulder, walks the length of the borrowed sleeve and settles in the crook of the elbow. *Wool,* she reports. *Cedar. Kept well. Don't spill.*", "Yuki, who takes up most of the floor, lifts her head and breathes in the borrowed sleeve, once. *Cedar,* she says. *Somebody has aired this every spring. Do not spill on it.*", "\"It fits him badly,\" Yuki tells the mother, \"and he will be careful with it.\" The mother hears her out, and fills your bowl a finger higher than she has before."] },
];
export const FS9 = [
    { t: "There is a basin of water on the step when Ya arrives, with a folded cloth beside it, and Mei Lin's mother standing over both as still as a magistrate. Ya looks at her own feet, which have brought a fair portion of the forest floor with them. She looks at the basin. She picks it up, drinks half, and hands it back.\n\nThe mother receives it in both hands. She says nothing a guest could be shamed by; she lays the cloth by Ya's place, squared, and serves the millet. Mei Lin has found a reason to look into the pickle jar and is staying there.\n\nYa eats two bowls and considers the cook over the rim of a third. \"A woman who cooks like this, somebody steals her,\" she says. \"Why has nobody stolen you?\" Then, to you: \"Tell her it's praise.\" She wipes her fingers on the cloth, pleased to have found its use.", away: "Supper. Somewhere a dog barks. Everyone at the table puts their bowl down." },
    { t: "The spear has been left at the door; that much Mei Lin's mother has won, by planting herself in front of it. The necklace she has not won. It comes to the table on Ya and rattles against the bowl's rim each time she leans in, forty-odd teeth of several species keeping time with the meal.\n\nThe mother, who holds that a guest is owed conversation with her rice, asks in her gravest company voice what beasts they came from. Mei Lin closes her eyes.\n\nYa is glad to be asked. She goes along the string with her thumb. \"Boar. Boar. Marsh cat. That one is mine, it came out in a fall. This one was a man's. He started it.\"\n\nShe looks across at you, and judges. \"Yours are good, scholar. Flat. I'd leave yours in.\" Then she hooks a finger in her cheek and leans over the pickles, so that the mother may inspect the gap.", away: "Supper. The mother trims the lamp low and listens between mouthfuls." },
    { t: "Ya stops inside the door, puts her heels together, and tells the roof beam, as a child recites its lesson: \"This unworthy guest thanks the house for its fire and its rice.\" Every word is in its place. Mei Lin, at the stove, watches her as a gambler watches the last die.\n\nHer mother has put down the bowls. She returns, to its full depth, the bow that was not made, and says that the house is honoured; and it is plain she means it, which is worse for everybody concerned.\n\nYa sits, well satisfied, and eats. Halfway down the bowl a thought overtakes her. \"Unworthy,\" she says. \"She had me say unworthy. Scholar. Is that their word for bad?\" Yuki, who knows precisely what it is the word for, has turned to hear you answer.\n\nMei Lin has turned to the stove, shoulders shaking, which will not save her. Ya is already half off her stool.", away: "Supper. Mei Lin talks about the weather, and her mother lets her." },
];
/** v0.11.241 (owner picks P13-A, D1; FS10): the Fallout supper's story day 10 its own six on the long calendar (`seqText` 'fo_supper:10'; the old
 *  calendar's day 10 is the farewell): Fable's runs F1 and F2, Claude's cuts (D1: RN, FG). Ya at the table; `away`, the line without her (fs9). */
export const FS10 = [
    { t: "The travel cakes are out of their bundle again, in three stacks on the table, pressed hard, wrapped in leaf and tied with grass. They are not supper. Mei Lin's mother has counted them twice and now counts them aloud, so that the ancestors may hear the provision was sufficient.\n\nMei Lin says that a stack of that height will see her into old age, and that she will send word from there. Her voice does it nearly right. Her mother says that a traveller's food is not joked over, and moves the pickles nearer to her without looking up.\n\nYa has followed the count closely. She takes the top cake off the nearest stack, unwraps it and eats it. \"Food you carry, something takes,\" she explains, chewing. \"Food you ate comes with you.\" She reaches for a second.\n\nThe mother regards the short stack. Then she rises and sets more millet to soak.",
        away: "Supper. The mother counts out travel cakes and wraps each one twice." },
    { t: "Straw sandals hang from the rafters in pairs, new, the plaiting still green. Mei Lin's mother made them to a number: she asked the hunters how long a pair lasts on root and stone, and multiplied.\n\nMei Lin has one down and on her foot before the grace is cold. The toe loop is a thumb short, she reports, and if one is then all are, having been plaited by a single hand to a single opinion of her feet. Her mother says that feet are not brought to table, and asks which thumb.\n\nA pair lies by Ya's bowl as well, since a guide is of the party and the party is shod. Ya smells one, compares it with her own sole, which is much the same article, and hangs the pair round her neck. \"Hers go in three days, in the wet,\" she tells the cook, kindly. \"I carry her after.\"\n\nThe mother thanks her for the information and asks how many days of wet there are. Ya begins on her fingers.",
        away: "Supper. New straw sandals hang from the rafters, and nobody mentions them." },
    { t: "Mei Lin's basket is on the table where the greens ought to be, and her mother is unpacking it. Each thing comes out, is looked at, and is laid in one of two rows. Nobody has said what the rows are. Both combs went left.\n\nMei Lin says she is being robbed in her own house by her own blood and wants it witnessed. You, the witness, eat your millet. When the hair oil goes left her laugh arrives a beat behind itself.\n\nYa leans over unasked and moves three more things left: a sash, a bronze mirror, a pot of lip-red. The mother watches the hand do it, and lets it. Then Ya lifts the roll of bandage out of the right-hand row. \"This much,\" she says, offended. \"She thinks I guide badly.\"\n\n\"I think my daughter climbs,\" says the mother, and puts it back. Yuki has an opinion of both rows and is keeping it.",
        away: "Supper. Mei Lin's basket stands packed by the wall; her mother serves round it." },
    { t: "Mei Lin's mother is sewing at table, which she holds to be a fault in other people. A strip of white cloth, inked with the family's name and the village's, is going into the collar of her daughter's travelling jacket, so that whoever comes upon the jacket will know where it belongs.\n\nHalfway along the seam the needle goes into her mother's thumb. It has not done that in Mei Lin's lifetime, and Mei Lin, who had a remark ready about lost property, puts it away. She pins the cloth flat with two fingers until the stitching is closed, and neither of them refers to it.\n\nYa has followed the needle all the way round. She pushes her bowl aside and holds out the neck of her patched jacket. \"Me also.\" Asked her family's name, she shrugs; asked her village's, she laughs. The mother thinks, grinds a little more ink, and writes.\n\n\"What does mine say, scholar?\" It says *guest of this house*. You tell her. She wears the collar turned outward until the bowls are empty, where it can be read.",
        away: "Supper. The mother sews a name strip into a collar, and nobody asks." },
    { t: "The instructions come with the millet, one to a serving, addressed to the guide. Mei Lin is not to sleep with her hair wet. She is not to eat anything the guide has found under a log. She is to be made to stop when she says she is not tired.\n\n\"I am twenty-six years old,\" Mei Lin tells the pickles, \"and present.\" She is passed the pickles. The next instruction concerns her chest in damp weather, and at that one she leaves off being amused and looks into her bowl.\n\nYa cannot write any of it down and has not tried. She pulls a thong off her wrist and ties a knot in it for each, hard, with her teeth. When the mother has finished there are six knots. Ya ties a seventh.\n\n\"She is not to be eaten,\" she says. \"You forgot that one.\" The mother folds her hands. \"It was not forgotten. It is not said at table.\"",
        away: "Supper. The mother tells you what her daughter may not eat, twice over." },
    { t: "Between servings Mei Lin's mother asks what your people do before a journey; she wishes the thing done correctly on your side also. You tell her: they look at the sky, and they tell someone where they are going. She weighs it. \"Then you have done both,\" she says, and fills your bowl.\n\nMei Lin says that the someone was a mushroom, most likely, and that the mushroom has kept it to itself. As for the sky, he has stared at it every evening she has known him and never once got it to agree with him. Her mother says the guest answered what he was asked, which is not the custom of this table.\n\n\"I take a thing,\" says Ya, through a mouthful. \"Any place I mean to see again, one thing. Crows do it. Then the house wants you back.\" She opens her fist. In it lies one of the glazed chopstick rests, which have been going missing.\n\nThe mother counts the rests left on the table. She does not ask for that one. Mei Lin laughs, and stops, and when she believes herself unwatched slides another into her sleeve. Yuki saw that one go too.",
        away: "Supper. The mother asks after your country's travelling customs, and hears you out." },
];
/** v0.11.243 (owner picks P15-B, D1; SN7): the seventh supper of story days 8 and 9 on the long calendar (each `seqText` list's seventh, after the
 *  old three and FS8 / FS9; it read text 1 again, folded): Fable's run S1, Claude's cuts (D1). d8 as FS8 (Yuki by form in `{yuki}`), d9 as FS9. */
// v0.11.243 RV1 (the cold review's T M1, M2): d8 no longer opens on the meal line drawn above it; Yuki's passage before Mei Lin wakes
export const FS7 = {
    d8: { t: "Mei Lin is asleep at the table, upright, the bowl still in her hand. Her mother, who holds that sleep at table insults the cook, looks at her for one breath, takes the bowl out of her fingers and covers it.\n\nYou could tell this table what a day under green timber does to a body; nobody asks, the palisade being no higher for it. {yuki} Mei Lin wakes at the scrape of the pot and announces that she was resting her eyes for the ancestors' sake, who have seen enough of her. It comes out hoarse. Her mother uncovers the bowl and hands it back still warm.",
        y: ["Yuki walks down your arm to the table's edge and inspects the sleeper at close range, nose to nose. *Straight-backed, and she kept the bowl level,* she reports. *I have nothing to teach her.*", "Yuki, stretched along the boards beside the table, lifts her chin to watch the sleeper and lowers it again. *Sitting up, and not a grain spilled,* she sends. *That is not learnt. That is talent.*", "\"She did it upright, and the bowl never tipped,\" says Yuki to the mother, as one judge to another. The mother allows that it runs in the family, and does not say on which side."] },
    d9: { t: "The honeycomb lands on the table in a parcel of dock leaves and sets the pickle dish rocking. Ya sits down behind it. One of her eyelids has swollen half shut and there is a dead bee in her hair, and she is as pleased as you have seen her.\n\nMei Lin's mother looks at the parcel, and at the honey already finding the grain of her table. She rises, takes down the blue dish that leaves its shelf for festivals and for nothing else, and lifts the comb across with two spoons, dock leaves, wax and all. Then she turns the dish a quarter, so its painted side faces the guest. Mei Lin, sweetly, asks what the bees had to say.\n\n\"They said no,\" says Ya. She breaks off a corner and holds it out to your mouth, honey running down to her elbow. \"Open, scholar. Eat it slow. I was stung on the arse for that piece.\"",
        away: "Supper. The bowls are filled in order of age, and everybody listens to the road." },
};
/** v0.11.279 (owner picks P47-B, D1; YM-3; Fable's run A, Claude's cuts): Ya's manners at story day 9's supper, three pairs in turn by the
 *  supper text's own day index (`s:fo_supper:9`, as `seqText` notes it): the old pair on the week's evenings 1, 4 and 7, `YM_PAIRS[1]` on 2
 *  and 5, `YM_PAIRS[2]` on 3 and 6. The same two choices (0 checks her manners, 1 laughs with her), the same gains; week.js `AGAIN_EVE`
 *  knows every label (YM-f answers as on the week's first evening). */
export const YM_PAIRS = [
    { l0: '"Ya. Manners." (You\'re aware of the irony.)', r0: 'Ya bristles, concludes you are joking, concludes you are not, concludes she likes you regardless, and eats your pickles to make the point.',
        l1: 'Laugh. Out loud. Somebody at this table has to.', r1: 'Ya laughs with you. Mei Lin tries not to, and loses, and her mother regards the three of you as she would a fire in the thatch.' },
    { l0: '"Not at the table." (You\'d know.)', r0: "Ya's chin comes up. She weighs whether the table is yours to forbid, decides it is funnier if it is, and sits back with her arms folded, grinning at you; the mother pours your tea herself.",
        l1: 'Give up and laugh. This table has straight faces to spare.', r1: 'Ya slaps the table and laughs louder than you, to win. Mei Lin goes under behind her sleeve, and her mother starts stacking bowls that nobody has finished with.' },
    { l0: 'Quote the house rules at her. (You\'ve broken most of them.)', r0: "Ya hears the rules out with her lip curled, asks which one you made up, and obeys that one only, loudly, for your sake. The mother lowers her chin to you, a finger's width.",
        l1: 'Lose your composure, audibly. It was only ever on loan.', r1: 'Ya crows, delighted to have got a noise out of the scholar, and thumps your back until you cough. Mei Lin is laughing into her elbow; her mother begins, quietly, to apologise to the ancestors.' },
];
export const ymPair = (g) => YM_PAIRS[dayIndex(g, 's:fo_supper:9') % YM_PAIRS.length];
const fs8 = (x) => (g) => x.t.replace('{yuki}', byForm(g, ...x.y));
const fs9 = (x) => (g) => (yaHere(g) ? x.t : x.away);
/** v0.11.188 (owner picks N1, D1; Fable's; L7): the dwarven hymn played at fo_elder_named this Coil and this story day (the song's
 *  record in the save's per-Coil `lines`, music.js; read only), so the first morning's work-chant has it in it. */
export const hymnToday = (g) => !!(g.lines && g.lines.c === coilStamp(g) && g.lines.sg && g.lines.sg.song === SONG_AT.fo_elder_named && g.lines.sg.d === textDay(g));
export const HYMN_MORNING = 'Morning. Axes, hammers, and the work-chant, which since breakfast keeps the beat of the dwarves\' song. The hunters hum the low part, gravely and wrong, and lift their stakes to it.';
/** v0.11.189 (owner pick P1, L5b; Fable's K2, K3): the supper's pot clause by the mother's kitchen this Coil (`kitchen_seen`, kitchen.js:
 *  the highest stage she has shown him; a world flag). Below stage 2 she still pretends nobody salted her pot. Texts only. */
export const SUPPER_POT = {
    1: 'informing the ladle that whoever salted her pot while she was at the shrine was not seen, and has improved it.',
    2: 'informing the ladle that half her fire is given over to error now, and that the error may have a second helping.',
    3: 'informing the ladle that the pot is no longer her doing, that she supervised every grain of it, and that it will do.',
};
const supperPot = (g) => SUPPER_POT[Math.max(1, Math.min(3, Number(g.flags.kitchen_seen) || 0))];
/** Day 8, 9 or 10. */
/** v0.11.203 (owner pick T1, TS1): the story's day (8–10); in the long calendar each is a week (Days 44–50, 51–57, 58–64). The titles and
 *  the count to the Elder read the calendar day (`day`); the farewell waits for the last week's last day. */
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1); // RV1 (MC)
/** v0.11.262 (owner pick P30-A, D1; p13-measure §10 on the long calendar): the Fallout's story day by the text day (from 05:00, as the day
 *  records and the texts' sequences), so a week's last night 00:00–04:59 reads its own day, not the next one (`storyDay` turns at midnight);
 *  inside `atStoryDay` (a week's card's result) the day its work started, as before (`pinnedStoryDay`).
 *  v0.11.263 (owner pick P31-A, FD): `storyDay` itself turns at 05:00 now (the one clock) and keeps the pin, so `foDay` is folded into it. */
const dd = (g) => Math.max(8, Math.min(10, storyDay(g))); // v0.11.262 (P30-A, D1): foDay, was storyDay; v0.11.263 (P31-A, FD): storyDay again (from 05:00)

// v0.11.232 (owner picks P5-B, D1; V3b): the Fallout's two daily scenes a sequence of three a story day on the long calendar (lines.js seqText; the first the old
// text), with each new text's own labels where the old ones answer only the old text (by the same index: `foSeq`). Texts by Fable (run F), Claude's cuts.
const foSeq = (g, key) => dayIndex(g, `s:${key}`) % 3;
const FO_MEI_NEW = {
    8: [`She is on her mother's doorstep, scouring the cooking pot with sand as though it owed her money.

"Grandmother Lao has aired the funeral cloth," she says, not looking up. "Aired it. Folded it again. Told me the weather was good for it." Sand grinds. "The headman is having the lane swept, so that the Elder will have a clean street to condemn us in. I asked my mother what we are going to *do*, and she said we are going to have supper." She holds the pot up, finds it guilty and starts over. "Say something sensible, James. Or say something stupid. I honestly don't mind which, so long as somebody says it too loudly."`, `She is in the yard behind her mother's house, beating a quilt that has done nothing to anyone.

"Old Hu stopped me in the lane," she says, between blows. "He asked me to walk more quietly. The village, he tells me, is *composing itself*." Whack. "Like a letter. Like a corpse." Whack. Dust rolls out over the fence, and a neighbour shuts her door on it, calmly, without a word.

"You're frightening the bedding."

"Good. One thing in Ashfall ought to be frightened." She lowers the cane and gets her breath back, the red tassel of her hairpin stuck to her neck. "Your people, James. When something terrible is on the road to them. Tell me they have the decency to panic."`],
    9: [`She is on the herb slopes, tying cut stems into bundles and knotting each bunch as if it might escape.

"I was singing," she says. "At the well, with the bucket halfway up. I didn't know until Grandmother Lao looked at me as if I had spat in it." A knot, pulled hard. "Nobody sings here unless somebody has died, and then only the correct song."

"Was it the correct song?"

"It was about a goose." She gives you the cord's end to hold, unasked. "The Elder is coming, the whole village is sharpening its face, and I woke up *glad*, James. I have been hunting for the reason ever since." Her eyes go to you and away. "I think I had better not find it."`, `The herb slopes, the wind coming off the ridge, and she is digging bitterroot with a short iron spike and a grudge.

"Do you know what happened in Ashfall last year?" she says. "A goat got onto the granary roof. That is the whole year. People still speak of the goat." A root comes up, and she knocks the earth off it against her boot. "And now there is an Elder on the road, and my mother counts the rice twice a night."

"And?"

The spike goes in again and stays there. "And I would not have the goat year back," she says to the ground. "Not for anything. People may die of this, and I'm *awake*. So tell me what sort of woman that makes me."`],
    10: [`She has the whole basket turned out on the step and is rolling medicines into oilcloth, one twist to each, the twists laid in rows.

"Fever. Flux. Bleeding. Bleeding, worse." She taps each row. "This one is for bites, and I have made three of it, because we are travelling with a woman who looked at my basket and said that only prey carries things." A twist is tied off with her teeth. "I asked what she does when she is ill. She said she doesn't get ill, she gets *angry*."

"That does sound like Ya."

"So I am packing for an idiot, and I haven't settled which of us it is." She sits back on her heels. "Go on. Tell me it's too much."`, `She is on the step with the basket between her knees, sewing a new strap on with waxed thread and a sack needle.

"My mother has not forbidden it," she says. "I was ready for forbidding. I had a speech." The needle goes through. "Instead I came in last night and my herb knife was on the bed, ground sharp, with a cloth round it. She hasn't said one word. She just goes on making supper *at* me."

"That sounds like a blessing."

"It is. That is what's so unbearable." She bites the thread through and glares at the strap, blinking harder than sewing requires. "If you say a single kind thing now, James, I shall cry on this, and the wax isn't dry."`],
};
const FO_MEI_L0 = { 8: ['"Stupid, then, and loud. Stand close. They\'ll blame the foreigner."', '"Magnificently. I\'ll teach you. It\'s mostly shouting and making lists."'], 9: ['Tell her glad is not a crime, even in Ashfall.', 'Tell her it makes her a woman who was wasted on the goat year.'], 10: ['"It\'s exactly enough. Hand me the heavy half."', '"Your stitching is crooked."'] };
const FO_MEI_L1 = { 8: ['Pick up the second pot and a fistful of sand. Keep quiet. The pot can take it.', 'Take the other end of the quilt and hold it taut. Offer no opinions. She wants a target.'] }; // days 9 and 10 keep "Help her work. Let her talk."
const FO_YA_NEW = {
    9: [`She lies spread out across the threshing floor, while an old man with a flail waits at the edge with terrible patience.

"He wants his floor," she says to the sky. "I said he could take it off me. He's stood there ever since. He hasn't even *tried*."

"He's past sixty."

"Then he's had sixty years to learn how." She rolls to her feet, grinning, and shakes the dust out of her hair. "You try, scholar. Put me off it, and the old one gets his floor. Come on."`, `She is on the threshing floor with five of the village children, teaching them to wrestle, while their mothers stand along the edge like a row of grave tablets.

"The small ones are good," she tells you, with a boy hanging off her forearm by his teeth. "They bite. Nobody's told them yet that they can't." A mother walks out, unhooks the boy and carries him off under one arm. The other four are collected in silence.

"They took my pack." She turns and brightens. "You're bigger than a child. A bit. Come and throw me, scholar."`],
    10: [`She is on the granary roof, eating dumplings out of a bowl that somebody left for her below the ladder.

"They leave food," she says. "Like for a spirit. I think it's so I stay up here." She sucks the sauce off her thumb and looks out at the dark line of the Blackroot. "I've hunted alone since I was this high. I never walked anywhere *with* people. Who goes in front? Do you talk? When do you stop? Tell me how it's done, scholar. I don't want to do it wrong."`, `She is high in the dead pine above the barley, scowling down at the hunters drilling below.

"That one drops his elbow," she says. "That one shuts his eyes when he throws." A pine cone goes down, hard, and a hunter yelps. "Elbow!"

"You could teach them."

"I don't like them. They don't like me." She pulls a knee up under her chin. "We go to the tree, and these are what's left to guard the old ones and the goats. Why am I counting them, scholar? I never count anything."`],
};
const FO_YA_L0 = { 10: ['"You go in front. We\'ll both be glad you\'re there."', '"Because they\'re yours now. It\'s a nuisance. I\'d know."'] }; // day 9 keeps "Throw her." (the chaff result)
export const farewellNow = (g) => dd(g) >= 10 && calEnd(g, textStoryDay(g)) === textDay(g); // v0.11.204 (RV1, L4): exported for the week planner's stop; v0.11.262 (P30-A, D2): the week's last day by the text day (was `lastOfWeek`, from midnight: 00:00–04:59 after Day 10's last day gave the supper, not the farewell)
/** The text day as a story day (8–10), for the lists by the story's day. */
export const textStoryDay = (g) => storyDayOf(g, textDay(g));
const toEvening = (g) => (farewellNow(g) ? 'fo_farewell' : 'fo_supper');

/* ---------------- encounters ---------------- */
const spyFight = (g) => encounter(g, {
    id: 'sect_watcher', tier: 'small',
    intro: '' /* v0.11.231 (P4-2, FI): never shown, the stomp posture opens it */,
    enemies: [{ name: 'Sect watcher', hp: 9, dc: 5, atk: 6, dmg: 3, dr: 1 }],
    win: 'fo_spy_won', lose: 'fo_spy_lost', flee: 'fo_ashfall',
});
const wolfFight = (g) => encounter(g, {
    id: 'palisade_wolf', tier: 'small',
    intro: '' /* v0.11.231 (P4-2, FI): never shown, the stomp posture opens it */,
    enemies: [{ name: 'Ash-wolf', hp: 8, dc: 5, atk: 6, dmg: 4 }, { name: 'Ash-wolf (lame)', hp: 6, dc: 4, atk: 5, dmg: 3 }],
    win: 'fo_wolf_won', lose: 'fo_wolf_lost', flee: 'fo_morning',
    night: true, // v0.11.92 (X1): a fight after bed costs sleep
});
const yaBrawl = (g) => encounter(g, {
    id: 'ya_brawl', tier: 'small',
    intro: '' /* v0.11.231 (P4-2, FI): never shown, the stomp posture opens it */,
    enemies: [{ name: 'Ya', hp: 15, dc: 6, atk: 7, dmg: 3 }],
    win: 'ya_won', lose: 'ya_lost',
    // v0.11.82 (owner picks B1 + Y1; texts Fable's): a weapon spar, Yuki only in her human form
    // v0.11.129 (CB1, YF2; Fable's MAIN): the great root-kin leans on the fence (as in ya_lost)
    style: 'spar',
    tail: `The terms, agreed in the lane in front of forty houses: no armour, her spear against whatever you can sing, and the first one in the dust stays there.\n\n${yukiForm(g) === 'human' ? `Yuki steps off the fence, shakes out her sleeves, and stands at your left without being asked. Ya looks her up and down the way she looked at you — a head shorter, white-haired, ears flat, a dress you could not fight a goat in — and her grin gets wider. "The cat too? Good. Spear against two nothings." Old Hu considers Yuki for a long, formal moment, then inclines his head the exact depth owed to a second: "The matter stays between the outlander and the wild woman. The lady may stand with him. No one will strike her." "No," Yuki agrees, aloud. "No one will."` : `${yukiForm(g) === 'tiger' ? 'Yuki takes the fence — her shoulder against it, since the top of it would not survive her —' : 'Yuki takes the fence — on it, or along the whole top of it, depending on the day —'} and does not so much as twitch an ear. Through the bond: *his face, your fight. I don't do proxies. Try not to bleed on the coat.*`}`,
});

/* ---------------- the Sect's answer, by ending ---------------- */
const OPENING = {
    fought: `The morning after you broke the tribute, Ashfall gets up like a village that has been told it is going to die and is waiting, with good manners, to be told the date.

Nobody sings at the well. Nobody quarrels over the bucket. The red lotus banners are gone from the tribute post: somebody took them down in the night, folded them corner to corner, and laid them at the shrine, since Ashfall conducts even its defiance with ceremony.

At the hour of the dragon a single rider comes down the switchbacks in crimson. He stays in the saddle. He hands Old Wen a lacquered tube, bows to the depth a messenger owes a headman and not a hair beyond it, and rides back up without having said a word.

Then every face in the lane turns to you.`,
    bluff: `A gong wakes you. Ashfall does not own a gong.

At the tribute post stands a youth in pale crimson silk, with an attendant on either side holding a canopy over him, though it has not rained in a week and shows no sign of starting. He carries a scroll. His face says that every word in it has been practised before a mirror, for days, with the gestures.

All of Ashfall has come out, and all of Ashfall is on its knees in the dust, that being what one does when the Crimson Lotus brings a gong.

"I'm assuming," you say to Yuki, under your breath, "that this is about the senior from the hidden sect."

Her answer comes through the bond, so as not to disturb the kneeling: *you should not have lied so well.*`,
    paid: `Lu Han comes back alone.

No collectors, no banners, no gong. Only the inner disciple in his deep-red robe, coming down the road at first light at the pace of a man on his way to visit a grave. Doors close ahead of him, very softly, one after another.

He stops at Mei Lin's house, where you are sitting on the step with a bowl of gruel and Yuki. He studies you until the gruel has gone cold. Then, unasked, he sits down on the step beside you, which in this world is roughly equivalent to undressing in the street.

"The hairpin," he says. "I have not slept since you made it."`,
    lost: `You wake to find that Lu Han's boot has left its print on your chest, heel and all, in black and blue. Outside the door forty houses are being kind to you, grimly and with great care. There are eggs on the step. Your coat was mended while you slept, badly, in red thread; Ashfall owns no other colour.

The terms have not changed. One year, and then the Bone-Maker walks up the road with the Sect, or the village burns. Ashfall has received this as it receives winter: nobody speaks of it, and nobody thinks of anything else.

At the hour of the dragon a rider in crimson comes down the switchbacks carrying a lacquered tube, and the year turns out to have been an estimate.`,
};
const LETTER = {
    fought: `Old Wen reads it aloud in the elder's house with the council seated before him, slowly, like a man proofing the inscription for his own gravestone.

*The Crimson Lotus sets down that in the ninth month the village of Ashfall lifted its hand against the Sect. It sets down likewise the name of the stranger at its head. By the law of the mountain the Outer Hall sends Outer Elder Shen Qiu to Ashfall on {elderDay}. He will weigh the village, and the stranger, and give sentence.*

The scroll goes back into its tube. No one says a word. One of the hunters at the back has tears running down a face that does not otherwise move; men here are taught to.

"{Days}," says Old Wen. "A village must be given time to put its affairs in order before the weighing. So the law has it." His one good eye picks you out. "We are to understand this as mercy."

"They're very organised," you say. "Credit where it's due."`,
    bluff: `The youth in pale silk opens the scroll to arm's length and delivers it in a high, clear voice, meaning every syllable:

*To the honoured Senior who lends his presence to the village of Ashfall: the Crimson Lotus has learned of its own discourtesy and humbly begs his pardon. It invites him to the Outer Court to take tea with the Outer Hall, so that the Sect may hear the name of his mountain and the depth of his cultivation.*

He bows. Both attendants bow. The canopy, having no choice, bows with them.

"And if this one is otherwise engaged?" you ask.

The pain on his face is perfectly sincere. "Then Outer Elder Shen Qiu will call here in person, on {elderDay}. The Elder greatly looks forward to the tea." A swallow. "The Elder's tea is… very strong, Senior."`,
    paid: `"It is not bone," Lu Han says, low. "Not any bone I know. With it in my hand my Qi goes *quiet*. Clean, like a window someone has wiped." He turns his palms up and looks into them. "They fed me grass from the age of six. Pills from twelve. I had never been clean, not for one breath of my life, until I held your hairpin."

There is no threat anywhere in him. That is the frightening part.

"I surrendered it to the Outer Hall," he says. "I was bound to. Outer Elder Shen Qiu lifted it from my hands himself. {OnElder} he comes here, to ask where such a thing comes from." He lets a breath go by. "He will not ask as I am asking."

He rises, bows lower than any stranger is owed, and goes back up the road by himself.`,
    /** v0.11.188 (owner picks N1, D1; Fable's, Claude's cut C4): the lost tribute when nobody saw a tribulation (no `sky_witness`; LL):
     *  the Sect's reason is Lu Han's report, hinting at (not saying) the "cannot sense him" that Old Wen tells at fo_elder_named. */
    lostUnseen: `Old Wen reads it on his feet in the elder's house, the council in a ring around him, holding the scroll at arm's length as he would hold a debt.

*The Crimson Lotus sets down the report of inner disciple Lu Han. At the tribute of Ashfall a stranger raised his hand against the Sect's collector and was beaten. The Sect sets down what that village calls him: Bone-Maker. It sets down that the bone he works was never carved and came out of no beast. It sets down that what the disciple's hand found in him, when it struck, does not agree with what the disciple's eyes had seen, and that the disciple cannot account for it. The year granted is withdrawn. Outer Elder Shen Qiu comes to Ashfall on {elderDay}, to collect the Bone-Maker with his own hands.*

Old Wen rolls the scroll shut and keeps hold of it. Nobody in the ring looks at you. They look at the boards at your feet, with care.

"The Sect does not send an Elder to carry what a disciple could drag," says Old Hu, the head hunter, to the boards.

"I lost that fight," you say. "I was told losing would be quieter."

Nobody tells you otherwise. Under your shirt, Lu Han's boot print has begun to itch.`,
    lost: `Old Wen reads it on his feet in the elder's house, the council sitting in a ring about him.

*It has come to the Outer Hall that in the days of the tribute the sky above Ashfall gathered tribulation over a stranger, and went away without striking. Heaven does not go away. The Outer Hall desires to know why. On {elderDay} Outer Elder Shen Qiu will come to Ashfall, collect the Bone-Maker with his own hands, and study him as one studies a portent.*

"{Days}, where we had a year," says Old Hu, the head hunter, without inflection. "Because Heaven took fright at him."

"I wouldn't say fright," you say. "I'd say Heaven lost its place. That's a different problem."

The room is not comforted. No room in this village has ever been comforted by a thing you said, and you have started to keep count.`,
};

export const BREAK_HUBS = ['fo_ashfall'];

export const FALLOUT = {
    fo_start: {
        id: 'fo_start', title: (g) => dayTitle(g), // RV1 (MC)
        art: (g) => (ending(g) === 'bluff' ? 'envoy' : 'ashfall_dawn'), place: P,
        enter: (g) => { if (g.james.hp < 1) g.james.hp = 1; return []; },
        text: (g) => `${ending(g) === 'cores' ? TC.opening /* v0.11.298 (P66-A, TW) */ : ending(g) === 'paid' && g.flags.lu_won ? TT.openingPaid /* v0.11.251 (RV-A, HL) */ : OPENING[ending(g)]}

${g.flags.sky_witness ? 'And under all of it, the thing nobody says out loud: they saw the sky come for you, and leave. Children stop playing when you walk past. A grandmother touches your sleeve and then touches her forehead, as if your sleeve were a shrine.' : ''}${g.flags.gao_broken ? ' Somewhere up the mountain, a disciple named Gao Feng is lying in the Sect\'s infirmary with his sword arm in splints and his meridians cracked, telling anyone who will listen that a mortal did it. Nobody believes him. He has started swearing oaths about you in the ancestral hall, which you gather is a big deal.' : g.flags.gao_turned ? ' You think of Gao Feng, limping home with what you told him. You wonder what he told them.' : ''}`,
        choices: [
            { text: 'Hear what they have to say.', to: (g) => ({ fought: 'fo_letter', bluff: 'fo_envoy', paid: 'fo_lu_han', lost: 'fo_letter', cores: 'fo_letter' /* v0.11.298 (P66-A): the Sect's letter, as fought */ }[ending(g)]) },
        ],
    },
    fo_letter: {
        id: 'fo_letter', title: 'The Letter', art: 'council', place: `${P} — the elder's house`,
        text: (g) => countsFill(g, LETTER[ending(g) === 'lost' ? (g.flags.sky_witness ? 'lost' : 'lostUnseen') : 'fought']), // v0.11.224 (TX2, DC12, DC13): the counts from the calendar // v0.11.188 (N1, LL)
        choices: [
            { time: 10, text: (g) => `"Then we use the ${daysWord(elderLeft(g))}."`, // v0.11.224 (TX2, DC12)
              do: (g) => { bumpRel(g, 'Village', 4, 0); bumpRel(g, 'Old Wen', 3, 0); return []; }, to: 'fo_elder_named' },
            { text: '"I could leave. If I\'m gone, there\'s nobody for him to weigh."', to: 'fo_leave_offer' },
        ],
    },
    fo_leave_offer: {
        id: 'fo_leave_offer', title: 'An Offer Refused', art: 'council', place: `${P} — the elder's house`,
        text: (g) => `Silence. Old Wen sets the lacquered tube down on the table and squares it to the edge with one finger, exactly.

"If you leave," he says, "the Elder weighs the village without you. Ashfall raised its hand. Ashfall will be weighed. That is the law." The one good eye holds you. "You did not make us raise our hand, Bone-Maker. We raised it. Do not insult us by taking that away."

${g.flags.romance ? 'Mei Lin, at the back of the room, says nothing. She has no need to. Her look sits on the side of your face like sunburn.' : 'At the back of the room Mei Lin snorts, aloud, in council, and three elders turn to stare at her. She stares back. Somebody\'s grandmother makes a small, scandalised sign against bad luck.'}`,
        choices: [{ time: 10, text: '"Understood. I\'m staying."', do: (g) => { bumpRel(g, 'Village', 6, 0); bumpRel(g, 'Mei Lin', 3, 2); return []; }, to: 'fo_elder_named' }],
    },
    fo_envoy: {
        id: 'fo_envoy', title: 'An Invitation', art: 'envoy', place: `${P} — the tribute post`,
        text: (g) => countsFill(g, LETTER.bluff),
        choices: [
            { text: 'Stall, like a senior: "This one is in seclusion. Return when the plum trees flower."', check: { skill: 'GU', dc: 5 }, do: (g) => { g.flags.envoy = 'stalled'; bumpRel(g, 'Village', 3, 0); return ['His bow goes so deep that one attendant has to steady the canopy, and the other has to steady him.']; }, failDo: (g) => { g.flags.envoy = 'doubted'; return ['He bows, but on the way up his eyes stop at your coat and take inventory. The Elder will be told that the senior dresses like nothing in the registers.']; }, to: 'fo_elder_named' },
            { text: 'Refuse plainly: "I don\'t drink tea with people who tax children."', do: (g) => { g.flags.envoy = 'refused'; bumpRel(g, 'Village', 5, 0); return ['He goes the colour of his own scroll, and bows regardless. Manners here would survive a flood.']; }, to: 'fo_elder_named' },
            { text: 'Ask him, quietly, what the Elder is like.', check: { skill: 'GU', dc: 4 }, do: (g) => { g.flags.envoy = 'asked'; g.flags.elder_intel = true; return ['"Patient," he breathes, with his lips all but shut. "He has never lost a duel. He has never needed to hurry one."']; }, failDo: (g) => { g.flags.envoy = 'asked'; return ['All he will say is: "The Elder is very correct, Senior." Even that much plainly frightens him.']; }, to: 'fo_elder_named' },
        ],
    },
    fo_lu_han: {
        id: 'fo_lu_han', title: 'Lu Han, Alone', art: 'envoy', place: `${P} — Mei Lin's doorstep`,
        text: (g) => countsFill(g, g.flags.lu_won ? TT.letterPaid : LETTER.paid), // v0.11.251 (owner pick RV-A, HL): he was beaten first (Fable's)
        choices: [
            { text: 'Call after him: "Lu Han. If you want to be clean again, you know where I am."', do: (g) => { g.flags.lu_han_seed = true; return ['He stops, with his back to you, for the length of three breaths. Then he walks on, no faster and no slower.']; }, to: 'fo_elder_named' },
            { text: 'Let him go. A man like that has to come back on his own.', to: 'fo_elder_named' },
        ],
    },
    fo_elder_named: {
        id: 'fo_elder_named', title: (g) => titleCase(daysWord(elderLeft(g))), // RV1 (MC)
        art: 'ashfall_dawn', place: P,
        text: (g) => `So that is how it stands. In ${daysWord(elderLeft(g))} Outer Elder Shen Qiu of the Crimson Lotus comes down that road, and everything you have done here goes on the scales.

You ask about him, carefully. Voices drop. People describe Shen Qiu as they would the weather in a mountain pass: a condition, not a person. He is old. He is courteous. He is the reason the village over the next ridge is no longer there.

${g.flags.elder_intel ? 'He has never lost a duel. He has never needed to hurry one.' : ''}

One thing more, which Old Wen tells you over tea, so low that you have to lean in for it: the envoys, the watchers, Lu Han, each has carried home the same impossible report. *They cannot sense him.* ${g.flags.sky_flew ? FW2.tea /* v0.11.282 (P50-A, A1) */ : g.flags.sky_witness ? 'A man who refuses tribulation and sings' : ending(g) === 'bluff' ? 'A senior of a mountain no one can name, who sings' : 'A man of no sect and no master, who sings'} bone out of the air, and to a cultivator's senses he is an empty chair. "To them that is not a mystery," Old Wen says. "It is an insult. The Elder is not coming to speak with a mortal. He is coming to learn what is hiding inside one."

Meanwhile, whenever the wind goes round to the north, your Convergence lifts its head like a dog that has heard its name. North, beyond the Hollow, beyond the roots. The dead tree. It has been singing at you since the tribute, and it is not getting quieter.

${DaysWord(elderLeft(g))}. You can spend them building walls. Or you can go and find out what is calling.`,
        choices: [{ text: 'Start with the walls. Today, at least.', to: 'fo_ashfall' }],
    },

    /* ---------------- the day hub ---------------- */
    fo_ashfall: {
        id: 'fo_ashfall', title: (g) => `Ashfall — Day ${day(g)}`, art: 'village', place: P,
        text: (g) => {
            const h = hour(g);
            const d2 = Math.max(0, Math.min(2, textStoryDay(g) - 8)); // v0.11.154 (owner pick RV1, Fable's review, L3 FX): by the story's day (from 05:00), Day 8, 9, 10; was byDay(g, [0, 1, 2], 'fo_ashfall')
            // NT1 (Fable's draft): a second set of the times of day and of Ya's lines; v0.11.154 (owner pick PS1, RP1 push 2; Fable's, "ok for texts" 23:05): a third (ST2)
            const when = h < 11 && hymnToday(g) ? HYMN_MORNING // RV1 (M3): before the days: an Act 1 that starts on Day 9 has the hymn on its first morning too
                : d2 === 2
                ? (h < 11 ? `Morning. The hammers have found a rhythm overnight, and the children have made a skipping game of it, which nobody has had the heart to forbid.` : h < 15 ? `Midday. Somebody has set a bowl of barley at the shrine, and somebody else has set a second, larger one beside it.` : h < 19 ? `Late afternoon. The wind has gone round to the north, and you are the only one in the street who turns his head.` : `Dusk. The lamps are lit early and trimmed low; Ashfall has begun counting its oil.`)
                : d2
                ? (h < 11 ? `Morning. The hammers started before the light did, and nobody has asked them to stop.` : h < 15 ? `Midday. The chalk line across the barley has been walked so often that it is a path.` : h < 19 ? `Late afternoon. The well is busy and silent, which in Ashfall is how you know people are frightened.` : `Dusk. Shutters closed, lamps lit, every door barred out of habit.`)
                : (h < 11 ? 'Morning. Axes, hammers, and a work-chant kept going so that nobody has to think.' : h < 15 ? 'Midday. A white chalk line runs through the barley where the palisade is to stand.' : h < 19 ? 'Late afternoon. Forty chimneys smoking, and not one laugh at the well all day.' : 'Dusk. Lamps behind every shutter.');
            const days = calStart(g, 21) - day(g);
            return `${when} ${days} days until the Elder.

${yaHere(g) ? (g.flags.ya_party ? (d2 === 2 ? `Ya is on the shrine roof, honing her spear's bone tip on a ridge tile and looking north. Someone has moved the offering bowl out from under her.` : d2 ? `Ya is on the shrine roof again, awake this time, eating something with its legs still on and watching the street like a play.` : 'Ya is asleep on the shrine roof with one leg dangling, apparently on purpose, to offend the god.') : (d2 === 2 ? `Ya is somewhere in the village. The row of fish drying along the south wall is one fish short, and the gap is being discussed in low, formal voices.` : d2 ? `Ya is somewhere in the village. A dog is barking at one end of it and a grandmother is shouting at the other, so she is moving fast.` : 'Somewhere in the village, Ya is offending someone. You can tell by the silence.')) : ''}

${pantry(g)} ${g.james.satiety < 30 ? 'You are hungry.' : ''} ${g.james.hp < jamesHpMax(g) * 0.5 ? 'You are hurt.' : ''}`;
        },
        choices: [
            { text: 'Build the bone palisade: stakes along the barley line.', show: (g) => !late(g), time: 20, to: 'fo_palisade' },
            { text: 'Sit in council with Old Wen.', show: (g) => daily('a1_council')(g) && !late(g), time: 20, to: 'fo_council' },
            { text: 'Drill the hunters.', show: (g) => !late(g), time: 10, to: 'fo_drill' },
            { text: 'Run the clinic at the well.', show: (g) => !late(g), time: 10, to: 'fo_clinic' },
            { text: 'Find Mei Lin.', show: (g) => daily('a1_mei')(g) && !late(g), time: 20, to: 'fo_mei' },
            { text: 'Pay your respects to Mei Lin\'s mother.', show: (g) => !g.flags.fo_mother && !late(g), time: 20, to: 'fo_mother' },
            { text: 'Find Ya. Follow the sound of offended people.', show: (g) => yaHere(g) && daily('a1_ya')(g) && !late(g), time: 20, to: 'fo_ya_time' },
            { text: 'Somebody has been watching Ashfall from the ridge. Go and see.', show: (g) => !g.flags.spy && dd(g) <= 9 && hour(g) < 16, time: 60, to: 'fo_spy' },
            { text: 'Eat something.', show: (g) => foodCount(g) > 0 && g.james.satiety < 85, time: 15, do: (g) => eatBest(g, { fire: true }), to: 'fo_ashfall' },
            { text: 'Eat at the communal pot.', show: (g) => daily('a1_pot')(g) && g.james.satiety < 80 && !late(g), time: 30, do: (g) => { markDaily(g, 'a1_pot'); eat(g, 25); return [potLine(g, 'fo') ?? 'Bean and barley stew, ladled out wordlessly and handed over with a short bow: +25 satiety.']; }, to: 'fo_ashfall' }, // v0.11.181 (SP1, PS): from the village's 90, potLine
            { text: 'Cultivate behind the shrine: one sit, 10 Qi.', show: (g) => !late(g), req: (g) => (g.james.qi >= 10 ? true : 'needs 10 Qi'), do: (g) => { const r = condense(g); return r.ok ? [`Condensed: Saturation ${r.saturation}%.`, ...r.xp] : []; }, to: 'fo_ashfall' },
            { text: 'Rest an hour.', show: (g) => !late(g), do: (g) => advance(g, 60, { resting: true }).concat(['An hour of rest.']), to: 'fo_ashfall' },
            { text: (g) => (farewellNow(g) ? 'Evening. The last one in Ashfall for a while.' : 'Evening. Go home to Mei Lin\'s.'), show: (g) => hour(g) >= 16, time: 20, to: toEvening },
        ],
    },

    fo_palisade: {
        id: 'fo_palisade', title: 'The Palisade', art: 'palisade', place: `${P} — the barley line`,
        enter: (g) => { markDaily(g, 'a1_palisade'); return []; }, // v0.11.156 (RV1, CD): a mark for "Call it a day" only, no longer a gate
        text: (g) => `${(g.flags.palisade || 0) === 0
            ? 'The hunters have laid out the line in chalk and string, dead straight, as though straightness were itself a defence. Here it may be. Everyone in Ashfall who can lift a mallet is standing along it, waiting for you to begin.'
            : (g.flags.palisade || 0) === 1 ? 'The stakes already sung stand along a third of the line, white and sharp and faintly humming. The children have taken to touching them for luck. Nobody has told them to stop.' : 'Most of the line stands now. From the ridge, Ashfall is beginning to look like a thing with teeth.'}

The stakes rise to your singing, out of the earth and out of whatever old bone the hunters carry to you: jackal, boar, one long shin from a beast no one will put a name to. Every stake is paid for in Qi, and in a second coin as well: a little more of the man who is still astonished that he can do it.`,
        choices: [
            { text: 'Sing a full stretch of the line.', qi: 6, check: { skill: 'Convergence Use', dc: 4 }, time: 180, do: (g) => { g.flags.palisade = (g.flags.palisade || 0) + 1; bumpRel(g, 'Village', 4, 0); return [`Palisade: ${g.flags.palisade}/3 stretches. ${DR_FO_SING(g)}`]; }, failDo: (g) => { bumpRel(g, 'Village', 1, 0); return [DR_PALISADE_F(g)]; }, to: 'fo_ashfall' },
            { text: 'Teach the hunters to set your stakes in pits, angled, the way the jackals taught you.', check: { skill: 'GU', dc: 4 }, time: 150, do: (g) => { g.flags.palisade = (g.flags.palisade || 0) + 1; return [`Palisade: ${g.flags.palisade}/3 stretches. ${DR_FO_PITS(g)}`]; }, failDo: (g) => [DR_FO_PITS_F(g)], to: 'fo_ashfall' },
            { text: 'Not now.', to: 'fo_ashfall' },
        ],
    },

    fo_council: {
        id: 'fo_council', title: 'Council', art: 'council', place: `${P} — the elder's house`,
        enter: (g) => { markDaily(g, 'a1_council'); return []; },
        text: (g) => (dd(g) === 8
            ? `The council of Ashfall is seven old people at a table, drinking tea so weak that it is closer to a rumour of tea, and deciding whether forty houses live or die.

The question before them is whether the children should be sent over the pass to the salt villages. It is debated in full form: each speaker stands, bows to Old Wen, sets out the case for and the case against, and sits. Nobody interrupts. Nobody raises a voice. A woman with three grandchildren on the list speaks for sending them, in a voice steady enough to hold up a roof.

Old Wen turns to you. "The stranger will speak."`
            : dd(g) === 9 ? `Second council, on thinner tea. The matter of the children is closed: they stay. The salt villages would hand them to the Sect for less than Ashfall pays in tribute.

Today's business is the Old Tree. Each hunter at the table had the same tale from his grandfather. Once the forest's heart *sang*, and while it sang the beasts were mild and the herbs grew clean. Then the Sect came, in the days before it was called the Sect, and the song ended.

${byForm(g, "\"Your cat,\" Old Wen says,", "\"Your great beast,\" Old Wen says,", "\"Your companion,\" Old Wen says,")} "faces north in her sleep. As you do."`
            : `Third council, and the last before the north path. The tea has gone beyond weak into memory: hot water, served with the full ceremony of tea. The map still lies on the table. Nobody has presumed to roll it up.

The business is short. Who answers for the palisade line. Who drills the line. Who keeps the well while the Bone-Maker is in the Blackroot with the herb-gatherer and the wild woman, and ${daysWord(elderLeft(g))} stand on the tally. Each matter is stood for, bowed over and settled. Nobody says *if he comes back*. It sits at the table all the same, an eighth elder.

Then Old Hu rises, bows to Old Wen, and puts the question his hunters have put to him: why a man walks toward a dead tree while an Elder is walking toward his door.

Old Wen's good eye comes round to you. "The council has heard my reasons. The stranger may add his own, or keep them."`),
        choices: [
            { text: (g) => (dd(g) === 8 ? 'Speak for the children: keep them close, keep them hidden, and build.' : '"It\'s calling me. I think it was one of ours — my people\'s. I need to see it."'), check: { skill: 'GU', dc: 4 }, time: 120, do: (g) => { g.flags[`council${dd(g)}`] = true; bumpRel(g, 'Old Wen', 4, 0); bumpRel(g, 'Village', 3, 0); return [DR_FO_COUNCIL(g)]; }, failDo: (g) => { g.flags[`council${dd(g)}`] = true; return [DR_COUNCIL_F(g)]; }, to: 'fo_ashfall' },
            { text: 'Listen. Say nothing. Learn how these people decide things.', time: 120, do: (g) => { g.flags[`council${dd(g)}`] = true; bumpRel(g, 'Old Wen', 2, 0); return [DR_FO_LISTEN(g)]; }, to: 'fo_ashfall' },
        ],
    },

    fo_drill: {
        id: 'fo_drill', title: 'The Hunters', art: 'drill', place: `${P} — the threshing floor`,
        enter: (g) => { markDaily(g, 'a1_drill'); return []; }, // v0.11.156 (RV1, CD): a mark for "Call it a day" only, no longer a gate
        text: (g) => `The hunters are drawn up in two straight lines when you arrive, spears grounded, faces set. Old Hu, the head hunter, salutes you as he would a general, which alarms you more than any wolf has managed to.

${(g.flags.militia || 0) >= 2 ? 'They have kept everything you taught them before the tribute, and they practise it with the terrible seriousness of men who expect to need it.' : 'They have never fought anything that could think. They are about to.'}${yaHere(g) ? '\n\nYa watches from the woodpile, eating a raw turnip and heckling. Old Hu, with enormous dignity, declines to know that she exists.' : ''}`,
        choices: [
            { text: 'Run the line: bone in front, spears through the gaps, no one out on their own.', check: { skill: 'GU', dc: 4, band: 'challenging' }, time: 150, do: (g) => { g.flags.militia = (g.flags.militia || 0) + 1; bumpRel(g, 'Village', 3, 0); return [DR_FO_DRILL(g), ...drillFind(g, FIND.charmA1, FIND.salveA1)]; /* v0.11.295 (P63-A + SH-H): Old Hu's salve after the charm */ }, failDo: (g) => { bumpRel(g, 'Village', 1, 0); return [DR_FO_DRILL_F(g)]; }, to: 'fo_ashfall' },
            { text: 'Go a round with Yuki while they watch, and let them count what they missed.', check: { skill: 'GU', dc: 5 }, time: 90, do: (g) => [DR_FO_SPAR(g), ...awardYukiFightXp(g, 'standard')] /* v0.11.126 (NQ1): by her form, Fable's; v0.11.170 (SR): by day */, failDo: (g) => { g.james.hp -= 2; return [`${DR_FO_SPAR_F(g)} −2 HP.`, ...awardYukiFightXp(g, 'standard')]; }, to: 'fo_ashfall' },
            { text: 'Not today.', to: 'fo_ashfall' },
        ],
    },

    fo_clinic: {
        id: 'fo_clinic', title: 'The Well', art: 'healer', place: `${P} — by the well`,
        enter: (g) => { markDaily(g, 'a1_clinic'); return []; }, // v0.11.156 (RV1, CD): a mark for "Call it a day" only, no longer a gate
        text: (g) => `The line at the well is longer than it was before the tribute, and it has changed: fewer fevers, more hands torn on stakes, a scalp split by a falling beam, a boy who tried to put a spear's edge on a scythe.

They wait by age, eldest first, and will not alter it even with the boy bleeding at the back. When you object, an old woman explains the matter to you, kindly, as one explains rain to a child: the order is the order.

${hasItem(g, 'jade_bracket') ? 'You have jade bracket. It will have to stretch.' : 'You have no fungus left. You have clean water, a lancet of bone and fifteen years of reading about infection.'}`,
        choices: [
            { text: 'Work through the line properly.', check: { skill: 'GU', dc: 4, bonus: (g) => (hasItem(g, 'jade_bracket') ? 2 : 0) }, time: 150, do: (g) => { if (hasItem(g, 'jade_bracket')) addItem(g, 'jade_bracket', -1); g.flags.clinics = (g.flags.clinics || 0) + 1; bumpRel(g, 'Village', 6, 0); return [DR_FO_CLINIC(g), ...learnRecipe(g, 'felt')]; }, failDo: (g) => { bumpRel(g, 'Village', 2, 0); return [DR_FO_CLINIC_F(g)]; }, to: 'fo_ashfall' },
            { text: 'Treat the youngest first, and take the old woman\'s disapproval.', time: 120, check: { skill: 'GU', dc: 3 }, do: (g) => { bumpRel(g, 'Village', 1, 0); bumpRel(g, 'Mei Lin', 2, 1); g.flags.clinics = (g.flags.clinics || 0) + 1; return [DR_FO_BOY(g), ...learnRecipe(g, 'felt')]; }, failDo: (g) => [DR_FO_BOY_F(g)], to: 'fo_ashfall' },
            { text: 'Not today.', to: 'fo_ashfall' },
        ],
    },

    // v0.11.291 (owner picks P59-A, WS, + D1): the Fallout's Workshop, a work menu of the craft cards only (its entry shows while one can be taken)
    fo_workshop: {
        id: 'fo_workshop', title: 'Bone Workshop', art: 'workshop', place: `${P} — the smithy, borrowed`,
        text: FO_WORKSHOP_TEXT,
        choices: [
            ...craftChoices('fo_ashfall'),
            { text: 'Not today.', to: 'fo_ashfall' },
        ],
    },

    fo_mei: {
        id: 'fo_mei', title: 'Mei Lin', art: (g) => (dd(g) === 9 ? 'herb_slope' : 'mei_lin'), place: (g) => (dd(g) === 9 ? `${P} — the herb slopes` : `${P} — Mei Lin's house`),
        enter: (g) => { markDaily(g, 'a1_mei'); return []; },
        text: (g) => seqText(g, `fo_mei:${dd(g)}`, [(g) => { // v0.11.232 (P5-B, V3b): the old text first
            if (dd(g) === 8) return `She is up in the herb loft${g.flags.loft_burned ? ' — what is left of it, the charred beams scrubbed and oiled as if scrubbing could unburn them —' : ''}, sorting roots as if each one had personally offended her, which is how Mei Lin avoids thinking.

"${DaysWord(elderLeft(g))}," she says to the roots. "And all of Ashfall so calm. My mother has been calm since before it was light. The headman is calm. Old Hu is calm enough that somebody ought to check him for a pulse." A bundle slaps down on the board. "I shall scream, James. Out in the street. Just so that I have heard one person do it."

"Your reputation," you say, "would never recover."

"I already *have* a reputation. It is 'that Mei Lin.' Every one of them says it in the same voice. *That* Mei Lin." ${meiLovers(g) ? 'She looks at you at last, and her face turns soft and furious together. "And now I\'m *that* Mei Lin who took a foreign demon up to her loft. They are praying for my soul, did you know? Aloud. At the shrine."' : 'She looks at you at last. "Laughing in public. Speaking in council. Talking to foreign demons. It adds up."'}`;
            if (dd(g) === 9) return `The herb slopes, late in the morning. She cuts Ninefold grass in short, angry strokes and talks without stopping, which for Mei Lin is what thinking sounds like.

${yaHere(g) ? '"That woman," she says, "asked me this morning whether you were *mine*. In the street. In front of Grandmother Lao." Slash. "And when I told her that is not a question decent people ask, she asked whether I was *decent*, then, because she had heard otherwise." Slash. "And then she *laughed*. Do you know what it is to hear someone laugh in this village? It sounded like glass breaking."\n\nThe knife stops. "I liked it," she says, very low, as one owns up to a crime. "That\'s the worst part."' : 'She does not mention the Elder once, which is how you know he is all she is thinking about.'}`;
            return `${departLeft(g) > 1 ? 'The last days in Ashfall. She is packing the basket again, having unpacked it once more to audit her mother\'s additions.' : 'The last day. She is packing the basket for the second time, having unpacked it to audit her mother\'s additions.'}

"I'm still coming," she says, before your mouth is open. "Don't. If you have thought of a reason since this morning, keep it. I know every herb between here and the Hollow, and you know none of them, and *she* knows nothing that grows unless it bleeds. Someone on this expedition has to know which mushrooms not to eat."

"I'm a mycologist."

"Then you'll be a great help in naming the ones that killed us. And you are cooking. I have seen you look at my mother's pot like a man watching a child cross a river."`;
        }, ...FO_MEI_NEW[dd(g)]]),
        choices: [
            { sig: (g) => `fo_mei:${dd(g)}:0`, /* v0.11.232 (RV1, PS-a): week.js doorSig */ text: (g) => (foSeq(g, `fo_mei:${dd(g)}`) ? FO_MEI_L0[dd(g)][foSeq(g, `fo_mei:${dd(g)}`) - 1] : dd(g) === 8 ? '"Scream, then. I\'ll stand next to you so they look at me instead."' : dd(g) === 9 ? 'Tell her she\'s allowed to like it.' : '"No reason. I was going to carry the basket."'), time: 120, do: (g) => { bumpRel(g, 'Mei Lin', 4, 4); return likesMei(g) && likesYa(g) ? trioStep(g, 1) : []; }, to: 'fo_ashfall' },
            { sig: (g) => `fo_mei:${dd(g)}:1`, text: (g) => (dd(g) === 8 && foSeq(g, 'fo_mei:8') ? FO_MEI_L1[8][foSeq(g, 'fo_mei:8') - 1] : dd(g) === 8 ? 'Help her sort roots. Say nothing. Let her be angry at the roots.' : 'Help her work. Let her talk.'), time: 120, do: (g) => { bumpRel(g, 'Mei Lin', 5, 1); addItem(g, 'jade_bracket', 1); return ['+1 Jade bracket (pressed into your palm in passing, with no remark and no eye contact).']; }, to: 'fo_ashfall' },
        ],
    },

    fo_mother: {
        id: 'fo_mother', title: 'Mei Lin\'s Mother', art: 'dinner', place: `${P} — Mei Lin's house`,
        enter: (g) => { g.flags.fo_mother = true; return []; },
        text: (g) => `Mei Lin's mother receives you seated very straight on a mat, in her best jacket, as for the negotiation of a marriage or a funeral. Possibly both.

"My daughter laughs in the street," she says. "She speaks in council. She ${meiLovers(g) ? 'has taken a stranger to her bed and does not lower her eyes about it' : 'walks beside a stranger and does not lower her eyes about it'}. In Ashfall such a girl is not a scandal. She is a *warning*. Mothers point at her." A pause. "Her father laughed also."

She pours tea, yours first, which is either a great honour or an accusation. "It does not go uncounted," she adds, to the pot, "that the best of your bowl ends in hers whenever you suppose me busy with the fire."

"When the Elder arrives they will want someone to make an example of. They always do. They look for the one who laughs."`,
        choices: [
            { text: '"Then I\'ll make sure they look at me."', do: (g) => { bumpRel(g, 'Mei Lin', 2, 0); bumpRel(g, 'Mother', 6, 0); g.flags.mother_vow = true; return ['She bows to you. Low. Lower than the Sect has ever had from her of her own will.']; }, time: 60, to: 'fo_ashfall' },
            { text: '"She\'s the only person in this village who isn\'t afraid. Don\'t ask me to fix that."', do: (g) => { bumpRel(g, 'Mei Lin', 4, 2); bumpRel(g, 'Mother', 2, 0); return ['She weighs you across the teapot, unhurried. "No," she says at last. "I suppose I will not."']; }, time: 60, to: 'fo_ashfall' },
        ],
    },

    /* ---------------- the watcher on the ridge ---------------- */
    fo_spy: {
        id: 'fo_spy', title: 'The Watcher', art: 'envoy', place: 'The ridge above Ashfall',
        text: `Halfway up the switchbacks, behind a boulder and under a pine, there is a tidy little nest: a folded mat, a water gourd, a writing kit, three rice cakes in a lotus leaf. In the middle of it sits a youth in a dust-coloured over-robe with a crimson lining, writing in a ledger with his tongue between his teeth.

He has been counting your stakes. He has drawn the barley line, accurately, with notes. He has drawn *you*, with a note in the margin: *coat: inexplicable*.

He has not seen you yet.`,
        choices: [
            { text: 'Take him.', combat: spyFight, to: 'fo_spy_won' },
            /* v0.11.275 (owner picks P43-A, L1-h, and R-A, FS-a; the P43 review's M1): the talk on the act default 30 either way; its success adds 90
   (the result's hour with diagrams and the 60-min way down, as fo_spy_won's and fo_spy_fled's): 120 in all; a failure 30, then fled's 60 */
            { text: 'Talk. "Your ledger\'s very good. Shame about the perspective on the stakes."', check: { skill: 'GU', dc: 5 }, do: (g) => { g.flags.spy = 'talked'; g.flags.elder_intel = true; return ['He stares. Then, being very young and very correct, he corrects you on the perspective. It takes an hour, with diagrams. He goes home with his ledger, and you go home knowing that the Elder means to arrive in the morning, by the north road, with twelve disciples.', ...advance(g, 90)]; }, failDo: () => ['He is off like a hare from its form. You let him go; the ledger drops out of his robe on the second bound.'], fail: 'fo_spy_fled', to: 'fo_ashfall' },
            { text: 'Leave him. Let the Sect see exactly how ready you are.', do: (g) => { g.flags.spy = 'left'; return []; }, to: 'fo_ashfall' },
        ],
    },
    fo_spy_won: {
        id: 'fo_spy_won', title: 'The Ledger', art: 'envoy', place: 'The ridge above Ashfall',
        enter: (g) => { g.flags.spy = 'caught'; g.flags.elder_intel = true; bumpRel(g, 'Village', 4, 0); return ['+ The watcher\'s ledger: the Elder\'s road, hour and escort.']; },
        text: `He yields the instant your blade touches his throat: kneels, and offers you his sword in both hands, hilt first, in full form. It is plainly the one correct act left to him, and he performs it well.

The ledger is meticulous. Shen Qiu arrives by the north road. In the morning. Twelve disciples with him. There is a note on Mei Lin: *the herb-girl who laughs*. There is a note on Ya, which is only a drawing of a wolf's skull and a question mark. Yuki has an entry too; she reads it once and lets it stand.

You send him home without the sword. He bows before he runs. The Sect trains them thoroughly.`,
        choices: [{ text: 'Back down to Ashfall.', time: 60, to: 'fo_ashfall' }],
    },
    fo_spy_lost: {
        id: 'fo_spy_lost', title: 'Correct', art: 'envoy', place: 'The ridge above Ashfall',
        enter: (g) => { g.flags.spy = 'lost'; return []; },
        text: (g) => `Three exact movements, and you are on your back. He bows. He regrets the inconvenience. He folds his mat, collects ledger and rice cakes, and departs at a brisk and proper walk.

The pine needles are comfortable enough. You stay in them, reviewing the Crimson Lotus's training syllabus. ${byForm(g, "Yuki sits on your chest. *He folded his mat,* the bond observes. *While you were bleeding.*", "Yuki rests one paw on your chest. *He folded his mat,* the bond observes. *While you were bleeding.*", "Yuki sits down beside you. \"He folded his mat,\" she observes. \"While you were bleeding.\"")}`,
        choices: [{ text: 'Limp home.', time: 90, to: 'fo_ashfall' }],
    },
    fo_spy_fled: {
        id: 'fo_spy_fled', title: 'Gone', art: 'envoy', place: 'The ridge above Ashfall',
        enter: (g) => { g.flags.spy = 'fled'; g.flags.elder_intel = true; return []; },
        text: (g) => `Your sentence is not finished when the watcher is three switchbacks further up the mountain. His ledger lies in the dust where it fell, and it is thorough work. The Elder is expected by the north road, in the morning, with twelve disciples.

And beside your portrait, in the margin: *does not bow*.${byForm(g, "\n\nYuki is in the portrait as well: a small smudge on your drawn shoulder, labelled *pet?*. The bond says nothing, at some length.", "\n\nYuki's portrait has the whole facing page, and its margin says only *large*, underlined twice. She watches the mountain until he is off the last switchback. *Uphill,* says the bond. *No.*", "\n\nYuki has the facing page to herself, ears and tail drawn with care, and a margin that says *the lady: do not approach*. \"Accurate,\" she says, and closes the ledger for you.")}`, // v0.11.130 (YB1, LL; Fable's MAIN): the great root-kin's line
        choices: [{ text: 'Back down to Ashfall.', time: 60, to: 'fo_ashfall' }],
    },

    /* ---------------- evenings and nights ---------------- */
    fo_supper: {
        id: 'fo_supper', title: 'Supper', art: 'dinner', place: `${P} — Mei Lin's house`,
        enter: (g) => { if (hour(g) < 19) advance(g, (19 - hour(g)) * 60); if (daily('a1_supper')(g)) { markDaily(g, 'a1_supper'); eat(g, 30); return ['Millet, pickled greens, a sliver of salt pork: +30 satiety.']; } return []; },
        // v0.11.224 (owner pick TX2, TS6: V3a): each story day's supper a sequence of three on the long calendar (lines.js seqText), the first the old; v0.11.239 (P12-A, FS6): six (FS8, FS9)
        text: (g) => (dd(g) === 8
            ? seqText(g, 'fo_supper:8', [(g) => `Nobody talks at supper. Mei Lin's mother gives the ancestors their grace at double length, with one line tacked on at the end concerning the stranger. You decide it was a blessing.

Mei Lin has one hand for her bowl. The other is tracing the palisade line across the table in spilled tea, and she is losing an argument with it. ${byForm(g, "Yuki eats a sliver of salt pork that nobody at this table offered her.", "Yuki, along the far wall, has been served a whole smoked hare in the washing basin, unasked. The mother pays her tolls promptly.", "Yuki, seated at the head by the mother's ruling, eats her sliver of salt pork with chopsticks, faultlessly, and is offered a second before you are.")}`, (g) => `Supper is late; the light held, and nobody would leave the timber while it did. Mei Lin's mother gives the grace at its ordinary length tonight. The line about the stranger is still in it, moved nearer the front.

Mei Lin eats left-handed, because the right has a splinter in it that she will let nobody look at. She has stopped drawing the wall on the table and begun counting it, posts against days, and likes neither number. ${byForm(g, "Yuki, on the stove, has sawdust in her whiskers and is taking no questions about it.", "Yuki, along the wall, smells of pine resin; she dragged four trunks down from the ridge today and let the hunters believe they were helping.", "Yuki, at the head of the table, reaches across and turns the right hand over unasked, has the splinter out before Mei Lin can object, and goes back to her pork.")}`, (g) => `The talk at supper is of post holes: how deep, how many, whose turn to dig. The mother conducts it as she would a burial. When it is settled she puts down her bowl and asks you whether a wall will be enough.

You are still choosing an answer when Mei Lin says, "It'll be enough to make them knock," and laughs, and then looks at the shutters. Her mother does not rebuke her. That is how you learn what the count is doing to this house. ${byForm(g, "Yuki leaves the stove, crosses the table between the bowls and sits down facing the mother, which is as near to an answer as anyone gets tonight.", "Yuki raises her head from the floor, and the lamp flame leans; the mother looks at her for some time, and then goes on eating.", `"It will not be the wall they meet first," says Yuki, from the head of the table, and helps herself to the pickles. The mother considers this, and bows.`)}`, ...FS8.map(fs8), fs8(FS7.d8)]) /* v0.11.243 (P15-B, SN7): the seventh */
            : textStoryDay(g) === 10 ? seqText(g, 'fo_supper:10', FS10.map(fs9)) // v0.11.241 (owner pick P13-A, FS10): story day 10 its own six; RV1 (C M1): by the text's story day (from 05:00, as the day records), so a supper after midnight on story day 9's last day stays in day 9
            : seqText(g, 'fo_supper:9', [(g) => `${yaHere(g) ? `Ya comes to supper. Nobody invited her. She simply arrives at the door, walks in, sits at the table on the *wrong side* — the host's side — and eats with her fingers, fast, hunched, watching the door the whole time like a wolf at a kill.

Mei Lin's mother serves her anyway, because a guest is a guest even if she is an animal, and sits through the whole meal with the face of a woman enduring a tribulation. Your bowl she fills past the line, ${supperPot(g)}

Halfway through, Ya burps, looks at Mei Lin, then at you, and says, conversationally: "So which of you two is sleeping in the loft? Or is it both. It should be both."

The mother drops her chopsticks.` : 'Supper. Quiet. The mother watches the north window the whole time.'}`, (g) => `${yaHere(g) ? `Ya comes to supper with a hare. It is not dressed, or skinned, or entirely cold, and she lays it on the table between the millet and the pickles as a guest of better breeding would set down a jar of wine. Then she takes the host's side of the table and looks about for a bowl.

Mei Lin's mother regards the hare. A gift is a gift, even one that is bleeding on her table, and she thanks the giver in full form, to which Ya says "What?" with her mouth already full. Your bowl she heaps past the line, ${supperPot(g)}

Ya eats what she is given and then what Mei Lin was given. Midway she stops, points a greasy finger at the mother, and says to you, with respect: "This one is small, but she hits, yes? I can tell. Ask her if she wants to fight after."

The mother, who heard it perfectly well, waits for you to deal with it.` : 'Supper. The mother has turned her stool to face the north window.'}`, (g) => `${yaHere(g) ? `Ya is at the table before the grace, which no guest of this house has managed, chiefly because she came in by the window. She sits on the host's side with her spear across her knees and her eyes on the door she did not use.

Mei Lin's mother gives the ancestors their grace regardless, entire, in a voice that takes no notice of the chewing. A guest is fed; that much is law, and she keeps it with her jaw set. Your bowl she heaps past the line, ${supperPot(g)}

When the last name has been said, Ya swallows, wipes her mouth on her wrist, and asks Mei Lin, loudly and with real interest: "Do they answer? Hers. When she feeds them." She tips her head at you. "Feed the scholar and he answers. He never stops."

Mei Lin studies her tea. The mother's hands have stopped over the ladle.` : 'Supper. Nobody says much. The mother bars the door before the grace.'}`, ...FS9.map(fs9), fs9(FS7.d9)])) /* v0.11.243 (P15-B, SN7): the seventh */,
        choices: [
            { text: (g) => (yaHere(g) && dd(g) === 9 ? ymPair(g).l0 : 'Help clear the table.'), do: (g) => { if (yaHere(g) && dd(g) === 9) { bumpRel(g, 'Ya', -2, 2); bumpRel(g, 'Mother', 3, 0); return [ymPair(g).r0]; } bumpRel(g, 'Mother', 2, 0); return []; }, to: 'fo_night' },
            { text: (g) => (yaHere(g) && dd(g) === 9 ? ymPair(g).l1 : 'Go up to the loft early.'), do: (g) => { if (yaHere(g) && dd(g) === 9) { bumpRel(g, 'Ya', 3, 3); bumpRel(g, 'Mei Lin', 2, 0); g.flags.laughed_with_ya = true; return [ymPair(g).r1]; } return []; }, to: 'fo_night' },
        ],
    },
    fo_night: {
        id: 'fo_night', title: 'Night', art: 'village_night', place: `${P} — the herb loft`,
        // v0.11.152 (owner pick RP1, RM9; Fable's): the second night (Day 9) has its own opening line and Mei Lin's own paragraph
        text: (g) => `${dd(g) === 8 && !g.flags.palisade ? 'There is no palisade yet. You lie awake listening to the barley.' : dd(g) === 9 ? 'The mint in the rafters has been joined by a new row of something bitter, hung up that afternoon. The loft is being provisioned for a siege, like the rest of the house.' : 'The loft smells of mint and drying ginseng: the first bundles hung since the tribute, in a row along the new-scrubbed beam.'}

${meiLovers(g)
        ? (dd(g) === 9 ? 'Mei Lin comes up the ladder earlier tonight, before the snoring below is properly established, which for Mei Lin is recklessness. She sits down on the edge of your blanket and unpins her hair. "' + cap(numWord(elderLeft(g))) + '," she says, and that is all the arithmetic either of you does.' : 'Mei Lin climbs the ladder after her mother\'s snoring has settled into its rhythm. She doesn\'t say anything. She doesn\'t have to. ' + DaysWord(elderLeft(g)) + ' is a long time, and also no time at all, and she means to use every night of it.')
        : (dd(g) === 9 ? 'Below, Mei Lin\'s lamp burns late again. You hear the knock of her herb-knife on the board, steady, and then not, and then a snort of laughter that she turns into a cough, for the benefit of the wall.' : 'Mei Lin\'s lamp is still burning below, late. Once, you hear her laugh — alone, at something — and then stop herself, as if someone might hear.')}${yaHere(g) ? '\n\nAnd on the shrine roof across the lane, a silhouette is sitting cross-legged against the stars, watching your window, not even pretending not to.' : ''}`,
        choices: [
            { text: (g) => (meiLovers(g) ? 'Let the night be just this.' : 'Sleep.'), do: (g) => { if (meiLovers(g)) bumpRel(g, 'Mei Lin', 2, 4); return []; }, to: (g) => (dd(g) === 8 && !g.flags.palisade && !g.flags.wolf ? 'fo_wolf' : 'fo_morning') },
            { text: 'Story Mode only (removed in v0.11.41).', show: () => false, to: 'fo_morning' }, // v0.11.41 (D2-a): Story Mode's sit; the place kept (choice indices)
        ],
    },
    fo_wolf: {
        id: 'fo_wolf', title: 'In the Barley', art: 'wolves', place: `${P} — the barley line`,
        enter: (g) => { g.flags.wolf = 'came'; return nightTo(g, 60); }, // v0.11.94 (T-b1): after the bed, at 01:00, like the camp nights; v0.11.151 (WD1, LN): the slept line
        text: (g) => `${byForm(g, "An hour past midnight Yuki sets her claws in your collarbone and puts one word through the bond: *barley*.", "An hour past midnight Yuki takes your whole shoulder in her mouth, quite gently, and shakes you once. One word through the bond: *barley*.", "An hour past midnight Yuki says your name, aloud, once, from the loft window, where she has plainly been standing for some while. Then one word: \"Barley.\"")}

Two shapes are coming through the barley toward the houses, low and soundless, grey on grey. Ash-wolves: drawn by the blood from the clinic, perhaps, or by the smell of a village that has stopped sleeping.

There is no palisade. There is a chalk line, and a great many good intentions.`,
        choices: [
            { text: 'Go down and meet them in the field.', combat: wolfFight, to: 'fo_wolf_won' },
            { text: 'Wake the hunters and hold the lane.', check: { skill: 'GU', dc: 5, bonus: (g) => ((g.flags.militia || 0) >= 2 ? 1 : 0) }, do: (g) => { g.flags.wolf = 'driven'; bumpRel(g, 'Village', 3, 0); return ['Torches, spears, and no shouting at all. The wolves look along the row of set faces, weigh it, and go to find a village with worse manners.']; }, fail: 'fo_wolf_forced', to: 'fo_morning' },
        ],
    },
    fo_wolf_forced: {
        id: 'fo_wolf_forced', title: 'In the Barley', art: 'wolves', place: `${P} — the barley line`,
        text: (g) => `The hunters do come. They come late, each man having stopped to tie on his headband and tie it straight, since nobody here goes to his death untidy; and by then the wolves are in the lane.${byForm(g, '', " Yuki did not stop for a headband. She is sitting in the middle of the lane, washing one paw, and the wolves have slowed. They have not stopped.", " Yuki did not stop for anything. She is standing in the middle of the lane in black silk, hands in her sleeves, and the wolves, who can count, are counting again.")}`, /* v0.11.131 (XB2, FL; Fable's MAIN): the great root-kin */
        choices: [{ text: 'Then it\'s the hard way.', combat: wolfFight, to: 'fo_wolf_won' }],
    },
    fo_wolf_won: {
        id: 'fo_wolf_won', title: 'Grey on Grey', art: 'wolves', place: `${P} — the barley line`,
        enter: (g) => { g.flags.wolf = 'killed'; addItem(g, 'beast_core', 1); bumpRel(g, 'Village', 5, 0); return ['+1 Murky beast core.']; },
        text: `The barley is trampled flat round two grey carcasses. Before sunrise the hunters have the pelts off and the fat rendered, and both skulls are up on the chalk line, looking outward. This is done gravely, as a notice to other wolves.

Perhaps it will be read. Ash-wolves are no fools. Nor, you are learning, are Ashfall's hunters.`,
        choices: [{ text: 'Back to bed.', to: 'fo_morning' }],
    },
    fo_wolf_lost: {
        id: 'fo_wolf_lost', title: 'Grey on Grey', art: 'wolves', place: `${P} — the barley line`,
        enter: (g) => { g.flags.wolf = 'lost'; bumpRel(g, 'Village', -2, 0); return []; },
        text: (g) => `They go round you. A goat goes with them, and you keep a bite clean through the forearm, the kind that leaves a scar. The hunters reach the field in time to watch two grey backs sink into the barley, carrying the goat between them.${byForm(g, '', " Yuki comes out of the barley the other way a moment later, with grey fur in her teeth and no goat: she went after the one that came at her, the lame one, while the other went round. Wolves do that.", '')}

Its owner bows to you regardless and thanks you for the attempt. Nothing else this week has been as hard to take.`, // v0.11.130 (YB1, LL; Fable's MAIN): the great root-kin's line; RB2 (WC): Fable's redraft after the review
        choices: [{ text: 'Bandage the arm. Sleep.', to: 'fo_morning' }],
    },

    fo_morning: {
        id: 'fo_morning', title: (g) => `Day ${day(g)}`, art: 'ashfall_dawn', place: P,
        enter: (g) => {
            const lines = [];
            if (hour(g) < 6 || hour(g) >= 19) lines.push(nightRest(g)); // v0.11.92 (X1): half back after the barley wolves
            // v0.11.225 (owner pick LO2, WM; RV1 WMa): on the long calendar the two mornings right after the loss (as the old calendar's days 9 and 10;
            // every Fallout morning before, about 20), counted in the world flag `wolf_bit` (0–2)
            if (g.flags.wolf === 'lost' && (g.flags.wolf_bit || 0) < 2) { g.james.hp = Math.ceil(g.james.hp * 0.85); g.flags.wolf_bit = (g.flags.wolf_bit || 0) + 1; }
            eat(g, 20);
            lines.push('Breakfast at Mei Lin\'s: gruel and pickles, +20 satiety.');
            return lines;
        },
        text: (g) => (dd(g) === 9 && !yaHere(g)
            ? `${dayWord(g)}. ${DaysWord(elderLeft(g))} to the Elder.

You are on the step with a bowl of gruel when Ashfall goes silent at your back. It is not the careful silence you have grown used to. It is sharp and complete, like a plate dropped in a temple.

Someone is walking out of the Blackroot: down the north path, through the barley, hauling something heavy behind her on a rope.`
            : `${dayWord(g)}. ${DaysWord(elderLeft(g))} to the Elder. The wind has come round to the north again, and your Convergence hums along under it without having asked your leave.`),
        choices: [
            { text: 'Look.', show: (g) => dd(g) === 9 && !yaHere(g), to: 'ya_arrives' },
            { text: 'Old Wen has called for you. Today is the day you decide.', show: (g) => dd(g) >= 10 && !g.flags.fo_plan, to: 'fo_plan' },
            { text: 'Out into the village.', show: (g) => !(dd(g) === 9 && !yaHere(g)) && !(dd(g) >= 10 && !g.flags.fo_plan), to: 'fo_ashfall' },
        ],
    },

    /* ---------------- Ya ---------------- */
    ya_arrives: {
        id: 'ya_arrives', title: 'Out of the Blackroot', art: 'ya_arrives', place: `${P} — the north path`,
        text: `She is tall and rangy and barefoot, in what was once a hunter's jacket and is now mostly patches of other animals. Her hair is long and black, and the twigs in it are there on purpose. There is a red scar under one eye, a necklace of teeth at her throat, and across her shoulders a spear whose white tip, you note with professional interest, is bone. Not sung bone. Plain bone, ground to a point by hand, by somebody with patience.

On the rope behind her: an ash-wolf the size of a pony. Dead. Very dead.

She stops in the middle of the lane, lets go of the rope, looks round at forty houses of frozen, appalled villagers, and shouts: "SALT. I want salt. And iron. Who has iron?"

Old Hu steps forward, very straight. "You will lower your voice in the presence of—"

"You," she says, delighted, "smell like a goat that died of shame."

Then she sees you. And Yuki. Her nostrils flare, and all the play leaves her face at once.`,
        choices: [{ text: 'Raise a hand. "Morning."', to: 'ya_meets' }],
    },
    ya_meets: {
        id: 'ya_meets', title: 'Nothing Smells Like Nothing', art: 'ya_close', place: `${P} — the north path`,
        enter: (g) => { g.flags.ya_met = true; bumpRel(g, 'Ya', 2, 2); return []; },
        text: (g) => `She comes straight up to you, far closer than anyone here would stand, and *smells* you: the neck, the hair, the collar of the coat. Yuki, ${byForm(g, 'on your shoulder', 'at your hip', 'at your elbow')}, sets her ears back and lets it happen. She has let nobody do it before.

"*You,*" says the woman. "Night after night I sat outside your little fire. All of them. You smell like nothing. Nothing smells like nothing. It all stinks of rot here: the grass, the beasts, the Sect, *them*" — her thumb goes at the village — "whatever eats this air. Not you." A grin, every tooth in it. "I wondered what you'd taste of. Then the dogs came at you, and you killed them, and I thought: mine. I'll fetch him when I get hungry."

"I'd like the 'mine' part explained."

"I'm Ya." Her eyes travel down you and back up, openly and in no hurry; she must look at deer like this. "You're tall. That's good. And who's *that*?"

She means Mei Lin, behind you, who has come out on the step with a knife in one fist and a bunch of herbs in the other, and outrage all over her face. ${meiLovers(g) ? 'Ya\'s nose wrinkles. She looks from Mei Lin to you and back. "Oh. *Oh.* You two." She sounds pleased, the way a fox sounds pleased to find two hens.' : 'Ya\'s grin widens. "Oh, I like her. She looks like she bites."'}`,
        choices: [
            { time: 10, text: '"James. That\'s Mei Lin. The one behind you is Old Hu, and he\'s about to challenge you."', to: 'ya_challenge' },
            { time: 10, text: (g) => '"You followed me for weeks and didn\'t say hello?"', // v0.11.224 (TX2, DN1)
              do: (g) => { bumpRel(g, 'Ya', 3, 2); return ['"Saying hello is how you get speared," she says, patiently, as one explains fire to the very young.']; }, to: 'ya_challenge' },
        ],
    },
    ya_challenge: {
        id: 'ya_challenge', title: 'A Matter of Face', art: 'ya_fight', place: `${P} — the lane`,
        text: (g) => `Old Hu is, in fact, about to challenge her. The headband is off already, folded, and given into his nephew's keeping, and in Ashfall wars have been declared with less. Formal fury has turned his face grey. She insulted him in the lane before every soul in Ashfall; this world allows a man two answers to that, and his years have put both out of reach.

Ya notices, and *brightens*. "A fight? Good. Days and days I\'ve been walking."

"Old Hu," you say, "is seventy."

"Then *you* fight me." The grin comes round to you, feral and delighted. "Come on, Nothing. Show me what you did to the dogs."

Old Hu's eyes are on you now, and what is in them is nearly hope. Take the fight, and his face is saved. Decline it, and he must fight her himself.`,
        choices: [
            { text: 'Take the fight. "Your spear against my blade. No armour. Nobody dies."', combat: yaBrawl, to: 'ya_won' }, // v0.11.82: Fable's
            { time: 10, text: 'Talk her down: "You came for salt. Insulting the salt-keeper is a bad trade."', check: { skill: 'GU', dc: 6 }, do: (g) => { g.flags.ya_brawl = 'talked'; bumpRel(g, 'Ya', -1, 1); bumpRel(g, 'Village', 2, 0); return ['She turns it over. Then she bows to Old Hu, badly and sideways, a dog\'s impression of a person, and says, "Sorry your face smells like a goat." Old Hu, in visible agony, accepts this as an apology.']; }, failDo: (g) => { bumpRel(g, 'Ya', -3, 0); return ['"Coward," she says, offended down to the marrow. Then she hits you regardless.']; }, fail: 'ya_forced', to: 'ya_talk' },
        ],
    },
    ya_forced: {
        id: 'ya_forced', title: 'She Hits You Anyway', art: 'ya_fight', place: `${P} — the lane`,
        text: (g) => `She does it with an open hand, and your head very nearly leaves with it. Forty houses draw one breath.${byForm(g, '', " Then the whole village looks at Yuki. Yuki looks at the fence. This is, evidently, between people.", " Then every eye goes to the woman in black by the fence. Yuki inspects a cuff. \"He has another cheek,\" she says, aloud.")}`, /* v0.11.131 (XB2, FL; Fable's MAIN): the great root-kin */
        choices: [{ text: 'Fine. "Your spear against my blade. No armour. Nobody dies."', combat: yaBrawl, to: 'ya_won' }], // v0.11.89 (owner pick T3): the terms said on this path too, the other path's words (Fable's)
    },
    ya_won: {
        id: 'ya_won', title: 'Pinned', art: 'ya_fight', place: `${P} — the lane`,
        enter: (g) => { g.flags.ya_brawl = 'won'; bumpRel(g, 'Ya', 6, 6); bumpRel(g, 'Village', 4, 0); return []; }, // v0.11.137 (owner pick HV1, HD): Old Hu no longer tracked (was +6)
        text: `When it is over Ya is flat on her back in the lane. Her spear lies well out of reach, and a white bone blade lies flat across her collarbones and keeps her there, as a ruler keeps a page from turning. Her lip is split. She cannot breathe for laughing.

"*Again,*" she says. "Do that again. Later. Somewhere with fewer goats."

Old Hu ties his headband back on, with immense dignity. At second hand his face is saved, and this world accepts that as legal tender. He bows to you. Then a struggle crosses his features, slow and plain to see, and he bows to Ya as well: she fought, and a fight can be honoured even in an animal.

Mei Lin, up on her step, has laid her knife down. She is looking at Ya, and you cannot make out what the look means.`,
        choices: [{ text: 'Let her up.', to: 'ya_talk' }],
    },
    ya_lost: {
        id: 'ya_lost', title: 'Pinned (You)', art: 'ya_fight', place: `${P} — the lane`,
        enter: (g) => { g.flags.ya_brawl = 'lost'; bumpRel(g, 'Ya', 4, 5); g.james.hp = Math.max(3, g.james.hp); return []; }, // v0.11.137 (HV1, HD): Old Hu no longer tracked (was +3)
        text: (g) => `It finishes with the lane against your shoulder-blades and Ya astride your ribs, a knee pinning each arm. She grins down at you, upside-down, and her hair hangs round both your faces like a tent.

"You're good," she says. "Not *good* good. But good." Down she leans, very near, for another sniff at your hair. "Still nothing."

"Do you plan to get off me?"

"Eventually." She stays where she is. Past her shoulder you have a view of the step, where Mei Lin stands with her knuckles white on her knife, and of Old Hu, whose headband is on again and whose dignity is whole: there was a fight, so his face is saved, whoever did the fighting.

${yukiForm(g) === 'human' ? 'Yuki, who was asked to stand on the left and not to rescue anyone, stands on the left and rescues no one.' : yukiForm(g) === 'tiger' ? 'Yuki leans on the fence, which leans, and offers no help whatsoever.' : 'Yuki sits on the fence and offers no help whatsoever.'}`, // v0.11.82: Fable's human-form line; v0.11.128 (OF2, YF; Fable's MAIN): the great root-kin's
        choices: [{ time: 10, text: '"Eventually would be now."', to: 'ya_talk' }],
    },
    ya_talk: {
        id: 'ya_talk', title: 'Salt and Iron', art: 'ya_close', place: `${P} — Mei Lin's step`,
        text: (g) => `She plants herself on Mei Lin's step without being asked, takes over Mei Lin's gruel, and tells you between mouthfuls where she lives: the deep Blackroot, past the Hollow, past the place where hunters turn round. Always has. Her mother was "a hunter. An ape got her." Her father was "maybe a wolf, I never asked." Twice a year she walks out for salt, for iron, and to start fights.

"And the dead tree?" you ask. "The big one. At the heart."

The chewing stops. So does the grin.

"I sleep in its roots in winter," she says. "It's warm. Nothing else in the forest is warm." She is quiet for a breath. "Sometimes it hums. Only while I sleep. I wake up, and it stops." Her eyes go narrow. "The nights I was near *you*, it hummed louder."

Then the grin comes back, wider than before. "Anyway. Salt. Iron. And you. You gave the white one the best of the meat before you ate, every single night. I watched." The spoon swings round to Mei Lin. "And maybe you."

Mei Lin answers with the noise of a kettle.`,
        choices: [
            { text: 'Make her a set of bone needles and a skinning knife, as a guest-gift.', qi: 4, check: { skill: 'Convergence Use', dc: 4 }, do: (g) => { g.flags.ya_gift = true; bumpRel(g, 'Ya', 6, 4); addItem(g, 'ya_tooth', 1); return ['She tilts the knife to the light, as another woman might a jade bracelet, then snaps a wolf\'s tooth from her necklace with her own teeth and folds your fingers over it. +Ya\'s wolf tooth. You elect not to enquire.']; }, failDo: (g) => { bumpRel(g, 'Ya', 2, 1); return ['The knife cracks along the spine. She keeps it. "It\'s ugly. I like ugly things."']; }, to: (g) => (meiLovers(g) || likesMei(g) ? 'ya_share' : 'fo_ashfall') },
            { text: 'Get her salt from the communal store, and pay for it yourself.', do: (g) => { bumpRel(g, 'Ya', 3, 2); bumpRel(g, 'Village', 2, 0); return ['Two jars of grey salt. She carries one in the crook of each arm, like twins.']; }, time: 60, to: (g) => (meiLovers(g) || likesMei(g) ? 'ya_share' : 'fo_ashfall') },
        ],
    },
    ya_share: {
        id: 'ya_share', title: 'An Indecent Proposal', art: 'ya_close', place: `${P} — Mei Lin's step`,
        text: (g) => `Ya has been studying the two of you as a predator studies anything: with patience, and with nothing overlooked. ${meiLovers(g) ? 'She saw Mei Lin\'s hand find your sleeve on the step. ' + 'She saw the hay that keeps turning up in Mei Lin\'s hair.' : 'She saw how the two of you keep not looking at each other.'}

"So," she says, and licks gruel from her thumb. "You two are a pair. Good. I don't mind. In the forest, when the kill is good, everybody eats." Her eyes go over Mei Lin, frank and friendly and approving. "You're pretty when you're angry. You're angry a lot. Lucky."

The quiet after that could be struck like a bell.

"I," says Mei Lin, a full octave up, "am not a *deer carcass*."

"No," Ya agrees. "Deer don't talk back. You'd be better."

"You can't — *nobody* says — " Mei Lin wheels on you. "Say something!"

Ya's grin has gone uncertain. She is reading Mei Lin's face, and you can watch the conclusion arrive, slowly: she has offended. Then you can watch her take offence at *that*, hackles lifting like a dog's. "What? I was being *nice*."`,
        choices: [
            { time: 10, text: 'To Ya: "In Ashfall, you ask that quietly, in private, after several years."', do: (g) => { bumpRel(g, 'Ya', 1, 3); bumpRel(g, 'Mei Lin', 2, 0); trioStep(g, 1); return ['Ya gives this real thought. "Several *years*? You\'ll all be dead."']; }, to: 'fo_ashfall' },
            { time: 10 /* v0.11.275 (P43-A, L1-s): as its two siblings */, text: 'To Mei Lin: "She meant it as a compliment. I think. In wolf."', do: (g) => { bumpRel(g, 'Mei Lin', 1, 1); bumpRel(g, 'Ya', 2, 2); trioStep(g, 1); return ['Mei Lin stalks indoors. Then the door opens again, and she comes out, sits down at the far end of the step, and says nothing. But she stays.']; }, to: 'fo_ashfall' },
            { time: 10, text: '"Ya. No."', do: (g) => { bumpRel(g, 'Ya', -3, -2); bumpRel(g, 'Mei Lin', 4, 2); return ['Ya sulks, on a grand scale. She goes up onto the shrine roof and will not come down before supper.']; }, to: 'fo_ashfall' },
        ],
    },
    fo_ya_time: {
        id: 'fo_ya_time', title: 'Ya', art: (g) => (dd(g) === 10 ? 'ya_close' : 'ya_fight'), place: `${P} — wherever Ya is`,
        enter: (g) => { markDaily(g, 'a1_ya'); return []; },
        text: (g) => seqText(g, `fo_ya_time:${dd(g) === 9 ? 9 : 10}`, [(g) => (dd(g) === 9 // v0.11.232 (P5-B, V3b): the old text first (any day but 9 has day 10's)
            ? `She is on the threshing floor, having challenged three of the younger hunters to wrestle her, all three together. She is winning. She is also in a rage, since they will keep breaking off to bow.

"They *bow*," she tells you, scandalised, with one of them held down by the neck. "Halfway through. Why do they *bow*?"

"It's polite."

"It's *slow*." The boy is released. He bows. She bares her teeth at him, and he is gone. "Come here. You're not slow. Throw me."`
            : `She is up on the shrine roof, drawing a stone down the edge of her spear, her legs dangling in front of the god's chiselled-off face.

${departLeft(g) > 1 ? '"A few more sleeps, then we start for the tree,"' : '"Tomorrow we start for the tree,"'} she says, and does not look down. "You, and the angry one." The stone makes two more strokes. "She doesn't like me."

"She doesn't know what to do with you. Nobody here does."

"I know." She tests the point against her thumb. One bead of blood. "I don't like it when people don't like me. It makes me want to bite them. I'm trying not to bite her." The stone stops. "For you."`), ...FO_YA_NEW[dd(g) === 9 ? 9 : 10]]),
        choices: [
            { sig: (g) => `fo_ya_time:${dd(g) === 9 ? 9 : 10}:0`, /* v0.11.232 (RV1, PS-a) */ text: (g) => (dd(g) === 9 ? 'Throw her.' : foSeq(g, 'fo_ya_time:10') ? FO_YA_L0[10][foSeq(g, 'fo_ya_time:10') - 1] : '"Thank you. I mean that."'), do: (g) => { bumpRel(g, 'Ya', 4, dd(g) === 9 ? 5 : 3); return likesMei(g) && likesYa(g) ? trioStep(g, 1) : []; }, time: 120, to: 'fo_ashfall' },
            { text: (g) => (dd(g) === 9 ? 'Let her throw you. Several times. It seems important to her.' : 'Climb up and sit with her for a while.'), do: (g) => { bumpRel(g, 'Ya', 3, 4); g.james.hp = Math.max(1, g.james.hp - (dd(g) === 9 ? 2 : 0)); return dd(g) === 9 ? ['Eleven times she puts you in the chaff, and is happier each time. −2 HP.', ...awardYukiFightXp(g, 'standard')] : ['You sit. She leans her shoulder into yours, hard, as one wolf leans on another.']; }, time: 120, to: 'fo_ashfall' },
        ],
    },

    /* ---------------- Day 10: the plan ---------------- */
    fo_plan: {
        id: 'fo_plan', title: 'The Old Tree', art: 'council', place: `${P} — the elder's house`,
        enter: (g) => { g.flags.fo_plan = true; return []; },
        text: (g) => `Old Wen has unrolled a map on the council table: hide, painted in five colours, so old that the five have faded into five browns. The forest is a dark smear. In the middle of the smear somebody, long ago, drew a tree, and round it a circle, and inside the circle one character.

"*Hearth,*" Old Wen reads. "Before the Sect, my grandfather's grandfather's people walked to the Old Tree each spring with offerings. It was not a god. It was — warmer than a god. They said the forest was kind while it sang." He touches the circle. "The Sect teaches that it died of its years. My grandfather taught otherwise, and never loudly: that the founder of the Crimson Lotus went in there with his disciples and came out carrying a heart of green fire in his own hands, and that this was the first day of the Sect, and the last day of the singing."

Your Convergence is humming so loudly that it seems remiss of everyone else not to hear it.

*Hearth.* Your people's word, or near enough. The trees you grew up inside. The trees that carry the ships.

"I have to go there," you say. "Before the Elder arrives."

"Yes," says Old Wen, as if you had told him the sun was up. "But nobody from Ashfall has been beyond the Hollow in forty years. You will need someone who has."`,
        choices: [{ text: 'You know someone who has.', do: (g) => { bumpRel(g, 'Old Wen', 3, 0); return []; }, to: 'fo_price' }], // v0.11.139 (owner pick MW1, MB): Wen +3
    },
    fo_price: {
        id: 'fo_price', title: 'The Price', art: 'ya_close', place: `${P} — the shrine roof`,
        text: (g) => `You find Ya ${g.flags.ya_brawl === 'won' ? 'practising the disarm that took her spear, on a sack of millet, slowly, and losing to it on purpose' : 'asleep on the shrine roof in full sun like a lizard'}. You lay it out for her. She hears you through with her head tilted.

"I'll take you," she says. "${blSpan(g) > 1 ? 'Half a moon in, maybe more.' : 'Five days in, maybe six.'} Past the Hollow there are things that eat hunters like rice. A wet wood, where the dead walk. Hills where the birds are on fire. I know all of it." The grin. "My price."

"Salt? Iron?"

"Salt and iron," she agrees. "And a fight every ${blSpan(g) > 1 ? 'few' : 'three'} days. A real one. No bowing." One finger goes up. "And in the forest I sleep next to you. Not across the fire, like a guest." A second finger. "And *she* comes." Both fingers swing to Mei Lin's house, over the lane. "You'll be miserable without her, and I don't travel with miserable people. They taste of fear."`,
        choices: [
            { time: 10, text: '"Done. All of it."', do: (g) => { g.flags.ya_price = 'all'; bumpRel(g, 'Ya', 5, 4); return likesMei(g) && likesYa(g) ? trioStep(g, 1) : []; }, to: 'fo_mei_insists' },
            { time: 10, text: '"Salt, iron and the fights. The sleeping arrangements, we negotiate."', check: { skill: 'GU', dc: 5 }, do: (g) => { g.flags.ya_price = 'haggled'; bumpRel(g, 'Ya', 4, 2); return ['"Negotiate," she says, trying the word out, delighted, as if you had offered her a new sort of fight.']; }, failDo: (g) => { g.flags.ya_price = 'all'; bumpRel(g, 'Ya', 2, 3); return ['"No," she says. The negotiation has now been held.']; }, to: 'fo_mei_insists' },
        ],
    },
    fo_mei_insists: {
        id: 'fo_mei_insists', title: 'Not Optional', art: 'mei_lin', place: `${P} — Mei Lin's house`,
        enter: (g) => { g.flags.mei_party = true; g.flags.ya_party = true; return []; },
        text: (g) => `Mei Lin's basket is packed before you have told her anything.

"Of course I'm coming," she says. "I was coming from the start. Somebody must stop you eating the wrong mushroom, and stop *her*" — her chin jerks at the shrine — "eating *you*."

Her mother stands in the doorway. She has heard all of it, and she offers no argument. You are starting to grasp how Ashfall works: a decision, once said aloud, is not disputed. It is only made as correct as it can be.

She goes into the house and returns with a bundle in red cloth: her dead husband's hunting knife. She holds it out to her daughter on both palms.

Mei Lin receives it on both of hers. Nobody cries. You are fairly sure that each of them will, later, alone, where the other cannot see.${likesMei(g) && likesYa(g) ? '\n\nAs you leave, you catch Mei Lin glancing at the shrine roof, where Ya is lying in the sun, and away again, too quickly.' : ''}`,
        choices: [{ text: 'One more day of walls. Then the forest.', to: 'fo_ashfall' }],
    },

    fo_farewell: {
        id: 'fo_farewell', title: 'The Last Supper in Ashfall', art: 'dinner', place: `${P} — Mei Lin's house`,
        enter: (g) => { if (hour(g) < 19) advance(g, (19 - hour(g)) * 60); eat(g, 35); return ['Supper, as a send-off: fish, millet, the plum wine to its dregs. +35 satiety.']; },
        text: (g) => `Half of Ashfall comes to Mei Lin's house, a family at a time, each with a small gift and a short, formal speech. Old Hu brings a coil of rope and bows to the floor. The boy from the clinic brings a pebble he has ruled to be lucky, and hums as he hands it over: four bars of the low, strange music that plays from your arm, which the children have decided is a hymn. Old Wen brings nothing, sits in the corner with his weak tea, and leaves without a goodbye, which you are told afterwards is the highest honour in his gift: it means he expects to see you again.

${g.flags.palisade >= 2 ? 'Beyond the door the palisade stands white along the barley, two thirds done or better. The hunters swear on their ancestors that it will stand whole, and manned, when you are back.' : 'The palisade is still more chalk than stakes. The hunters swear on their ancestors to finish it.'}

Ya eats on the roof, alone, with her back to the gathering, because "people saying things in a row" makes her want to bite them. Halfway through, a smoked haunch of some animal comes down through the smoke-hole and lands in the soup. Mei Lin's mother contemplates it at length. Then she serves it.`,
        choices: [{ text: 'Go up to the loft.', do: (g) => { bumpRel(g, 'Old Wen', 3, 0); bumpRel(g, 'Mother', 3, 0); return []; }, to: 'fo_last_night' }], // v0.11.139 (owner pick MW1, MB): Wen +3, Mother +3
    },
    fo_last_night: {
        id: 'fo_last_night', title: 'The Night Before', art: (g) => (likesMei(g) && likesYa(g) ? 'roof' : 'village_night'), place: `${P} — the herb loft`,
        text: (g) => {
            const both = likesMei(g) && likesYa(g);
            if (both) return `Sleep won't come, and it seems you are not alone in that. When you get out onto the thatch Mei Lin is already sitting there with her knees pulled up, facing north. Then the thatch creaks, and Ya lands next to you both, down from the shrine roof, unasked and perfectly at home, a cat stepping off a wall.

For a while no one says anything. Then Ya tells the stars: "Tomorrow we go where it's warm. All three. I like that. I like that it's three." Her eyes slide to Mei Lin. "You sleep on one side of him, I sleep on the other, and nobody has to bite anybody."

Mei Lin gives her no answer. She doesn't go, either. She stays where she is, between the pair of you in the dark, keeping her shoulder a careful finger's width from Ya's. And in the end, very low, she laughs: at how absurd it is, at herself, at all of it. She makes no attempt to stop.`;
            if (meiLovers(g)) return `It is late when Mei Lin comes up, her lamp out before she is off the ladder. She says nothing. She lies down in the hay at your side, and the two of you breathe, and listen to the wind come down from the north.

"I'm afraid," she says finally. "Not of the forest. Of coming home and finding all of them — " The sentence stops there.

"Then we come home fast."

In the dark she turns to face you. ${byForm(g, "What happens after that is nobody's business, not even Yuki's, who goes and sleeps on the stove in protest.", "What happens after that is nobody's business, not even Yuki's, who goes down and sleeps in front of the stove in protest, across the whole floor.", "What happens after that is nobody's business, not even Yuki's, who goes and sleeps on the bench by the stove in protest.")}`;
            if (rel(g, 'Ya').a >= KISS_YA) return `Something scrapes at the loft window, and Ya comes in over the sill. She has not asked; she never asks. She settles on the edge of the hay and watches you, and what starlight there is collects in her eyes, as in a fox's.

"Tomorrow I take you home," she says. "My home. The warm place." And then, in exactly the same voice: "Do you want me to stay? I'll stay if you want. I'll go if you don't. I won't be offended." She considers. "I'll be a little offended."`;
            return `Nothing stirs in the loft but the north wind, fingering the thatch. ${byForm(g, "Yuki curls into the hollow of your neck,", "Yuki lies down along the length of you and fits her chin into the hollow of your neck, which is all of her that fits,", "Yuki lies down at your back, her tail across your shins,")} and the bond carries you, faintly, what is in her whenever she faces north. It isn't fear. It is nearer to homesickness, for a home that you and she have never seen.`;
        },
        choices: [
            { text: 'Stay there, the three of you, until the sky goes grey.', show: (g) => likesMei(g) && likesYa(g), do: (g) => { bumpRel(g, 'Mei Lin', 3, 3); bumpRel(g, 'Ya', 3, 3); return trioStep(g, 1); }, to: 'fo_depart' },
            { text: '"Stay."', show: (g) => !(likesMei(g) && likesYa(g)) && !meiLovers(g) && rel(g, 'Ya').a >= KISS_YA, do: (g) => { g.flags.ya_romance = true; bumpRel(g, 'Ya', 6, 10); return []; }, to: 'fo_ya_night' },
            { text: (g) => (meiLovers(g) && !(likesMei(g) && likesYa(g)) ? 'Hold her.' : 'Sleep.'), show: (g) => !(likesMei(g) && likesYa(g)), do: (g) => { if (meiLovers(g)) bumpRel(g, 'Mei Lin', 3, 6); else if (rel(g, 'Ya').a >= KISS_YA) bumpRel(g, 'Ya', -1, 0); return []; }, to: 'fo_depart' },
            { text: 'Tonight, Ya. Say it plainly: "Stay."', show: (g) => likesMei(g) && likesYa(g), do: (g) => { g.flags.ya_romance = true; g.flags.fo_pick = 'ya'; bumpRel(g, 'Ya', 6, 10); return []; }, to: 'fo_ya_night' }, // v0.11.122 (LG1, BC; Fable's B4): as "Stay." above; last, so saved choice positions keep their lines
            { text: 'Tonight, Mei Lin. Go down to the herb loft with her.', show: (g) => likesMei(g) && likesYa(g), to: 'fo_mei_night' }, // v0.11.122 (LG1, BC; Fable's B6)
        ],
    },
    fo_mei_night: { // v0.11.122 (owner pick LG1, BC; text by Fable, B7): Mei Lin alone when both like him; as "Hold her." with her romance
        id: 'fo_mei_night', title: 'The Herb Loft', art: 'village_night', place: `${P} — the herb loft`,
        enter: (g) => { g.flags.romance = true; bumpRel(g, 'Mei Lin', 3, 6); return []; },
        text: `"Mei Lin," you say, and find you don't need the rest of the sentence.

Ya looks from you to her and grins, all teeth, not offended. Perhaps a little offended. "Good. Tonight she gets the hay. I get the warm place, and the whole road there." She stands up on the ridge, stretches until her spine cracks, and points at Mei Lin. "Bite him once for me." Then she's gone, one jump to the shrine roof, where she lies down across the god as if he'd been keeping her place.

"She's impossible," says Mei Lin.

"Yes."

"I wasn't complaining." She takes your hand and climbs in at the loft window ahead of you. The loft smells of mint and dry hay, both of them newer than the beams. She puts the lamp out herself and stands close in the dark, and you can feel her deciding not to be the old Mei Lin for one night more.

"Quietly," she says against your mouth. "I mean it." She doesn't mean it; the laugh is already getting out.

She pulls the shutter closed. What happens after that is nobody's business. Not even Yuki's.`,
        choices: [{ text: 'Dawn.', to: 'fo_depart' }],
    },
    fo_ya_night: {
        id: 'fo_ya_night', title: 'Wild', art: 'ya_close', place: `${P} — the herb loft`,
        text: (g) => `${g.flags.fo_pick === 'ya' ? `${FO_YA_STAY}\n\n` : ''}Ya does not stay politely.

Her kissing is her fighting: everything at once, with laughter and with teeth, and no notion at all of where civilised people keep their lines. Somewhere in it she bites your shoulder, hard, licks the place by way of apology, and says into your neck, "*Still* nothing. How do you taste like *nothing*," making it a charge and a compliment in one breath.

Hay gets into everything. The loft ladder spends part of the night somewhere a ladder has no business being. Under the floorboards Mei Lin's mother coughs: once, and with intent. Ya laughs until she has to bury her face in your chest.

The rest is nobody's concern. ${byForm(g, "Not even Yuki's, who goes out by the window in protest and is not seen again before breakfast.", "Not even Yuki's, who goes down the hatch in protest without troubling the ladder. The house shakes once, and the cough below is not repeated.", "Not even Yuki's. \"I shall be at the stove,\" she informs the rafters, aloud, and takes the spare blanket down the ladder with her.")}

*

She is gone when you wake: back up on the shrine roof, working at her spear, as though the night had been any other. But as you come down the ladder she turns her head and grins at you, and the grin is new. Softer at its edges. Hers.`,
        choices: [{ text: 'Dawn.', to: 'fo_depart' }],
    },
    fo_depart: {
        id: 'fo_depart', title: 'North', art: 'ashfall_dawn', place: `${P} — the north path`,
        enter: (g) => { g.flags.mei_party = true; g.flags.ya_party = true; delete g.flags.fo_pick; return []; }, // RL1 (L4): the bridge's flag cleared
        text: (g) => `${dayWord(g)}. ${DaysWord(elderLeft(g))} to the Elder.

All of Ashfall stands along the north path and makes no sound: each family, each child, the hunters in their two ruled lines. No one calls out. No one lifts a hand. They bow as you go by, row upon row, like barley when the wind crosses it.

On your left walks Mei Lin, her father's knife at her hip, the basket on her back, her eyes kept off her mother; one look, and she would not leave. On your right walks Ya, or ahead of you, or behind, or nowhere near the path, with all the patience of a dog on a rope. ${byForm(g, 'Yuki rides your shoulder facing north, tail curled round your neck.', 'Yuki paces at your knee facing north, tail laid against your leg.', 'Yuki walks half a step ahead of you facing north, tail curled round your sleeve.')}

Where the barley stops and the black trees start, your Convergence leaves off humming and begins, beyond any mistaking, to *sing*.

${likesMei(g) && likesYa(g) ? '"Three of us," Ya says, to nobody, very pleased. Mei Lin doesn\'t answer. But she doesn\'t correct her, either.' : '"Into the warm," says Ya, and steps under the trees.'}`,
        choices: [{ text: 'Into the Blackroot.', do: (g) => { g.minutes = Math.max(g.minutes, (calEnd(g, 10) - 1) * 1440 + 23 * 60); sleepUntil(g, 6); /* v0.11.203 (T1, TS1): Day 10's (64's) last hour; v0.11.263 (owner pick P31-A, L1g): never back (the P30-A review's L1) */ g.flags.mei_party = true; g.flags.ya_party = true; bumpRel(g, 'Mother', 2, 0); return []; }, to: 'bl_start' }], // v0.11.139 (owner pick MW1, MB): Mother +2
    },
};
