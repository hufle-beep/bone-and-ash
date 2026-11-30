/**
 * v0.11.299 (owner pick P67-A, 2026-11-30: WB + RM; G6, the knowledge pages): two folded sections at the top of the Archive.
 *  - **What James knows** (WB, research #104): one entry per optional place or person (41; 51 with the Long Forest's, v0.11.300, P68-A LF-a), by part. An entry shows once its hub
 *    (a scene that offers it) has been read in any Coil: its name, "?" and the heard line; once the place itself has been read, the
 *    known line instead. Fable's words (js/story/knows_texts.js).
 *  - **The roads taken** (RM, research #116): the act's forks (11, from scenes), each shown once its scene has been read; a branch
 *    read in any Coil named with the Coil it was first read, the rest "?" (no names, no jumping). Claude's UI words.
 * Both read `g.seen` only (every scene read, with the Coil it was first read in; kept by every rewind since v0.11.35): no save
 * field, no balance effect. Display only.
 */
import { KNOWS_TEXT } from '../story/knows_texts.js';

/** The parts, in the story's order (the page's group headings). */
export const KNOW_PARTS = [
    { k: 'prologue', name: 'Ashfall and the wilds' }, { k: 'fallout', name: 'The Fallout' }, { k: 'blackroot', name: 'The Blackroot' },
    { k: 'heart', name: 'The Heart' }, { k: 'return', name: 'The Return' },
    { k: 'forest', name: 'The Long Forest' }, // v0.11.300 (owner pick P68-A, LF-a; the P67 review's note): the Long Forest's part
];
/** The entries: the place's scene, the part, the hubs that offer it (any one read shows the entry). */
export const KNOWS = [
    { s: 'elder', p: 'prologue', at: ['village', 'ashfall'] }, { s: 'heal', p: 'prologue', at: ['village', 'ashfall'] },
    { s: 'village_hunt', p: 'prologue', at: ['village', 'ashfall'] }, { s: 'herb_slopes', p: 'prologue', at: ['ashfall'] },
    { s: 'clinic', p: 'prologue', at: ['ashfall'] }, { s: 'workshop', p: 'prologue', at: ['ashfall'] },
    { s: 'drill', p: 'prologue', at: ['ashfall'] }, { s: 'wen_lesson', p: 'prologue', at: ['ashfall'] },
    { s: 'far_hunt', p: 'prologue', at: ['ashfall'] }, { s: 'scout', p: 'prologue', at: ['ashfall'] },
    { s: 'mei_walk', p: 'prologue', at: ['ashfall'] }, { s: 'supper_roof', p: 'prologue', at: ['supper'] },
    { s: 'bone_field', p: 'prologue', at: ['wild_explore'] }, { s: 'mire', p: 'prologue', at: ['wild_explore'] },
    { s: 'hollow', p: 'prologue', at: ['wild_explore'] },
    { s: 'fo_palisade', p: 'fallout', at: ['fo_ashfall'] }, { s: 'fo_council', p: 'fallout', at: ['fo_ashfall'] },
    { s: 'fo_drill', p: 'fallout', at: ['fo_ashfall'] }, { s: 'fo_clinic', p: 'fallout', at: ['fo_ashfall'] },
    { s: 'fo_workshop', p: 'fallout', at: ['fo_ashfall'] }, { s: 'fo_mei', p: 'fallout', at: ['fo_ashfall'] },
    { s: 'fo_mother', p: 'fallout', at: ['fo_ashfall'] }, { s: 'fo_spy', p: 'fallout', at: ['fo_ashfall'] },
    { s: 'rr_scout', p: 'blackroot', at: ['rr_hub'] }, { s: 'rr_roots', p: 'blackroot', at: ['rr_hub'] },
    { s: 'dw_scout', p: 'blackroot', at: ['dw_hub'] }, { s: 'dw_hollow', p: 'blackroot', at: ['dw_hub'] },
    { s: 'hot_spring', p: 'blackroot', at: ['dw_hub'] }, { s: 'ah_scout', p: 'blackroot', at: ['ah_hub'] },
    { s: 'ring_chambers', p: 'heart', at: ['heart_hub'] }, { s: 'heart_spring', p: 'heart', at: ['heart_hub'] },
    { s: 'sect_cut', p: 'heart', at: ['heart_hub'] }, { s: 'heart_roots', p: 'heart', at: ['heart_hub'] },
    { s: 'ship_wreck', p: 'heart', at: ['heart_hub', 'roots_dark', 'roots_won'] }, { s: 'ship_log', p: 'heart', at: ['ship_bridge'] },
    { s: 'rt_wen', p: 'return', at: ['rt_arrive'] }, { s: 'rt_mother', p: 'return', at: ['rt_arrive'] },
    { s: 'rt_grove', p: 'return', at: ['rt_ashfall'] }, { s: 'rt_selene', p: 'return', at: ['rt_camp'] },
    { s: 'rt_hunters', p: 'return', at: ['rt_ashfall'] }, { s: 'rt_council', p: 'return', at: ['rt_ashfall'] },
    // v0.11.300 (owner pick P68-A, LF-a): the Long Forest (from Coil 2), all offered on its camp's screen (the deep zones as Go deep's door cards, lf_trials a door menu)
    { s: 'lf_falls', p: 'forest', at: ['lf_hub'] }, { s: 'lf_seclusion', p: 'forest', at: ['lf_hub'] },
    { s: 'lf_tree_view', p: 'forest', at: ['lf_hub'] }, { s: 'lf_bathe', p: 'forest', at: ['lf_hub'] },
    { s: 'lf_white_stag', p: 'forest', at: ['lf_white_stag'] } /* RV-A (M2): offered from day 3, once: listed only once seen */, { s: 'lf_wanderers', p: 'forest', at: ['lf_hub'] },
    { s: 'lf_bone_depths', p: 'forest', at: ['lf_hub', 'lf_trials'] }, { s: 'lf_black_mire', p: 'forest', at: ['lf_hub', 'lf_trials'] },
    { s: 'lf_thunder_ridge', p: 'forest', at: ['lf_hub', 'lf_trials'] }, { s: 'lf_old_roots', p: 'forest', at: ['lf_hub', 'lf_trials'] },
];
/** The forks (RF-s): the scene that is the fork, and its branches (each a scene that only that branch reads; 'old': no way in any
 *  more, shown only once read). Claude's words. Stages, not alternatives (one Coil can read both; the note says so): the bluff called
 *  then lost, the parley refused then the duel, the duel lost then taken, the guardian lost then the long way. */
export const ROUTES = [
    { k: 'gao', name: 'The scream at dawn', at: 'dawn', b: [['gao_talked', 'Gao Feng talked down'], ['gao_fled', 'Gao Feng sent off with a needle'], ['gao_lost', 'beaten by Gao Feng'], ['gao_dead', 'Gao Feng broken'], ['gao_spared', 'Gao Feng spared'], ['ridge_alone', 'left to it']] }, // RV-A (the P67 review's L3): the fork's name meets nobody
    { k: 'eve', name: 'The night before the tribute', at: 'evening', b: [['romance', 'with Mei Lin'], ['tribute_dawn_talk', 'talking until dawn'], ['tribute_dawn_sleep', 'asleep by the stove']] },
    { k: 'tribute', name: 'The tribute', at: 'tribute', b: [['collectors_sent', 'fought, and sent them home'], ['tribute_paid', 'fought, and paid in bone'], ['tribute_cores', 'fought, and paid in cores'], ['bluff_win', 'fought, and bluffed'], ['bluff_fail', 'bluffed, and called', 'old'], ['collectors_lost', 'lost']] }, // RV-A (M2): the bluff only after the won fight since v0.11.251; `bluff_fail` only for a save that read it
    { k: 'answer', name: 'The Sect\'s answer', at: 'fo_start', b: [['fo_letter', 'a letter'], ['fo_envoy', 'an envoy'], ['fo_lu_han', 'Lu Han, alone']] },
    { k: 'ya', name: 'Ya in the lane', at: 'ya_challenge', b: [['ya_won', 'fought, and won'], ['ya_lost', 'fought, and lost']] }, // RV-A (H2): both fights lead on to `ya_talk`, so it can't mark the talk
    { k: 'farewell', name: 'The last night in Ashfall', at: 'fo_last_night', b: [['fo_mei_night', 'with Mei Lin'], ['fo_ya_night', 'with Ya'], ['yk_night_fo', 'with Yuki']] },
    { k: 'fire', name: 'Nights in the Blackroot', at: 'bl_fireside', b: [['ya_romance', 'with Ya'], ['mei_bond', 'Mei Lin, alone'], ['mei_raft', 'the far end of the raft'], ['friends_watch', 'the watch, all of us']] }, // RV-A (M1): the first two also come from the day's walks (talk_ya, talk_mei)
    { k: 'guardian', name: 'The guardian', at: 'guardian_approach', b: [['guardian_calmed', 'sung to rest'], ['guardian_won', 'fought, and won'], ['guardian_lost', 'fought, and thrown out'], ['guardian_bypass', 'the long way round']] },
    { k: 'brawl', name: 'Bao\'s brawl', at: 'rt_brawl_start', b: [['rt_brawl_won', 'won'], ['rt_brawl_lost', 'lost']] },
    { k: 'night20', name: 'The night before Shen Qiu', at: 'rt_evening', b: [['rt_trio_night', 'the three of us'], ['rt_mei_night', 'with Mei Lin'], ['rt_ya_night', 'with Ya'], ['yk_night_solo', 'with Yuki alone'], ['yk_night_mei', 'with Yuki and Mei Lin'], ['yk_night_ya', 'with Yuki and Ya'], ['yk_night_all', 'all of us'], ['rt_quiet_night', 'asleep by the stove']] },
    { k: 'elder', name: 'Shen Qiu', at: 'rt_elder', b: [['rt_accord', 'an accord'], ['rt_parley_fail', 'a parley refused'], ['rt_truth_won', 'the truth, heard'], ['rt_duel_won', 'a duel, won'], ['rt_duel_lost', 'a duel, lost'], ['rt_taken', 'taken']] },
];
/** The page's words (UI; Claude's plain words). */
export const KNOWS_UI = {
    knows: (known, heard) => `What James knows (${known} known${heard ? `, ${heard} heard of` : ''})`,
    knowsNote: 'Places and people, from every Coil. "?" is somewhere he has heard of and not been.',
    roads: (n, of) => `The roads taken (${n} of ${of})`,
    roadsNote: 'The story\'s forks, from every Coil, with the Coil each road was first taken. "?" is a road not taken yet. A Coil can take more than one.', // RV-A (L1)
    coil: (c) => `Coil ${c}`,
    unknown: '?',
};

/** Read in any Coil (`g.seen`, story.js noteSeen): any value present. */
const read = (g, id) => !!g?.seen && typeof g.seen === 'object' && g.seen[id] != null;
/** The Coil it was first read in, or 0 when not known (RV-A, the P67 review's L4: game.js seenFill stores 0 for "read before the record"). */
const coilOf = (g, id) => { const c = read(g, id) ? g.seen[id] : 0; return Number.isInteger(c) && c > 0 ? c : 0; };

/** What James knows: the parts with at least one entry shown, each { k, name, rows: [{ s, name, known, line }] }, and the counts. */
export function knowsView(g) {
    const parts = KNOW_PARTS.map((p) => ({ ...p, rows: [] }));
    let known = 0, heard = 0;
    for (const e of KNOWS) {
        const t = KNOWS_TEXT[e.s];
        if (!t) continue;
        const isKnown = read(g, e.s);
        if (!isKnown && !e.at.some((h) => read(g, h))) continue;
        if (isKnown) known++; else heard++;
        parts.find((p) => p.k === e.p).rows.push({ s: e.s, name: t.n, known: isKnown, line: isKnown ? t.k : t.h });
    }
    return { parts: parts.filter((p) => p.rows.length), known, heard };
}
/** The roads taken: the forks reached, each { k, name, roads: [{ name, c } | { name: null }] } (c 0: the Coil not known), and the
 *  branches taken of those shown. A branch marked 'old' (no way in any more) shows only once read. */
export function routesView(g) {
    const forks = ROUTES.filter((f) => read(g, f.at) || f.b.some(([s]) => read(g, s))).map((f) => ({
        k: f.k, name: f.name,
        roads: f.b.filter(([s, , old]) => !old || read(g, s)).map(([s, name]) => (read(g, s) ? { name, c: coilOf(g, s) } : { name: null })),
    }));
    const taken = forks.reduce((a, f) => a + f.roads.filter((r) => r.name).length, 0);
    const of = forks.reduce((a, f) => a + f.roads.length, 0);
    return { forks, taken, of };
}
/** The two sections' HTML (pure; `esc` the page's, `open` the set of sections drawn open). */
export function knowsHtml(g, esc, open = new Set()) {
    const w = knowsView(g), r = routesView(g), U = KNOWS_UI;
    let h = '';
    if (w.parts.length) {
        h += `<details class="arch-fold" data-arch="knows"${open.has('knows') ? ' open' : ''}><summary><h2>${esc(U.knows(w.known, w.heard))}</h2></summary><p class="note">${esc(U.knowsNote)}</p>`;
        h += w.parts.map((p) => `<h3>${esc(p.name)}</h3>${p.rows.map((x) => `<div class="row knows${x.known ? '' : ' dim'}"><span>${esc(x.name)}</span><span>${x.known ? '' : esc(U.unknown)}</span><span class="sub">${esc(x.line)}</span></div>`).join('')}`).join('');
        h += '</details>';
    }
    if (r.forks.length) {
        h += `<details class="arch-fold" data-arch="roads"${open.has('roads') ? ' open' : ''}><summary><h2>${esc(U.roads(r.taken, r.of))}</h2></summary><p class="note">${esc(U.roadsNote)}</p>`;
        h += r.forks.map((f) => `<h3>${esc(f.name)}</h3>${f.roads.map((x) => `<div class="row${x.name ? '' : ' dim'}"><span>${esc(x.name ? x.name.charAt(0).toUpperCase() + x.name.slice(1) : U.unknown)}</span><span>${x.name && x.c ? esc(U.coil(x.c)) : ''}</span></div>`).join('')}`).join('');
        h += '</details>';
    }
    return h;
}
