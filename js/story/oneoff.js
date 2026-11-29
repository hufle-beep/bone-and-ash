/**
 * v0.11.33 (owner 13:34–13:40, picks B + F1 + T1 + S1): the task screens' one-off work. Incremental Mode only; Story Mode
 * and the Long Forest keep their rules.
 * - ONCE_MENUS: every work choice in these menus once per Coil (world flag `oo:<menu>#<i>`; a rewind resets the world, so
 *   it comes back on the next Coil). The menu's daily gate stays (B: at most one per menu per day; gone for Act 1's menus in
 *   v0.11.156, DM1, and the prologue Ashfall's in v0.11.157, NX1 PA: their day marks only hold "Call it a day", DAY_DONE). Only a success
 *   counts: a failed (or a partial, empty-handed) try can be made again (owner 14:05).
 * - ONCE_STAGES: progressive door scenes (Wen's lessons, the herb slopes): that many visits per Coil (`oo:<scene>`), daily stays.
 * - Repeatable as before: hunts, self-training, foraging (F1), Cultivate, Meditate, rest, eating; talks one each per day (T1).
 * - S1: "Call it a day" on the hubs with a set evening, from the night's end (`NIGHT_TO`: 05:00 since v0.11.263, 04:00 before), once nothing but repeatable work is open there
 *   (`oneOffLeft`): the clock to the evening hour at once, as rest; the evening exit then shows as usual.
 */
import { advance, clockParts, NIGHT_TO } from '../core/game.js';
import { daily } from './common.js';
import { TASK_HUBS } from './task_hubs.js';
import { setOnChoose } from '../core/story.js';

export const ONCE_MENUS = new Set(['clinic', 'workshop', 'drill', 'fo_palisade', 'fo_council', 'fo_drill', 'fo_clinic', 'rr_scout']);
export const ONCE_STAGES = { wen_lesson: 2, herb_slopes: 2 };
/** Doors that stay repeatable (hunts, talks, training, the spring): they never hold "Call it a day" back. */
const REPEAT_DOORS = new Set(['far_hunt', 'rr_hunt', 'dw_hunt', 'ah_hunt', 'talk_mei', 'talk_ya', 'fo_mei', 'fo_ya_time', 'heart_spring', 'yk_time', 'wen_time', 'mother_time']); // v0.11.137 (TR1, YB): Yuki's daily scene repeats like the talks; v0.11.139 (MW1, MS): Wen's and the mother's too // v0.11.67: bl_train is a menu now (REPEAT_MENUS)
/** Menus that stay repeatable (foraging, hunting, practice): they never hold "Call it a day" back. */
/** v0.11.295 (P63 review M2, RV-A): plain menus that hold "Call it a day" back only while a card in them is one-off work (not `repeat`). */
const REPEAT_ONLY = new Set(['fo_workshop']);
const REPEAT_MENUS = new Set(['wild_forage', 'wild_hunt', 'wild_train', 'rr_forage', 'dw_forage', 'ah_forage', 'bl_train']); // v0.11.67 (R1): the Blackroot's Practice, a menu since F1
/** v0.11.156 (owner pick DM1, OM): menus that stay open for practice once their one-off is done; then they never hold "Call it a day" back. */
const PRACTICE_MENUS = { rt_hunters: (g) => !!g.flags.a1_militia };
/** v0.11.156 (owner pick DM1, RV1 CD; Fable's review M3): the once-a-Coil menus opened to more than one card a day still count as done
 * for today's "Call it a day" after one card (their old day marks), so the button comes when it did before. */
const DAY_DONE = { fo_palisade: 'a1_palisade', fo_drill: 'a1_drill', fo_clinic: 'a1_clinic', rr_scout: 'rr_scout', clinic: 'clinic', workshop: 'workshop', drill: 'drill' }; // v0.11.157 (NX1, PA): the prologue Ashfall's three
/** The hubs with a set evening (the hour their evening exit shows). */
export const EVENING_HOUR = { wilds: 15, ashfall: 16, fo_ashfall: 16, rr_hub: 16, dw_hub: 16, ah_hub: 16, heart_hub: 16, rt_ashfall: 15 };

export const onceKey = (scene, i) => `oo:${scene}#${i}`;
const isWork = (c) => !!c && !c.repeat && (!!c.check || c.time != null); // v0.11.295 (P63 review M1, M2; RV-A): `repeat` (the salve's card, the hunters' trade): never once a Coil, never work left
/** Is this menu choice still open this Coil? (always in Story Mode) */
export const onceOpen = (g, scene, i) => !ONCE_MENUS.has(scene) || !g.flags[onceKey(scene, i)];
/** Visits left this Coil to a staged door scene. */
/** v0.11.247 (owner pick P17-A, HW): the herb slopes a third visit on the long calendar, in the village's week 3 only (a game that spent
 *  both in week 2 now reads week 3's text; a balance change of the pick: +1 visit a Coil, its choice's spirit grass and Mei Lin's gains). */
export const stageMax = (g, to) => (ONCE_STAGES[to] || 0) + (to === 'herb_slopes' && (g.flags.vday || 1) >= 3 ? 1 : 0);
export const stageOpen = (g, to) => !ONCE_STAGES[to] || (g.flags[`oo:${to}`] || 0) < stageMax(g, to);

/** Record a choice taken (story.js choose, tasks.js resolveWork): a once-menu's work choice, a visit to a staged scene. */
export function noteOnce(g, sceneId, index, c) {
    if (!c) return;
    if (ONCE_MENUS.has(sceneId) && isWork(c)) g.flags[onceKey(sceneId, index)] = true;
    const to = typeof c.to === 'string' ? c.to : null;
    if (to && ONCE_STAGES[to]) g.flags[`oo:${to}`] = (g.flags[`oo:${to}`] || 0) + 1;
}

const toHour = (g, h) => { const p = clockParts(g.minutes); const at = (p.day - 1) * 1440 + h * 60; return at > g.minutes ? advance(g, at - g.minutes, { resting: true }) : []; };
const hourOf = (g) => clockParts(g.minutes).hh;

const META = /meridians|yuki_form|col_warn|ns_warn|breakthrough|btTarget/;
/**
 * Anything still open on this hub that "Call it a day" would skip past: a once-menu work choice, a staged door, a one-time
 * door or place, another one-time menu (Ashfall's last-day militia), a checked chore (the palisade), or a story stop
 * leading on (the root galleries). Repeatable work, talks, chores without a check and the meta entries don't count.
 */
export function oneOffLeft(g, scenes, hubId) {
    const cfg = TASK_HUBS[hubId];
    const s = scenes[hubId];
    const shows = (c) => !c.show || c.show(g);
    const menus = { ...(cfg.menus || {}), ...(cfg.doorMenus || {}) };
    for (const c of s.choices) {
        if (/^Call it a day/.test(String(c.text)) || !shows(c)) continue;
        if (c.to === hubId) { if (c.check) return true; continue; } // a chore: only a checked one is one-off work
        if (typeof c.to !== 'string') { if (!META.test(String(c.to))) return true; continue; }
        if (META.test(c.to) || scenes[c.to]?.end) continue;
        if (DAY_DONE[c.to] && !daily(DAY_DONE[c.to])(g)) continue; // v0.11.156 (RV1, CD): one card from it today, as when the menu closed for the day
        if (ONCE_MENUS.has(c.to)) { if (scenes[c.to].choices.some((x, i) => isWork(x) && onceOpen(g, c.to, i) && shows(x))) return true; continue; }
        if ((cfg.doorMenus || {})[c.to]) { if (scenes[c.to].choices.some((x) => typeof x.to === 'string' && x.to !== hubId && shows(x))) return true; continue; }
        if (menus[c.to]) { if (!REPEAT_MENUS.has(c.to) && !(PRACTICE_MENUS[c.to] && PRACTICE_MENUS[c.to](g)) && !(REPEAT_ONLY.has(c.to) && !scenes[c.to].choices.some((x) => isWork(x) && shows(x)))) return true; continue; } // v0.11.295 (P63 review M2): a menu whose open cards all repeat (the Fallout's Workshop with only the salve) holds nothing back
        if (REPEAT_DOORS.has(c.to)) continue;
        return true; // a one-time door, or a story stop leading on
    }
    return false;
}

/** Install "Call it a day" on the hubs with a set evening (Incremental Mode only). */
export function installOnce(scenes) {
    setOnChoose(noteOnce);
    for (const s of Object.values(scenes)) for (const c of s.choices || []) {
        if (typeof c.to !== 'string' || !ONCE_STAGES[c.to] || c.stageWrapped) continue;
        const o = c.show;
        c.show = Object.assign((g) => stageOpen(g, c.to) && (!o || o(g)), o?.dailyKey ? { dailyKey: o.dailyKey } : {});
        c.stageWrapped = true;
    }
    for (const [hubId, h] of Object.entries(EVENING_HOUR)) {
        const s = scenes[hubId];
        if (!s) continue;
        const evening = s.choices.slice();
        // a choice hidden now that shows at the evening hour is the evening exit
        const exitAt = (g) => { const at = { ...g, minutes: (clockParts(g.minutes).day - 1) * 1440 + h * 60, wake: g.wake && { ...g.wake } }; /* its own wake: wakeState writes to it */ return evening.some((c) => c.show && !c.show(g) && c.show(at)); };
        s.choices.push({
            text: 'Call it a day. Nothing here needs you before evening.',
            show: (g) => hourOf(g) >= NIGHT_TO && hourOf(g) < h /* v0.11.263 (P31-A, K2): from the night's end, 05:00 (was 4) */ && !oneOffLeft(g, scenes, hubId) && exitAt(g),
            do: (g) => toHour(g, h),
            to: hubId,
        });
    }
}
