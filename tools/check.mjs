#!/usr/bin/env node
// The check runner (v0.11.20; v0.11.22: the leftover check, strict since v0.11.23): every check of tools/check.sh, run in parallel on a job pool.
//   node tools/check.mjs          the full check (1,000 bot games each since v0.11.34, the browser test, the sanity check). Before every push.
//   node tools/check.mjs quick    200 bot games each, no browser or sanity check (about 15 s), while building.
//   node tools/check.mjs --jobs N run at most N jobs at once (default: the cores + 1; the browser parts mostly wait).
//   node tools/check.mjs --list [quick]  print the job list (key, name, after, heavy) as JSON, run nothing (v0.11.21).
//   node tools/check.mjs --verbose  print every step's last line and the full reports, as before v0.11.28.
// v0.11.28 (owner pick O1): compact output by default, one short line per passing step, the lines a step flags, a digest
// per bot model; every step's whole output goes to the log file (tools/lib/report.mjs, LOG). Failures print as before.
// v0.11.21: the job list is checked first (unique keys, every `after` a job of this mode); a stuck queue stops the run;
// a failure or Ctrl-C kills each job's whole process tree (bot workers, Chromium, http.server). The pool: tools/lib/jobs.mjs.
// `bash tools/check.sh [quick]` calls this. The first failure stops the rest and prints its output; exit code 1.
// The full check writes each step's time to tools/timings.json and warns (never fails) when a step is more than
// 25% slower than the time stored there. See tests/README.md.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir, availableParallelism, cpus } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateJobs, run, runPool, onSignals, retryOnce } from './lib/jobs.mjs'; // v0.11.21; v0.11.163 (F1): retryOnce
import { LOG, stepLine, flagLines, leftoverFound, modelDigest } from './lib/report.mjs'; // v0.11.28
import { keepStats, KEPT_DIR } from './lib/longguard.mjs'; // v0.11.268 (P36-A, KS)

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const QUICK = argv.includes('quick');
const LIST = argv.includes('--list'); // v0.11.21
const VERBOSE = argv.includes('--verbose'); // v0.11.28
const CORES = availableParallelism?.() ?? cpus().length;
const ji = argv.indexOf('--jobs');
const JOBS = ji >= 0 ? Math.max(1, Number(argv[ji + 1]) || 1) : CORES + 1;
const GAMES = QUICK ? 200 : 1000; // v0.11.34 (owner 14:30): 2,000 → 1,000
const ST = LIST ? path.join(tmpdir(), 'boneash-check-list') : mkdtempSync(path.join(tmpdir(), 'boneash-check-')); // v0.11.21: --list makes no temp dir
const TIMINGS = path.join(ROOT, 'tools/timings.json');
const SLOWER = 1.25, MIN_WARN_S = 3;

const node = (...a) => [process.execPath, a];
const files = LIST ? [] : execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '*.js', '*.mjs'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);

/** v0.11.163 (owner pick F1): a browser part runs once more after a failure (tools/lib/jobs.mjs retryOnce; a FLAKE line when the retry passes). */
const browserPart = (n) => () => retryOnce(() => run('python3', ['tools/browser.py', '--part', n], ROOT));

/** The jobs, in start order (longest first). `after`: names that must pass first. `heavy`: uses every core by itself. */
const jobs = [
    { name: `tasks (${GAMES} bot games${QUICK ? ', quick' : ''})`, key: 'tasks', cmd: node('tests/tasks.test.mjs', '--games', String(GAMES), '--stats-out', path.join(ST, 'tasks.json')), heavy: true },
    ...(QUICK ? [] : [
        { name: 'browser part 1 (Incremental taps, no mode switch)', key: 'browser1', fn: browserPart('1') },
        { name: 'browser part 4 (the reload, two tabs)', key: 'browser4', fn: browserPart('4') }, // v0.11.41: split off part 1
        { name: 'browser part 2 (saves, menu, tooltip, resting places)', key: 'browser2', fn: browserPart('2') },
        { name: 'browser part 3 (the art cache across an update, service worker on)', key: 'browser3', fn: browserPart('3') }, // v0.11.39
    ]),
    { name: `story (${GAMES} full games${QUICK ? ', quick' : ''})`, key: 'story', cmd: node('tests/story.test.mjs', '--games', String(GAMES), '--stats-out', path.join(ST, 'story.json')), heavy: true },
    // v0.11.27: the bot models, log only: the summary per model is printed, nothing compared yet. v0.11.28 (owner pick S1): Random
    // left out (it is the tasks test's own bot, in the drift baseline; `--model random` on demand), 500 games each, Yuki off
    // (300 games) only for Careful and Completionist (the Rusher dies at the jackals either way)
    // v0.11.254 (owner pick P24-A, CM): 200 games each, Yuki off 120, the Sitter 60, the Farmer 40 (the full check 40 min on the long calendar)
    // v0.11.85 (owner pick M1): the Sitter too (it cultivates whenever it can), 150 games (20 in quick): it plays ~20× the cards
    // v0.11.86 (#53): the Farmer too (10 bites by choice at the first dawn, then the completionist), 100 games (20 in quick)
    // v0.11.142 (owner pick CV1): the Cultivator too (the completionist that cultivates in its spare time), --games like the others
    // v0.11.160 (owner pick NX2, CN): the Sociable too (Careful that takes the talk doors with Ya and Mei Lin), --games like the others
    { name: `bot models, the long calendar (${QUICK ? 50 : 200} games each, the Sitter ${QUICK ? 20 : 60}, the Farmer ${QUICK ? 20 : 40}, the Cultivator ${QUICK ? 50 : 200}, the Sociable ${QUICK ? 50 : 200}, log only)`, key: 'models', show: 'models', blocks: QUICK ? 7 : 9, cmd: node('tests/models.test.mjs', '--model', 'careful,completionist,rusher,sitter,farmer,cultivator,sociable', '--games', QUICK ? '50' : '200', '--sitter-games', QUICK ? '20' : '60', '--farmer-games', QUICK ? '20' : '40', '--off', QUICK ? '0' : '120', '--off-models', 'careful,completionist', '--texts', '--json', path.join(ST, 'models-long.json')), heavy: true }, // v0.11.254 (owner pick P24-A, CM): 500 → 200 games a model (the Sitter 150 → 60, the Farmer 100 → 40, Yuki off 300 → 120: the step 1,323 → 534 s, p24-measure.md); v0.11.253 (owner pick P23-A, LB): the long calendar (the models' default), its numbers to the sanity step's long-calendar log (the 40-game models-long step folded in) // v0.11.132 (E1): --texts, the repeated screens (RP)
    { name: `bot models, the realm kept (KA1, KM: a second pass after a won Act 1; ${QUICK ? 10 : 20} games each of Careful, Sociable, Completionist, Cultivator; long calendar; log only)`, key: 'models-kept', show: 'models', blocks: 4, cmd: node('tests/models.test.mjs', '--cal', '7', '--model', 'careful,sociable,completionist,cultivator', '--games', QUICK ? '10' : '20', '--off', '0', '--kept'), heavy: true }, // v0.11.227 (owner picks KA1 + KM-40); v0.11.254 (owner pick P24-A, CK): 40 → 20
    { name: 'syntax', key: 'syntax', fn: syntax },
    { name: 'consistency (offline files, versions)', key: 'consistency', cmd: node('tools/consistency.mjs') },
    { name: 'engine numbers', key: 'rules', cmd: node('tests/rules.test.mjs') },
    { name: 'the threads (G4-A: what they hold, waking, the hand record, a lane\'s run; L4-w, L5-a)', key: 'threads', cmd: node('tests/threads.test.mjs') }, // v0.11.286 (owner picks G4-A, TQ-A, WR-a, HP-n)
    { name: 'the Archive (P55-A: the Coil marks\' drain, the Insights, the endings, foes met, the tab)', key: 'archive', cmd: node('tests/archive.test.mjs') }, // v0.11.287 (owner pick P55-A)
    { name: 'bone-work crafting (P59-A, P61-A: the recipes, the pieces, the grades, the finds, the Workshops and benches, the recipe test)', key: 'crafting', cmd: node('tests/crafting.test.mjs') }, // v0.11.291 (owner pick P59-A)
    { name: 'the stances (P64-A + SA-C: when they open, what they do, the Insight, the bots\' rule, the texts and the UI)', key: 'stances', cmd: node('tests/stances.test.mjs') }, // v0.11.296 (owner picks P64-A + SA-C + D1)
    { name: 'the Crimson Lotus row and the perk shapes (P65-A: the state, its flags, the texts, the UI, every Insight\'s shape and story line)', key: 'sect', cmd: node('tests/sect.test.mjs') }, // v0.11.297 (owner pick P65-A)
    { name: 'the Archive\'s two folds (P67-A: what James knows, the roads taken; the data, the views, the real engine and the rewinds, the texts, the UI)', key: 'knows', cmd: node('tests/knows.test.mjs') }, // v0.11.299 (owner pick P67-A)
    { name: 'footnote words (P68-A: the words, the marks on the first screen, the phone\'s state, the tap box, the FAQ\'s Words, the texts)', key: 'words', cmd: node('tests/words.test.mjs') }, // v0.11.300 (owner pick P68-A)
    { name: "engine's own formula tests", key: 'engine', cmd: node('tests/engine.test.mjs') },
    { name: 'old saves (saves/)', key: 'saves', cmd: node('tests/saves.test.mjs') },
    { name: 'data integrity (ids, markers)', key: 'data', cmd: node('tests/data.test.mjs') },
    { name: 'the FAQ (gates, unfolding, numbers)', key: 'faq', cmd: node('tests/faq.test.mjs') }, // v0.11.83
    { name: 'the Android app (app ID, key, build, copy, javac)', key: 'android', cmd: node('tests/android.test.mjs') }, // v0.11.145 (owner pick AP1)
    { name: 'the app update check (links, title, retry)', key: 'update', cmd: node('tests/update.test.mjs') }, // v0.11.147 (owner pick UP1)
    { name: 'the app\'s files (share sheet, file picker)', key: 'appfiles', cmd: node('tests/appfiles.test.mjs') }, // v0.11.148 (owner pick EX1)
    { name: 'the fonts (local, trimmed, OFL)', key: 'fonts', cmd: node('tests/fonts.test.mjs') }, // v0.11.149 (owner pick FN1)
    { name: 'the build label, What\'s new, the new-version notice', key: 'news', cmd: node('tests/news.test.mjs') }, // v0.11.150 (owner pick BL1)
    { name: 'picture palette (art/pic)', key: 'palette', cmd: ['python3', ['-I', 'tools/art/palette_check.py']] }, // v0.11.24
    { name: 'content lint (old names, duplicate labels)', key: 'lint', last: true, cmd: node('tools/lint.mjs') }, // v0.11.21: those two strict
    { name: 'text lint (reused passages, phrases, tics, broken text; log only)', key: 'textlint', last: true, cmd: node('tools/textlint.mjs') }, // v0.11.132 (owner picks PL1, E1)
    { name: 'test tools (shard merge, 1 = 2 workers, job list)', key: 'tools', cmd: node('tests/tools.test.mjs') }, // v0.11.21
    ...['fallout', 'blackroot', 'heart', 'return'].map((p) => ({ name: `Act 1 part: ${p}`, key: `part:${p}`, cmd: node('tests/part.test.mjs', p) })),
    // v0.11.22: the leftover check (strict since v0.11.23, choices log only). Full runs add what the bot games touched: the story test watches its flags and items
    // itself; the tasks games get a separate small watched run (a Proxy slows every game in its process, so not in the big test).
    ...(QUICK ? [{ name: 'leftovers (strict, static scan)', key: 'leftovers', show: 'leftovers', cmd: node('tools/leftovers.mjs', '--strict') }] : [
        { name: 'watched bot games (150, flags, items)', key: 'track', cmd: node('tests/tasks.test.mjs', '--bots-only', '--track', '--games', '150', '--workers', '1', '--stats-out', path.join(ST, 'track.json')), after: ['tasks'] },
        { name: 'watched story games (150 and the walks)', key: 'track-story', cmd: node('tests/story.test.mjs', '--track', '--games', '150', '--workers', '1', '--stats-out', path.join(ST, 'track-story.json')), after: ['tasks'] },
        { name: 'leftovers (strict; choices log only)', key: 'leftovers', show: 'leftovers', cmd: node('tools/leftovers.mjs', '--strict', '--seen', ...['story', 'tasks', 'track', 'track-story'].map((k) => path.join(ST, `${k}.json`))), after: ['tasks', 'story', 'track', 'track-story'] },
    ]),
    ...(QUICK ? [] : [{ name: 'sanity (invariants, drift ±20)', key: 'sanity', last: true, cmd: node('tools/sanity.mjs', '--tasks', path.join(ST, 'tasks.json'), '--story', path.join(ST, 'story.json'), '--long', path.join(ST, 'models-long.json')), after: ['tasks', 'story', 'models'] }]), // v0.11.251 (DG): and the long calendar's models, log only; v0.11.253 (P23-A, DG): the main models step's
];

/** Every .js / .mjs file must parse (node --check), a few at a time. */
async function syntax() {
    const bad = [];
    for (let i = 0; i < files.length; i += 8) {
        const r = await Promise.all(files.slice(i, i + 8).map((f) => run(process.execPath, ['--check', f], ROOT).then((o) => (o.code ? `Syntax error in ${f}\n${o.out}` : null))));
        bad.push(...r.filter(Boolean));
    }
    return bad.length ? { code: 1, out: bad.join('\n') } : { code: 0, out: `all ${files.length} .js and .mjs files` };
}

const last = (out) => out.trim().split('\n').pop() || '';
const body = (out) => out.trim().split('\n').slice(0, -1).join('\n');
const log = []; // v0.11.28: every step's whole output, written to LOG at the end
const writeLog = () => { try { writeFileSync(LOG, log.join('\n')); } catch { /* the log is a convenience */ } };
/** v0.11.28: what a passing step prints in the compact output (besides its ok line). */
function compact(j, out) {
    const lines = flagLines(out);
    if (j.last) lines.push(`  ${last(out)}`); // sanity: how many numbers it compared; lint: the log-only count
    if (j.show === 'models') lines.push(...(modelDigest(out, j.blocks) ?? [body(out)]));
    if (j.show === 'leftovers' && leftoverFound(out)) lines.push(body(out), `  ${last(out)}`);
    return lines;
}
const old = existsSync(TIMINGS) ? JSON.parse(readFileSync(TIMINGS, 'utf8')) : null;
const t0 = Date.now();
const times = {};

// v0.11.21: a broken job list stops before anything runs (a mistyped `after` once left a job waiting forever)
const problems = validateJobs(jobs);
if (problems.length) {
    console.log(`The job list in tools/check.mjs is broken${QUICK ? ' (quick mode)' : ''}:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
    if (!LIST) rmSync(ST, { recursive: true, force: true });
    process.exit(1);
}
if (LIST) { console.log(JSON.stringify(jobs.map((j) => ({ key: j.key, name: j.name, after: j.after || [], heavy: !!j.heavy })), null, 2)); process.exit(0); }
onSignals(() => { rmSync(ST, { recursive: true, force: true }); log.push('== stopped (Ctrl-C)'); writeLog(); }); // v0.11.21: Ctrl-C kills the job trees too; v0.11.28: and writes the log

const { failed, stuck } = await runPool(jobs, {
    limit: JOBS, cwd: ROOT,
    onDone: (j, r, s, first) => {
        const was = old?.steps?.[j.key];
        times[j.key] = r.flake && was != null ? was : Math.round(s * 10) / 10; // v0.11.163 (RV1, Opus's L3): a flaked step (two runs) keeps its stored time
        const slow = !QUICK && !r.flake && was && s > MIN_WARN_S && s > was * SLOWER ? `  (slower: ${was} s before)` : '';
        const secs = Math.round(s * 10) / 10;
        log.push(`== ${j.name} (${first ? 'FAILED' : 'ok'}, ${secs} s)`, r.out.trim(), '');
        if (!first && VERBOSE) {
            console.log(`${j.name.padEnd(56)}ok  ${String(secs).padStart(5)} s  ${last(r.out)}${slow}`);
            if (j.show) console.log(body(r.out)); // v0.11.22: the leftover report in full
        } else if (!first) {
            console.log(stepLine(j.key, secs, slow));
            for (const l of compact(j, r.out)) console.log(l);
        } else {
            console.log(`${j.name.padEnd(56)}FAILED  (${secs} s)`);
            console.log(r.out.trim().split('\n').slice(-20).join('\n'));
        }
    },
});

if (!QUICK && keepStats(ROOT, ST)) console.log(`kept the stats for sanity --update --last: ${KEPT_DIR}/`); // v0.11.268 (owner pick P36-A, KS)
rmSync(ST, { recursive: true, force: true });
writeLog();
const total = Math.round((Date.now() - t0) / 100) / 10;
if (failed) { console.log(`\nStopped at the first failure (${total} s). Full output: ${LOG}`); process.exit(1); }
if (stuck.length) { // v0.11.21: should not happen after validateJobs; never end without a verdict
    console.log(`\nStuck: these jobs could never start (${total} s):\n${stuck.map((j) => `  - ${j.key} (after: ${(j.after || []).join(', ') || 'nothing'})`).join('\n')}`);
    process.exit(1);
}
if (!QUICK) {
    writeFileSync(TIMINGS, JSON.stringify({ note: 'Written by every full check (tools/check.mjs); committed with each push.', when: new Date().toISOString(), cores: CORES, jobs: JOBS, total, steps: times }, null, 2) + '\n');
    console.log(`All checks passed in ${total} s (${JOBS} jobs on ${CORES} cores${old ? `; last stored run ${old.total} s` : ''}). Full output: ${LOG}`);
} else console.log(`All quick checks passed in ${total} s (not enough for a push: run bash tools/check.sh). Full output: ${LOG}`);
