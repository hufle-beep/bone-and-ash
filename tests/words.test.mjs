// Run: node tests/words.test.mjs — v0.11.300 (owner picks P68-A + SG-h + D1; `claude/p68-options.md`, `claude/p68-drafts-options.md`):
// footnote words (js/core/words.js; James's lines in js/story/words_texts.js) and the Long Forest's part of What James knows.
// A the words: 12 (TS-12 with Heaven for spirit grass, SG-h), each with a heading and a line, each found in some scene's prose.
// B the marks: the first match of each word only, never inside a tag or an attribute, the words a screen may not mark left plain,
//   `face` only in its honour sense, case kept where the story's spelling is fixed, escaped text, inside emphasis.
// C first time on this phone (MK-f, markScreen): marked on the first screen, still marked while the visit lasts, plain on the next
//   screen and on the same screen's next visit; `met` and `on` changed, nothing else.
// D the phone's state and the FAQ (FQ): `w` read, junk dropped, written back; an old state has none; the gate; the Words entry lists
//   the words met in order, escaped; the FAQ page redraws when a word is met.
// E the UI (TL): main.js marks the prose (folded or not) and only the prose; a tap or Enter on a word opens the box before any card
//   handling; the box's markup; the styles; the files cached; What's new.
// F the texts (D1): 12 lines, lengths, no tics, no game terms, Claude's cuts pinned; the text lint's pool `words`.
// G the Long Forest in What James knows (LF-a): 9 entries shown from its camp, the deep zones too (Go deep's door cards), the stag once
//   seen (RV-A, M2); D1 pinned; a real game walked into the Long Forest (TG7).
// RV-A (the P68 cold review): M1 face's honour sense (TG1), L1 the visit across a meta screen (TG6), L2 / L7 texts, L3 the dropped
//   capital, L4–L6 the box (TG2), TG3 every line pinned, TG4 word boundaries, TG5 the stag.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from '../js/core/game.js';
import { SCENES } from '../js/story/prologue.js';
import { goTo, choose } from '../js/core/story.js';
import { WORDS, WORDS_UI, wordLine, wordName, wordsMet, markWords, markScreen, wordTipHtml, wordsFaqHtml, nextVisit } from '../js/core/words.js';
import { WORDS_TEXT } from '../js/story/words_texts.js';
import { FAQ, FAQ_TEST, faqState, faqText, faqCheck, faqList } from '../js/core/faq.js';
import { knowsView } from '../js/core/knows.js';
import { KNOWS_TEXT } from '../js/story/knows_texts.js';
import { NOTES } from '../js/core/news.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => readFileSync(path.join(ROOT, p), 'utf8');
let pass = 0, fail = 0;
const assert = (c, l) => { if (c) { pass++; console.log('  PASS ', l); } else { fail++; console.error('  FAIL ', l); } };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const all = () => true;
const marks = (html) => [...html.matchAll(/data-fn="([a-z]+)"[^>]*>([^<]*)</g)].map((m) => [m[1], m[2]]);

console.log('\nA the words');
const KEYS = ['qi', 'saturation', 'coil', 'tribute', 'rootkin', 'hearth', 'lotus', 'realms', 'cores', 'face', 'tribulation', 'heaven'];
assert(WORDS.length === 12 && WORDS.map((w) => w.k).join() === KEYS.join(), 'A: the 12 words in the FAQ\'s order (TS-12, Heaven for spirit grass: SG-h)');
assert(!WORDS.some((w) => /grass/.test(w.k + w.n)), 'A: no spirit grass (SG-h: it is in no scene\'s prose)');
assert(Object.keys(WORDS_TEXT).sort().join() === [...KEYS].sort().join(), 'A: a line for every word, and no other');
assert(WORDS.every((w) => wordName(w.k) === w.n && wordLine(w.k) === WORDS_TEXT[w.k] && w.n.length), 'A: every word has its heading and line');
assert(wordLine('nope') === '' && wordName('nope') === '' && wordTipHtml('nope', esc) === '', 'A: an unknown word has none');
// every word is in some scene's prose (the scene texts rendered on a new game and a later one; a text that throws is skipped)
const ga = G.newGame(3), gb = G.newGame(4); gb.coil = { n: 3, act: 1 }; gb.james.realm = 3;
const texts = [];
for (const s of Object.values(SCENES)) for (const g of [ga, gb]) { try { const t = typeof s.text === 'function' ? s.text(g) : s.text; if (typeof t === 'string') texts.push(t); } catch { /* a text that needs more state */ } }
const found = WORDS.filter((w) => texts.some((t) => w.re.test(t))).map((w) => w.k);
assert(found.length === 12, `A: every word is in some scene's prose (${found.length} of 12: ${KEYS.filter((k) => !found.includes(k)).join(', ') || 'all'})`);

console.log('\nB the marks');
let r = markWords('<p>The Qi here. More Qi, and Heaven.</p><p>Qi again.</p>', all);
assert(marks(r.html).map(([k]) => k).join() === 'qi,heaven' && r.marked.join() === 'qi,heaven', 'B: the first match of each word only, in the order they show');
assert(r.html.startsWith('<p>The <span class="fn" role="button" tabindex="0" data-fn="qi" aria-haspopup="dialog">Qi</span> here. More Qi,'), 'B: the markup, the word itself kept');
r = markWords('<p class="Qi">x</p><p><em>Coil</em> and the Coil</p>', all);
assert(marks(r.html).length === 1 && r.html.startsWith('<p class="Qi">x</p><p><em><span class="fn"') && r.html.includes('</span></em> and the Coil'), 'B: never inside a tag or an attribute; inside emphasis');
r = markWords('<p>Qi and Heaven.</p>', (k) => k !== 'qi');
assert(marks(r.html).map(([k]) => k).join() === 'heaven' && !r.html.includes('data-fn="qi"'), 'B: a word the screen may not mark stays plain');
assert(markWords('<p>Nothing here.</p>', all).html === '<p>Nothing here.</p>' && markWords('<p>Qi</p>', () => false).html === '<p>Qi</p>', 'B: nothing to mark, nothing changed');
const face = (t) => marks(markWords(`<p>x</p><p>${t}</p>`, all).html).filter(([k]) => k === 'face').map(([, w]) => w);
assert(face('Take the fight, and his face is saved.').join() === 'face' && face('He would lose face.').join() === 'face' && face('Saving her face matters.').join() === 'face', 'B: face, honour: "his face is saved", "lose face", "saving her face"');
assert(!face('soot across her face').length && !face('his still face holds').length && !face('Her face softens.').length, 'B: face, the body\'s: not marked');
assert(marks(markWords('<p>qi, heaven, crimson lotus, core formation</p>', all).html).length === 0, 'B: case kept where the story\'s spelling is fixed');
assert(marks(markWords('<p>At Core Formation, the pair of you. The tribute post. Beast cores. A tribulation. Root-kin. Hearth Trees.</p>', all).html).map(([k]) => k).join() === 'realms,tribute,cores,tribulation,rootkin,hearth', 'B: the realms\' names, plurals and capitals');
assert(markWords('<p>&quot;Heaven&quot; &amp; Qi</p>', all).html === '<p>&quot;<span class="fn" role="button" tabindex="0" data-fn="heaven" aria-haspopup="dialog">Heaven</span>&quot; &amp; <span class="fn" role="button" tabindex="0" data-fn="qi" aria-haspopup="dialog">Qi</span></p>', 'B: escaped text around the words left as it was');

// TG4: word boundaries
assert(markWords('<p>x Qilin, Coiled, Heavenly, Tributary, Foundations, Hearth Treeless, Facets</p>', all).marked.length === 0, 'B TG4: no word inside a longer one');
// L3: the first paragraph's first letter (the dropped capital) is never marked; the word is marked at its next match
r = markWords('<p>Saturation is full. Saturation again.</p><p>Qi.</p>', all);
assert(r.html.startsWith('<p>Saturation is full. <span class="fn"') && r.marked.join() === 'saturation,qi', 'B (RV-A, L3): not at the dropped capital; at the next match');
assert(markWords('<p>x</p><p>Qi.</p>', all).html === '<p>x</p><p><span class="fn" role="button" tabindex="0" data-fn="qi" aria-haspopup="dialog">Qi</span>.</p>', 'B (L3): a later paragraph\'s first word is marked');
// TG1 (M1): face on the real texts: the honour sense, in exactly the five scenes that use it
const prose = (t) => String(t).split(/\n\s*\n/).map((x) => `<p>${esc(x.trim())}</p>`).join('');
const faceIn = new Set();
for (const [id, sc] of Object.entries(SCENES)) for (const g of [ga, gb]) { let t; try { t = typeof sc.text === 'function' ? sc.text(g) : sc.text; } catch { t = null; } if (typeof t === 'string' && markWords(prose(t), (k) => k === 'face').marked.length) faceIn.add(id); }
assert(['herb_girl', 'gao_talked', 'ya_challenge'].every((id) => faceIn.has(id)), `B TG1: face marked where the game first uses it (Mei Lin on the slope, Gao Feng talked down, Ya) (${[...faceIn].join(', ')})`);
assert([...faceIn].every((id) => ['herb_girl', 'gao_talked', 'ya_challenge', 'ya_won', 'ya_lost'].includes(id)), `B TG1: and nowhere else (${[...faceIn].join(', ')})`);
assert(face('Face is owed.').join() === 'Face' && face('It will cost him what face he has left.').join() === 'face', 'B (M1): "Face is owed.", "cost him what face"');

console.log('\nC first time on this phone (MK-f)');
const met = {}, on1 = new Set();
let s1 = markScreen('<p>The Qi and the tribute.</p>', met, on1);
assert(marks(s1.html).length === 2 && s1.added.join() === 'qi,tribute' && met.qi === 1 && on1.has('tribute'), 'C: the first screen marks both and meets them');
s1 = markScreen('<p>The Qi and the tribute.</p>', met, on1);
assert(marks(s1.html).length === 2 && s1.added.length === 0, 'C: a redraw of the same visit keeps them marked, nothing newly met');
const on2 = new Set();
let s2 = markScreen('<p>So the tribute, Qi, and Heaven.</p>', met, on2);
assert(marks(s2.html).map(([k]) => k).join() === 'heaven' && s2.added.join() === 'heaven', 'C: the next screen marks only the word not met yet');
s2 = markScreen('<p>The Qi and the tribute.</p>', met, new Set());
assert(marks(s2.html).length === 0, 'C: the first screen\'s next visit: plain');
assert(Object.keys(met).join() === 'qi,tribute,heaven', 'C: `met` holds exactly the words marked');

// TG6 (L1): the visit's set across a meta screen (again.js META_BACK): kept going back; a new visit or another screen starts empty
const meta = (id) => id === 'yuki_form' || id === 'breakthrough';
let vs = nextVisit(null, 'lf_hub', true, meta); vs.on.add('qi');
assert(nextVisit(vs, 'lf_hub', false, meta) === vs, 'C TG6: a redraw keeps the visit');
let vm = nextVisit(vs, 'yuki_form', true, meta);
assert(vm.on.size === 0 && vm.keep?.id === 'lf_hub', 'C TG6: a meta screen starts its own set and keeps the screen it came from');
vm = nextVisit(vm, 'breakthrough', true, meta);
assert(vm.keep?.id === 'lf_hub', 'C TG6: meta to meta keeps it');
const back = nextVisit(vm, 'lf_hub', false, meta);
assert(back.on.has('qi') && back.keep === null, 'C TG6: back from the meta screen: the marks are the same visit\'s');
assert(nextVisit(vm, 'lf_hub', true, meta).on.size === 0 && nextVisit(vs, 'lf_falls', true, meta).on.size === 0 && nextVisit(vs, 'lf_hub', true, meta).on.size === 0, 'C TG6: a new visit, another screen or the same screen anew: empty');
assert(nextVisit(vm, 'lf_falls', false, meta).on.size === 0, 'C TG6: from a meta screen to another screen: empty');
assert(/wordsVisit = nextVisit\(wordsVisit, v\.id, a\.newVisit, META_BACK\)/.test(read('js/main.js')), 'C TG6: main.js keeps the visit by this rule');

console.log('\nD the phone\'s state and the FAQ (FQ)');
let st = faqState(JSON.stringify({ u: { start: 1 }, seen: {}, w: { qi: 1, face: 1, junk: 1 } }));
assert(st.w.qi === 1 && st.w.face === 1, 'D: `w` read from the phone');
assert(JSON.parse(faqText(st)).w.face === 1, 'D: `w` written back');
assert(JSON.stringify(faqState(JSON.stringify({ u: { start: 1 }, seen: {} })).w) === '{}' && JSON.stringify(faqState(null).w) === '{}' && JSON.stringify(faqState(JSON.stringify({ u: {}, seen: {}, w: [1] })).w) === '{}', 'D: an old state, none and junk: no words');
assert(wordsMet({ junk: 1, face: 1, qi: 1 }).map((w) => w.k).join() === 'qi,face' && wordsMet(null).length === 0, 'D: the words met, in order, junk dropped');
const gq = G.newGame(5);
const st0 = faqState(null); faqCheck(st0, gq, {});
assert(!st0.u.words && !faqList(st0, gq).some((e) => e.q === 'Words'), 'D: no Words entry before a word is met');
assert(FAQ_TEST.words(gq, {}, { w: { junk: 1 } }) === false, 'D: a junk key opens nothing');
faqCheck(st, gq, {});
const wq = faqList(st, gq).find((e) => e.q === 'Words');
assert(!!wq && st.u.words === 1, 'D: a word met opens the Words entry');
assert(wq.a.startsWith(esc(WORDS_UI.faqLede)) && wq.a.indexOf('<b>Qi</b>') < wq.a.indexOf('<b>Face</b>') && !/junk/.test(wq.a) && !wq.a.includes('<b>Heaven</b>'), 'D: the entry lists the words met, in order, and no other');
assert(wq.a.includes(esc(WORDS_TEXT.realms)) === false && wordsFaqHtml({ realms: 1 }, esc).includes(esc(WORDS_TEXT.realms)) && WORDS_TEXT.realms.includes('"'), 'D: the lines escaped (the realms\' line has quotes)');
assert(FAQ.findIndex(([q]) => q === 'Words') === FAQ.length - 1 && FAQ.find(([q]) => q === 'Words')[2] === 'words', 'D: the entry last, gated `words`');
const main = read('js/main.js');
assert(/const k = `\$\{JSON\.stringify\(st\.u\)\}\|\$\{g\?\.coil\?\.n\}\|\$\{Object\.keys\(st\.w \|\| \{\}\)\.length\}`/.test(main), 'D: the FAQ page redraws when a word is met');

console.log('\nE the UI (TL)');
assert(/if \(!a\.fold\) return `<div class="prose">\$\{wordsOn\(paras\(v\.text\)\)\}\$\{muHtml\}<\/div>`/.test(main), 'E: the prose marked');
assert(main.includes("${wordsOn(all ? paras(v.text) : `${paras(a.first)}${a.state ? paras(a.state) : ''}`)}") && !/wordsOn\(md\(a\.memory|wordsOn\(md\(mu/.test(main), 'E: the folded prose marked, the memory and music lines not');
assert((main.match(/wordsOn\(/g) || []).length === 3, 'E: marked in the prose only (one definition, two calls)');
const ci = main.indexOf("const fn = ev.target.closest('[data-fn]');"), bi = main.indexOf("const b = ev.target.closest('button');\n    if (!b) return;\n    if (recovery");
assert(ci > 0 && bi > ci, 'E: a tap on a word opens its box before any card handling');
assert(/view\.addEventListener\('keydown', \(ev\) => \{ const fn = ev\.target\?\.closest\?\.\('\[data-fn\]'\); if \(fn && \(ev\.key === 'Enter' \|\| ev\.key === ' '\)\)/.test(main), 'E: Enter or Space on a word opens it');
assert(main.includes('const r = markScreen(html, st.w || (st.w = {}), wordsVisit.on);') && main.includes('if (r.added.length) { faqSave(); faqUpdate(); }'), 'E TG2: the phone keeps the words met, and the FAQ follows at once (RV-A, L5)');
assert(main.includes('if (fn) { openWord(fn); return; }') && main.includes("tipEl.setAttribute('aria-label', wordName(el.dataset.fn));") && main.includes('tipEl.innerHTML = h; tipEl.hidden = false; placeTip(el);'), 'E TG2: the tap opens the box, labelled with the word (RV-A, L6)');
assert(main.includes("tipEl.setAttribute('aria-label', 'Card details'); tipEl.innerHTML = tipFor(b);"), 'E (L6): a held card labels the box as before');
assert(main.includes('if (drawnKey !== wasKey && !tipEl.hidden) tipEl.hidden = true;'), 'E (RV-A, L4): a new screen shuts the box');
assert(/def words_ui\(pg, url\)/.test(read('tools/browser.py')) && /words_ui\(pg, url\)  # v0\.11\.300/.test(read('tools/browser.py')), 'E TG2: the browser test taps a word (tools/browser.py words_ui)');
const tip = wordTipHtml('face', esc);
assert(tip.includes('<b>Face</b>') && tip.includes(esc(WORDS_TEXT.face)) && tip.includes(WORDS_UI.kept) && tip.includes('data-tip="close"'), 'E: the box: heading, line, where it is kept, a close button');
const css = read('css/style.css');
assert(/\.prose \.fn \{[^}]*underline dotted/.test(css) && /\.prose \.fn:focus-visible/.test(css), 'E: the dotted style and the focus ring');
const sw = read('sw.js');
assert(sw.includes("'js/core/words.js'") && sw.includes("'js/story/words_texts.js'"), 'E: both files cached');
const note = NOTES.find(([v]) => v === '0.11.300');
assert(!!note && /dotted/.test(note[1]) && /Words/.test(note[1]) && /Long Forest/.test(note[1]), 'E: What\'s new 0.11.300');

console.log('\nF the texts (D1)');
const nw = (s) => s.trim().split(/\s+/).length;
const tics = ['something like', 'for a moment', 'in a way that', 'the way a', 'a long moment', 'a long time', 'the first time', 'a thousand years', 'a great deal', 'a good deal', 'the far side', 'since the lab'];
assert(Object.values(WORDS_TEXT).every((l) => nw(l) >= 12 && nw(l) <= 30 && /[.?!]$/.test(l) && l.trim() === l), 'F: 12–30 words each, a sentence, trimmed');
assert(!Object.values(WORDS_TEXT).some((l) => tics.some((t) => l.toLowerCase().includes(t))), 'F: none of the canon card\'s tics');
assert(!Object.values(WORDS_TEXT).some((l) => /\b(XP|check|card|familiarity|ninety-five|95)\b/.test(l)), 'F: no game terms or numbers');
assert(WORDS_TEXT.saturation === 'How full I am of processed Qi. Near the top the vessel can take the next realm; below that, I sit.' && WORDS_TEXT.cores === 'Dense knots of Qi grown inside beasts old and mean enough. Think kidney stone, with ambitions.', 'F: Claude\'s cuts pinned (Saturation, beast cores)');
assert(WORDS_TEXT.face === 'Reputation treated as a physical organ: it can be given, saved, lost or struck. I have published papers on thinner evidence.' && WORDS_TEXT.heaven.endsWith('weather doesn\'t keep score.'), 'F: D1 pinned (face with RV-A L7, Heaven)');
assert(WORDS_TEXT.tribute === 'A protection racket with a due date. The villages pay the Sect in kind; nothing I can identify comes back.' && WORDS_TEXT.lotus === 'Government, church and landlord under one flower. The villages pay it, fear it and would be offended if I said so aloud.', 'F: RV-A (L2) in the reviewer\'s words (the tribute, the Crimson Lotus)');
// TG3: every line pinned by its opening
const WOPEN = { qi: 'What I breathe in,', saturation: 'How full I am', coil: 'One full turn of', tribute: 'A protection racket with', rootkin: 'An animal bonded to', hearth: 'A living tree grown', lotus: 'Government, church and landlord', realms: 'Each one is more', cores: 'Dense knots of Qi', face: 'Reputation treated as a', tribulation: 'Lightning that strikes any', heaven: 'Locally, the authority above' };
assert(Object.entries(WOPEN).every(([k, o]) => WORDS_TEXT[k].startsWith(o)) && Object.keys(WOPEN).length === 12, 'F TG3: every word line opens as picked');
assert(/POOLS\.words = Object\.values\(WX\.WORDS_TEXT\)/.test(read('tools/textlint.mjs')), 'F: the text lint reads them as the pool `words`');

console.log('\nG the Long Forest in What James knows (LF-a)');
const SUM_PIN = -468309290; // the texts as built with RV-A
const LF = ['lf_falls', 'lf_seclusion', 'lf_tree_view', 'lf_bathe', 'lf_white_stag', 'lf_wanderers', 'lf_bone_depths', 'lf_black_mire', 'lf_thunder_ridge', 'lf_old_roots'];
let v = knowsView({ seen: { lf_enter: 2 }, coil: { n: 2 } });
assert(!v.parts.some((p) => p.k === 'forest'), 'G: nothing before the camp is read');
v = knowsView({ seen: { lf_hub: 2 }, coil: { n: 2 } });
const fp = v.parts.find((p) => p.k === 'forest');
assert(!!fp && fp.name === 'The Long Forest' && fp.rows.length === 9 && fp.rows.every((x) => !x.known) && fp.rows.map((x) => x.s).join() === LF.filter((s) => s !== 'lf_white_stag').join(), 'G: the camp read shows 9 with "?", the deep zones too; not the stag (RV-A, M2)');
v = knowsView({ seen: { lf_hub: 2, lf_white_stag: 4 }, coil: { n: 4 } });
const stag = v.parts.find((p) => p.k === 'forest').rows.find((x) => x.s === 'lf_white_stag');
assert(!!stag && stag.known && stag.line === KNOWS_TEXT.lf_white_stag.k, 'G TG5: the stag shows once seen, with its known line');
v = knowsView({ seen: { lf_hub: 2, lf_black_mire: 3 }, coil: { n: 3 } });
const bm = v.parts.find((p) => p.k === 'forest').rows.find((x) => x.s === 'lf_black_mire');
assert(bm.known && bm.line === KNOWS_TEXT.lf_black_mire.k && v.known === 1 && v.heard === 8, 'G: a zone visited shows its known line');
assert(v.parts[v.parts.length - 1].k === 'forest', 'G: the part last');
assert(KNOWS_TEXT.lf_seclusion.n === 'The quiet season' && KNOWS_TEXT.lf_white_stag.n === 'The white one', 'G: the two names from Fable\'s notes pinned');
const LOPEN = { lf_falls: ['Cold falls upstream.', 'A fall of black'], lf_seclusion: ['A man could sit', 'The cave behind the'], lf_tree_view: ['A spur of rock', 'Looking at the dead'], lf_bathe: ['There is a river', 'The one place in'], lf_white_stag: ['Something white keeps to', 'Neither prey nor predator'], lf_wanderers: ['The trails near camp', 'The trails are not'], lf_bone_depths: ['The bone field goes', 'White sand that used'], lf_black_mire: ['Past the mire I', 'Ink-black water with drowned'], lf_thunder_ridge: ['A ridge named for', 'The ridge keeps its'], lf_old_roots: ['Roots called Old by', 'The tree is dead'] };
assert(Object.entries(LOPEN).every(([k, [h, kk]]) => KNOWS_TEXT[k].h.startsWith(h) && KNOWS_TEXT[k].k.startsWith(kk)), 'G TG3: every Long Forest line opens as picked');
// the whole of every line, as picked (a text changed on purpose updates this pin with its push)
const sum = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);
const ALL = [...KEYS.map((k) => WORDS_TEXT[k]), ...LF.flatMap((k) => [KNOWS_TEXT[k].n, KNOWS_TEXT[k].h, KNOWS_TEXT[k].k])].join('|');
assert(sum(ALL) === SUM_PIN, `G TG3: every word line and Long Forest line whole, as picked (${sum(ALL)})`);
assert(KNOWS_TEXT.lf_thunder_ridge.h === 'A ridge named for its thunder. Here lightning is Heaven\'s verdict, so the name is a warning.' && KNOWS_TEXT.lf_old_roots.h === 'Roots called Old by people who measure in centuries. I want to see them, and don\'t.', 'G: Claude\'s cuts pinned (the ridge, the Old Roots)');

// TG7: the real engine: a Coil-2 game takes "Stay lost" in the clearing; its camp shows the part; Go deep's Bone Field depths make it known
{
    const g = G.newGame(11); g.coil = { ...(g.coil || {}), n: 2, act: 0 };
    goTo(g, SCENES, 'clearing');
    choose(g, SCENES, SCENES.clearing.choices.findIndex((c) => c.to === 'lf_enter'));
    for (let n = 0; g.scene !== 'lf_hub' && n < 5; n++) choose(g, SCENES, 0);
    let w = knowsView(g).parts.find((p) => p.k === 'forest');
    assert(g.scene === 'lf_hub' && !!w && w.rows.length === 9 && w.rows.every((x) => !x.known), `G TG7: a real game in the Long Forest's camp: its part, 9 heard of (${g.scene}, ${w?.rows.length})`);
    goTo(g, SCENES, 'lf_trials');
    choose(g, SCENES, SCENES.lf_trials.choices.findIndex((c) => c.to === 'lf_bone_depths'));
    w = knowsView(g).parts.find((p) => p.k === 'forest');
    assert(g.scene === 'lf_bone_depths' && w.rows.find((x) => x.s === 'lf_bone_depths')?.known === true, 'G TG7: the Bone Field depths, entered, are known');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
