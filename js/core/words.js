/**
 * v0.11.300 (owner pick P68-A, 2026-11-30: TS-12 + MK-f + TL + FQ; G6's last push, FN, research #118): footnote words.
 * A few of the world's words are dotted and tappable the first time they show in a story screen's prose, on this phone (MK-f): the
 * word is marked on the first screen it shows on, stays marked while that visit lasts, and is plain after (`met` is kept with the
 * FAQ's state on the phone, never in a save). A tap opens the hold-tip box with the word and James's line (TL); the FAQ's "Words"
 * entry collects every word met so far (FQ). Fable's lines (js/story/words_texts.js). Display only: no save field, no balance effect.
 * No DOM, no storage (main.js keeps the state and draws the box); markScreen changes only the two objects it is given.
 */
import { WORDS_TEXT } from '../story/words_texts.js';

/** The words, in the FAQ's order: key, the box's heading, and what marks it in the prose (the first match on a screen is marked).
 *  Case matters where the story's own spelling is fixed (Qi, the realms' names); `face` only in its honour sense, the word alone marked. */
export const WORDS = [
    { k: 'qi', n: 'Qi', re: /\bQi\b/ },
    { k: 'saturation', n: 'Saturation', re: /\bSaturation\b/ },
    { k: 'coil', n: 'The Coil', re: /\bCoils?\b/ },
    { k: 'tribute', n: 'The tribute', re: /\b[Tt]ributes?\b/ },
    { k: 'rootkin', n: 'Root-kin', re: /\b[Rr]oot-kin\b/ },
    { k: 'hearth', n: 'Hearth Tree', re: /\bHearth Trees?\b/ },
    { k: 'lotus', n: 'The Crimson Lotus', re: /\bCrimson Lotus\b/ },
    { k: 'realms', n: 'The realms', re: /\b(?:Mortal Vessel|Foundation|Core Formation|True Core|Golden Core|Origin Core|Soul Embryo|Nascent Soul)\b/ },
    { k: 'cores', n: 'Beast cores', re: /\b[Bb]east cores?\b/ },
    { k: 'face', n: 'Face', re: /(?<=\b(?:[Ll]ose|[Ll]oses|[Ll]ost|[Ll]osing|[Ss]ave|[Ss]aves|[Ss]aved|[Ss]aving|[Gg]ain|[Gg]ained|[Gg]iving|[Cc]ost|[Cc]osts) (?:his |her |their |your |its |my )?)face\b|(?<=\b[Cc]osts? (?:him|her|them) what )face\b|\b[Ff]ace(?= (?:is|was) (?:saved|lost|owed)\b)/ }, // RV-A (M1): the reviewer's, with "Face is owed." and "cost him what face"
    { k: 'tribulation', n: 'Tribulation', re: /\b[Tt]ribulations?\b/ },
    { k: 'heaven', n: 'Heaven', re: /\bHeaven\b/ },
];
const BY_KEY = Object.fromEntries(WORDS.map((w) => [w.k, w]));

/** The box's words (UI; Claude's plain words). */
export const WORDS_UI = {
    kept: 'Kept in the FAQ, under Words.',
    faqLede: 'The words James has stopped to note, each one dotted in the story where it first came up. His notes, not the world\'s.',
};

/** The line for a word, or '' (an unknown key). */
export const wordLine = (k) => (BY_KEY[k] && WORDS_TEXT[k]) || '';
/** The box's heading for a word, or ''. */
export const wordName = (k) => BY_KEY[k]?.n || '';
/** The words met, in order (a phone's `met`: { key: 1 }; junk ignored). */
export const wordsMet = (met) => WORDS.filter((w) => met && typeof met === 'object' && met[w.k] && WORDS_TEXT[w.k]);

/**
 * Mark the prose's words: the first match of each word that may be marked here, in the text between tags only (never inside a tag or
 * an attribute). `may(k)`: true for a word not met yet on this phone, or met on this same visit (MK-f). Returns the HTML and the keys
 * marked, in the order they show.
 */
export function markWords(html, may) {
    const todo = WORDS.filter((w) => WORDS_TEXT[w.k] && may(w.k)).map((w) => ({ w, g: new RegExp(w.re.source, `${w.re.flags.replace('g', '')}g`) }));
    if (!todo.length) return { html, marked: [] };
    const marked = [];
    const parts = String(html).split(/(<[^>]*>)/);
    const first = parts.findIndex((t, i) => i % 2 === 0 && t.length); // RV-A (L3): the first paragraph's first letter is the dropped capital: no mark there
    for (let i = 0; i < parts.length && todo.length; i += 2) {
        const text = parts[i];
        let pos = 0, out = '';
        const from = i === first && /^<p[\s>]/.test(parts[i - 1] || '') ? 1 : 0;
        while (todo.length) {
            let best = null;
            for (const t of todo) { t.g.lastIndex = Math.max(pos, from); const m = t.g.exec(text); if (m && (!best || m.index < best.m.index)) best = { t, m }; } // the whole text, so a lookbehind sees across an earlier mark
            if (!best) break;
            const { t, m } = best;
            out += `${text.slice(pos, m.index)}<span class="fn" role="button" tabindex="0" data-fn="${t.w.k}" aria-haspopup="dialog">${m[0]}</span>`;
            pos = m.index + m[0].length;
            todo.splice(todo.indexOf(t), 1);
            marked.push(t.w.k);
        }
        parts[i] = out + text.slice(pos);
    }
    return { html: parts.join(''), marked };
}

/** RV-A (L1; the P68 review's TG6): the visit a screen's marks belong to. A new visit starts an empty set; a meta screen (`isMeta`: a
 *  breakthrough, Yuki's form, the menus of a hub) keeps the set of the screen it was opened from, and going back to that screen (not a
 *  new visit, as again.js counts it) gives it back. State: { id, on: Set, keep: { id, on } | null }. Pure. */
export function nextVisit(prev, id, newVisit, isMeta) {
    const p = prev || { id: null, on: new Set(), keep: null };
    if (p.id === id && !newVisit) return p;
    const home = p.id && isMeta(p.id) ? p.keep : (p.id ? { id: p.id, on: p.on } : null);
    if (isMeta(id)) return { id, on: new Set(), keep: home };
    if (!newVisit && home && home.id === id) return { id, on: home.on, keep: null };
    return { id, on: new Set(), keep: null };
}

/** MK-f on one screen draw: a word is marked when not met on this phone (`met`, the FAQ's `w`) or already marked on this visit (`on`, a
 *  Set kept by the screen until the visit ends). Adds the marked words to `on` and `met`; returns the HTML and the words newly met. */
export function markScreen(html, met, on) {
    const r = markWords(html, (k) => !met[k] || on.has(k));
    const added = [];
    for (const k of r.marked) { on.add(k); if (!met[k]) { met[k] = 1; added.push(k); } }
    return { html: r.html, added };
}

/** The box's HTML for a word (pure; `esc` the page's). */
export function wordTipHtml(k, esc) {
    const n = wordName(k), l = wordLine(k);
    if (!n || !l) return '';
    return `<div class="tiphead"><b>${esc(n)}</b><button class="btn" data-tip="close" aria-label="Close">✕</button></div><p>${esc(l)}</p><p class="note">${esc(WORDS_UI.kept)}</p>`;
}

/** The FAQ's "Words" entry: every word met, with its line (HTML; the FAQ's answers are HTML). */
export function wordsFaqHtml(met, esc) {
    const list = wordsMet(met);
    return `${esc(WORDS_UI.faqLede)}${list.map((w) => `<br><b>${esc(w.n)}</b>: ${esc(WORDS_TEXT[w.k])}`).join('')}`;
}
