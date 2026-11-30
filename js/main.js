/** Bone and Ash — UI. Renders the story, combat, sheet, hammerspace, journal and saves. */
import { threadLanes, threadChoices, setThread, noteHand, THREAD_HOURS } from './core/threads.js'; // v0.11.286 (owner picks G4-A, TQ-A, WR-a, HP-n)
import { LONG_CAL } from './core/calendar.js'; // v0.11.203 (owner pick T1, TS1)
import { runWeek, planCards, planHere, planEnsure, planEndDay, planClear, STOP_TEXT, planNotes, storyTap, afterStory, planCount, planView, doorCards, planRanks, planPrio, doorNote, cardNote, noteCardTap, noteCardDone, noteReadTap, planEmptyShown, planDoorsShown, spacedClosed, withSpaced, planHub, campHub, planShown, planStep } from './core/week.js'; // v0.11.284 (P52-A): planHub, campHub (BP-d), planShown, planStep (KR-k); // v0.11.204 (owner pick W1: R3, P1); v0.11.206 (FC1, RV1): the forecast's texts, the shared tap steps
import { actionOpen, actionLabel, FORM_LINES, lineState, rankLabel, fragileKnife, knifeSwings } from './core/forms.js';
import { flipFill, coilMult, coilMultNext, wakeDay, fmtMult, clockParts, REL_HIDDEN, barLines, sectState } from './core/game.js'; // v0.11.137 (HV1): REL_HIDDEN; v0.11.297 (P65-A, FR-d): sectState
import { SECT_TEXT, sectWords } from './story/sect_texts.js'; // v0.11.297 (owner pick P65-A, FR-d; Fable's words): the Crimson Lotus row
import {
    newGame, ensureBars, jamesHpMax, jamesQiMax, yukiHpMax, yukiQiMax, skillCheck, checkValue, xpToNext, clockLabel, clockLabelG, realmName, yukiForm, yukiHeldNote,
    startCombat, combatStep, combatFlee, combatYield, salveHeal, STANCES, STANCE_IDS, STANCE_TEXT, stanceOpen, setStance, stanceAtk, stanceDef, stanceHit, waitLeft, songPays, sungKey, THREAT_TEXT, SONG_TEXT, SONG_COST, SONG_MAX, SAY_TEXT, SPAR_TEXT, postureNow, postureCount, unarmedMastery, fightAdapt, weaponMastery, COMBAT_ACTIONS, noDiceDc, airStrike, AIR_TEXT, FOE_TRAITS, foeTraits, TELL_TEXT, bigBlowNow, lungeNow, serialize, deserialize, peekSave, SaveError, BONESINGER_TIERS, itemCap, jamesDr, hpRegenPct, actionCost, actionDmg, guardBonus, FIELD_ROUNDS, fieldDamage, qiShield,
} from './core/game.js';
import { sceneView, choose, goTo, gives, choiceQi, threatOf } from './core/story.js'; // v0.11.109 (FQ1): choiceQi
import { carriesHere, weekHub, cardSpeed, NEW_LENGTH, WEEK_MULT, deadMenuHub, showPicked, isTaskHub, isQueueScreen, isTaskChoice, taskCards, taskLabel, taskOutcome, dryOutcome, outcomeOf, runTask, FAM, famLine, masteryView, masteryHtml, famNext, yukiLane, setYuki, nextStep, YUKI_LANE_TEXT, YUKI_HOURS } from './core/tasks.js';
import { SCENES, ITEMS } from './story/prologue.js';
import { TASK_HUBS } from './story/task_hubs.js';
import { landParts, landReply, noteSaid } from './core/replies.js'; // v0.11.68 (A1 + B2 + C1); v0.11.134 (LP2, QR; RQ1): landReply, noteSaid
import { againView, skipPlan, skipRun, noteRead, noFold, noteLines, META_BACK } from './story/again.js'; // v0.11.35 (P1-a); v0.11.133 (FP2): noteRead, noFold
import { coilActive, endCoil, targetsText, tabWhy, keptTabText, tlNote, histRows, TL_KINDS, TL_NAMES, WHY_SHORT } from './core/coil.js';
import { archiveView, ARCHIVE_TEXT, deadlineLine, memKeys, noteMemory, noteRecords, loreBoxes, loreHtml } from './core/archive.js'; // v0.11.287 (owner pick P55-A, AR-t); v0.11.289 (P57-A): DL, FT, MM-k, LH
import { knowsHtml } from './core/knows.js'; // v0.11.299 (owner pick P67-A, WB + RM): what James knows, the roads taken
import { markScreen, wordTipHtml, wordName, nextVisit } from './core/words.js'; // v0.11.300 (owner pick P68-A, TS-12 + MK-f + TL): footnote words
import { gearView, gearHtml, recipesHtml } from './core/gearview.js';
import { SALVE_HEAL } from './core/gear.js'; // v0.11.295 (P63 review L2): the salve's fight card // v0.11.291 (owner pick P59-A, UI): the Gear rows and the Archive's recipes
import { GEAR_NAME, GEAR_NOTE } from './story/crafting_texts.js'; // v0.11.291 (P59-A): the pieces' names and notes
import { CREDITS } from './core/credits.js'; // v0.11.285 (G3-A, CR-p)
import { medCards, runMed, isSitChoice, medActivity, useLine, LATE_TAG, canMeditate } from './core/meditate.js';
import { FAQ_KEY, FAQ_TAB, faqState, faqText, faqCheck, faqList, faqHasNew, faqSeen, faqMatch } from './core/faq.js'; // v0.11.83 (P1 + T1 + R1)
import { meridianRow } from './story/meridians.js';
import { APK_URL, UPDATE_KEY, CHECK_DELAY, UPDATE_TEXT, updPrefs, inApp, makeUpdater, goLabel, offerBrowser } from './core/update.js'; // v0.11.147 (UP1; RV1: makeUpdater; v0.11.187 U1: goLabel, offerBrowser)
import { secondTap, ASK_MIN_MS, mayAutosave, COPY_TEXT } from './core/app.js'; // v0.11.286 (G4-A, L5-a)
import { exportRoute, canSaveToFile, wantsServiceWorker, savedName, resultPlace, FILE_TEXT, tipBox, TIP_WIDE, saveParts, SAVE_PART_MAX, partName, PART_TEXT, WELCOME_KEY, welcomePrefs, welcomeDue, welcomeView, awayText, WELCOME_TEXT, fileStamp, ASK_TEXT, askStep, HOTKEYS, hotkeyOf } from './core/app.js'; // v0.11.148 (EX1; RX1: savedName, resultPlace); v0.11.283 (P51-A: SV-p, WB-y)
import { SEEN_KEY, NOTES, newsSince, versionLabel, statusPlace, takeoverNotice, recheckDue, READY_TEXT } from './core/news.js'; // v0.11.150 (BL1)
import { realmShockHpBonus } from './core/formulas.js';
import { EDITIONS, EDITION_KEY, getEdition, setEdition } from './core/edition.js'; // v0.11.182 (CB1, DF1: ES)
import { musicLine } from './story/music.js'; // v0.11.182 (CB1: ML, MR, AR)
import * as ART from './art/art.js';
const sceneArt = (key) => { ART.setArtState?.({ yukiForm: yukiForm(g) }); return ART.sceneArt(key); };

const AUTO = 'boneash.auto';
const SLOT = (n) => `boneash.slot${n}`;
const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch { /* ignore */ } },
};

let g = null;
let tab = 'story';
let menu = 'main'; // v0.11.10: the main menu ('main' | 'saves' | 'settings'), shown on every open; null = in the game
let hadSave = false; // an autosave existed when the game opened (else the menu says Begin)
let lastResult = null; // { lines, fail }: since v0.11.68 only warnings (a card that ends the Coil, an error)
// v0.11.68 (owner picks A1 + B2 + C1): the reply to the last choice or card shows under the scene text; its gains and the
// friendship / affection it moved go to Results (js/core/replies.js sorts the lines)
let lastReply = [];
// v0.11.134 (owner pick LP2, SV): the story screen shown last ({ id, text, g }), and that screen when the last action kept you on it
let shownScreen = null;
let sameVisit = null;
let combatLog = null;
const view = document.getElementById('view');

/** v0.11.227 (owner pick KA1, KT): the realm kept for won clears of Act 1, on the James tab (its words: coil.js keptTabText; RV1 TG3). */
const keptTabLine = (g) => `<p class="note"><b>Kept realm:</b> ${esc(keptTabText(g))}</p>`;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
const paras = (t) => String(t).split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).map((p) => (p === '*' ? '<p class="end-mark" aria-hidden="true">⁂</p>' : `<p>${md(p).replace(/\n/g, '<br>')}</p>`)).join('');
const pct = (a, b) => `${Math.max(0, Math.min(100, (a / b) * 100)).toFixed(1)}%`;
const n1 = (x) => (Math.round(x * 10) / 10).toString();
const val = (v) => (typeof v === 'function' ? v(g) : v);
const sceneTitle = (id) => val(SCENES[id]?.title) || id;
const dieHtml = (line) => md(line).replace(/🎲(\d)/g, '<span class="die" aria-label="rolled $1">$1</span>');

/* ---------------- save safety (v0.8.6) ---------------- */

// Rolling backups by play time, plus one taken before risky moves. Storage keys never change once released.
const BAK = { '5m': 5 * 60e3, '30m': 30 * 60e3, '2h': 120 * 60e3 };
const BAK_KEY = (k) => `boneash.bak.${k}`;
const BAK_META = 'boneash.bak.meta';
const BROKEN = 'boneash.broken';
const RISKY_SCENES = { tribute: 'the tribute', rt_elder: 'Shen Qiu', coil_end: 'the Coil' };
let recovery = null; // { raw, err } while the autosave can't be loaded
let lastTick = Date.now();
let storageWarned = false;
let prevScene = null;
let lastPress = 0;

/* ---------------- tasks (v0.9.0, preview) ---------------- */
// v0.11.34 (D1): Incremental Mode only; Story Mode's code stays in place unused (deleted later, D2) and 'boneash.tasks' is no longer read
// no dice anywhere (v0.9.3); Incremental Mode only since v0.11.34, Story Mode's code out in v0.11.41, the dice code in v0.11.45
// v0.11.64 (owner 02:04): no timer, no game speeds, no queue: every card resolves at once and moves the clock. The old
// per-phone keys 'boneash.speed' and 'boneash.testspeeds' are no longer read (never renamed or reused).
const PAUSE_DEATH_KEY = 'boneash.pausedeath'; // per phone: '0' = off; on by default (v0.10.0: pause before the forecast death; v0.11.64, B1: ask before a card that ends the Coil)
let askFatal = store.get(PAUSE_DEATH_KEY) !== '0';
// v0.11.283 (owner pick P51-A, WB-y): Welcome back after 6 hours away (app.js); the record kept on this phone, never in a save
const welcome = welcomePrefs(store.get(WELCOME_KEY));
let welcomeCard = null; // { away, view, g0 }: on screen until ✕ or the next tap that does something; RV (M3): only over the same game, unmoved (a new game, a load, a restore or a bite hides it)
const welcomeKeep = () => { welcome.seen = Date.now(); store.set(WELCOME_KEY, JSON.stringify(welcome)); };
/** WB-y: the game is on screen again: the card if it was away long enough (a new game has nothing to tell), then the time kept. */
function welcomeCheck(now = Date.now()) {
    if (welcomeDue(welcome, now) && g && !recovery) welcomeCard = { away: now - welcome.seen, view: welcomeView(g), g0: g };
    welcomeKeep();
}
let fatalArmed = { id: null, at: 0 }; // v0.11.64 (B1): the card tapped once that would end the Coil
// v0.11.10: checks are hidden on every card and in every result line (owner 2026-11-06: immersion); the James tab still shows the skills
const SHOW_CHECKS_KEY = 'boneash.showchecks'; // per phone: '1' = show them (Settings → Show checks)
let showChecks = store.get(SHOW_CHECKS_KEY) === '1';
setEdition(store.get(EDITION_KEY)); // v0.11.182 (DF1): the general edition unless this phone chose the named one
const TEXT_SIZE_KEY = 'boneash.textsize'; // per phone: 90–130 (%)
const TEXT_SIZES = [90, 100, 110, 120, 130];
let textSize = (() => { const v = Number(store.get(TEXT_SIZE_KEY)); return TEXT_SIZES.includes(v) ? v : 100; })();
const applyTextSize = () => { document.documentElement.style.fontSize = textSize === 100 ? '' : `${textSize}%`; };
applyTextSize();
const CHK_NUM = '-?\\d+(?:\\.\\d+)?';
const CHK = `(?:GU|Convergence Use|Fight|Qi Use) ${CHK_NUM} (?:\\/ DC ${CHK_NUM}|\\+ 🎲\\d(?: = ${CHK_NUM})? vs (?:DC )?${CHK_NUM}|\\+ d6 vs DC ${CHK_NUM})`;
const RX_DEFEND = new RegExp(`: you defend \\(${CHK}\\)`);
const RX_ACTION = new RegExp(`^(.+?): ${CHK} — `);
const RX_LINE = new RegExp(`^${CHK} (?:—|→) (.+)$`);
const RX_TAG = new RegExp(`${CHK}(?: (?:→|—) (?:passes|partly|fails|double|full|partial|fail))?`, 'g'); // v0.11.17: the task cards' bands too
/** A result or log line without its check (v0.11.10). '' = drop the line. */
function hideCheck(l) {
    if (showChecks || typeof l !== 'string') return l;
    let t = l.replace(RX_DEFEND, '').replace(RX_ACTION, '$1 — ');
    const m = RX_LINE.exec(t);
    if (m) return /double haul/.test(m[1]) ? 'A double haul.' : /^partly/.test(m[1]) ? 'Only partly.' : '';
    return t.replace(RX_TAG, '').trim();
}
const shownLines = (lines) => (showChecks ? lines : lines.map(hideCheck).filter((l) => l));
/** A card's tag without its check: what's left is time, Qi and effects. */
const hideTag = (t) => (showChecks || !t ? t : String(t).replace(RX_TAG, '').replace(/^\s*·\s*|\s*·\s*$/g, '').replace(/(\s*·\s*){2,}/g, ' · ').trim());
let lastWritten = null; // v0.11.8: the autosave text this tab last wrote or loaded (a closing tab never overwrites a newer save from another tab)
let threadPick = null; // v0.11.286 (G4-A, UI): the thread whose card list is open: { i, g, scene } (RV L5: only for that game and screen), null when none
let panel = 'cards'; // the phone's switch under the story: 'cards' | 'results' (wide screens show both)
let taskResults = []; // newest first: { title, sum, lines, fail } — the last 8 tasks (all of it is in the Journal too)
let unseen = 0;
const RESULTS_MAX = 8;
/** One line for a finished task: what happened, what it gave, what levelled up, what it cost. */
function summarize(lines) {
    const bits = [];
    const band = lines.map((l) => / — (a double haul|done|partly|failed)$/.exec(l)?.[1]).find(Boolean);
    if (band) bits.push(band);
    const items = [];
    for (const l of lines) {
        const keep = /(?:you keep|in total): (.+)\.$/.exec(l);
        if (keep) { items.length = 0; items.push(...keep[1].split(', ')); continue; }
        if (/^Yuki (comes|leaves)/.test(l)) continue; // her haul has its own bit below
        const slept = /^(?:Slept until|By the fire to) [^:]+:\d\d(?:, then asleep until \d\d:\d\d)?: (.+)\.$/.exec(l); // v0.11.151 (RV1, SM): the night's slept line, decimals and all
        if (slept) { items.push(...slept[1].split(', ')); continue; }
        for (const m of l.matchAll(/(?:^|[ .])(\+\d+ [A-Z][^.,]*?)(?=[.,]|$)/g)) if (!/XP|Qi Use|Fight/.test(m[1])) items.push(m[1]);
    }
    bits.push(...[...new Set(items)].slice(0, 3));
    // v0.11.118 (YK1 review, RS): also her "level with James's GU" line, which has a tail after the rank
    const ranks = new Map(); // v0.11.120 (LX1 review, SD): one bit a skill, its last rank (his own award and Yuki's share can both raise GU)
    for (const l of lines) { const up = /^(.+?) \+\d+(?: XP)? → (T\d+ L\d+)(?:, .*)?$/.exec(l); if (up) ranks.set(up[1].replace(' (bond)', ''), up[2]); }
    for (const [k, r] of ranks) bits.push(`${k} → ${r}`);
    let hp = 0;
    for (const l of lines) for (const m of l.matchAll(/−(\d+(?:\.\d+)?) HP/g)) hp += Number(m[1]);
    if (hp) bits.push(`−${Math.round(hp * 10) / 10} HP`);
    if (lines.some((l) => /^Yuki (comes|leaves)/.test(l))) { const y = lines.find((l) => /^Yuki (comes|leaves)/.test(l)); const got = /\+(\d+) /.exec(y); bits.push(got ? `Yuki +${got[1]}` : 'Yuki: nothing'); }
    if (lines.some((l) => /You fold up where you stand/.test(l))) bits.push('collapsed'); // both collapses (a task's and the story's)
    for (const l of lines) { const r = /^([^:]+): (friendship [+−][\d.]+)?(?:, )?(affection [+−][\d.]+)?$/.exec(l); if (r && (r[2] || r[3])) bits.push(`${r[1]} ${[r[2], r[3]].filter(Boolean).join(', ')}`); } // v0.11.68 (C1)
    return bits.join(' · ');
}
let resultSeq = 0;
const openResults = new Set(); // v0.11.11: Results entries the player opened stay open when the screen redraws
// v0.11.67 (owner pick D2): a screen's card groups fold. Story never folds; the hub's own group (Camp chores, Around
// Ashfall…) and Meditate start open; the work groups (a hub's menus: Forage, Hunt, Practice, Explore, Go deep…) start
// folded, their heading showing how many cards they hold. What the player opens or folds is kept on this phone, per group name.
const NONEXT_KEY = 'boneash.nonext'; // v0.11.72 (N1): '1' = the next-step line hidden for good on this phone
const GROUPS_KEY = 'boneash.groups';
const groupOpen = (() => { try { const o = JSON.parse(store.get(GROUPS_KEY) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch { return {}; } })();
const isGroupOpen = (name, dflt) => (typeof groupOpen[name] === 'boolean' ? groupOpen[name] : dflt);
function setGroupOpen(name, open, dflt) {
    if (isGroupOpen(name, dflt) === open) return; // the toggle a redraw's own `open` fires changes nothing
    groupOpen[name] = open;
    store.set(GROUPS_KEY, JSON.stringify(groupOpen));
}
/** The menus' labels on this hub: the groups that start folded. */
const workGroups = (hubId) => { const cfg = TASK_HUBS[hubId]; return new Set(cfg ? [...Object.values(cfg.menus || {}), ...Object.values(cfg.doorMenus || {})].map((m) => m.label) : []); };
const groupHtml = (name, cards, dflt, note = '') => `<details class="grp" data-grp="${esc(name)}" data-dflt="${dflt ? 1 : 0}"${isGroupOpen(name, dflt) ? ' open' : ''}><summary><h2>${esc(name)}${note ? ` · ${esc(note)}` : ''} <span class="count">· ${cards.length}</span></h2></summary><div class="cards">${cards.join('')}</div></details>`;
function addResult(title, lines, fail, { sumLines = lines, quiet = false } = {}) {
    const sum = summarize(sumLines); // v0.11.68 (the Opus review): the summary reads all the action's lines (Yuki's haul, a collapse)
    taskResults.unshift({ id: ++resultSeq, title, sum, lines, fail });
    if (!quiet) announce(`${title}${sum ? `: ${sum}` : ''}`);
    taskResults.length = Math.min(taskResults.length, RESULTS_MAX);
    if (panel !== 'results') unseen += 1;
}
const relSnap = () => ({ rel: JSON.parse(JSON.stringify(g?.rel || {})), coil: `${g?.coil?.n}|${g?.coil?.act}`, mem: g ? memKeys(g) : null, scene: g?.scene }); // v0.11.289 (P57-A, MM-k): what a memory is kept for, before the tap
/** v0.11.68: one action's lines: the reply under the scene text, the gains and relationship changes as a Results entry
 * (`always`: an entry even with no gains, as a task card always had). */
function land(title, lines, fail, snap0, { always = false, quiet = true } = {}) {
    noteLines(g, lines); // v0.11.214 (owner pick RD1, RU): what a tap shows is read (the plan stops before a line not read yet)
    welcomeCard = null; // WB-y: the card goes with the next tap that does something
    const p = landParts(lines, snap0.rel, g.rel, { coilChanged: snap0.coil !== `${g.coil?.n}|${g.coil?.act}` });
    sameVisit = shownScreen && shownScreen.g === g && shownScreen.id === g.scene ? shownScreen : null; // v0.11.134 (LP2, SV): the action kept you on the screen
    lastResult = null;
    const sum = summarize(p.sumLines);
    const entry = p.gains.length || always || /collapsed/.test(sum);
    // v0.11.134 (LP2, QR; RQ1): a reply part already shown this Coil is not shown again (its gains still go to Results); a fight's
    // end (`quiet: false`, M1) and an action with nothing else to show (M2) keep theirs; replyHtml records what it draws (L2)
    try { // v0.11.289 (P57-A): the feats and limits; a memory for a mark, ending or Insight this tap brought (the words as shown, before the repeat filter)
        noteRecords(g);
        // the review's L8: the screen's text read only when a key is new; L10: a skip walks several screens, so a first in its middle keeps the last screen (rare: a skip walks screens read before)
        if (snap0.mem && [...memKeys(g)].some((k) => !snap0.mem.has(k))) { const v = sceneView(g, SCENES); noteMemory(g, snap0.mem, { title: v.title, text: v.text, reply: p.reply, moved: g.scene !== snap0.scene, scene: g.scene }); }
    } catch { /* the records never stop a tap */ }
    p.reply = landReply(g, p.reply, { quiet, entry: !!entry });
    lastReply = p.reply;
    if (entry) addResult(title, p.gains, fail, { sumLines: p.sumLines, quiet: true });
    // one announcement: the reply, then what landed in Results (render() then skips the scene title, so the reply is heard)
    const say = `${p.reply.join(' ')}${entry ? ` ${title}${sum ? `: ${sum}` : ''}` : ''}`.trim();
    if (say) { announce(say); announcedScene = g.scene; }
}
const durLabel = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} m` : ''}` : `${m} m`);
const onTaskHub = () => g && !recovery && isTaskHub(g);
const onQueueScreen = () => g && !recovery && isQueueScreen(g, SCENES); // v0.11.14: task screens and the resting places

const pbar = (a, b, label) => `<div class="stroke" role="progressbar" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(Math.max(0, Math.min(100, (a / b) * 100)))}"><i style="width:${pct(a, b)}"></i></div>`;
/** v0.11.64 (A1): where a card ends: "→ 14:20", with the day when it isn't today; nothing in the Long Forest (it has no clock). */
const endAt = (m) => { if (g.flags?.lf_active) return ''; const same = clockParts(m).day === clockParts(g.minutes).day; return `→ ${same ? clockLabelG(g, m).replace(/^Day \d+, /, '') : clockLabelG(g, m)}`; };
/** v0.11.64 (B1): a card whose dry run ends the Coil asks for a second tap (Settings can turn this off). True = go ahead. */
function fatalOk(id, out) {
    if (!askFatal || !out?.death) return true;
    if (fatalArmed.id === id && Date.now() - fatalArmed.at < ASK_MIN_MS) return false; // L5-a: a double tap is one tap
    if (fatalArmed.id === id && secondTap(fatalArmed.at, Date.now(), 6000)) { fatalArmed = { id: null, at: 0 }; return true; }
    fatalArmed = { id, at: Date.now() };
    lastResult = { lines: [`James ${out.death === 'hunger' ? 'starves' : 'collapses'} on this (${clockLabelG(g, out.deathAt ?? out.end)}): the Coil would end there. Tap it again to do it anyway.`], fail: true };
    render();
    return false;
}
/** v0.11.64 (the Fable review): a card's dry run never stops the screen from drawing; a card it can't play shows no end. */
const safeOutcome = (f) => { try { return f(); } catch { return null; } };
/** v0.11.64: a task card, at once. */
/** v0.11.286 (owner picks G4-A, TQ-A, WR-a, HP-n): the awake threads, one row each, and the open one's card list. */
function threadsHtml() {
    if (threadPick && (threadPick.g !== g || threadPick.scene !== g.scene)) threadPick = null; // RV (L5): the picker only for this game and screen
    const lanes = threadLanes(g, SCENES);
    if (!lanes.length) return '';
    const hours = THREAD_HOURS.map((h) => `${String(h).padStart(2, '0')}:00`).join('–');
    const row = (l) => {
        const where = l.id && !l.here ? `on ${SCENES[l.hub]?.title || l.hub}: ` : '';
        const what = !l.id ? 'holds nothing' : l.why ? `${where}${l.why}` : `its run after ${durLabel(Math.max(1, l.len - l.p))} more of your time here (${hours})`;
        return `<div class="yuki-lane thread-lane"><div><b>Thread ${l.i + 1}:</b> ${l.id ? esc(l.label) : 'off'} <span class="note">${esc(what)}</span></div><button class="btn${threadPick?.i === l.i ? ' primary' : ''}" data-thread="${l.i}">${threadPick?.i === l.i ? 'Close' : 'Change'}</button></div>`;
    };
    let pick = '';
    if (threadPick && lanes[threadPick.i]) {
        const ch = threadChoices(g, SCENES, g.scene, threadPick.i);
        pick = `<div class="thread-pick">${ch.length ? ch.map((c) => `<button class="card" data-thpick="${threadPick.i}|${esc(c.id)}"${c.why ? ' disabled' : ''}>${esc(c.label)}${c.why ? `<span class="tag">${esc(c.why)}</span>` : ''}</button>`).join('') : '<p class="note">Nothing here a thread can hold: the daily Forage and Hunt cards and Smoke the catch.</p>'}<button class="card" data-thpick="${threadPick.i}|">Off</button></div>`;
    }
    return lanes.map(row).join('') + pick;
}
function doTask(id) {
    const out = safeOutcome(() => taskOutcome(g, SCENES, id));
    if (!fatalOk(id, out)) return;
    const label = taskLabel(g, SCENES, id);
    const rel0 = relSnap();
    const tap = noteCardTap(g, SCENES, id); // v0.11.213 (RV1, L3): a one-off door tapped by hand: its plan row back to 0
    const r = runTask(g, SCENES, id);
    noteReadTap(g, SCENES, id, r); // v0.11.214 (RD1, RB): the card the plan stopped for, tapped: it counts as the plan's step
    noteCardDone(g, tap, r); // v0.11.219 (KC1, RV1 LS): taken, its kept row back to 0
    land(label, r.lines, r.fail, rel0, { always: !r.stopped }); // v0.11.68: a door or collapse shows its reply in the scene it opens
    if (!r.skipped) noteHand(g, SCENES, id); // v0.11.286 (HP-n): tapped by hand, its result on the screen: a thread may hold it (RV L1: not a tap the day's routine left no time for)
    autosave(); render();
    if (r.stopped) window.scrollTo({ top: 0, behavior: smoothScroll() });
}

/* v0.11.204 (owner pick W1): the long calendar's week. R3: after a story choice, the quiet night's screens seen before are walked at
 * once (one Results entry); P1: a plan stopped by the evening's choice goes on by itself the next morning. */
function weekAfter() {
    if (!g || g.combat) return; // v0.11.260 (P28-A, OC2): every game on the long calendar (a load moves an old save first)
    const { fold: f, resume } = afterStory(g, SCENES); // v0.11.206 (FC1, RV1 TG1): the steps the forecast's dry run takes
    if (f.steps) addResult('A quiet night', f.lines.length ? f.lines : [`${f.steps} screen${f.steps > 1 ? 's' : ''} seen on an earlier night, walked at once.`], false, { quiet: true });
    if (resume) runPlan(); // RV1 (L1): also a plan whose week just ended, so "The week is over." shows
}
function runPlan() {
    drawnKey = ''; // v0.11.210 (RV1, M1): a run is a new page of the week: the cards column starts at the top
    const day = !!planHere(g)?.day; // P52-A (BP-d): a camp's plan by the day
    try { tlCount(); tlKind = 'cards'; } catch { /* the strip never stops a run */ } // RV (M2): the tap's own time first, then the plan's run as cards (also when it resumes after a story choice)
    const r = runWeek(g, SCENES);
    for (const d of r.days) addResult(`Day ${d.day}: ${day ? 'the day\'s plan' : 'the week\'s plan'}`, d.lines, false, { quiet: true });
    lastReply = [];
    lastResult = { lines: [r.stop === 'week' ? 'The week is over.' : day ? `The day's plan stops here: ${stopText(r.stop)}.${r.stop === 'evening' ? ' It goes on the next morning you spend here.' : r.stop === 'door' ? ' The plan goes on after it.' : r.stop === 'read' ? ' Tap it yourself, then run the day again.' : ''}` : `The week stops here: ${stopText(r.stop)}.${r.stop === 'evening' || r.stop === 'door' ? ' The plan goes on after it.' : r.stop === 'read' ? ' Tap it yourself, then run the week again.' : ''}`], fail: r.stop === 'hurt' || r.stop === 'hungry' };
    announce(lastResult.lines[0]);
}
/** v0.11.214 (owner pick RD1, RB): a stop's words; a card with text not read yet named by its label. */
function stopText(stop) {
    const id = planHere(g)?.read;
    const lab = stop === 'read' && id ? safeOutcome(() => plain(taskLabel(g, SCENES, id))) : '';
    return `${STOP_TEXT[stop] || stop}${lab ? ` (${lab})` : ''}`;
}
/** v0.11.211 (owner pick PR2 + PK1): a row's place, a drop-down of 1 to the rows' count by its label. */
const prioBox = (key, label, rk) => (rk?.rank?.[key] ? `<select class="prio" data-prio="${esc(key)}" aria-label="Place in the order: ${esc(plain(label))}">${Array.from({ length: rk.n }, (_, i) => `<option value="${i + 1}"${i + 1 === rk.rank[key] ? ' selected' : ''}>${i + 1}</option>`).join('')}</select>` : '');
const planRow = (key, label, n, note, rk = null, down = n > 0) => `<div class="prow"><span class="pl">${md(label)}${prioBox(key, label, rk)}${note ? `<span class="note">${esc(note)}</span>` : ''}</span><button class="btn step" data-plan="${esc(key)}" data-d="-1" aria-label="One fewer: ${esc(plain(label))}"${down ? '' : ' disabled'}>−</button><b class="pn">${n}</b><button class="btn step" data-plan="${esc(key)}" data-d="1" aria-label="One more: ${esc(plain(label))}">+</button></div>`;
/** P1: the week's plan on a stay hub (long calendar). */
function weekHtml() {
    const p = planHere(g), pv = planView(g) || p; // v0.11.219 (KC1): with no plan yet this week, the kept counts
    const items = pv?.items || {}, med = pv?.med || { sit: 0, mer: 0, qi: 0, pres: 0 };
    const fc = planNotes(g, SCENES); // v0.11.206 (FC1, RV1 TG7): E1, E2b, E3, E4, M1, from week.js (the dry run kept until the save changes)
    const rk = planRanks(g, SCENES), cardIds = planCards(g, SCENES).map((c) => c.id); // v0.11.211 (PR2 + PK1): the rows' places
    const carried = new Set(carriesHere(g, g.scene).map((cy) => cy.id)), cr = cardIds.filter((id) => (items[id] || 0) > 0 || carried.has(id)).map((id) => rk.rank[id]).filter(Boolean), lo = Math.min(...cr), hi = Math.max(...cr); // RV1 (L2): the planned cards (and the work carried) only
    const when = (key) => (!cr.length || rk.rank[key] > hi ? 'after the day\'s work' : rk.rank[key] < lo ? 'before the day\'s work' : ''); // the rows' notes follow the order
    const day = campHub(g), mult = day ? 1 : WEEK_MULT; // P52-A (BP-d): a camp's plan by the day, its cards at their own time
    // P52-A (KR-k): a card row's number is the amount kept; what is left this week (today at a camp) is its note where they differ
    const leftNote = (s) => (s.left === s.n ? '' : ` · ${s.left ? `${s.left} left` : 'none left'} ${day ? 'today' : 'this week'}`);
    const rows = planCards(g, SCENES).map((c) => { const sh = planShown(g, c.id); return planRow(c.id, c.label, sh.n, `${durLabel(Math.round((c.minutes * NEW_LENGTH) / cardSpeed(c.fam || 0)) * mult)} a card${cardNote(g, c.id) ? ` · ${cardNote(g, c.id)}` : ''}${leftNote(sh)}${fc.rows[c.id] || ''}`, rk, sh.n > 0 || sh.left > 0); }); // v0.11.221 (owner pick WB, CN): a spaced wilds card's "every 3rd day"
    rows.push(planRow('med:sit', 'Sits a day', med.sit || 0, fc.med.sit || '', rk), planRow('med:mer', 'Meridian sessions a day', med.mer || 0, fc.med.mer || '', rk), planRow('med:qi', 'Gather Qi a day', med.qi || 0, ['hours', fc.med.qi].filter(Boolean).join(' · '), rk));
    rows.push(planRow('med:pres', 'Smoke the catch, once a day', med.pres || 0, [[when('med:pres'), '15 m a piece'].filter(Boolean).join(', '), fc.med.pres].filter(Boolean).join(' · '), rk)); // v0.11.209 (owner pick TF1, K)
    // v0.11.210 (owner pick N1, DC-a): the hub's daily doors, once a day each (Yuki's starts at 1 on a new plan)
    // v0.11.213 (VQ1 + FQ1): every door of the hub; a repeating one every 3rd day (S3), a one-off once
    for (const d of doorCards(g, SCENES)) rows.push(planRow(`door:${d.scene}`, d.label, planCount(g, `door:${d.scene}`), [[doorNote(d), when(`door:${d.scene}`)].filter(Boolean).join(', '), fc.med[`door:${d.scene}`]].filter(Boolean).join(' · '), rk));
    rows.push(planRow('med:rest', 'Rest, hours a day', med.rest || 0, [when('med:rest'), fc.med.rest].filter(Boolean).join(' · '), rk)); // v0.11.213 (VQ1, RS)
    const eve = fc.eve ? `<p class="note fc">${esc(fc.eve)}</p>` : ''; // v0.11.250 (P20-A, WE)
    const total = fc.total ? `<p class="note fc">${esc(fc.total)}</p>` : '', outlook = fc.outlook ? `<p class="note fc">${esc(fc.outlook)}</p>` : '';
    const stop = p?.stop ? `<p class="note">${esc(p.stop === 'week' ? 'The week is over.' : `Stopped: ${stopText(p.stop)}.`)}</p>` : '';
    const empty = planEmptyShown(g, SCENES, pv) && !planDoorsShown(g, SCENES, pv); // v0.11.219 (RV1, LE): the rows on the screen only; v0.11.225 (LO2, PE): a door or talk row set runs too
    const btn = `<div class="pbtns"><button class="btn primary" data-week="run">${day ? (empty ? 'Rest to the evening' : 'Run the day') : `${empty ? 'Rest out the week' : 'Run the week'} · to Day ${planEndDay(g, p)}`}</button>${empty ? '' : '<button class="btn" data-week="clear">Clear</button>'}</div>`;
    if (day) return groupHtml('Plan the day', [`<p class="note">Cards, Meditate and talks by the day, kept here for good; each morning here starts from them. While it runs, meals and the day's sit run themselves; it stops for anything that needs you and at the evening, and goes on the next morning here. The box by each row is its place in the order, 1 first.</p>`, ...rows, total, outlook, stop, btn], true); // P52-A (BP-d)
    return groupHtml('Plan the week', [`<p class="note">Cards by the week, Meditate by the day. Meals and the day's sit run themselves; it stops for anything that needs you. The box by each row is its place in the order, 1 first, kept here for good.</p>`, ...rows, total, outlook, eve, stop, btn], true);
}

/* ---------------- task mode: every screen as cards (v0.9.5) ---------------- */

/** Game minutes a story choice will take (a dry run on a copy; no dice, so it is exact). 0 = it happens at once (a fight starts, a screen opens). */
function storyMinutes(idx) { return storyOutcome(idx)?.minutes || 0; }
/** v0.11.64 (A1, B1 for story choices, the Fable review): a story choice played on a copy: its time, where it ends, whether it ends the Coil. */
function storyOutcome(idx) {
    if (idx >= 1000) return null;
    try { const c = JSON.parse(JSON.stringify(g)); const m0 = c.minutes; choose(c, SCENES, idx); return outcomeOf(c, m0); } catch { return null; }
}
/** Take a story choice (at once; the clock moves by its time). */
function playChoice(idx) {
    try {
        const ch = SCENES[g.scene]?.choices?.[idx];
        const label = ch ? String(val(ch.text)) : 'End it in one move.';
        if (!fatalOk(`${g.scene}#${idx}`, storyOutcome(idx))) return; // v0.11.64 (B1)
        if (ch && /^Stay lost/.test(label)) backupBefore('the Long Forest');
        const rel0 = relSnap();
        const r = storyTap(g, SCENES, idx); // v0.11.206 (FC1, E4; RV1 TG8): the evening's choice noted, then taken (week.js)
        land(label, r.lines, r.roll ? !r.roll.success : false, rel0); // v0.11.68
        if (r.combat) { startCombat(g, r.combat(g)); combatLog = null; } else weekAfter();
        autosave(); render(); window.scrollTo({ top: 0, behavior: smoothScroll() });
    } catch (err) { lastResult = { lines: [String(err.message || err)], fail: true }; lastReply = []; render(); showError(err); }
}
const pickedMark = (c) => showPicked(g, SCENES, c.index, c.label); // v0.11.32 (P2-a), tasks.js
const PICKED_SR = '<span class="sr-only"> (picked before)</span>';
const storyCardHtml = (c) => {
    const out = c.disabled ? null : storyOutcome(c.index); // v0.11.64 (A1, B1)
    const mins = out ? out.minutes : 0;
    const th = c.disabled || !/fight/.test(c.tag || '') ? null : threatOf(g, SCENES, c.index); // v0.11.117 (owner pick TW1): the threat word
    const tag = c.disabled ? c.reason : hideTag(th == null ? c.tag : String(c.tag).replace(/\bfight\b/, `fight · ${THREAT_TEXT.words[th.band]}`));
    const pk = pickedMark(c);
    const dies = out?.death ? ` <b class="dies">${out.death === 'hunger' ? 'Starves here' : 'Collapses here'}</b>` : '';
    return `<button class="card story${/fight/.test(c.tag) ? ' fightish' : ''}${out?.death ? ' fatal' : ''}${pk ? ' picked' : ''}" data-story="${c.index}" ${c.disabled ? 'disabled aria-disabled="true"' : ''}>${md(c.label)}${dies}${pk ? PICKED_SR : ''}${tag ? `<span class="tag">${esc(tag)}</span>` : ''}<span class="len">${mins ? `${durLabel(mins)} ${endAt(out.end)}` : 'at once'}</span></button>`;
};
const medCardHtml = (m) => {
    const out = m.open ? safeOutcome(() => (m.task ? taskOutcome(g, SCENES, m.task) : medOutcome(m.id))) : null; // v0.11.64 (A1, B1)
    const mins = out ? out.minutes : m.minutes;
    const dies = out?.death ? ` <b class="dies">${out.death === 'hunger' ? 'Starves here' : 'Collapses here'}</b>` : '';
    return `<button class="card med${out?.death ? ' fatal' : ''}" ${m.task ? `data-run="${esc(m.task)}"` : `data-med="${esc(m.id)}"`} ${m.open ? '' : 'disabled aria-disabled="true"'}>${md(m.label)}${dies}${hideTag(m.tag) ? `<span class="tag">${esc(hideTag(m.tag))}</span>` : ''}<span class="len">${mins ? `${durLabel(mins)} ${endAt(out ? out.end : g.minutes + mins)}` : 'at once'}</span></button>`;
};
/** v0.11.64: a Meditate card that runs off the task list (runMed), played on a copy; a screen change (the breakthrough's warning, the tribulation scene) is not timed here. */
function medOutcome(id) {
    if (id === 'med:bt') return null;
    try { return dryOutcome(g, (c) => runMed(c, SCENES, id)); } catch { return null; }
}

function resultsPaneHtml() {
    return taskResults.length ? taskResults.map((r) => `<details class="res${r.fail ? ' fail' : ''}" data-rid="${r.id}"${openResults.has(r.id) ? ' open' : ''}><summary><b>${md(r.title)}</b> <span>${esc(r.sum)}</span></summary><div>${shownLines(r.lines).map((l) => `<div>${dieHtml(l)}</div>`).join('')}</div></details>`).join('') : '<p class="note">Nothing yet. What James does lands here, newest on top; tap one for the details. The Journal keeps all of it.</p>';
}

/** Any screen in task mode: picture and story on top; everything you can do below, as cards. */
/** v0.11.35 (P1-a): a scene read in an earlier Coil folds to its first paragraph under a memory line; "Read it all again" opens it. */
let readAllScene = null;
/** v0.11.300 (owner pick P68-A, MK-f + TL): footnote words. A word not met on this phone (the FAQ's state `w`) is marked on the first
 *  screen its prose shows it on, and stays marked while that visit lasts; met, it is plain everywhere after. The story text only. */
let wordsVisit = null;
function wordsOn(html) {
    const st = faqLoad();
    const r = markScreen(html, st.w || (st.w = {}), wordsVisit.on);
    if (r.added.length) { faqSave(); faqUpdate(); } // RV-A (L5): the Words entry and the tab's dot at once
    return r.html;
}
function proseHtml(v) {
    const a = againView(g, v, sameVisit && sameVisit.g === g ? sameVisit : null);
    if (a.newVisit) readAllScene = null; // v0.11.152 (RV1, L2; Fable's review): "Read it all again" shuts with each new visit
    shownScreen = { id: v.id, text: v.text, g };
    if (!noFold(v.id) && !v.end) noteRead(g, v.text); // v0.11.133 (FP2): what the screen shows is read; RF1 (M2): only screens that can fold (their record is what a later Coil's fold reads)
    const mu = v.end ? null : musicLine(g, v, { newVisit: a.newVisit, afterAction: !!(sameVisit && sameVisit.g === g && sameVisit.id === v.id) }); // v0.11.182 (CB1: ML): the day's music or archive line, under the text, folded or not; RV1 (L1): kept back from a meta screen; v0.11.275 (P43-A, L3): a song once a visit (afterAction)
    const muHtml = mu ? `<p class="music">${md(mu.text)}</p>` : '';
    wordsVisit = nextVisit(wordsVisit, v.id, a.newVisit, META_BACK); // v0.11.300 (P68-A, MK-f): a word marked stays marked while this visit lasts; RV-A (L1): across a meta screen too
    if (!a.fold) return `<div class="prose">${wordsOn(paras(v.text))}${muHtml}</div>`;
    const all = readAllScene === `${g.scene}#${g.coil?.n || 1}`; // per scene and Coil (Fable review)
    return `<div class="prose again">${a.memory ? `<p class="memory">${md(a.memory)}</p>` : ''}${wordsOn(all ? paras(v.text) : `${paras(a.first)}${a.state ? paras(a.state) : ''}`)}${all ? '' : '<button class="readall" data-readall="1" aria-expanded="false"><span aria-hidden="true">▸ </span>Read it all again</button>'}${muHtml}</div>`;
}
function renderCardScreen() {
    const v = sceneView(g, SCENES);
    const hub = onTaskHub();
    const qs = onQueueScreen(); // v0.11.14: the task screens and the resting places
    const med = medCards(g, SCENES);
    const medIds = new Set(med.filter((m) => m.task).map((m) => m.task));
    const sitHere = (c) => c.index < 1000 && isSitChoice(SCENES[g.scene].choices[c.index], g.scene); // condensation lives on the Meditate card
    const story = (hub ? v.choices.filter((c) => c.index >= 1000 || !isTaskChoice(SCENES, g.scene, c.index)) : v.choices).filter((c) => !sitHere(c));
    const proseOut = proseHtml(v), replyOut = replyHtml(); // v0.11.206 (FC1, RV1 L5): these note what is read and said; drawn first, so the plan's forecast runs once a screen
    let hubHtml = '';
    let hubTop = '';
    if (qs) {
        let cards = taskCards(g, SCENES).filter((c) => !medIds.has(c.id) && (c.status === 'open' || c.status === 'late' || c.status === 'busy' || c.status === 'evening' || c.status === 'long')); // v0.11.215 (RV1, SG): 'long' // v0.11.204 (W1, S1): busy, evening // v0.11.37 (D-a): 'late' = would end past the day's end (00:00 since v0.11.91), shown locked // v0.11.17 (owner pick 1a): "done for today" cards are hidden
        cards = withSpaced(g, SCENES, cards); // v0.11.225 (owner pick LO2, SN): a card closed only by its spacing shows, closed, with the day it opens again; RV1 (L3): in its own place
        const groups = [];
        for (const c of cards) { let gr = groups.find((x) => x.name === c.group); if (!gr) groups.push(gr = { name: c.group, cards: [], note: '' }); gr.cards.push(c); if (c.groupNote) gr.note = c.groupNote; }
        const cardHtml = (c) => {
            const out = c.status === 'open' ? safeOutcome(() => taskOutcome(g, SCENES, c.id)) : null; // v0.11.64 (A1, B1): one dry run: its time, where it ends, whether it ends the Coil
            const mins = out ? out.minutes : c.minutes;
            const fam = c.kind === 'work' || c.kind === 'door' ? ` · ${famLine(c)}` : ''; // v0.11.155 (FD1, NX)
            const ctag = hideTag(c.tag);
            const tag = c.status === 'spaced' ? c.note : c.status === 'late' ? LATE_TAG : c.status === 'busy' ? `busy: ${c.busy}` : c.status === 'evening' ? 'the week\'s work stops at evening: tomorrow' : c.status === 'long' ? 'too long for what is left of this stay' : c.status !== 'open' ? 'done for today — back tomorrow' : c.kind === 'door' ? `opens the scene${ctag ? ` · ${ctag}` : ''}` : (ctag || (showChecks ? 'no check' : ''));
            const dies = out?.death ? ` <b class="dies">${out.death === 'hunger' ? 'Starves here' : 'Collapses here'}</b>` : '';
            const when = c.kind === 'door' || !mins || !out ? '' : ` ${endAt(out.end)}`;
            return `<button class="card${c.kind === 'door' ? ' door' : ''}${out?.death ? ' fatal' : ''}${c.check && showChecks ? ` b-${c.check.band}` : ''}" data-run="${esc(c.id)}" ${c.status !== 'open' ? 'disabled' : ''}>${md(c.label)}${dies}${tag ? `<span class="tag">${esc(tag)}</span>` : ''}${c.status === 'open' ? `<span class="len">${mins ? durLabel(mins) : 'at once'}${when}${fam}</span>` : ''}</button>`;
        };
        const yl = yukiLane(g);
        // v0.11.64 (D1): her job counts James's game time (YUKI_HOURS); the screen says how much is left, no bar
        const yLeft = yl ? Math.max(1, yl.len - yl.progress) : 0;
        const laneHours = YUKI_HOURS.map((h) => `${String(h).padStart(2, '0')}:00`).join('–'); // v0.11.121 (AS1, LH): from YUKI_HOURS, no longer typed
        const yHtml = yl ? `<div class="yuki-lane"><div><b>Yuki:</b> ${esc(yl.label)} <span class="note">${showChecks ? `${YUKI_LANE_TEXT.roll} · ` : ''}${yl.on ? `next haul after ${durLabel(yLeft)} of your time (${laneHours})` : `${durLabel(yl.len)} a haul`} · ${esc(yl.speedLine)}${g.cal === LONG_CAL ? ' · food home from one haul in 3 (the long calendar)' : ''}</span></div><button class="btn${yl.on ? ' primary' : ''}" data-yuki="1">${yl.on ? 'On' : 'Off'}</button></div>` : '';
        const thHtml = threadsHtml(); // v0.11.286 (G4-A, UI): the awake threads under her lane
        const ns = store.get(NONEXT_KEY) === '1' ? '' : nextStep(g, SCENES); // v0.11.72 (N1): Selene's next-step line, ✕ hides it for good
        hubTop = `${ns ? `<div class="nstep"><b>Next step</b> <span>${esc(ns)}</span><button class="nstep-x" data-nonext="1" aria-label="Hide the next-step line">✕</button></div>` : ''}${yHtml}${thHtml}`;
        const work = workGroups(g.scene);
        hubHtml = (hub && planHub(g) ? weekHtml() : '') + groups.map((gr) => groupHtml(gr.name, gr.cards.map(cardHtml), !work.has(gr.name), gr.note)).join(''); // v0.11.67 (D2); v0.11.204 (W1, P1): the week's plan first
    }
    const sk = v.end || hub ? { steps: 0 } : skipPlan(g, SCENES); // v0.11.35 (P1-a): a stretch read before, 2 steps or more
    const skipHtml = sk.steps >= 2 ? `<button class="card story skip" data-skip="1">Skip to the next choice.<span class="tag">${sk.steps} scenes you know</span><span class="len">${esc(durLabel(sk.minutes))} · at once</span></button>` : '';
    const storyHtml = v.end
        ? `<h2>Story</h2><div class="cards">${story.map(storyCardHtml).join('')}<button class="card story" data-new="1">Start a new game</button><button class="card story" data-tab-go="sheet">See how James ended up</button></div>` // v0.11.26: an end's own choices first (Go round again…)
        : story.length ? `<h2>Story</h2><div class="cards">${skipHtml}${story.map(storyCardHtml).join('')}</div>` : '';
    const medOpen = med.filter((m) => m.open || m.late || m.show); // v0.11.46 (Q1): a sit short of Qi shows, locked, with the reason // v0.11.37 (D-a): a card that would end past the day's end (00:00 since v0.11.91) shows, locked, with that tag // v0.11.17 (pick 1a): only what can run now (collaterals until they open, locked sits and meridians, Break through until ready)
    const medHtml = medOpen.length ? groupHtml('Meditate', medOpen.map(medCardHtml), true) : ''; // v0.11.67 (D2): starts open, folds
    view.innerHTML = `<section class="fade-in">
${welcomeHtml()}${statusHtml()}
<div class="plate">${sceneArt(v.art)}</div>
<header class="head"><div class="place">${esc(v.place || g.location)}</div><h1 class="title">${esc(v.title)}</h1></header>
${proseOut}
${replyOut}
<div class="below">
${resultHtml()}
${hubTop}
<div class="panel-switch" role="tablist"><button role="tab" data-panel="cards" aria-selected="${panel === 'cards'}">Cards</button><button role="tab" data-panel="results" aria-selected="${panel === 'results'}">Results${unseen ? ` <span class="badge">${unseen}</span>` : ''}</button></div>
<div class="split">
<div class="pane tasks${panel === 'cards' ? ' on' : ''}">${storyHtml}${hubHtml}${medHtml}</div>
<div class="pane results${panel === 'results' ? ' on' : ''}"><h2>Results</h2>${resultsPaneHtml()}</div>
</div>
</div>
</section>`;
}

/** v0.11.296 (owner pick P64-A, ST-a1): a stance's numbers, from the game's table (Claude's plain words). */
const stanceTag = (id) => { const s = STANCES[id]; return [s.dr && `DR +${s.dr}`, s.guard && `Guard +${s.guard}`, s.def && `defence ${s.def > 0 ? '+' : '−'}${Math.abs(s.def)}`, s.atk && `attacks ${s.atk > 0 ? '+' : '−'}${Math.abs(s.atk)}`, s.mul && `damage ×${s.mul}`, s.dmg && `damage ${s.dmg > 0 ? '+' : '−'}${Math.abs(s.dmg)}`].filter(Boolean).join(' · '); };
/** A fight in task mode: the picture and the round on top; the actions as cards below. */
function renderCombatCards() {
    const c = g.combat;
    const acts = Object.entries(COMBAT_ACTIONS).filter(([id]) => actionOpen(g, id) && !(id === 'spikes' && c.fieldUsed)).map(([id, a0]) => {
        const a = { ...a0, label: actionLabel(g, id, a0.label) }; // v0.10.4: only the forms James can sing, named for his best one
        const songed = songPays(g, id), wl = waitLeft(g, id), kk = songed ? sungKey(g) : id; // v0.11.116 (owner pick WA2): the song pays (and the needle uses the blade's practice); the rhythm's wait
        const cost = songed || (a.keeps === 'blade' && c.bladeFormed) || (a.keeps === 'spear' && c.spearFormed) || (a.keeps === 'flail' && c.flailFormed) || (a.field && c.fieldUsed) ? 0 : actionCost(g, a); // v0.11.107 (NK1): the flail
        const d = actionDmg(g, a);
        const off = cost > g.james.qi;
        if (off) return ''; // v0.11.17 (pick 1a): a move he can't afford is hidden (Guard costs nothing)
        const v = n1(checkValue(g, a.skill, (a.guard || a.remark || a.qshield || a.field ? (c.adapt?.[id] || 0) : fightAdapt(c, kk)) + (a.unarmed ? unarmedMastery(g) : a.guard || a.remark || a.qshield || a.field ? 0 : weaponMastery(g, kk) + stanceAtk(g)))); // v0.11.296 (P64-A): Flowing's −1 on attacks // v0.11.115 (MA3): an attack's memory and familiarity too // v0.11.110 (owner pick GD1, CV): hunger counted, as the check is; v0.11.114 (PB1, CV): unarmed mastery too
        const tgt = c.enemies.find((e) => e.hp > 0);
        const plain = tgt && showChecks ? `${a.skill} ${v} / DC ${noDiceDc(tgt.dc + a.dcMod)} · ${stanceHit(g, Math.round((d[0] + d[1]) / 2))} dmg` : ''; // v0.11.296 (P64-A): the stance's damage
        const sw = a.keeps === 'blade' && fragileKnife(g) ? (() => { const n = knifeSwings(g), left = c.bladeFormed ? n - (c.knifeSw || 0) : n; return `${plain ? ' · ' : ''}${c.bladeFormed ? `${left} swing${left === 1 ? '' : 's'} left` : `lasts ${n} swing${n === 1 ? '' : 's'}`}`; })() : ''; // v0.11.104 (GW2, K)
        return `<button class="card fightish${wl ? ' wait' : ''}" data-act="${id}" ${off ? 'disabled' : ''}${wl ? ' aria-disabled="true"' : ''}>${esc(a.label)}<span class="tag">${a.salve ? `heals ${salveHeal(g)} · ${g.inventory.bracket_salve || 0} held · once a fight · ` : ''}${a.guard ? `${showChecks ? 'GU ' : ''}defence +${n1(guardBonus(g) + stanceDef(g, true))} this round${bigBlowNow(g) ? ` · ${TELL_TEXT.guardBig}` : ''}${lungeNow(g) ? ` · ${TELL_TEXT.guardYuki}` : ''}` : a.qshield ? `soaks ${qiShield(g)} this round` : a.field ? `${FIELD_ROUNDS} rounds · ${fieldDamage(g)} to each attacker · once a fight` : a.remark ? `${SAY_TEXT.tag}${postureNow(g) ? ` · ${postureCount(g) > 1 ? SAY_TEXT.tagNowMany : SAY_TEXT.tagNow}` : ''}` : plain + sw}${a.reach ? ' · a full hit holds it off' : ''}${a.sweep ? ' · hits a second enemy too' : ''}${airStrike(g, id) ? ` · ${AIR_TEXT.tag}` : ''}${a.pierce ? ' · ignores armour' : ''}${cost ? ` · ${cost} Qi` : ''}${songed ? ` · ${SONG_TEXT.price.replace('{n}', SONG_COST[id])}` : ''}${a.stagger ? ' · staggers' : ''}${off ? ' · not enough Qi' : ''}${wl ? ` · ${wl === 1 ? SONG_TEXT.tagNext : SONG_TEXT.tagIn.replace('{n}', wl)}` : ''}</span></button>`;
    }).join('');
    const flee = c.flee ? `<button class="card" data-flee="1">Run${showChecks ? `<span class="tag">GU ${n1(checkValue(g, 'GU'))} / DC ${noDiceDc(Math.max(...c.enemies.filter((e) => e.hp > 0).map((e) => e.atk)))}</span>` : ''}</button>` : '';
    const yieldCard = c.style ? `<button class="card" data-yield="1">${esc(SPAR_TEXT.yieldLabel)}<span class="tag">${esc(SPAR_TEXT.yieldTag)}</span></button>` : ''; // v0.11.114 (PA2, YD)
    const foes = c.enemies.map((e) => `<div class="foe${e.hp <= 0 ? ' down' : ''}"><span>${esc(e.name)}${e.staggered ? (c.style === 'unarmed' ? ' (down)' : ' (reeling)') : ''}${e.hp > 0 ? foeTraits(e).map((k) => ` <small class="trait">· ${esc(FOE_TRAITS[k].tag)}</small>`).join('') : ''}</span><div class="stroke"><i style="width:${pct(Math.max(0, e.hp), e.hpMax)}"></i></div></div>`).join('');
    const yuki = `<div class="foe ally"><span>Yuki${c.yukiOut ? ' (watching)' : c.netted ? ' (under the net)' : ''}</span><div class="stroke"><i style="width:${pct(g.yuki.hp, yukiHpMax(g))}"></i></div></div>` // v0.11.210 (owner pick N1, HB): her bar drawn (was var(--bone), defined nowhere)
        + ((c.song || 0) > 0 && c.style !== 'spar' ? `<div class="foe song"><span>${esc(SONG_TEXT.label.replace('{n}', c.song).replace('{max}', SONG_MAX))}</span></div>` : ''); // v0.11.116 (WA2, SG)
    const stHtml = stanceOpen(g) ? `<h2>Stance</h2><div class="cards stances">${STANCE_IDS.map((id) => `<button class="card stance${c.stance === id ? ' on' : ''}" data-stance="${id}" aria-pressed="${c.stance === id}">${esc(STANCE_TEXT.name[id])}<span class="tag">${esc(stanceTag(id))}${c.stance === id ? ' · held: tap to drop' : ''}</span></button>`).join('')}</div>` : ''; // v0.11.296 (owner pick P64-A, ST-a1)
    view.innerHTML = `<section>
${welcomeHtml()}${statusHtml()}
<div class="plate">${sceneArt(val(SCENES[g.scene].art))}</div>
<header class="head"><div class="place">${esc(sceneTitle(g.scene))}</div><h1 class="title">Round ${c.round}</h1></header>
<div class="prose round">${shownLines(combatLog || c.log).map((l) => dieHtml(l)).join('<br>') || 'The fight begins.'}</div>
<div class="below">
<div class="foes">${foes}${yuki}</div>
${stHtml}<h2>Fight</h2><div class="cards">${acts}${flee}${yieldCard}</div>
</div>
</section>`;
}

/** v0.11.226 (owner pick FP1, the flip: NG + OB + BT): every new game is on the long calendar (calendar.js; the test switch of
 *  v0.11.203 is gone). v0.11.259 (owner pick OC-A, OC3): the browser test's old-calendar key (`boneash.oldcal`, set by nothing since
 *  v0.11.253) is no longer read: every game and every loaded save is on the long calendar. */
const freshGame = () => ensureBars(newGame(Math.floor(Math.random() * 2 ** 31), { closed: true })); // meridians closed at the start (v0.9.6); v0.11.260 (P28-A, OC2): every game on the long calendar (newGame's `cal` option gone)
const bakMeta = () => { try { return JSON.parse(store.get(BAK_META)) || { play: 0, at: {}, when: {} }; } catch { return { play: 0, at: {}, when: {} }; } };
function writeKey(k, s) { const ok = store.set(k, s); if (!ok && !storageWarned) { storageWarned = true; showError('Could not save: the storage for this site is full or blocked. Download your save: the ☰ menu → Saves.'); } return ok; } // SC-g: says whether it was written

/** Throws a SaveError if the state points at a scene this version doesn't have. */
function checkScene(s) { flipFill(s); /* v0.11.226 (FP1, MV + DK): an old-calendar save moves to the long calendar */ if (!SCENES[s.scene]) throw new SaveError('notSave', `The save points at a scene this version doesn't have (${s.scene}).`); const hub = deadMenuHub(s, SCENES); if (hub) s.scene = hub; return s; } // v0.11.177 (RV1, C2): a save resting in an emptied menu opens on its hub

function rolling(s) {
    const m = bakMeta();
    const now = Date.now();
    m.play += Math.min(now - lastTick, 120e3); // idle time counts at most 2 minutes per step
    lastTick = now;
    for (const [k, ms] of Object.entries(BAK)) {
        if (m.play - (m.at[k] || 0) >= ms) { writeKey(BAK_KEY(k), s); m.at[k] = m.play; m.when[k] = now; }
    }
    store.set(BAK_META, JSON.stringify(m));
}
function backupBefore(label) {
    if (!g || staleStop()) return; // RV-A (M2-r): a copy left behind writes no backup either
    try { writeKey(BAK_KEY('before'), serialize(g)); } catch { return; }
    const m = bakMeta(); m.when.before = Date.now(); m.label = label; store.set(BAK_META, JSON.stringify(m));
}

/** v0.11.285 (owner pick G3-A, TL-t): each tap's minutes go to this Coil's time strip (coil.js tlNote), by the kind of the tap that moved
 *  the clock (`tlKind`, set by the click: fights, cards (the plan's runs too), else story); counted at the save after it, in the same
 *  game and Coil only (a load or a rewind starts again). */
let tlMark = null, tlKind = null;
function tlCount() {
    if (tlMark && tlMark.g === g && tlMark.n === g.coil?.n && g.minutes > tlMark.m) tlNote(g, tlKind || 'story', tlMark.m, g.minutes);
    tlMark = { g, n: g.coil?.n, m: g.minutes }; tlKind = null;
}
let staleCopy = false; // v0.11.290 (owner pick P58-A, SC-g): another tab or window saved since this copy last wrote or loaded: no more writes until a reload
/** SC-g; RV-A (M2-r, L2): true when this copy is left behind (another copy saved since): it writes nothing, and the notebar says so,
 *  with Download now (this copy's game as a file) and Reload (the other copy's save). Every action that writes a game asks first. */
function staleStop() {
    if (mayAutosave(store.get(AUTO), lastWritten, staleCopy)) return false;
    staleCopy = true; showNotice(COPY_TEXT, true, true);
    return true;
}
function autosave() {
    if (!g) return;
    if (staleStop()) return; // SC-g: never over another copy's save
    try { tlCount(); } catch { /* the strip never stops a save */ }
    delete g.runPart; // v0.11.64: no bars any more (game.js queueDrop empties an old save's)
    let s;
    try { s = serialize(g); } catch (err) { showError(err.message); return; } // never write a broken state
    if (writeKey(AUTO, s)) lastWritten = s; // SC-g: only a save that was written is this copy's (a full storage keeps the last one)
    rolling(s);
    expRemind();
    if (g.scene !== prevScene && RISKY_SCENES[g.scene]) backupBefore(RISKY_SCENES[g.scene]);
    prevScene = g.scene;
}

function load() {
    const raw = store.get(AUTO);
    lastWritten = raw;
    hadSave = !!raw;
    if (!raw) { g = freshGame(); prevScene = g.scene; tlMark = { g, n: g.coil?.n, m: g.minutes }; return; } // RV (M1): a new player's first tap counted, Coil 1 in full
    try { g = checkScene(deserialize(raw)); prevScene = g.scene; } catch (err) { g = null; recovery = { raw, err }; }
    if (g) tlMark = { g, n: g.coil?.n, m: g.minutes }; // RV (M1): the first tap after a page load counts too (boot and Continue save nothing)
}

function download(text, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = name;
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
/** v0.11.148 (EX1, Selene's exportText): a file goes to the app's share sheet, or its file picker (toFile), else a browser download. */
let askedName = ''; // RX1 (FN): the name the file picker was asked for, shown when Android doesn't hand one back
function exportText(name, text, toFile = false) {
    const AB = window.AndroidBridge, how = exportRoute(AB, toFile);
    if (how === 'share') AB.shareFile(name, text);
    else if (how === 'file') { askedName = name; AB.exportFile(name, text); }
    else download(text, name);
    return how;
}
/** EX1 (CP): in the app, text that couldn't be copied goes to the share sheet as a .txt file. True if it did. */
function shareText(name, text) {
    const AB = window.AndroidBridge;
    if (exportRoute(AB, false) !== 'share') return false;
    AB.shareFile(name, text); return true;
}
let knownVersion = ''; // v0.11.285 (G3-A, FS-s): the build this page runs, once read (runningVersion), for the file names
const saveFileName = () => fileStamp(new Date(), g?.coil?.n, knownVersion); // FS-s: the real date and time, the Coil and the build (was the game clock only)
const stamp = () => new Date().toISOString().slice(0, 16).replace(/[^\d]/g, '');

function backupList() {
    const m = bakMeta();
    const names = { '5m': 'Last 5 minutes', '30m': 'Last 30 minutes', '2h': 'Last 2 hours', before: `Before ${m.label || 'a risky move'}` };
    return Object.keys(names).map((k) => ({ k, name: names[k], raw: store.get(BAK_KEY(k)), when: m.when?.[k] })).filter((b) => b.raw);
}
const descOf = (raw) => { const p = peekSave(raw); return p ? `${sceneTitle(p.scene)} — ${clockLabel(p.minutes) /* v0.11.226 (RV1, L2): the day it opens on; v0.11.261 (P29-A, SL): peekSave reads the save as it loads, so its minutes are already the long calendar's */}${p.coil ? ` · ${p.act === 1 ? 'Act 1, ' : ''}Coil ${p.coil}` : ''}` : 'Unreadable'; }; // v0.11.13: the Coil too (Incremental Mode, as on Continue)

/* ---------------- saves push (v0.11.9): share, export all, reminder, status ---------------- */

// A packed save is 'BAZ1:' + base64(gzip(the save text)); loading accepts it or plain JSON.
async function packText(text) {
    try {
        const cs = new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'));
        const buf = new Uint8Array(await new Response(cs).arrayBuffer());
        let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
        return 'BAZ1:' + btoa(bin);
    } catch { return null; }
}
async function unpackText(text) {
    const t = String(text || '').trim();
    if (!t.startsWith('BAZ1:')) return t;
    try {
        const bin = atob(t.slice(5)); const buf = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
        return await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    } catch { throw new SaveError('unreadable', 'The packed save is not readable (damaged or cut off).'); }
}
function copyText(text, done, fail) {
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done, fail)); else fallbackCopy(text, done, fail);
}

// Share to GitHub without a token (Selene's shareToGitHub): GitHub's own new-file page with the save filled in.
const GH_REPO = 'hufle-beep/bone-and-ash', GH_DIR = 'saves', GH_URL_MAX = 7500;
function ghFileName(ext) {
    const d = new Date(), p = (n) => String(n).padStart(2, '0');
    const when = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
    return `${when}-incremental-${String(g.scene).replace(/[^\w-]+/g, '-')}.${ext}`;
}
function openOut(url) { const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); }
let ghParts = null; // v0.11.283 (SV-p): { parts, names, next, whole, g0 }: a long save's parts waiting for their taps (this page only; RV L4: dropped when the game changes)
/** SV-p: the next part: copied, then GitHub's new-file page under the part's name; the button names the part after it. */
function sharePart() {
    const p = ghParts, i = p.next, n = p.parts.length;
    const base = `https://github.com/${GH_REPO}/new/main?filename=${encodeURIComponent(`${GH_DIR}/${p.names[i]}`)}`;
    copyText(p.parts[i], () => {
        p.next += 1;
        if (p.next >= n) ghParts = null;
        openOut(base);
        note(PART_TEXT.copied(i + 1, n, Math.round(p.parts[i].length / 1024)));
        shareLabel();
    }, () => { ghParts = null; shareLabel(); note(shareText(ghFileName('txt'), p.whole) ? FILE_TEXT.ghShared : 'The save could not be copied. Use "Download save file" instead.'); });
}
const partsLive = () => { if (ghParts && ghParts.g0 !== g) ghParts = null; return !!ghParts; }; // RV (L4): a new game or a load drops the old save's parts
const shareLabelText = () => (partsLive() ? PART_TEXT.button(ghParts.next + 1, ghParts.parts.length) : 'Share to GitHub');
function shareLabel() { const b = document.querySelector('[data-share]'); if (b) b.textContent = shareLabelText(); }
async function shareToGitHub() {
    if (partsLive() && ghParts.next < ghParts.parts.length) { sharePart(); return; } // SV-p: the next part of the save already split
    autosave();
    const json = serialize(g);
    const packed = await packText(json);
    const body = packed || json;
    const base = `https://github.com/${GH_REPO}/new/main?filename=${encodeURIComponent(`${GH_DIR}/${ghFileName(packed ? 'txt' : 'json')}`)}`;
    const full = `${base}&value=${encodeURIComponent(body)}`;
    expMark();
    if (full.length <= GH_URL_MAX) { openOut(full); note('GitHub opens with the save filled in. Sign in, then tap "Commit changes".'); return; }
    const parts = saveParts(body, packed ? SAVE_PART_MAX : SAVE_PART_MAX / 3); // v0.11.283 (owner pick P51-A, SV-p): a long save in parts, one GitHub page each; RV (L4): an unpacked one (no CompressionStream) by a third, so a part stays under 18,000 bytes with 3-byte characters
    if (parts.length > 1) { const name0 = ghFileName(packed ? 'txt' : 'json'); ghParts = { parts, names: parts.map((_, i) => partName(name0, i + 1, parts.length)), next: 0, whole: body, g0: g }; sharePart(); return; }
    const go = (ok) => { if (!ok && shareText(ghFileName('txt'), body)) { note(FILE_TEXT.ghShared); return; } openOut(base); note(ok ? `Save copied (${Math.round(body.length / 1024)} KB): too long for a link. On GitHub, paste it into the empty file, then tap "Commit changes".` : 'The save could not be copied. Use "Download save file" instead.'); };
    copyText(body, () => go(true), () => go(false));
}

// Export all / restore all: the autosave, the 3 slots and the backups in one file. Storage keys stay the same.
const BAK_NAMES = ['5m', '30m', '2h', 'before'];
function allSaves() {
    const slots = {}, backups = {};
    for (const n of [1, 2, 3]) { const r = store.get(SLOT(n)); if (r) slots[n] = r; }
    for (const k of BAK_NAMES) { const r = store.get(BAK_KEY(k)); if (r) backups[k] = r; }
    const m = bakMeta();
    return { boneashAllSaves: 1, saved: Date.now(), auto: store.get(AUTO), slots, backups, when: m.when || {}, label: m.label || '' };
}
function exportAll(toFile = false) { autosave(); expMark(); return exportText(`bone-and-ash-all-saves-${stamp()}.json`, JSON.stringify(allSaves()), toFile); }
let pendingAll = null; // an all-saves file waiting for its confirm tap
let pendingFile = null; // v0.11.285 (G3-A, OS-a): a save file waiting for its confirm tap ({ next, there })
let askArmed = { k: '', at: 0 }; // OS-a: the second tap before an overwrite or a load (as New game's)
/** OS-a: true on the second tap of the same button within ASK_MS; the first tap shows `msg` and returns false. */
function askTwice(k, msg) {
    const r = askStep(askArmed, k, Date.now()); askArmed = r.armed; // RV (TG2): the decision in app.js, tested there
    if (!r.go) note(msg);
    return r.go;
}
const hereDesc = () => { try { return g ? descOf(serialize(g)) : ''; } catch { return 'this game'; } };
function readAll(text) {
    let o; try { o = JSON.parse(text); } catch { return null; }
    if (!o || o.boneashAllSaves !== 1 || typeof o.auto !== 'string') return null;
    checkScene(deserialize(o.auto)); // throws: nothing is written
    const ok = (r) => { try { checkScene(deserialize(r)); return true; } catch { return false; } };
    const slots = {}, backups = {}; let skipped = 0;
    for (const n of [1, 2, 3]) { const r = o.slots?.[n]; if (typeof r === 'string') { if (ok(r)) slots[n] = r; else skipped += 1; } }
    for (const k of BAK_NAMES.filter((x) => x !== 'before')) { const r = o.backups?.[k]; if (typeof r === 'string') { if (ok(r)) backups[k] = r; else skipped += 1; } }
    return { auto: o.auto, slots, backups, when: o.when || {}, saved: o.saved, skipped };
}
function restoreAll(p) {
    backupBefore('restoring all saves'); // this game goes to "before"; the file's own "before" backup is not restored
    for (const n of [1, 2, 3]) { if (p.slots[n]) writeKey(SLOT(n), p.slots[n]); else store.del(SLOT(n)); }
    const m = bakMeta();
    for (const k of BAK_NAMES.filter((x) => x !== 'before')) { if (p.backups[k]) { writeKey(BAK_KEY(k), p.backups[k]); m.when[k] = p.when[k]; } else { store.del(BAK_KEY(k)); delete m.when[k]; } }
    store.set(BAK_META, JSON.stringify(m));
    g = checkScene(deserialize(p.auto)); lastResult = null; lastReply = []; combatLog = null; autosave();
}

// The export reminder (Selene's round 5): after an hour of play and a day since the last export or reminder.
const EXP_KEY = 'boneash.exp', EXP_PLAY = 3600e3, EXP_WAIT = 86400e3;
const expState = () => { try { const o = JSON.parse(store.get(EXP_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch { return {}; } };
const expWrite = (o) => store.set(EXP_KEY, JSON.stringify(o));
function expMark() { const o = expState(); o.t = Date.now(); o.pl = bakMeta().play; expWrite(o); }
function expRemind() {
    const o = expState(); if (o.off) return;
    if (reloadShown()) return; // v0.11.150 (RW1, KR): a Reload notice on screen stays; the reminder comes on a later visit
    const pl = bakMeta().play, now = Date.now();
    if (o.t == null || o.t > now) { o.t = now; o.pl = pl; expWrite(o); return; } // first time, or the clock went back
    if (o.pl == null || o.pl > pl) { o.pl = pl; expWrite(o); return; }
    if (now - o.t < EXP_WAIT || pl - o.pl < EXP_PLAY) return;
    expMark(); showNotice('No save downloaded for over a day. Browser storage can be cleared; a downloaded file is the copy that survives.');
}

// "Copy status as text" for bug reports.
// v0.11.150 (BL1): sw.js first (the app's own copy, or the server's: a page opened online runs the server's files), then the
// cache's name (offline, the page runs the cache's files); sw.js no longer goes through the service worker's cache.
/** v0.11.150 (RW1, OL): the version of the service worker serving this page (it answers on a MessageChannel); null without one,
 * from a worker older than 0.11.150 (no answer in 1 s) or on an error. */
function workerVersion(w = navigator.serviceWorker?.controller) {
    if (!w || typeof MessageChannel === 'undefined') return Promise.resolve(null);
    return new Promise((ok) => {
        const ch = new MessageChannel(), t = setTimeout(() => ok(null), 1000);
        ch.port1.onmessage = (e) => { clearTimeout(t); ok(String(e.data || '')); };
        try { w.postMessage('version', [ch.port2]); } catch { clearTimeout(t); ok(null); }
    });
}
async function cacheVersion() {
    const wv = /^bone-ash-(.+)$/.exec(await workerVersion() || ''); if (wv) return wv[1]; // the worker's own word first
    try { const k = (await caches.keys()).find((x) => /^bone-ash-/.test(x)); if (k) return k.replace('bone-ash-', ''); } catch { /* no cache */ }
    return '?';
}
async function gameVersion() {
    const signal = typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(VERSION_WAIT) : undefined; // RW1 (TO): a stalled line gives up
    try { const t = await (await fetch('sw.js', { cache: 'no-store', signal })).text(); const m = /VERSION = 'bone-ash-([^']+)'/.exec(t); if (m) return m[1]; } catch { /* offline, or too slow */ }
    return cacheVersion();
}
const VERSION_WAIT = 3000; // v0.11.150 (RW1, TO): ms to wait for sw.js before the cache's name
let pageVersion = null; // v0.11.150 (BL1): the version this page opened with (a promise, read once at start)
const runningVersion = () => (pageVersion ||= gameVersion());
async function statusText() {
    const j = g.james;
    const lines = [
        `Bone and Ash ${await runningVersion()} · ${statusPlace(inApp(window), updater.mine())} · ${new Date().toISOString()}`, // v0.11.150 (LB)
        `Mode: Incremental (every action at once) · tab ${tab}`,
        `Scene: ${g.scene} (${sceneTitle(g.scene)}) · ${clockLabel(g.minutes)}${g.coil ? ` · ${g.coil.act === 1 ? 'Act 1' : 'Prologue'}, Coil ${g.coil.n}` : ''}${g.combat ? ' · in a fight' : ''}`,
        `James: ${realmName(j.realm)}, Saturation ${n1(j.saturation)}% · HP ${n1(j.hp)} / ${jamesHpMax(g)} · Convergence ${n1(j.qi)} / ${n1(jamesQiMax(g))} · Fed ${Math.round(j.satiety)} · days slept ${wakeDay(g)}`,
        'Journal (newest first):',
        ...g.log.slice(-5).reverse().map((e) => `  ${clockLabel(e.at)} ${sceneTitle(e.scene)}${e.lines.length ? `: ${e.lines.join(' / ')}` : ''}`.replace(/🎲(\d)/g, 'd6=$1')),
        `Browser: ${navigator.userAgent}`,
    ];
    return lines.join('\n');
}

function renderRecovery() {
    const bak = backupList();
    view.innerHTML = `<section class="page recovery"><h1>The save didn't load</h1>
<p class="lede">${esc(recovery.err.message || String(recovery.err))} Nothing has been overwritten. Choose what to do.</p>
<div class="btns"><button class="btn primary" data-rec="anyway">Load it anyway</button><button class="btn" data-rec="export">Download the damaged save</button></div>
${bak.length ? `<h2>Backups</h2>${bak.map((b) => `<div class="row"><span>${esc(b.name)}</span><span class="note">${esc(descOf(b.raw))}${b.when ? ` · saved ${esc(new Date(b.when).toLocaleString())}` : ''}</span><div class="btns sub"><button class="btn" data-rec-bak="${b.k}">Restore</button></div></div>`).join('')}` : '<p class="note">No backups yet.</p>'}
<h2>Start over</h2>
<p class="note">The damaged save is kept on the phone (and can still be downloaded) either way.</p>
<div class="btns"><button class="btn" data-rec="fresh">Start a new game</button></div>
<p class="note" id="saveNote"></p></section>`;
}
function leaveRecovery(next) {
    if (staleStop()) return; // RV-A (M2-r): another copy saved since: nothing here replaces it
    store.set(BROKEN, recovery.raw);
    g = next; recovery = null; prevScene = g.scene; lastResult = null; lastReply = []; combatLog = null; autosave(); setTab('story');
}
function onRecovery(b) {
    if (b.dataset.rec === 'export') return exportText(`bone-and-ash-damaged-${stamp()}.json`, recovery.raw); // EX1
    if (b.dataset.rec === 'fresh') return leaveRecovery(freshGame());
    try {
        if (b.dataset.rec === 'anyway') return leaveRecovery(checkScene(deserialize(recovery.raw, { force: true })));
        if (b.dataset.recBak) return leaveRecovery(checkScene(deserialize(store.get(BAK_KEY(b.dataset.recBak)))));
    } catch (err) { note(`That didn't work either: ${err.message}`); }
}

/* ---------------- error bar (v0.8.6) ---------------- */

const errbar = document.createElement('div');
errbar.id = 'errbar'; errbar.setAttribute('role', 'alert'); errbar.hidden = true;
errbar.innerHTML = '<span class="msg"></span><button class="btn" data-err="copy">Copy</button><button class="btn" data-err="close" aria-label="Close">✕</button>';
document.body.appendChild(errbar);
function showError(err) {
    const msg = typeof err === 'string' ? err : `${err?.message || err}${err?.stack ? `\n${String(err.stack).split('\n').slice(1, 3).join('\n')}` : ''}`;
    errbar.querySelector('.msg').textContent = msg;
    errbar.dataset.full = `Bone and Ash error · scene ${g?.scene || recovery?.err?.kind || '?'} · ${new Date().toISOString()}\n${msg}`;
    errbar.hidden = false;
}
errbar.addEventListener('click', (ev) => {
    const b = ev.target.closest('button[data-err]');
    if (!b) return;
    if (b.dataset.err === 'close') { errbar.hidden = true; return; }
    const text = errbar.dataset.full || '';
    const done = () => { b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1500); };
    const fail = () => { if (shareText(`bone-and-ash-error-${stamp()}.txt`, text)) { b.textContent = FILE_TEXT.errorShared; setTimeout(() => { b.textContent = 'Copy'; }, 1500); } }; // EX1 (CP)
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done, fail)); else fallbackCopy(text, done, fail);
});
function fallbackCopy(text, done, fail) {
    const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { /* the message stays on screen */ }
    t.remove();
    if (ok) done(); else fail?.();
}

/* ---------------- notice bar (v0.11.9): the export reminder ---------------- */

const notebar = document.createElement('div');
notebar.id = 'notebar'; notebar.setAttribute('role', 'status'); notebar.hidden = true;
notebar.innerHTML = '<span class="msg"></span><button class="btn" data-note="export">Download now</button><button class="btn primary" data-note="reload" hidden>Reload</button><button class="btn" data-note="close" aria-label="Close">✕</button>'; // v0.11.150 (VN): Reload
document.body.appendChild(notebar);
/** v0.11.150 (RW1, KR): the new-version notice is on screen. */
const reloadShown = () => !notebar.hidden && !notebar.querySelector('[data-note="reload"]').hidden;
function showNotice(msg, exportBtn = true, reloadBtn = false) { notebar.querySelector('.msg').textContent = msg; notebar.querySelector('[data-note="export"]').hidden = !exportBtn; notebar.querySelector('[data-note="reload"]').hidden = !reloadBtn; notebar.hidden = false; } // EX1 (RP): a result line has no Download button; v0.11.150 (VN): Reload
notebar.addEventListener('click', (ev) => {
    const b = ev.target.closest('button[data-note]');
    if (!b) return;
    notebar.hidden = true;
    if (b.dataset.note === 'export' && g) { expMark(); exportText(saveFileName(), serialize(g)); } // EX1
    if (b.dataset.note === 'reload') { closeSave(); location.reload(); } // v0.11.150 (VN): save first (as on closing), then the new version
});
window.addEventListener('error', (ev) => showError(ev.error || ev.message));
window.addEventListener('unhandledrejection', (ev) => showError(ev.reason));

/* ---------------- story ---------------- */

/** WB-y: the Welcome back card, above the story's status. */
function welcomeHtml() {
    if (!welcomeCard || !g || welcomeCard.g0 !== g || g.minutes !== welcomeCard.view.minutes) return ''; // RV (M3)
    const v = welcomeCard.view, shown = shownLines(v.lines); // RV (M4): the checks hidden as in the journal
    const body = shown.length ? `<p class="note">${esc(WELCOME_TEXT.last)}</p>${shown.map((l) => `<div>${dieHtml(l)}</div>`).join('')}` : `<p class="note">${esc(WELCOME_TEXT.none)}</p>`;
    return `<div class="wnew-box welcome" role="status"><div class="wnew-head"><b>${esc(WELCOME_TEXT.head)}</b><button class="btn" data-welcomeclose="1" aria-label="Close Welcome back">✕</button></div><p>${esc(WELCOME_TEXT.away(awayText(welcomeCard.away)))} ${esc(clockLabelG(g, v.minutes))}, ${esc(sceneTitle(v.scene))}.</p>${body}</div>`;
}
function statusHtml() {
    return `<div class="status">
<div class="bar hp" data-bar="hp" title="${esc(barLines(g, 'hp').join(' '))}"><b>${n1(g.james.hp)} / ${jamesHpMax(g)}</b>HP${pbar(g.james.hp, jamesHpMax(g), 'HP')}</div>
<div class="bar qi" data-bar="qi" title="${esc(barLines(g, 'qi').join(' '))}"><b>${n1(g.james.qi)} / ${n1(jamesQiMax(g))}</b>Convergence${pbar(g.james.qi, jamesQiMax(g), 'Convergence')}</div>
<div class="bar food" data-bar="fed" title="${esc(barLines(g, 'fed').join(' '))}"><b>${Math.round(g.james.satiety)}</b>Fed${pbar(g.james.satiety, 100, 'Fed')}</div>
<div class="clock"><span class="clk">${clockLabelG(g)}</span></div>${deadlineHtml()}</div>`;
}
/** v0.11.289 (owner pick P57-A, DL): the deadline and its progress, under the bars ('' where there is none). */
function deadlineHtml() {
    const d = deadlineLine(g);
    return d ? `<div class="deadline">${esc(d)}</div>` : '';
}

/** v0.11.68 (A1): the reply to the last choice or card, under the scene text. */
function replyHtml() {
    if (lastReply.length && g) noteSaid(g, lastReply); // v0.11.134 (RQ1, L2): a reply counts as said when the screen draws it
    return lastReply.length ? `<div class="prose reply">${lastReply.map((l) => paras(l)).join('')}</div>` : ''; // paras: a multi-paragraph reply keeps its paragraphs
}
function resultHtml() {
    if (!lastResult || !shownLines(lastResult.lines).length) return '';
    return `<div class="result${lastResult.fail ? ' fail' : ''}">${shownLines(lastResult.lines).map((l) => `<div>${dieHtml(l)}</div>`).join('')}</div>`;
}

function renderStory() {
    return g.combat ? renderCombatCards() : renderCardScreen();
}

/* ---------------- sheet / bag / journal / saves ---------------- */

function skillRow(name, nd, sub = '') {
    return `<div class="row"><span>${esc(name)}</span><span>T${nd.tier} L${nd.level} · check ${n1(skillCheck(nd))}</span><div class="stroke"><i style="width:${pct(nd.xp, xpToNext(nd))}"></i></div><span class="sub">${nd.xp} / ${xpToNext(nd)} XP${sub ? ` — ${esc(sub)}` : ''}</span></div>`;
}
function renderSheet() {
    const j = g.james;
    const cu = j.skills['Convergence Use'];
    // v0.11.137 (owner pick HV1): Old Hu is no longer tracked (HD; an old save keeps his numbers, unshown); the Village is shown, last, with friendship only (VD)
    const relRow = (k, r) => `<div class="row"><span>${esc(k)}</span><span>${k === 'Village' ? `friendship ${r.f}` : `friendship ${r.f} · affection ${r.a}`}</span></div>`;
    const rel = [...Object.entries(g.rel).filter(([k]) => !REL_HIDDEN.includes(k) && k !== 'Village'), ...(g.rel.Village ? [['Village', g.rel.Village]] : [])].map(([k, r]) => relRow(k, r)).join('');
    const sect = sectState(g); // v0.11.297 (owner pick P65-A, FR-d): how the Crimson Lotus sees James this Coil, after the people (no number); the words on their own full-width line under the label (RV-A, M1-s: at 360 px the label broke in 12 of 12)
    const sectRow = sect && sectWords(g, sect) ? `<div class="row sect"><span>${esc(SECT_TEXT.label)}</span><span class="sub">${esc(sectWords(g, sect))}</span></div>` : '';
    view.innerHTML = `<section class="page">
<h1>James Green</h1>
<p class="lede">Forty, a doctorate three days old (mycology and computational biology). From a civilisation that grows its cities, tools and ships from qi-attuned wood. Now: here.</p>
<div class="row"><span>HP</span><span>${n1(j.hp)} / ${jamesHpMax(g)} · DR ${jamesDr(g)}</span><span class="sub">HP regen ${hpRegenPct(j.realm)}% per Cycle${j.realm >= 9 ? ` · heals ${realmShockHpBonus(j.realm)} HP every round in a fight` : ''}${j.realm >= 7 ? ' · blows from lower realms lose force' : ''}${j.realm >= 11 ? '; two realms below can\'t hurt you at all' : ''}.</span></div>
<div class="row"><span>Convergence (Qi + Bonesinger)</span><span>${n1(j.qi)} / ${n1(jamesQiMax(g))}</span></div>
<div class="row"><span>Realm</span><span>${esc(realmName(j.realm))} · Saturation ${n1(j.saturation)}%</span><span class="sub">${meridianRow(g)}. No herbs, no pills, no tribulation: the Ouroboros Axiom composts this world's poisoned Qi.</span></div>
${gearHtml(gearView(g), GEAR_NAME, GEAR_NOTE, esc)}
<h2>Skills</h2>
${skillRow('GU', j.gu, 'General Use: anything he has no skill for, and his defence')}
${skillRow('Convergence Use', cu, 'the song: what he can sing, how hard it hits, the Qi blast and shield')}
<p class="note">${esc(BONESINGER_TIERS[Math.min(cu.tier, BONESINGER_TIERS.length - 1)] || '')}</p>
${Object.entries(FORM_LINES).map(([k, l]) => { const s = lineState(g, k); return `<div class="row"><span>${esc(l.label)}</span><span>${s.now ? esc(s.now.name) : '—'}${s.next ? ` <span class="note">(next: ${esc(s.next.name)} at ${rankLabel(s.next.at)})</span>` : ''}</span></div>`; }).join('')}
${masteryHtml(masteryView(g, SCENES), esc)}
${g.coil ? `<h2>The Coil</h2><p class="note">${g.coil.act === 1 ? 'Act 1, ' : ''}Coil ${g.coil.n}. ${coilActive(g) ? `Bite the tail to start ${g.coil.act === 1 ? 'Act 1' : 'the prologue'} over at ${g.coil.act === 1 ? 'its start' : 'the first dawn'}: James keeps his familiarity and what he knows; his realm, skills and meridians, the hammerspace and the world start over (the realm no lower than the kept realm below). This Coil he learns ×${fmtMult(coilMult(g))} as fast. ${tabWhy(g) === 'clear' ? `Act 1 is won, so this bite adds to the faster learning: the next learns ×${fmtMult(coilMultNext(g, false))}.` : tabWhy(g) === 'choice' ? `A Coil ended by choice still counts as a Coil, but adds nothing to the faster learning: the next learns ×${fmtMult(coilMultNext(g, true))} too. A collapse, a lost fight or a lost deadline adds to it (×${fmtMult(coilMultNext(g, false))}).` : `The deadline went against him, so this bite adds to the faster learning: the next learns ×${fmtMult(coilMultNext(g, false))}.`}` : 'The Coil turns during the prologue (until the tribute is settled) and during Act 1 (until Shen Qiu is settled, and again at its end).'}</p><p class="note"><b>Targets:</b> ${esc(targetsText(g))}</p>${keptTabLine(g)}${coilActive(g) ? '<div class="btns"><button class="btn" data-bite="1">Bite the tail</button></div><p class="note" id="saveNote"></p>' : ''}` : ''}
<h2>Pillars</h2>
<div class="row"><span>Ouroboros Axiom</span><span>DR 1</span><span class="sub">The body as a closed garden: what comes in is filtered and returned clean.</span></div>
<div class="row"><span>Parallel Cognition Engine</span><span>9 threads</span><span class="sub">One of them is always on watch, if he asks.</span></div>
<h2>Yuki</h2>
<p class="note">His root-kin: a small white cat, born the same day, meridians mirroring his. Mortal Vessel.</p>
<div class="row"><span>HP · Qi</span><span>${n1(g.yuki.hp)} / ${yukiHpMax(g)} · ${n1(g.yuki.qi)} / ${n1(yukiQiMax(g))}</span></div>
${skillRow('Fight', g.yuki.fight, yukiHeldNote(g))}${skillRow('Qi Use', g.yuki.qiUse, 'shares every award through the bond')}
${rel || sectRow ? `<h2>People</h2>${rel}${sectRow}` : ''}
<h2>The rules</h2>
<p class="note">How checks, XP, regeneration and hunger work, and more as James gets further: the FAQ.</p><div class="btns"><button class="btn" data-tab-go="faq">Open the FAQ</button></div>
</section>`;
}
/** v0.11.287 (owner pick P55-A, AR-t): the Archive tab: Insights, the Coil marks, foes met, endings seen (archive.js archiveView). */
const archOpen = new Set(); // v0.11.299 (owner pick P67-A): the Archive's folds drawn open (kept until a reload)
function renderArchive() {
    const a = archiveView(g), T = ARCHIVE_TEXT, cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
    view.innerHTML = `<section class="page archive"><h1>Archive</h1>
<p class="lede">${esc(T.lede)}</p>
${knowsHtml(g, esc, archOpen)}
<h2>${esc(T.insights(a.insights.length, a.insightsOf))}</h2>
${a.insights.length ? `<p class="note">${esc(T.power(a.power, a.fedAll, a.held, a.fedCapped))}${a.power.length ? ` ${esc(T.powerNote)}` : ''}</p>` : ''}
${a.insights.map((x) => `<div class="row${x.held ? '' : ' dim'}"><span>${esc(x.name)}</span><span>${esc(T.gives(x.kind, a.step))}</span><span class="sub">${esc(cap(x.line))}${x.held || x.wait ? '' : ` · ${esc(T.next)}`}</span></div>`).join('') || `<p class="note">${esc(T.noInsights)}</p>`}
<h2>${esc(T.marks(a.held, a.marksOf, a.slower))}</h2>
<p class="note">${esc(T.marksNote)}</p>
${a.marks.map((m) => `<div class="row${m.got ? '' : ' dim'}"><span>${esc(cap(m.name))}</span><span>${m.got ? esc(T.got) : ''}</span></div>`).join('')}
<h2>${esc(T.foes(a.foes.length))}</h2>
${a.foes.map((f) => `<div class="row"><span>${esc(f.name)}</span><span>${esc(T.times(f.n))}</span></div>`).join('') || `<p class="note">${esc(T.noFoes)}</p>`}
<h2>${esc(T.endings(a.endings.length, a.endingsOf))}</h2>
${a.endings.map((e) => `<div class="row"><span>${esc(e)}</span><span></span></div>`).join('')}${a.wonOld ? `<p class="note">${esc(T.wonOld)}</p>` : ''}${!a.endings.length && !a.wonOld ? `<p class="note">${esc(T.noEndings)}</p>` : ''}
<h2>${esc(T.feats(a.feats.filter((f) => f.got).length, a.featsOf))}</h2>
<p class="note">${esc(T.featsNote)}</p>
${a.feats.map((f) => `<div class="row${f.got ? '' : ' dim'}"><span>${esc(f.name)}</span><span>${f.got ? esc(T.onCoil(f.c)) : ''}</span></div>`).join('')}
${recipesHtml(a, T, GEAR_NAME, ITEMS, esc)}
<h2>${esc(T.mems(a.mems.length))}</h2>
<p class="note">${esc(a.mems.length ? T.memsNote : T.noMems)}</p>
${a.mems.map((m) => `<details class="memory-row"><summary><span class="mem-head"><span>${esc(m.title || m.what[0] || '')}</span><span class="sub">${esc([...m.what, T.onCoil(m.c)].join(' · '))}</span></span></summary><div class="prose">${paras(m.text)}</div></details>`).join('')}
</section>`;
}
function renderBag() {
    const items = Object.entries(g.inventory).filter(([, n]) => n > 0);
    view.innerHTML = `<section class="page"><h1>Hammerspace</h1>
<p class="lede">Folded space grown into his omnitool at birth. Infinite, in theory. In practice it refuses a hundredth of anything (a thousandth, for cores and spirit grass), which James has filed as a design flaw. ${items.length ? 'Slightly less embarrassing than it was.' : 'Currently: a lab coat\'s worth of nothing.'}</p>
${items.map(([id, n]) => `<div class="row"><span>${esc(ITEMS[id]?.name || id)}</span><span>× ${n}${n >= itemCap(id) ? ' · full' : ''}</span><span class="sub">${esc(ITEMS[id]?.note || '')}</span></div>`).join('') || '<p class="note">Go and find something. Preferably edible.</p>'}
</section>`;
}
/** v0.11.285 (owner pick G3-A, CH-t + TL-t): the Coils so far, newest first: how each ended, its days, realm and kills, and a strip of
 *  its hours by kind (coil.js histRows). Nothing until the history has begun (the first tap after this version). */
const hrs1 = (m) => `${Math.round(m / 6) / 10} h`;
function tlStrip(tl) {
    if (!tl) return '<span class="note">from before the history</span>';
    const all = tl.reduce((a, b) => a + b, 0);
    if (!all) return '';
    const said = TL_KINDS.map((k, i) => `${TL_NAMES[k]} ${hrs1(tl[i])}`).join(', ');
    return `<span class="tl" role="img" aria-label="${esc(said)}" title="${esc(said)}">${TL_KINDS.map((k, i) => (tl[i] ? `<i class="tl-${k}" style="width:${(100 * tl[i]) / all}%"></i>` : '')).join('')}</span>`;
}
function coilsHtml() {
    const rows = histRows(g);
    if (!rows.length) return '';
    const row = (r) => `<tr><td>${r.act === 1 ? 'Act 1, ' : ''}Coil ${r.n}${r.now ? ' (now)' : ''}</td><td>${esc(r.now ? (r.why ? WHY_SHORT[r.why] || '' : 'going on') : WHY_SHORT[r.why] || '')}</td><td>${r.d}</td><td>${esc(realmName(r.r))}</td><td>${r.k == null ? '—' : r.k}</td><td>${tlStrip(r.tl)}</td></tr>`;
    const key = TL_KINDS.map((k) => `<span><i class="tl-${k}"></i>${esc(TL_NAMES[k])}</span>`).join('');
    return `<details class="coils"><summary>The Coils (${rows.length})</summary><table><thead><tr><th>Coil</th><th>Ended</th><th>Days</th><th>Realm</th><th>Kills</th><th>Time</th></tr></thead><tbody>${rows.map(row).join('')}</tbody></table><p class="tl-key">${key}</p></details>`;
}
function renderJournal() {
    const entries = g.log.slice().reverse().slice(0, 60).map((e) => `<div class="entry"><time>${clockLabel(e.at)}</time>${esc(sceneTitle(e.scene))}${shownLines(e.lines).length ? `<div class="note">${shownLines(e.lines).map((l) => dieHtml(l)).join('<br>')}</div>` : ''}</div>`).join('');
    view.innerHTML = `<section class="page"><h1>Journal</h1><p class="lede">${showChecks ? `${g.stats.checks} checks made, ${g.stats.wins} passed · ` : ''}${g.stats.kills} things that wanted to eat you, didn't · ${g.stats.meals} meals.</p>${coilsHtml()}${loreHtml(loreBoxes(g), esc)}${entries ? `${loreBoxes(g).length ? '<h2>Days</h2>' : ''}${entries}` : '<p class="note">Nothing yet. Give it a minute.</p>'}</section>`; // v0.11.292 (P60-A, LB): the lore boxes
}
function renderSaves() {
    const bak = backupList();
    const slot = (n) => {
        const raw = store.get(SLOT(n));
        const desc = raw ? descOf(raw) : 'Empty';
        return `<div class="row"><span>Slot ${n}</span><span class="note">${esc(desc)}</span><div class="btns sub"><button class="btn" data-save="${n}">Save here</button>${raw ? `<button class="btn" data-load="${n}">Load</button>` : ''}</div></div>`;
    };
    view.innerHTML = `<section class="page menu-page"><div class="btns"><button class="btn" data-menu="main">← Menu</button></div><h1>Saves</h1>
<p class="lede">The game saves itself after every choice. Slots are for keeping a moment you might want back.</p>
${slot(1)}${slot(2)}${slot(3)}
<h2>Backups</h2>
<p class="note">Kept by themselves after 5 minutes, 30 minutes and 2 hours of play, and before a risky move. Restoring one keeps this game as the "before" backup.</p>
${bak.length ? bak.map((b) => `<div class="row"><span>${esc(b.name)}</span><span class="note">${esc(descOf(b.raw))}${b.when ? ` · saved ${esc(new Date(b.when).toLocaleString())}` : ''}</span><div class="btns sub"><button class="btn" data-bak="${b.k}">Restore</button></div></div>`).join('') : '<p class="note">No backups yet.</p>'}
<h2>Move a save to another device</h2>
<div class="btns"><button class="btn" data-export="1">Download save file</button>${canSaveToFile(window.AndroidBridge) ? '<button class="btn" data-exportfile="1">Save to a file</button>' : ''}<label class="btn">Load save file<input type="file" accept="application/json,.json,text/plain,.txt" data-import="1" hidden></label></div>
${pendingFile ? `<p class="note">${esc(ASK_TEXT.file(pendingFile.there, hereDesc()))}</p><div class="btns"><button class="btn primary" data-loadfile="1">${esc(ASK_TEXT.fileBtn)}</button><button class="btn" data-loadfile="">${esc(ASK_TEXT.cancel)}</button></div>` : ''}
<div class="btns"><button class="btn" data-share="1">${esc(shareLabelText())}</button><button class="btn" data-status="1">Copy status as text</button></div>
<p class="note">Share to GitHub opens GitHub's page for a new file in the game's saves folder with this save filled in; sign in and tap "Commit changes". ${PART_TEXT.note} Copy status is for bug reports.</p>
<h2>All saves</h2>
<div class="btns"><button class="btn" data-exportall="1">Export all saves</button>${canSaveToFile(window.AndroidBridge) ? '<button class="btn" data-exportallfile="1">Save all to a file</button>' : ''}<label class="btn">Restore all saves<input type="file" accept="application/json,.json" data-import="1" hidden></label></div>
${pendingAll ? `<p class="note">This file holds a game at ${esc(descOf(pendingAll.auto))}, ${Object.keys(pendingAll.slots).length} slot${Object.keys(pendingAll.slots).length === 1 ? '' : 's'} and ${Object.keys(pendingAll.backups).length} backup${Object.keys(pendingAll.backups).length === 1 ? '' : 's'}${pendingAll.saved ? `, exported ${esc(new Date(pendingAll.saved).toLocaleString())}` : ''}${pendingAll.skipped ? ` (${pendingAll.skipped} unreadable, left out)` : ''}. Restoring replaces your autosave, slots and backups; this game is kept as the "before" backup.</p><div class="btns"><button class="btn primary" data-restoreall="1">Restore all</button><button class="btn" data-restoreall="">Cancel</button></div>` : ''}
<div class="btns"><button class="btn" data-menu="main">Back</button></div>
<p class="note" id="saveNote"></p></section>`;
}

function renderSettings() {
    view.innerHTML = `<section class="page menu-page"><div class="btns"><button class="btn" data-menu="main">← Menu</button></div><h1>Settings</h1>
<p class="lede">Kept on this phone only, for every save.</p>
<h2>The clock</h2>
<p class="note">Everything happens at once: each card moves the clock by its time.</p>
<div class="btns"><button class="btn${askFatal ? ' primary' : ''}" data-pausedeath="1">Ask before a card that ends the Coil: ${askFatal ? 'on' : 'off'}</button></div>
<div class="btns"><button class="btn${welcome.on ? ' primary' : ''}" data-welcome="1">${WELCOME_TEXT.setting(welcome.on)}</button></div>
<h2>Text size</h2>
<div class="btns">${TEXT_SIZES.map((n) => `<button class="btn${n === textSize ? ' primary' : ''}" data-textsize="${n}">${n}%</button>`).join('')}</div>
<h2>Checks</h2>
<p class="note">Cards and results don't show skill values, DCs or odds; the James tab shows the skills. Turn this on to see the numbers (for testing).</p>
<div class="btns"><button class="btn${showChecks ? ' primary' : ''}" data-showchecks="1">Show checks: ${showChecks ? 'on' : 'off'}</button></div>
<h2>References</h2>
<p class="note">James's music and his archive: real bands, songs, books and games by name, or described without names.</p>
<div class="btns">${EDITIONS.map((e) => `<button class="btn${getEdition() === e ? ' primary' : ''}" data-edition="${e}">${e === 'named' ? 'By name' : 'General'}</button>`).join('')}</div>
<h2>Saving</h2>
<div class="btns"><button class="btn${expState().off ? '' : ' primary'}" data-expremind="1">Remind me to download: ${expState().off ? 'off' : 'on'}</button></div>
${updatePanel()}
<h2>Keys (on a PC)</h2>
<p class="note">${HOTKEYS.map((h) => `<b>${esc(h.show)}</b> ${esc(h.does)}`).join(' · ')}.</p>
<h2>Credits</h2>
<details class="credits"><summary>Who and what the game is made with</summary>${CREDITS.map((c) => `<h3>${esc(c.head)}</h3>${c.lines.map((l) => `<p class="note">${md(l)}</p>`).join('')}`).join('')}</details>
<h2>What's new</h2>
<details class="wnew-all" data-wnew="1"${wnewOpen ? ' open' : ''}><summary>Every change a player sees, newest first (${NOTES.length})</summary>${notesHtml([...NOTES].reverse())}</details>
<div class="btns"><button class="btn" data-menu="main">Back</button></div>
<p class="note" id="saveNote"></p></section>`;
}

/** The main menu (v0.11.10, Selene's): on plain paper, the game hidden until Continue. */
function renderMenu() {
    if (menu === 'saves') return renderSaves();
    if (menu === 'settings') return renderSettings();
    const cont = recovery
        ? '<button class="btn primary big" data-menu="recovery">The save can\'t be opened: see the options</button>'
        : `<button class="btn primary big" data-menu="continue">${hadSave ? 'Continue' : 'Begin'}<small>${esc(sceneTitle(g.scene))} — ${esc(clockLabel(g.minutes))}${g.coil && hadSave ? ` · ${g.coil.act === 1 ? 'Act 1, ' : ''}Coil ${g.coil.n}` : ''}</small></button>`;
    view.innerHTML = `<section class="page menu-page main-menu">
<div class="mseal" aria-hidden="true">骨</div>
<h1 class="mtitle">Bone and Ash</h1>
<p class="note mver">Version <span id="menuVer">…</span> · Incremental Mode</p>
${newsBox()}<div class="mbtns">${cont}${hadSave && !recovery ? '<button class="btn big" data-new="1">New game</button>' : ''}<button class="btn big" data-menu="saves">Saves</button><button class="btn big" data-menu="settings">Settings</button>${appUpd()?.newer ? `<button class="btn big" data-menu="settings">App update available (build ${appUpd().build})<small>You have build ${appUpd().mine}. Settings → App updates; saves are kept.</small></button>` : ''}</div>
<p class="note" id="saveNote"></p></section>`;
    runningVersion().then((v) => { const el = document.getElementById('menuVer'); if (el) el.textContent = versionLabel(v, inApp(window) ? updater.mine() : 0); }); // v0.11.150 (LB)
}
function openMenu(page = 'main') {
    if (!menu && g && !recovery) autosave();
    menu = page; pendingAll = page === 'saves' ? pendingAll : null; if (page !== 'saves') pendingFile = null; // G3-A (OS-a)
    render(); window.scrollTo({ top: 0 });
}

/* ---------------- v0.11.11: announcer, hold-for-tooltip ---------------- */

const smoothScroll = () => (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
const announcer = document.createElement('div');
announcer.id = 'announce'; announcer.className = 'sr-only'; announcer.setAttribute('aria-live', 'polite');
document.body.appendChild(announcer);
let announcedScene = null;
function announce(text) { if (!text) return; announcer.textContent = ''; setTimeout(() => { announcer.textContent = String(text).replace(/\*/g, ''); }, 30); }

/** v0.11.283 (owner pick P51-A, L7-f): on a PC the tooltip opens beside the held card (app.js tipBox); the phone keeps the CSS bar. */
// RV (L5): a resize, or a scroll while the tooltip sits beside its card, closes it (it would stay where the card was)
window.addEventListener('resize', () => { if (!tipEl.hidden) { tipEl.hidden = true; tipEl.classList.remove('beside'); tipEl.style.left = tipEl.style.top = ''; } });
window.addEventListener('scroll', () => { if (!tipEl.hidden && tipEl.classList.contains('beside')) tipEl.hidden = true; }, { capture: true, passive: true });
function placeTip(b) {
    const wide = window.innerWidth >= TIP_WIDE;
    tipEl.classList.toggle('beside', wide);
    if (!wide) { tipEl.style.left = tipEl.style.top = ''; return; }
    const r = b.getBoundingClientRect(), t = tipEl.getBoundingClientRect();
    const p = tipBox(r, t.width, t.height, window.innerWidth, window.innerHeight);
    tipEl.style.left = `${p.left}px`; tipEl.style.top = `${p.top}px`;
}
const tipEl = document.createElement('div');
tipEl.id = 'tip'; tipEl.setAttribute('role', 'dialog'); tipEl.setAttribute('aria-label', 'Card details'); tipEl.hidden = true;
document.body.appendChild(tipEl);
const plain = (t) => String(t || '').replace(/\*\*?/g, '');
const itemNames = (c) => [...new Set(gives(c).map((id) => ITEMS[id]?.name || id))];
/** What a held card tells: what it can give, time, Qi, familiarity, why it's shut. No checks unless Show checks is on. */
function tipFor(b) {
    if (b.dataset.bar) { const t = { hp: 'HP', qi: 'Convergence', fed: 'Fed' }[b.dataset.bar]; return `<div class="tiphead"><b>${esc(t)}</b><button class="btn" data-tip="close" aria-label="Close">✕</button></div>${barLines(g, b.dataset.bar).map((l) => `<p>${esc(l)}</p>`).join('')}`; } // G3-A (SB-h)
    const lines = [];
    const lb = b.cloneNode(true); lb.querySelectorAll('.tag, .len, .n, .dies').forEach((e) => e.remove()); // v0.11.64: not "Starves here" in the title
    const label = plain(lb.textContent).trim();
    let ch = null, card = null, mins = 0;
    if (b.dataset.run && onQueueScreen()) {
        card = taskCards(g, SCENES).find((c) => c.id === b.dataset.run);
        const m = /^(.+):(\d+)$/.exec(b.dataset.run);
        if (m) ch = SCENES[m[1]]?.choices?.[Number(m[2])] || null;
        // v0.11.253 (owner pick P23-A, TP): the card's own dry run, as its tag (`cardHtml`): a door card counts the day's meal and sit
        // that run first (tasks.js `taskOutcome`); `taskMinutes` is the walk alone, so the tip said 2 h where the card said 3 h
        const out = card && card.status === 'open' ? safeOutcome(() => taskOutcome(g, SCENES, card.id)) : null;
        mins = out ? out.minutes : card?.minutes || 0;
    } else if (b.dataset.story != null) {
        const i = Number(b.dataset.story);
        ch = i < 1000 ? SCENES[g.scene]?.choices?.[i] || null : null;
        mins = b.disabled ? 0 : storyMinutes(i);
    } else if (b.dataset.stance && STANCES[b.dataset.stance]) { // v0.11.296 (P64-A): Fable's tagline, then the numbers
        lines.push(STANCE_TEXT.tag[b.dataset.stance], `${stanceTag(b.dataset.stance)}. Free to take or drop; it holds until you change it, this fight only.`);
    } else if (b.dataset.act) {
        const a = COMBAT_ACTIONS[b.dataset.act];
        if (a) {
            const id = b.dataset.act, songed = songPays(g, id), wl = waitLeft(g, id); // v0.11.116 (owner pick WA2)
            if (wl) lines.push((wl === 1 ? SONG_TEXT.holdNext : SONG_TEXT.holdIn.replace('{n}', wl)).replace('{move}', actionLabel(g, id, a.label)));
            if (songed) lines.push(id === 'needle' ? SONG_TEXT.holdNeedle.replace('{n}', SONG_COST.needle) : SONG_TEXT.holdSpikes.replace('{n}', SONG_COST[id])); // WB1 (FT)
            const cost = songed ? 0 : actionCost(g, a);
            const fk = a.keeps === 'blade' && fragileKnife(g) ? knifeSwings(g) : 0; // v0.11.104 (GW2, K): the fragile knife lasts a few swings
            const formedKnife = fk && g.combat?.bladeFormed; // v0.11.104 (SH1, L2): a sung knife costs nothing more; say what it has left
            if (formedKnife) { const left = fk - (g.combat.knifeSw || 0); lines.push(`Formed; ${left} swing${left === 1 ? '' : 's'} left.`); }
            else if (cost) lines.push(`Costs ${cost} Qi${fk ? ` to form; it shatters after ${fk} swing${fk === 1 ? '' : 's'}` : a.keeps ? ' to form, then free this fight' : ''}.`);
            if (a.salve) lines.push(`Heals ${salveHeal(g)} HP (${Math.round(100 * SALVE_HEAL)}% of max) and gives ground this round; ${g.inventory.bracket_salve || 0} held; once a fight.`); // v0.11.295 (P63 review L2)
            if (a.guard) { lines.push(`${a.salve ? 'Giving ground' : 'Guarding'}: defence +${n1(guardBonus(g) + stanceDef(g, true))} this round.`); /* P63 review L2: not "Braces" (the armour's Brace) */ if (bigBlowNow(g)) lines.push(TELL_TEXT.holdBig); if (lungeNow(g)) lines.push(TELL_TEXT.holdYuki); } // v0.11.113 (DA1): any guard covers Yuki from a shown lunge
            if (a.field) lines.push(`A field of bone spikes for ${FIELD_ROUNDS} rounds: ${fieldDamage(g)} back to each attacker. Once a fight.`);
            if (a.stagger && !songed) lines.push('Staggers what it hits.');
            if (a.reach) lines.push('A clean hit holds the enemy off for the round.');
            if (a.sweep) lines.push('Swings on into a second enemy, if one is standing; each is checked on its own.'); // v0.11.107 (NK1)
            if (a.pierce) lines.push('Raw Qi: it ignores the enemy\'s armour.'); // v0.11.95 (review)
            if (airStrike(g, b.dataset.act)) lines.push(AIR_TEXT.hold); // v0.11.112 (FF1)
            if (a.qshield) lines.push(`Soaks ${qiShield(g)} damage this round; does not cover Yuki.`);
            if (a.remark) lines.push(postureNow(g) ? (postureCount(g) > 1 ? SAY_TEXT.holdNowMany : SAY_TEXT.holdNow) : SAY_TEXT.hold); // v0.11.114 (PA2, SS); v0.11.279 (P47-B, L3): two or more speakers
            if (showChecks) { const d = actionDmg(g, a); if (d[1] > 0) lines.push(`${a.skill} · ${n1(stanceHit(g, d[0]))}–${n1(stanceHit(g, d[1]))} damage.`); } // the P64 review's M2: through the stance, as the card
        }
    } else if (b.dataset.flee) lines.push('Tries to get away. Not every fight lets you.');
    else if (b.dataset.yield) lines.push(SPAR_TEXT.yieldHold); // v0.11.114 (PA2, YD)
    else if (b.dataset.med) { const mc = medCards(g, SCENES).find((m) => m.id === b.dataset.med); if (mc?.open) mins = mc.minutes || 0; }
    if (/^mer:|^med:mer:/.test(b.dataset.run || b.dataset.med || '')) lines.push(`The map: ${meridianRow(g)}.`, 'Up to 2 hours and 2 Qi a sitting; the channel opens when its hours are done.'); // v0.11.13 (E1): the meridian screen's map, here now
    if (ch) {
        const items = itemNames(ch);
        if (items.length) lines.push(`Can bring back: ${items.join(', ')}.`);
        if (choiceQi(g, ch)) lines.push(`Costs ${ch.qi} Qi.`); // v0.11.109 (FQ1): not for a sung crossing he flies
        if (ch.combat) { lines.push('Leads to a fight.'); const th = b.dataset.story != null && !b.disabled ? threatOf(g, SCENES, Number(b.dataset.story)) : null; if (th != null) lines.push((th.fists ? THREAT_TEXT.fists : THREAT_TEXT.hold)[th.band]); } // v0.11.117 (TW1); TX1 (UB): the brawl's own line
    }
    // v0.11.286 (owner pick G4-A, L4-w): a week's card says its week and its one run, not a "Takes" beside the run's own time
    const wk = card?.week && card.kind === 'work' && weekHub(g) ? Math.round(((card.minutes || 0) * NEW_LENGTH) / cardSpeed(card.fam || 0)) : 0;
    if (wk) lines.push(`This week: ${WEEK_MULT} runs, ${durLabel(wk * WEEK_MULT)}${mins && mins < wk * WEEK_MULT ? `; ${durLabel(mins)} of it today, at once` : ', at once'}.`);
    else if (mins) lines.push(`Takes ${durLabel(mins)}, at once.`); // v0.11.64: every card at once
    { const id0 = b.dataset.run || b.dataset.med || ''; const k = medActivity(id0) || (/^(.+):(\d+)$/.test(id0) && isSitChoice(SCENES[id0.split(':')[0]]?.choices?.[Number(id0.split(':')[1])], id0.split(':')[0]) ? 'sit' : null); if (k) lines.push(useLine(g, k)); } // v0.11.15: speed by use
    if (card && (card.kind === 'work' || card.kind === 'door')) lines.push(`Familiarity: ${FAM[card.tier].name}${card.next != null ? `, ${card.fam} of ${card.next} to ${FAM[card.tier + 1].name}` : ' (the top)'}.${card.kind === 'work' ? ' Familiar work goes faster.' : ''}`); // v0.11.140 (RV1, DS): a door card too (its walk speeds up), no new words
    { const fn = famNext(card); if (fn) lines.push(wk ? `One run ${durLabel(fn.now)}; ${durLabel(fn.then)} at ${fn.name} (${fn.at}), ×${Math.round(fn.speed * 10) / 10} speed.` : `At ${fn.name} (${fn.at}): ×${Math.round(fn.speed * 10) / 10} speed; one run ${durLabel(fn.now)} → ${durLabel(fn.then)}.`); else if (wk) lines.push(`One run ${durLabel(wk)}.`); } // G3-A (FE-t): a work card's next step; L4-w: a week's card by its one run
    if (card && card.status === 'late') lines.push('It would end past midnight, when the day is over. Sleep.');
    else if (card && card.status !== 'open') { const sp = card.status === 'tomorrow' && weekHub(g) ? spacedClosed(g, SCENES).find((x) => x.id === card.id) : null; lines.push(sp ? `Not now: ${sp.note}.` : 'Done for today. Back tomorrow.'); } // v0.11.225 (RV1, L1): a spaced card says its day, as its tag
    if (b.disabled && !card) { const tag = b.querySelector('.tag')?.textContent; lines.push(tag ? `Not now: ${tag}.` : 'Not now.'); }
    if (showChecks && card?.tag) lines.push(`Check: ${card.tag}`);
    if (!lines.length) lines.push('Nothing more to tell. Tap it to find out.');
    return `<div class="tiphead"><b>${esc(label)}</b><button class="btn" data-tip="close" aria-label="Close">✕</button></div>${lines.map((l) => `<p>${esc(l)}</p>`).join('')}`;
}
let holdTimer = null, holdStart = null, swallowUntil = 0, swallowBtn = null;
const HOLD_MS = 500;
function cancelHold() { if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; } }
view.addEventListener('pointerdown', (ev) => {
    const b = ev.target.closest('button.card, button.choice, .status .bar[data-bar]'); // G3-A (SB-h): a status bar too
    if (!b || menu || !g) return;
    cancelHold();
    holdStart = { x: ev.clientX, y: ev.clientY };
    holdTimer = setTimeout(() => {
        holdTimer = null;
        try { tipEl.setAttribute('aria-label', 'Card details'); tipEl.innerHTML = tipFor(b); tipEl.hidden = false; placeTip(b); swallowUntil = Date.now() + 1500; swallowBtn = b; } catch (err) { showError(err); }
    }, HOLD_MS);
});
view.addEventListener('pointermove', (ev) => { if (holdStart && Math.hypot(ev.clientX - holdStart.x, ev.clientY - holdStart.y) > 10) cancelHold(); });
['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => view.addEventListener(t, cancelHold));
view.addEventListener('contextmenu', (ev) => { if (ev.target.closest('button.card, button.choice, .status .bar[data-bar]')) ev.preventDefault(); });
// the tap that ends a hold must not run the card
document.addEventListener('click', (ev) => { if (Date.now() < swallowUntil && swallowBtn && ev.target.closest('button') === swallowBtn) { swallowUntil = 0; swallowBtn = null; ev.stopPropagation(); ev.preventDefault(); } }, true);
tipEl.addEventListener('click', (ev) => { if (ev.target.closest('[data-tip]')) tipEl.hidden = true; });
/** v0.11.300 (owner pick P68-A, TL): a footnote word's box, in the hold-tip's place (a tap, or Enter / Space on the word). */
function openWord(el) {
    const h = wordTipHtml(el.dataset.fn, esc);
    if (!h) return;
    tipEl.setAttribute('aria-label', wordName(el.dataset.fn)); // RV-A (L6)
    tipEl.innerHTML = h; tipEl.hidden = false; placeTip(el);
}
view.addEventListener('keydown', (ev) => { const fn = ev.target?.closest?.('[data-fn]'); if (fn && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); ev.stopPropagation(); openWord(fn); } });
// v0.11.285 (owner pick G3-A, HK-t): the keys, from one table (app.js HOTKEYS): 1–9 the open cards or choices in order, Esc, the tabs
document.addEventListener('keydown', (ev) => {
    const typing = !!ev.target?.closest?.('input, select, textarea, [contenteditable="true"]');
    const k = hotkeyOf(ev, typing);
    if (!k) return;
    if (k.esc) { if (!tipEl.hidden) tipEl.hidden = true; else if (menu && menu !== 'main') openMenu('main'); else return; ev.preventDefault(); return; }
    if (menu || !g || recovery) return; // in the game only
    if (k.tab) { ev.preventDefault(); setTab(k.tab); return; }
    const open = [...view.querySelectorAll('button.card:not([disabled]), button.choice:not([disabled])')].filter((b) => b.offsetParent !== null && !b.closest('.tag'));
    const b = open[k.card];
    if (b) { ev.preventDefault(); b.click(); }
});
view.addEventListener('toggle', (ev) => {
    const d = ev.target;
    if (d.matches?.('[data-wnew]') && d.isConnected) wnewOpen = d.open; // v0.11.150 (RW1, KO)
    if (d.dataset?.rid) { const id = Number(d.dataset.rid); if (d.open) openResults.add(id); else openResults.delete(id); }
    if (d.dataset?.grp != null && d.isConnected) setGroupOpen(d.dataset.grp, d.open, d.dataset.dflt === '1'); // v0.11.67 (D2)
    if (d.dataset?.arch && d.isConnected) { if (d.open) archOpen.add(d.dataset.arch); else archOpen.delete(d.dataset.arch); } // v0.11.299 (owner pick P67-A): the Archive's two folds
    if (d.dataset?.faq && d.isConnected) { if (d.open) { faqOpen.add(d.dataset.faq); if (faqSeen(faqLoad(), d.dataset.faq)) { faqSave(); faqUpdate(); } d.querySelector('.fnew')?.remove(); } else faqOpen.delete(d.dataset.faq); } // v0.11.83
}, true);

/* ---------------- v0.11.83: the FAQ (owner picks P1 + T1 + R1; Selene's, js/core/faq.js) ---------------- */

let faqSt = null, faqQ = '', faqFrom = null, faqKey = '';
const faqOpen = new Set(); // the entries open on the page (kept when the tab is left and come back to, until a reload)
const faqLoad = () => faqSt || (faqSt = faqState(store.get(FAQ_KEY)));
const faqSave = () => store.set(FAQ_KEY, faqText(faqSt));
/** Unlock what this game has reached (every redraw), and show the tab's dot while an entry is new. */
function faqUpdate() {
    const st = faqLoad();
    if (g && faqCheck(st, g, { meditate: canMeditate(g, SCENES) })) faqSave();
    const b = document.querySelector('#tabs button[data-tab="faq"]');
    if (b) { const on = tab !== 'faq' && faqHasNew(st); b.classList.toggle('new', on); b.setAttribute('aria-label', on ? 'FAQ, new questions' : 'FAQ'); }
}
function renderFaq() {
    const st = faqLoad();
    const list = faqList(st, g);
    const k = `${JSON.stringify(st.u)}|${g?.coil?.n}|${Object.keys(st.w || {}).length}`; // v0.11.300 (P68-A, FQ): a word met redraws the Words entry
    if (faqKey === k && view.querySelector('#faq-list')) return; // nothing new: keep the page as it is (open entries, the search box's focus)
    faqKey = k;
    const firstNew = list.findIndex((e) => e.isNew);
    view.innerHTML = `<section class="page faq-page"><h1>FAQ</h1>
<p class="lede">How Bone and Ash works. Tap a question to open it. New questions appear as James gets further.</p>
<label class="faqs"><span class="note">Search</span><input type="search" id="faq-q" placeholder="Search the FAQ" autocomplete="off" value="${esc(faqQ)}"></label>
<p class="note" id="faq-none" hidden>No question matches. Try another word.</p>
<div class="faq" id="faq-list">${list.map((e, i) => `<details data-faq="${esc(e.q)}"${i === firstNew || faqOpen.has(e.q) ? ' open' : ''}><summary>${esc(e.q)}${e.isNew ? ' <span class="fnew">new</span>' : ''}</summary><p>${e.a}</p>${e.y ? `<p class="faq-yuki"><b>Yuki:</b> <i>${esc(e.y)}</i></p>` : ''}</details>`).join('')}</div>
</section>`;
    if (firstNew >= 0) { faqOpen.add(list[firstNew].q); if (faqSeen(st, list[firstNew].q)) faqSave(); } // seen now (its tag goes with the toggle event a details drawn open fires, as in Selene's)
    if (faqQ) faqFilter(false);
}
/** Search: only the questions whose question or answer holds every word typed; they open while searching. */
function faqFilter(open) {
    const words = faqQ.toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    view.querySelectorAll('details[data-faq]').forEach((d) => {
        const ok = faqMatch(d.dataset.faq, d.querySelector('p')?.textContent || '', words);
        d.hidden = !ok; if (ok) n += 1;
        if (ok && open && words.length) d.open = true;
    });
    const none = document.getElementById('faq-none'); if (none) none.hidden = n > 0;
}
view.addEventListener('input', (ev) => { if (ev.target.id === 'faq-q') { faqQ = ev.target.value; faqFilter(true); } });
/** Opened from another tab: that tab's entry opens and scrolls into view. */
function faqFocus() {
    const q = FAQ_TAB[faqFrom]; faqFrom = null;
    if (!q || faqQ) return;
    const d = [...view.querySelectorAll('details[data-faq]')].find((x) => x.dataset.faq === q);
    if (!d) return;
    d.open = true; faqOpen.add(q);
    d.scrollIntoView({ block: 'start' });
}

/* ---------------- wiring ---------------- */

/** v0.11.210 (owner pick N1, SC): on a PC the cards column (.below) scrolls on its own and every redraw rebuilt it at the top (a + on
 *  the plan's rows 682 → 0 px at 1366x768). Its scroll is kept across a redraw of the same screen (the scene, a fight or not); a new
 *  screen starts at the top. Results keep starting at the top (the newest entry). On the phone .below does not scroll: nothing changes.
 *  RV1 (M1): the screen drawn last is remembered (`drawnKey`, set after each draw): the tap has changed the game before the redraw, so
 *  the key is compared with what was on screen, not with the game before the draw (a new scene opened at the old column's scroll). */
let drawnKey = '';
const screenKey = () => (tab === 'story' && g && !menu ? `${g.scene}|${g.combat ? 1 : 0}` : '');
function colScroll() {
    const el = document.querySelector('#view .below'), was = drawnKey, y = el ? el.scrollTop : 0;
    return () => {
        const key = screenKey();
        drawnKey = key;
        if (!y || !key || key !== was) return;
        const n = document.querySelector('#view .below'); if (n) n.scrollTop = y;
    };
}
function render() {
    document.querySelectorAll('#tabs button').forEach((b) => b.setAttribute('aria-current', b.dataset.tab === tab ? 'page' : 'false'));
    document.body.classList.toggle('menu-on', !!menu);
    if (menu) return renderMenu();
    if (recovery) return renderRecovery();
    faqUpdate(); // v0.11.83: unlock what the game has reached; the tab's dot
    const keep = colScroll(); // v0.11.210 (owner pick N1, SC)
    const wasKey = drawnKey;
    ({ story: renderStory, sheet: renderSheet, bag: renderBag, journal: renderJournal, archive: renderArchive, faq: renderFaq })[tab]();
    keep();
    if (drawnKey !== wasKey && !tipEl.hidden) tipEl.hidden = true; // v0.11.300 RV-A (L4): a box shuts when a new screen is drawn
    if (tab === 'story' && g && g.scene !== announcedScene) { announcedScene = g.scene; announce(g.combat ? `A fight: ${sceneTitle(g.scene)}` : val(SCENES[g.scene]?.title) || ''); }
}
/** v0.11.11: each tab keeps its scroll; the Story tab starts at the top again on a new scene. */
const scrollPos = {};
function setTab(t) {
    tipEl.hidden = true;
    const col = () => document.querySelector('#view .below')?.scrollTop || 0; // v0.11.210 (RV1, L6): the PC's cards column too
    if (t === 'menu') { if (!menu) scrollPos[tab] = { y: window.scrollY, scene: g?.scene, col: col() }; openMenu('main'); return; }
    if (!menu) scrollPos[tab] = { y: window.scrollY, scene: g?.scene, col: col() };
    faqFrom = t === 'faq' && tab !== 'faq' && !menu ? tab : null; // v0.11.83: the FAQ opens the entry for the tab you came from
    menu = null; tab = t; render();
    const p = scrollPos[t];
    const same = p && (t !== 'story' || p.scene === g?.scene);
    window.scrollTo({ top: same ? p.y : 0 });
    if (same && p.col) { const n = document.querySelector('#view .below'); if (n) n.scrollTop = p.col; } // RV1 (L6)
    if (t === 'faq') faqFocus(); // after the scroll is restored
}

view.addEventListener('click', (ev) => {
    const fn = ev.target.closest('[data-fn]'); // v0.11.300 (P68-A, TL): a footnote word's box
    if (fn) { openWord(fn); return; }
    const b = ev.target.closest('button');
    if (!b) return;
    if (recovery && !menu) { onRecovery(b); return; }
    if (g && !menu) tlKind = b.dataset.act || b.dataset.flee || b.dataset.yield ? 'fights' : b.dataset.run || b.dataset.med || b.dataset.week ? 'cards' : b.dataset.story != null ? 'story' : tlKind; // G3-A (TL-t)
    if (b.dataset.act || b.dataset.stance || b.dataset.flee || b.dataset.yield || b.dataset.run || b.dataset.med || b.dataset.week) { // v0.11.64: cards act at once, so they get the double-tap guard too; v0.11.296 (the P64 review's L8): the stances too
        const now = Date.now();
        if (now - lastPress < 400) return; // double-tap guard: a fast second tap must not take the next scene's choice
        lastPress = now;
    }
    try {
        if (b.dataset.run) { doTask(b.dataset.run); return; } // v0.11.64: at once (was: run now, ahead of the queue)
        if (b.dataset.plan) { // v0.11.204 (W1, P1): a count on the week's plan
            const p = planEnsure(g); if (!p) { render(); return; }
            planStep(g, b.dataset.plan, Number(b.dataset.d || 0)); autosave(); render(); return; // P52-A (KR-k): a card's amount kept and what is left by one; v0.11.210 (N1, DC-a): a Meditate row or a door as before
        }
        if (b.dataset.week === 'run') { const p = planEnsure(g); if (p) runPlan(); autosave(); render(); window.scrollTo({ top: 0, behavior: smoothScroll() }); const bl = document.querySelector('#view .below'); if (bl) bl.scrollTop = 0; return; } // v0.11.210 (SC): a run is a new page of the week
        if (b.dataset.week === 'clear') { planClear(g); autosave(); render(); return; } // RV1 (TG11): week.js planClear
        if (b.dataset.menu) {
            const m = b.dataset.menu;
            if (m === 'continue' || m === 'recovery') { hadSave = true; setTab('story'); return; } // v0.11.210 (owner pick N1, MS): setTab closes the menu itself, so the menu's own scroll is not kept as the game's (35 px at 1366x768, 130%)
            openMenu(m); return;
        }
        if (b.dataset.welcomeclose) { welcomeCard = null; render(); return; } // WB-y
        if (b.dataset.newsclose) { news = []; render(); return; } // v0.11.150 (WN): the box closes for this visit (the version is already kept)
        if (b.dataset.textsize) { textSize = Number(b.dataset.textsize); store.set(TEXT_SIZE_KEY, String(textSize)); applyTextSize(); render(); return; }
        if (b.dataset.edition) { store.set(EDITION_KEY, setEdition(b.dataset.edition)); render(); return; } // v0.11.182 (ES)
        if (b.dataset.showchecks) { showChecks = !showChecks; store.set(SHOW_CHECKS_KEY, showChecks ? '1' : '0'); render(); return; }
        if (b.dataset.bak) {
            let next;
            try { next = checkScene(deserialize(store.get(BAK_KEY(b.dataset.bak)))); } catch (err) { note(`That backup can't be loaded: ${err.message}`); return; }
            if (g && !askTwice(`bak:${b.dataset.bak}`, ASK_TEXT.restore(descOf(store.get(BAK_KEY(b.dataset.bak))), hereDesc()))) return; // v0.11.286 (G4-A, L5-a): a second tap, as a load
            if (staleStop()) return; // RV-A (M2-r)
            backupBefore('restoring a backup');
            g = next; lastResult = null; lastReply = []; combatLog = null; autosave(); setTab('story');
            return;
        }
        if (b.dataset.share) { shareToGitHub().catch((err) => note(`Sharing didn't work: ${err.message || err}`)); return; }
        if (b.dataset.status) {
            statusText().then((text) => copyText(text, () => note('Status copied. Paste it into the chat.'), () => note(shareText(`bone-and-ash-status-${stamp()}.txt`, text) ? FILE_TEXT.statusShared : 'The status could not be copied.')), (err) => note(`No status: ${err.message || err}`)); // EX1 (CP)
            return;
        }
        if (b.dataset.exportall || b.dataset.exportallfile) { const how = exportAll(!!b.dataset.exportallfile); note(how === 'download' ? FILE_TEXT.allDownloaded : how === 'share' ? FILE_TEXT.share : ''); return; } // EX1: the file picker answers through onAndroidExport
        if (b.dataset.loadfile != null) { // G3-A (OS-a): the file's line seen, then Load it or Cancel
            const p = pendingFile; pendingFile = null;
            if (!b.dataset.loadfile || !p) { render(); return; }
            if (staleStop()) return; // RV-A (M2-r)
            backupBefore('loading a save file');
            g = p.next; autosave(); lastResult = null; lastReply = []; combatLog = null; setTab('story');
            return;
        }
        if (b.dataset.restoreall != null) {
            const p = pendingAll; pendingAll = null;
            if (!b.dataset.restoreall || !p) { render(); return; }
            if (staleStop()) return; // RV-A (M2-r): no slot, backup or save of the file's is written in a copy left behind
            try { restoreAll(p); } catch (err) { render(); note(`Nothing was changed: ${err.message}`); return; }
            setTab('story');
            return;
        }
        if (b.dataset.expremind) { const o = expState(); o.off = !o.off; if (!o.off) { o.t = Date.now(); o.pl = bakMeta().play; } expWrite(o); render(); return; }
        if (b.dataset.updauto || b.dataset.updinst) { const k = b.dataset.updauto ? 'auto' : 'autoInstall'; upd[k] = !upd[k]; store.set(UPDATE_KEY, JSON.stringify(upd)); render(); return; } // v0.11.147 (UP1)
        if (b.dataset.updcheck) { checkAppUpdate(true); return; }
        if (b.dataset.updgo) { updater.start(); return; }
        if (b.dataset.welcome) { welcome.on = !welcome.on; welcomeKeep(); render(); return; } // WB-y
        if (b.dataset.pausedeath) { askFatal = !askFatal; store.set(PAUSE_DEATH_KEY, askFatal ? '1' : '0'); render(); return; }
        if (b.dataset.readall) { readAllScene = `${g.scene}#${g.coil?.n || 1}`; render(); return; } // v0.11.35 (P1-a)
        if (b.dataset.skip) { // v0.11.35 (P1-a): the stretch read before, at once; each choice as a tap would take it
            const now = Date.now();
            if (now - lastPress < 400) return;
            lastPress = now;
            try {
                const rel0 = relSnap();
                const r = skipRun(g, SCENES);
                land('Skip to the next choice', r.lines, false, rel0); // v0.11.68
                autosave(); render(); window.scrollTo({ top: 0, behavior: smoothScroll() });
            } catch (err) { lastResult = { lines: [String(err.message || err)], fail: true }; lastReply = []; render(); showError(err); }
            return;
        }
        if (b.dataset.story != null) {
            const now = Date.now();
            if (now - lastPress < 400) return;
            lastPress = now;
            playChoice(Number(b.dataset.story)); return; // v0.11.37 (C-a): every story choice at once, the clock moved
        }
        if (b.dataset.med) {
            const id = b.dataset.med; // v0.11.64: at once (was: a bar, then the work)
            const mc = medCards(g, SCENES).find((m) => m.id === id);
            if (!fatalOk(id, mc?.open ? medOutcome(id) : null)) return;
            const rel0 = relSnap();
            const r = runMed(g, SCENES, id);
            const label = mc ? plain(mc.label).replace(/:.*$/, '').replace(/ \(.*$/, '').replace(/\.$/, '') : 'Meditate';
            land(label, r.lines, false, rel0); // v0.11.68
            if (r.moved) window.scrollTo({ top: 0, behavior: smoothScroll() });
            autosave(); render();
            return;
        }
        if (b.dataset.bite) {
            if (!coilActive(g)) return; // v0.11.106 (Fable's review of RA1, medium 1): only where the Coil can turn
            if (Date.now() - biteArmed < ASK_MIN_MS) return; // L5-a: a double tap is one tap
            if (Date.now() - biteArmed > 4000) { biteArmed = Date.now(); note(`Tap Bite the tail again to end this Coil. Everything in the hammerspace is lost; what James learned is not. ${tabWhy(g) === 'choice' ? ' By choice, it adds nothing to the faster learning.' : tabWhy(g) === 'clear' ? ` Act 1 is won: this bite adds to the faster learning (the next Coil learns ×${fmtMult(coilMultNext(g, false))}).` : ''}`); return; }
            biteArmed = 0;
            const mem0 = memKeys(g); // the P64 review's L2: the tab's Bite keeps a memory as a story choice's does (land)
            endCoil(g, tabWhy(g), g.scene); // v0.11.86 (Fable review): at a lost tribute or Shen Qiu, that loss's bite
            lastResult = null; lastReply = []; goTo(g, SCENES, 'coil_end');
            try { noteRecords(g); if ([...memKeys(g)].some((k) => !mem0.has(k))) { const v = sceneView(g, SCENES); noteMemory(g, mem0, { title: v.title, text: v.text, moved: true, scene: g.scene }); } } catch { /* the records never stop a tap */ }
            autosave(); setTab('story');
            return;
        }
        if (b.dataset.panel) { panel = b.dataset.panel; if (panel === 'results') unseen = 0; render(); return; }
        if (b.dataset.nonext) { store.set(NONEXT_KEY, '1'); render(); return; } // v0.11.72 (N1)
        if (b.dataset.yuki) { const yl = yukiLane(g); setYuki(g, !yl.on); autosave(); render(); return; }
        if (b.dataset.thread != null) { const i = Number(b.dataset.thread); threadPick = threadPick?.i === i ? null : { i, g, scene: g.scene }; render(); return; } // v0.11.286 (G4-A, UI)
        if (b.dataset.thpick != null) { const [i, id] = b.dataset.thpick.split('|'); if (setThread(g, SCENES, Number(i), g.scene, id || null)) autosave(); threadPick = null; render(); return; }
        if (b.dataset.stance) { if (setStance(g, g.combat?.stance === b.dataset.stance ? null : b.dataset.stance)) autosave(); render(); return; } // v0.11.296 (P64-A): free, no round; a second tap drops it
        if (b.dataset.act) {
            const wl = waitLeft(g, b.dataset.act); // v0.11.116 (WA2, CDB): a waiting card says when it is ready and does nothing
            if (wl) { const a = COMBAT_ACTIONS[b.dataset.act]; note((wl === 1 ? SONG_TEXT.holdNext : SONG_TEXT.holdIn.replace('{n}', wl)).replace('{move}', actionLabel(g, b.dataset.act, a.label))); return; }
            const rel0 = relSnap(); const fightTitle = sceneTitle(g.scene);
            const out = combatStep(g, b.dataset.act);
            combatLog = out.lines;
            if (out.done) { const lines = out.lines.slice(); lines.push(...goTo(g, SCENES, out.next)); land(fightTitle, lines, out.done === 'lose', rel0, { quiet: false }); combatLog = null; } // v0.11.68
            autosave(); render();
        } else if (b.dataset.flee || b.dataset.yield) {
            if (b.dataset.yield && Date.now() - yieldArmed < ASK_MIN_MS) return; // L5-a
            if (b.dataset.yield && Date.now() - yieldArmed > 4000) { yieldArmed = Date.now(); note(SPAR_TEXT.yieldConfirm); return; } // v0.11.114 (PB1, YC; review low 1): a second tap, as Bite the tail
            yieldArmed = 0;
            const rel0 = relSnap(); const fightTitle = sceneTitle(g.scene);
            const out = b.dataset.yield ? combatYield(g) : combatFlee(g); // v0.11.114 (PA2, YD): Yield ends it as Run's loss does
            combatLog = out.lines;
            if (out.done) { const lines = out.lines.slice(); lines.push(...goTo(g, SCENES, out.next)); land(fightTitle, lines, out.done === 'lose', rel0, { quiet: false }); combatLog = null; } // v0.11.68
            autosave(); render();
        } else if (b.dataset.new) {
            if ((menu || tab !== 'story') && hadSave && !confirmNew(b.dataset.new)) return; // RV1 (L3): no autosave yet, nothing to warn about
            if (staleStop()) return; // RV-A (M2-r)
            backupBefore('a new game');
            g = freshGame(); // v0.11.226 (FP1, NG): every new game on the long calendar (v0.11.203's test switch gone)
            hadSave = true; // RV1 (L3): the new game's autosave exists from now on
            lastResult = null; lastReply = []; combatLog = null; autosave(); setTab('story');
        } else if (b.dataset.tabGo) {
            setTab(b.dataset.tabGo);
        } else if (b.dataset.save) {
            const n = b.dataset.save, there = store.get(SLOT(n)); // G3-A (OS-a): a full slot asks for a second tap, naming both games
            if (there && !askTwice(`save${n}`, ASK_TEXT.save(n, descOf(there), hereDesc()))) return;
            if (staleStop()) return; // RV-A (M2-r): a copy left behind keeps its game with Download now
            writeKey(SLOT(n), serialize(g)); render(); note('Saved.');
        } else if (b.dataset.load) {
            let next;
            try { next = checkScene(deserialize(store.get(SLOT(b.dataset.load)))); } catch (err) { note(`Slot ${b.dataset.load} can't be loaded: ${err.message}`); return; }
            if (g && !askTwice(`load${b.dataset.load}`, ASK_TEXT.load(b.dataset.load, descOf(store.get(SLOT(b.dataset.load))), hereDesc()))) return; // G3-A (OS-a)
            if (staleStop()) return; // RV-A (M2-r)
            backupBefore(`loading slot ${b.dataset.load}`);
            g = next; lastResult = null; lastReply = []; combatLog = null; autosave(); setTab('story');
        } else if (b.dataset.export || b.dataset.exportfile) {
            const how = exportText(saveFileName(), serialize(g), !!b.dataset.exportfile); expMark(); // EX1
            if (how === 'share') note(FILE_TEXT.share);
        }
    } catch (err) {
        lastResult = { lines: [String(err.message || err)], fail: true }; lastReply = []; render();
        if (!(err instanceof SaveError)) showError(err);
    }
});
view.addEventListener('change', (ev) => { // v0.11.211 (owner pick PR2 + PK1): a row's place on Plan the week
    const sel = ev.target.closest('select[data-prio]');
    if (!sel || !g) return;
    const key = sel.dataset.prio;
    try { planPrio(g, SCENES, key, Number(sel.value)); autosave(); render(); } catch (err) { showError(err); return; } // RV1 (L3): as the click handler
    const again = [...document.querySelectorAll('select[data-prio]')].find((e) => e.dataset.prio === key); // RV1 (M1): the keyboard stays on its row
    if (again) again.focus({ preventScroll: true });
});
view.addEventListener('change', async (ev) => {
    const inp = ev.target.closest('input[data-import]');
    if (!inp || !inp.files?.[0]) return;
    let next;
    try {
        const text = await unpackText(await inp.files[0].text());
        inp.value = '';
        const all = readAll(text); // v0.11.9: an all-saves file asks first
        if (all) { pendingAll = all; render(); return; }
        next = checkScene(deserialize(text));
        if (g) { pendingFile = { next, there: descOf(serialize(next)) }; render(); return; } // G3-A (OS-a): with a game on, the file's line first
    } catch (err) { inp.value = ''; note(`That file can't be loaded: ${err.message}`); return; }
    if (staleStop()) return; // RV-A (M2-r)
    backupBefore('loading a save file');
    g = next; autosave(); lastResult = null; lastReply = []; setTab('story');
});
document.getElementById('tabs').addEventListener('click', (ev) => { const b = ev.target.closest('button[data-tab]'); if (b) setTab(b.dataset.tab); });

let newArmed = 0;
let biteArmed = 0;
let yieldArmed = 0; // v0.11.114 (PB1, YC)
let newKind = ''; // v0.11.203 (T1, TS1): the second tap must be on the same button (v0.11.226, FP1: one New game button left)
function confirmNew(kind = '1') {
    if (newKind === kind && Date.now() - newArmed < ASK_MIN_MS) return false; // L5-a: a double tap is one tap
    if (secondTap(newArmed, Date.now(), 4000) && newKind === kind) return true;
    newArmed = Date.now(); newKind = kind;
    note('Tap New game again to start over. Your autosave will be replaced (slots are kept).');
    return false;
}
function note(t) { const n = document.getElementById('saveNote'); if (n) n.textContent = t; }

/* ---------------- v0.11.147 (owner pick UP1): the Android app's update check, Selene's (js/core/update.js) ---------------- */

const upd = updPrefs(store.get(UPDATE_KEY)); // the two switches, kept on this phone
// v0.11.147 (RV1, TC): the rules live in update.js (makeUpdater); main.js only says what is on screen and draws
const updater = makeUpdater({
    bridge: () => (inApp(window) ? window.AndroidBridge : null),
    fetch: (url, opts) => fetch(url, opts),
    setTimeout: (f, ms) => setTimeout(f, ms), clearTimeout: (t) => clearTimeout(t),
    save: () => { if (g && !recovery) closeSave(); }, // the game saved before the installer replaces the app (the same key: the saves stay)
    screen: () => (menu === 'settings' ? 'settings' : menu === 'main' ? (Date.now() - newArmed < 4000 ? 'main-armed' : 'main') : null), // NA
    redraw: () => render(),
    status: (msg) => { const el = document.getElementById('updSt'); if (el) el.textContent = msg; },
    autoInstall: () => upd.autoInstall,
});
let news = []; // v0.11.150 (WN): the What's new notes shown on the menu this visit (newest first)
let wnewOpen = false; // v0.11.150 (RW1, KO): Settings → What's new stays open across redraws
const notesHtml = (list) => `<ul class="wnew">${list.map(([v, t]) => `<li><b>${esc(v)}</b>: ${esc(t)}</li>`).join('')}</ul>`;
/** v0.11.150 (WN): the menu's What's new box. */
function newsBox() {
    if (!news.length) return '';
    return `<div class="wnew-box" role="status"><div class="wnew-head"><b>What's new</b><button class="btn" data-newsclose="1" aria-label="Close What's new">✕</button></div>${notesHtml(news)}<p class="note">The whole list: Settings → What's new.</p></div>`;
}
const appUpd = () => updater.st.found; // { build, mine, newer, unknown? } from the last check
/** Settings → App updates in the app; in a browser, one line with the app's link. */
function updatePanel() {
    if (!inApp(window)) return `<h2>Android app</h2>
<p class="note">In a browser the game is always the newest version. The Android app (saves apart from the browser's): <a href="${APK_URL}" rel="noopener">${esc(APK_URL)}</a></p>`;
    const u = appUpd(), mine = updater.mine(), go = u?.newer && !updater.st.busy;
    return `<h2>App updates</h2>
<p class="note">Installed: ${mine ? `build ${mine}` : 'unknown build'}${u ? ` · latest on GitHub: build ${u.build}` : ''}. An update installs over this app and keeps your saves.</p>
<div class="btns"><button class="btn${upd.auto ? ' primary' : ''}" data-updauto="1">Check at start: ${upd.auto ? 'on' : 'off'}</button><button class="btn${upd.autoInstall ? ' primary' : ''}" data-updinst="1">Install automatically: ${upd.autoInstall ? 'on' : 'off'}</button></div>
<p class="note">Install automatically downloads a new build as soon as it is found (from the menu or Settings) and opens Android's installer, which still asks you to confirm.</p>
<div class="btns"><button class="btn" data-updcheck="1">Check now</button><button class="btn${go ? ' primary' : ''}" data-updgo="1"${go ? '' : ' disabled'}>${esc(goLabel(updater.st))}</button></div>
<p class="note" id="updSt" role="status">${esc(updater.st.msg)}</p>${offerBrowser(updater.st) ? `
<p class="note"><a class="updbrowser" href="${APK_URL}" rel="noopener">${esc(UPDATE_TEXT.browser)}</a>: GitHub's plain downloads don't count against its limit. Android asks once to let the browser install apps; the new build installs over this app and keeps your saves.</p>` : ''}`; // v0.11.187 (U1: UB the label, DL the link; MainActivity opens outside links in the phone's browser)
}
const checkAppUpdate = (manual) => updater.check(manual).catch((err) => console.error('update check', err)); // RL: a mistake is logged, not "offline"
/** Called by the app (MainActivity.java's post). */
window.onAppUpdate = (state, msg) => updater.onMessage(state, msg);
/** v0.11.148 (EX1, RP): the app's file picker (and a failed share) answers here: under the buttons, else on the notice bar. */
window.onAndroidExport = (ok, msg) => {
    const line = ok ? FILE_TEXT.saved(savedName(msg, askedName)) : FILE_TEXT.failed(msg);
    if (resultPlace(menu, !!recovery) === 'note' && document.getElementById('saveNote')) note(line); else showNotice(line, false); // RX1 (NL)
};

load();
// v0.11.5: save when the app is hidden or closed (Android may kill a backgrounded page)
// v0.11.8: only if the stored save is still the one this tab last wrote or loaded (another tab may have saved since)
const closeSave = () => { if (store.get(AUTO) === lastWritten) autosave(); };
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') closeSave(); });
window.addEventListener('pagehide', closeSave);
welcomeCheck(); // WB-y: on opening
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') welcomeKeep(); else if (document.visibilityState === 'visible') { const had = !!welcomeCard; welcomeCheck(); if (!had && welcomeCard) render(); } }); // WB-y: a page left open (the app in the background) counts its time away too
window.addEventListener('pagehide', welcomeKeep);
render();
// v0.11.150 (BL1, WN): What's new since the version this phone last opened; kept as seen at once (Selene's), shown until ✕
const hadSaveAtLoad = hadSave; // RW1 (HS): Begin sets hadSave; a new player stays a new player
runningVersion().then((v) => {
    knownVersion = v; // G3-A (FS-s)
    const r = newsSince(store.get(SEEN_KEY), v, hadSaveAtLoad);
    if (r.record) store.set(SEEN_KEY, r.record);
    news = r.list;
    if (news.length && menu === 'main' && Date.now() - newArmed >= 4000) render(); // RW1 (AR): never while New game is armed (the box waits for the next redraw)
});
if (inApp(window) && upd.auto) setTimeout(() => checkAppUpdate(false), CHECK_DELAY); // v0.11.147 (UP1): once per app start
if (wantsServiceWorker(window, location.protocol)) { // v0.11.148 (EX1, NS): not inside the app
    let controlled = !!navigator.serviceWorker.controller; // v0.11.150 (VN): a first install takes over too; no notice for it
    navigator.serviceWorker.addEventListener('controllerchange', () => {
        const hadController = controlled; controlled = true; // a version ran this page before this one took over
        // the page changes hands when the new worker starts activating: its version is read once it has deleted the old caches
        const w = navigator.serviceWorker.controller;
        const settled = !w || w.state === 'activated' ? Promise.resolve() : new Promise((ok) => w.addEventListener('statechange', () => { if (w.state === 'activated' || w.state === 'redundant') ok(); }));
        Promise.all([runningVersion(), settled.then(cacheVersion)]).then(([running, arrived]) => {
            if (takeoverNotice({ inApp: inApp(window), hadController, running, arrived })) showNotice(READY_TEXT(arrived), false, true);
        }).catch(() => { /* no notice */ });
    });
    navigator.serviceWorker.register('sw.js').catch(() => { /* offline install is optional */ });
    // v0.11.150 (UC): the browser looks for a new version when the game comes back on screen, at most every 30 minutes
    let asked = Date.now(); // opening the page has just asked
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState !== 'visible' || !recheckDue(Date.now(), asked)) return;
        asked = Date.now();
        navigator.serviceWorker.getRegistration().then((reg) => reg?.update()).catch(() => { /* offline: next time */ });
    });
}
