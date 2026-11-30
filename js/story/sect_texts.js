/** v0.11.297 (owner pick P65-A, FR-d; research.md #39): the Crimson Lotus row in the James tab, after the Village: how the Sect sees
 *  James this Coil (game.js `sectState`), a few words, no number. Fable's words (rule 10); the FAQ entry's first and last sentences
 *  in the FAQ's own person (Claude's CF1, PG). At most six words a row, lower case first, no full stop (tests/sect.test.mjs). */
import { yukiForm } from '../core/game.js';

export const SECT_TEXT = {
    label: 'Crimson Lotus',
    row: {
        revelation: 'in a grove the Elder guards', // RV-A (L6-f, D3): was "protected, by an Elder who wept"
        accord: 'the Outer Court\'s quiet arrangement',
        victory: 'at war; the Sect Master comes',
        taken: 'an honoured guest who cannot leave',
        fought: 'a mortal who cannot have won',
        bluff: 'a hidden Senior, per the report',
        paid: 'paid in full, with heavenly material',
        cores: 'paid, in the Sect\'s own cores', // v0.11.298 (P66-A): Fable's
        broken: 'one cultivator short; the cousin remembers', // RV-A (L6-f, D3): was "in debt by one cultivator"
        turned: 'owed a life; Gao said so', // RV-A (CN-T, D3): spared, then "Go home, Gao" on night 5
        spared: 'a grudge Gao Feng carried home',
        shamed: 'an insolent mortal on a slope',
        beat: 'beaten; the cat is another matter',
    },
    /** Gao Feng's win while Yuki is in her human form (Fable's 11h). */
    beatHuman: 'beaten; the woman is another matter',
    faq: 'The <b>Crimson Lotus</b> row in the James tab, after the people, shows how the Sect sees James in this Coil, going by what he has done to its people: Gao Feng, the tribute, Shen Qiu. It starts over with the Coil, as the world does; only the tribute\'s outcome carries into Act 1. It has no number and, for now, changes nothing.',
};
/** The row's words for a state (`sectState`), by Yuki's form where it matters; '' for none. Her form now, not at the fight (RV-A, L3-x,
 *  accepted: it differs only in the prologue with her at realm 7 or more, after a kept realm). */
export const sectWords = (g, k) => (k === 'beat' && yukiForm(g) === 'human' ? SECT_TEXT.beatHuman : SECT_TEXT.row[k]) || '';
