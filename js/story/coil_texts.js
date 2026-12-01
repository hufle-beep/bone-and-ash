/**
 * v0.11.303 (owner picks P71-A + D1, 2026-11-30): the Coil screen's texts, Fable's (rule 10; one run, `claude/p71-drafts-options.md`).
 *  - LESSONS: Yuki's lesson N (#105 + #109), on the screen ending Coil N, once in a save (the Coil number only goes up); form-neutral,
 *    no speech verb (coil_scenes.js wraps it: italics through the bond, quotes in human form). Lessons 9–11 (Shen Qiu, Day 21) only
 *    when that screen is in Act 1 (D1). Past 12, none.
 *    RV-A + LD1 (2026-11-30 23:38): lessons 5 and 11 redrafted by Fable (the tribute a fight first; the truth needs only the Qi).
 *  - COIL_SHORT: each ending's paragraph in a short version, from the fourth Coil screen on (#51's rest, by Coil count).
 */
export const LESSONS = [
    'Breakfast first, the unknown second. Hunger is real here, and a starving scholar walks slowly into everything.',
    'The beasts out there outmatch you, for now. Run when you can, and come back once the Coil has made you quicker.',
    'Find Ashfall, and the herb-gatherer Mei Lin. Your shortest Coils are the ones that end before she has been rude to you.',
    'Sitting with your Qi is never wasted. The realm resets; what your hands and meridians learnt returns quicker every Coil.',
    "Day 7's tribute is a fight first. Win, then choose how the collectors go: home, bluffed, paid in bone, or in their own two cores.", // RV-A (M3, LD1): Fable's redraft
    'Work gets easier with practice, and the practice carries over. Once a card is Practised, a thread can take it over later.',
    'Biting the tail on a whim teaches you nothing faster. A hard loss does, or an act actually won. I checked.',
    'The Archive keeps what you learn for good: the Insights, the Coil marks, every ending seen. I keep the rest, unedited.',
    "Day 21 is Shen Qiu. Three ways past him: fight, a formal parley, or the grove's clean Qi shown to him. None is free.",
    'A parley goes better with the village at your back: a grove, the palisade, the militia, a council that agrees with itself.',
    'Showing Shen Qiu the truth needs only 12 Qi in hand. A grove helps, a strong one more. Without the Qi, you point at trees.', // RV-A (L2, LD1): Fable's redraft
    'That is the last of the lessons. I am still here, and still keeping count; you will not be shown the count.',
];
/** The lessons that name Act 1 (Shen Qiu, Day 21): shown only on an Act 1 Coil screen (D1). 1-based. */
export const LESSON_ACT1 = new Set([9, 10, 11]);
/** The Coil screen from which each ending reads short (the fourth). */
export const SHORT_FROM = 4;
export const COIL_SHORT = {
    collapse: 'Your legs resign before you do. The Ouroboros Axiom closes with a single curt snap, and the poisoned Qi keeps nothing of you.',
    tribute: "The Sect carries you up its well-swept road on a pole, toward their master's table and his knife. You bite down first; the pole was always empty.",
    beast: 'Something with teeth files you under meat and is briefly correct. The Ouroboros Axiom turns, quick as a caught cup, and the meal is cancelled.',
    shen: 'You leave among crimson robes, an honoured guest by every word but the true one. Accept that ending and walk, or bite, and the road was never walked.',
    clear: 'Act 1 is won: the grove sings, Shen Qiu has gone away to think. The Axiom comes round slowly, like a season, and a thread wakes to keep it.',
    choice: 'Nothing is forcing this. Carry on, as most of history has, or set teeth to tail and get a second-hand dawn, memory full, pockets empty.',
};
