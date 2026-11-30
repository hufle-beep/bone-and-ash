// Run: node tests/sect.test.mjs — v0.11.297 (owner pick P65-A, FR-d + PS-r; `claude/p65-options.md`): the Crimson Lotus row
// (research.md #39; js/core/game.js sectState, js/story/sect_texts.js) and the perk shapes (#40; project/design.md).
// A the state: none before anything the Sect would hear of; each flag alone gives its state; the order (Act 1's ending, the tribute's
//   but not `lost`, Gao Feng broken, spared, shamed (humiliated, or beaten and not yet decided), his win); junk values ignored; pure.
// B where the flags come from: every flag the state reads is set by a story line; none is kept by a rewind (so the row starts over
//   with the Coil; the tribute's ending is in Act 1's snapshot).
// C the texts (Fable's, D1): every state has words, at most six, lower case first, no full stop; the human-form line; the FAQ entry and
//   its gate; Yuki's aside; What's new.
// D the UI: the row after the Village, under People, only with a state; its words escaped.
// E the perk shapes (PS-r): every Insight has one of five shapes and a story line that sets it (comments stripped); the rule in design.md.
// F (RV-A, the cold review's TG1–TG8): the real choices walked (Gao Feng's, night 5's, the tribute's, Act 1's endings) and the rewinds
//   (an Act 1 rewind keeps the tribute's words, a whole-game rewind none); Fable's words pinned (D1 + D3); the turned state; a stored form
//   she can't hold; the FAQ's Act 1 claim; the gate for every state; the row drawn once, its words on their own line; the text lint's pool.
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from '../js/core/game.js';
import { INSIGHTS } from '../js/core/archive.js';
import { KEEP_FLAGS, endCoil, rewind } from '../js/core/coil.js';
import { choose } from '../js/core/story.js';
import { SCENES } from '../js/story/prologue.js';
import { SECT_TEXT, sectWords } from '../js/story/sect_texts.js';
import { FAQ, FAQ_TEST } from '../js/core/faq.js';
import { FAQ_YUKI } from '../js/story/faq_yuki_texts.js';
import { NOTES } from '../js/core/news.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => readFileSync(path.join(ROOT, p), 'utf8');
let pass = 0, fail = 0;
const assert = (c, l) => { if (c) { pass++; console.log('  PASS ', l); } else { fail++; console.error('  FAIL ', l); } };
const game = (flags = {}) => { const g = G.newGame(5, { closed: true }); G.ensureBars(g); Object.assign(g.flags, flags); return g; };
const S = G.sectState;
const STORY = readdirSync(path.join(ROOT, 'js/story')).filter((f) => f.endsWith('.js')).map((f) => read(`js/story/${f}`)).join('\n');
const SRC = STORY + read('js/core/coil.js');
const NOCOMMENT = SRC.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1'); // RV-A (TG2): a setter in a comment doesn't count

console.log('A the state');
{
    assert(S(game()) === null && S(null) === null && S({}) === null, 'A: none on a new game (no row)');
    const one = { revelation: { a1_outcome: 'revelation' }, accord: { a1_outcome: 'accord' }, victory: { a1_outcome: 'victory' }, taken: { a1_outcome: 'taken' },
        fought: { ending: 'fought' }, bluff: { ending: 'bluff' }, paid: { ending: 'paid' }, cores: { ending: 'cores' } /* v0.11.298 (P66-A) */, broken: { gao_broken: true }, spared: { gao_spared: true },
        turned: { gao_spared: true, gao_turned: true }, shamed: { gao_humiliated: true }, beat: { gao_won_fight: true } };
    for (const k of G.SECT_STATES) assert(S(game(one[k])) === k, `A: ${k} from its flag alone`);
    assert(G.SECT_STATES.length === 13 && Object.keys(one).every((k) => G.SECT_STATES.includes(k)), 'A: the 13 states (turned: RV-A, CN-T; cores: P66-A)');
    assert(S(game({ gao_beaten: true })) === 'shamed', 'A: Gao beaten, not yet broken or spared: shamed');
    assert(S(game({ ending: 'lost', gao_broken: true })) === 'broken' && S(game({ ending: 'lost' })) === null, 'A: a lost tribute is not a state (it falls through)');
    assert(S(game({ a1_outcome: 'accord', ending: 'fought', gao_broken: true })) === 'accord', 'A: Act 1\'s ending first');
    assert(S(game({ ending: 'bluff', gao_spared: true, gao_humiliated: true })) === 'bluff', 'A: the tribute before Gao Feng');
    assert(S(game({ gao_broken: true, gao_spared: true, gao_humiliated: true, gao_won_fight: true })) === 'broken', 'A: broken before spared');
    assert(S(game({ gao_spared: true, gao_turned: true })) === 'turned' && S(game({ gao_spared: true, gao_warned: true })) === 'spared', 'A: turned on night 5 is its own state; warned stays spared');
    assert(S(game({ gao_broken: true, gao_turned: true })) === 'broken', 'A: broken before turned');
    assert(S(game({ gao_humiliated: true, gao_won_fight: true })) === 'shamed', 'A: shamed before his win');
    assert(S(game({ a1_outcome: 'nonsense', ending: 'x', gao_broken: 0 })) === null, 'A: junk values ignored');
    const g = game({ ending: 'paid' }); const before = JSON.stringify(g); S(g);
    assert(JSON.stringify(g) === before, 'A: pure (nothing written to the save)');
}

console.log('B where the flags come from');
{
    for (const [f, v] of [['a1_outcome', 'revelation'], ['a1_outcome', 'accord'], ['a1_outcome', 'victory'], ['a1_outcome', 'taken'], ['ending', 'fought'], ['ending', 'bluff'], ['ending', 'paid']])
        assert(new RegExp(`flags\\.${f} = '${v}'`).test(STORY), `B: a story line sets ${f} = ${v}`);
    for (const f of ['gao_broken', 'gao_spared', 'gao_turned', 'gao_humiliated', 'gao_beaten', 'gao_won_fight']) assert(new RegExp(`flags\\.${f} = true`).test(STORY), `B: a story line sets ${f}`);
    for (const f of ['a1_outcome', 'ending', 'gao_broken', 'gao_spared', 'gao_turned', 'gao_humiliated', 'gao_beaten', 'gao_won_fight']) assert(!KEEP_FLAGS.includes(f), `B: a rewind does not keep ${f} (the row starts over with the Coil)`);
}

console.log('C the texts');
{
    const words = (t) => t.trim().split(/\s+/).length;
    for (const k of G.SECT_STATES) {
        const t = SECT_TEXT.row[k];
        assert(typeof t === 'string' && t.length > 0 && words(t) <= 6 && /^[a-z]/.test(t) && !/[.!]$/.test(t), `C: ${k}: words, at most six, lower case first, no full stop ("${t}")`);
    }
    assert(Object.keys(SECT_TEXT.row).length === G.SECT_STATES.length, 'C: no stray words');
    const t = SECT_TEXT.beatHuman; assert(words(t) <= 6 && /^[a-z]/.test(t) && !/[.!]$/.test(t), 'C: the human-form line, the same rules');
    const g = game({ gao_won_fight: true });
    assert(sectWords(g, 'beat') === SECT_TEXT.row.beat, 'C: the cat\'s line in her cat form');
    g.yuki.realm = 2; g.yuki.form = 'tiger'; assert(sectWords(g, 'beat') === SECT_TEXT.row.beat, 'C: the cat\'s line in her great form (the scene says "white cat" too)');
    g.yuki.realm = 7; g.yuki.form = 'human'; assert(sectWords(g, 'beat') === SECT_TEXT.beatHuman, 'C: the woman\'s line in her human form');
    assert(sectWords(g, 'accord') === SECT_TEXT.row.accord && sectWords(g, null) === '' && sectWords(g, 'nope') === '', 'C: the other states by any form; none: nothing');
    assert(SECT_TEXT.label === 'Crimson Lotus', 'C: the row\'s label');
    const e = FAQ.find((x) => x[0] === 'The Crimson Lotus');
    assert(!!e && e[2] === 'sect' && e[1]() === SECT_TEXT.faq && /James tab/.test(SECT_TEXT.faq) && /starts over with the Coil/.test(SECT_TEXT.faq) && !/\d/.test(SECT_TEXT.faq.replace(/Act 1/g, '')), 'C: the FAQ entry (Fable\'s, with CF1), no numbers');
    const qs = FAQ.map((x) => x[0]); assert(qs.indexOf('The Crimson Lotus') === qs.indexOf('People, friendship and affection') + 1, 'C: right after People');
    assert(FAQ_TEST.sect(game()) === false && FAQ_TEST.sect(game({ gao_spared: true })) === true, 'C: its gate is the row');
    assert(typeof FAQ_YUKI['The Crimson Lotus'] === 'string' && FAQ_YUKI['The Crimson Lotus'].length > 0, 'C: Yuki\'s aside');
    assert(NOTES.some(([v, t]) => v === '0.11.297' && /Crimson Lotus/.test(t)), 'C: What\'s new');
}

console.log('D the UI');
{
    const m = read('js/main.js');
    assert(/const sect = sectState\(g\);/.test(m) && /sectWords\(g, sect\)/.test(m) && /esc\(sectWords\(g, sect\)\)/.test(m), 'D: the row reads the state and escapes its words');
    assert(/\$\{rel \|\| sectRow \? `<h2>People<\/h2>\$\{rel\}\$\{sectRow\}` : ''\}/.test(m), 'D: after the people and the Village, under People, shown alone too');
    assert(/const sectRow = sect && sectWords\(g, sect\) \?/.test(m), 'D: no state, no row');
    assert((m.match(/\$\{sectRow\}/g) || []).length === 1, 'D: the row drawn once (RV-A, TG7)');
    assert(/<div class="row sect"><span>\$\{esc\(SECT_TEXT\.label\)\}<\/span><span class="sub">\$\{esc\(sectWords\(g, sect\)\)\}<\/span><\/div>/.test(m), 'D: the words on their own full-width line under the label (RV-A, M1-s)');
    assert(/^\.row \.sub \{ grid-column: 1 \/ -1;/m.test(read('css/style.css')), 'D: .row .sub spans the row');
    assert(/'js\/story\/sect_texts\.js'/.test(read('sw.js')), 'D: the texts are cached offline');
}

console.log('E the perk shapes');
{
    const shape = (f) => G.INSIGHT_KIND[f] || (f === 'stances' ? 'stance' : null);
    const n = {};
    for (const x of INSIGHTS) {
        const k = shape(x.f); n[k] = (n[k] || 0) + 1;
        assert([...G.INSIGHT_KINDS, 'stance'].includes(k), `E: ${x.name} has a shape (${k})`);
        assert(new RegExp(`flags(\\.${x.f}|\\[['"]${x.f}['"]\\]) = `).test(NOCOMMENT), `E: a story line sets ${x.name} (${x.f}), comments stripped`);
    }
    assert(Object.keys(G.INSIGHT_KIND).every((f) => INSIGHTS.some((x) => x.f === f)), 'E: every shaped flag is an Insight');
    assert(INSIGHTS.length === 18 && n.blow === 6 && n.sit === 6 && n.fed === 3 && n.xp === 2 && n.stance === 1, `E: 18 Insights, 6 / 6 / 3 / 2 / 1 (${JSON.stringify(n)})`);
    const d = read('project/design.md');
    assert(/\*\*Perk shapes and the perk rule \(v0\.11\.297/.test(d) && /a perk comes only when the story pays for it/.test(d) && /18 of 18: a foe's blow 6, a sit 6, Fed's drain 3, skill XP 2, a stance 1/.test(d), 'E: the rule and the shapes in design.md');
    assert(/\*\*Faction rows as built \(v0\.11\.297/.test(d), 'E: the faction row in design.md');
}

console.log('F the real paths, the pins (RV-A)');
{
    const pickText = (s, re) => s.choices.findIndex((c) => re.test(String(c.label ?? c.text)));
    const at = (id, flags = {}) => { const g = game(flags); g.scene = id; if (SCENES[id].enter) SCENES[id].enter(g); return g; };
    // Gao Feng's slope
    let g = at('gao_won'); assert(S(g) === 'shamed', 'F: gao_won entered: shamed until the choice');
    choose(g, SCENES, pickText(SCENES.gao_won, /^Let him crawl home/)); assert(S(g) === 'spared' && !g.flags.gao_broken, 'F: "Let him crawl home" (the real choice): spared, not broken');
    g = at('gao_won'); choose(g, SCENES, pickText(SCENES.gao_won, /^Break him/)); assert(S(g) === 'broken' && !g.flags.gao_spared, 'F: "Break him" (the real choice): broken, not spared');
    g = at('gao_lost'); assert(S(g) === 'beat', 'F: gao_lost entered: his win');
    g = at('gao_talked'); assert(S(g) === 'shamed', 'F: gao_talked entered: shamed');
    // night 5, Gao spared
    const night = SCENES.village_night.choices; const home = night.find((c) => /Go home, Gao/.test(String(c.text)));
    g = game({ gao_spared: true }); home.do(g); assert(S(g) === 'turned', 'F: night 5 "Go home, Gao" (its success): turned');
    g = game({ gao_spared: true }); home.failDo(g); assert(S(g) === 'spared' && g.flags.gao_warned, 'F: night 5 "Go home, Gao" (its failure): warned, spared');
    const ear = night.find((c) => /an inch from his ear/.test(String(c.text))); g = game({ gao_spared: true }); (ear.do || (() => []))(g); assert(S(g) === 'spared', 'F: night 5 the needle by his ear: spared');
    // the tribute
    const cw = SCENES.collectors_won;
    for (const [re, want] of [[/^Step back\. Send him home/, 'fought'], [/^Bluff/, 'bluff'], [/^Pay anyway/, 'paid']]) {
        g = at('collectors_won', { gao_broken: true }); const i = pickText(cw, re); const c = cw.choices[i];
        if (c.do) c.do(g); const to = typeof c.to === 'function' ? c.to(g) : c.to; if (to && SCENES[to]?.enter) { g.scene = to; SCENES[to].enter(g); }
        assert(S(g) === want, `F: the tribute's "${String(c.text ?? c.label).slice(0, 18)}…" (the real choice): ${want} (${S(g)})`);
    }
    // Act 1's endings, entered
    for (const [id, want] of [['rt_truth_won', 'revelation'], ['rt_accord', 'accord'], ['rt_duel_won', 'victory'], ['rt_taken', 'taken']]) { g = at(id, { ending: 'bluff' }); assert(S(g) === want, `F: ${id} entered: ${want}`); }
    // the rewinds
    g = game({ gao_spared: true, gao_turned: true, ending: 'bluff' }); G.startActCoil(g, 1);
    g.flags.a1_outcome = 'victory'; assert(S(g) === 'victory', 'F: Act 1 won by the duel: victory');
    endCoil(g, 'clear'); rewind(g, { to: 'act' }); assert(S(g) === 'bluff' && !g.flags.a1_outcome, 'F: an Act 1 rewind: the tribute\'s words again, no Act 1 ending');
    g.flags.a1_outcome = 'taken'; endCoil(g, 'shen'); rewind(g, { to: 'game' }); assert(S(g) === null, 'F: a whole-game rewind: no row');
    // Fable's words pinned (D1 + D3)
    const W = { revelation: 'in a grove the Elder guards', accord: 'the Outer Court\'s quiet arrangement', victory: 'at war; the Sect Master comes', taken: 'an honoured guest who cannot leave', fought: 'a mortal who cannot have won', bluff: 'a hidden Senior, per the report', paid: 'paid in full, with heavenly material', cores: 'paid, in the Sect\'s own cores', broken: 'one cultivator short; the cousin remembers', turned: 'owed a life; Gao said so', spared: 'a grudge Gao Feng carried home', shamed: 'an insolent mortal on a slope', beat: 'beaten; the cat is another matter' };
    assert(G.SECT_STATES.every((k) => SECT_TEXT.row[k] === W[k]) && SECT_TEXT.beatHuman === 'beaten; the woman is another matter', 'F: the 14 lines as picked (D1, D3; P66-A)');
    assert(FAQ_YUKI['The Crimson Lotus'] === 'They form a new opinion of him every Coil. It is wrong at the same speed each time.', 'F: Yuki\'s whole aside');
    assert(/only the tribute's outcome carries into Act 1/.test(SECT_TEXT.faq) && /after the people/.test(SECT_TEXT.faq), 'F: the FAQ\'s claims (pinned; walked by the rewinds above)');
    assert(/<b>Village<\/b>, after the people,/.test(FAQ.find((x) => x[0] === 'People, friendship and affection')[1](game())), 'F: the People entry: the Village after the people (RV-A, L1)');
    // a stored form she can't hold
    g = game({ gao_won_fight: true }); g.yuki.realm = 1; g.yuki.form = 'human'; assert(sectWords(g, 'beat') === SECT_TEXT.row.beat, 'F: a stored human form at a realm that can\'t hold it: the cat\'s line');
    // the gate for every state, with no Gao flag where it can be
    const only = { revelation: { a1_outcome: 'revelation' }, accord: { a1_outcome: 'accord' }, victory: { a1_outcome: 'victory' }, taken: { a1_outcome: 'taken' }, fought: { ending: 'fought' }, bluff: { ending: 'bluff' }, paid: { ending: 'paid' }, cores: { ending: 'cores' } };
    for (const k of G.SECT_STATES) { const h = game(only[k] || { broken: { gao_broken: true }, turned: { gao_spared: true, gao_turned: true }, spared: { gao_spared: true }, shamed: { gao_humiliated: true }, beat: { gao_won_fight: true } }[k]); assert(FAQ_TEST.sect(h) === !!S(h) && FAQ_TEST.sect(h), `F: the FAQ entry opens with ${k}`); }
    assert(FAQ_TEST.sect(game({ ending: 'lost' })) === false, 'F: not on a lost tribute alone');
    // the text lint's pool
    const tl = read('tools/textlint.mjs');
    assert(/POOLS\.sect = \[\.\.\.Object\.values\(SX\.SECT_TEXT\.row\), SX\.SECT_TEXT\.beatHuman, SX\.SECT_TEXT\.faq\.replace\(\/<\[\^>\]\+>\/g, ''\), FY\.FAQ_YUKI\['The Crimson Lotus'\]\]/.test(tl), 'F: the lines, the FAQ entry and the aside in the text lint\'s pools (RV-A, TG8)');
}

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
