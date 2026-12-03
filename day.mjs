#!/usr/bin/env node
/**
 * 60 Days of ML helper.
 *
 *   node day.mjs new      Create the folder for your next day from the plan
 *   node day.mjs done     Record today's day, update the README and push to GitHub
 *   node day.mjs status   Show progress and what's next
 *   node day.mjs readme   Regenerate the README progress section (no commit)
 *
 * `done` only records a day after you have written real code in solution.py,
 * so every commit on the contribution graph reflects actual work.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { CHALLENGES, WEEKS } from './scripts/challenges.mjs';

const ROOT = new URL('.', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const DAYS_DIR = join(ROOT, 'days');
const PROGRESS = join(ROOT, 'progress.json');
const README = join(ROOT, 'README.md');
const STUB_MARKER = '# Write your solution below this line.';
const MIN_CODE_LINES = 5;

const pad = (n) => String(n).padStart(2, '0');
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const folderName = (n) => `day-${pad(n)}-${slug(CHALLENGES[n - 1].title)}`;

function loadProgress() {
  if (!existsSync(PROGRESS)) return { days: [] };
  return JSON.parse(readFileSync(PROGRESS, 'utf8'));
}

function saveProgress(p) {
  writeFileSync(PROGRESS, JSON.stringify(p, null, 2) + '\n');
}

function existingDayNumbers() {
  if (!existsSync(DAYS_DIR)) return [];
  return readdirSync(DAYS_DIR)
    .map((name) => /^day-(\d+)-/.exec(name))
    .filter(Boolean)
    .map((m) => Number(m[1]))
    .sort((a, b) => a - b);
}

function git(...args) {
  const candidates = ['git', 'C:\\Program Files\\Git\\cmd\\git.exe'];
  let lastError;
  for (const bin of candidates) {
    try {
      return execFileSync(bin, args, { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] }).toString().trim();
    } catch (e) {
      if (e.code === 'ENOENT') {
        lastError = e;
        continue;
      }
      throw new Error((e.stderr?.toString() || e.message).trim());
    }
  }
  throw new Error(`Git was not found (${lastError?.message ?? 'unknown error'}). Install Git for Windows.`);
}

function cmdNew() {
  const created = existingDayNumbers();
  const done = new Set(loadProgress().days.map((d) => d.day));
  const unfinished = created.find((n) => !done.has(n));
  if (unfinished) {
    console.log(`Day ${unfinished} is still open: days/${folderName(unfinished)}`);
    console.log('Finish it and run "node day.mjs done" before starting the next one.');
    return;
  }
  const n = (created.at(-1) ?? 0) + 1;
  if (n > CHALLENGES.length) {
    console.log(`All ${CHALLENGES.length} days are created. Congratulations! Add more to scripts/challenges.mjs to keep going.`);
    return;
  }
  const c = CHALLENGES[n - 1];
  const dir = join(DAYS_DIR, folderName(n));
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    join(dir, 'README.md'),
    `# Day ${pad(n)}: ${c.title}\n\n**Week ${c.week + 1}: ${WEEKS[c.week]}**\n\n## Task\n\n${c.task}\n\n## Approach\n\n_Explain how you solved it in 2–4 sentences._\n\n## Results\n\n_Numbers, plots or outputs you got._\n\n## What I learned\n\n- \n`,
  );
  writeFileSync(
    join(dir, 'solution.py'),
    `"""Day ${pad(n)}: ${c.title}\n\n${c.task}\n"""\n\n${STUB_MARKER}\n`,
  );
  console.log(`Created days/${folderName(n)}`);
  console.log(`\nToday's task (${WEEKS[c.week]}):\n  ${c.task}\n`);
  console.log('Write your code in solution.py, fill in README.md, then run: node day.mjs done');
}

function codeLines(file) {
  const src = readFileSync(file, 'utf8');
  const after = src.includes(STUB_MARKER) ? src.split(STUB_MARKER)[1] : src;
  return after
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#')).length;
}

function renderProgress(progress) {
  const doneByDay = new Map(progress.days.map((d) => [d.day, d]));
  const count = progress.days.length;
  const pct = Math.round((count / CHALLENGES.length) * 100);
  const filled = Math.round(pct / 5);
  const bar = '█'.repeat(filled) + '░'.repeat(20 - filled);
  const rows = CHALLENGES.map((c, i) => {
    const n = i + 1;
    const d = doneByDay.get(n);
    const name = d ? `[${c.title}](days/${folderName(n)})` : c.title;
    return `| ${pad(n)} | ${name} | ${WEEKS[c.week]} | ${d ? `✅ ${d.date}` : '⬜'} |`;
  });
  const next = CHALLENGES.findIndex((_, i) => !doneByDay.has(i + 1));
  const nextLine = next < 0
    ? '**All 60 days complete.**'
    : `**Up next:** Day ${pad(next + 1)}: ${CHALLENGES[next].title} (${WEEKS[CHALLENGES[next].week]})`;
  return [
    `**${count} / ${CHALLENGES.length} days complete** (${pct}%)`,
    '',
    `\`${bar}\``,
    '',
    nextLine,
    '',
    '<details>',
    `<summary><b>All ${CHALLENGES.length} challenges</b></summary>`,
    '',
    '| Day | Challenge | Topic | Status |',
    '|---|---|---|---|',
    ...rows,
    '',
    '</details>',
  ].join('\n');
}

function writeReadme(progress) {
  const src = readFileSync(README, 'utf8');
  const start = '<!-- PROGRESS:START -->';
  const end = '<!-- PROGRESS:END -->';
  const i = src.indexOf(start);
  const j = src.indexOf(end);
  if (i < 0 || j < 0) throw new Error('README.md is missing the PROGRESS markers.');
  writeFileSync(README, src.slice(0, i + start.length) + '\n' + renderProgress(progress) + '\n' + src.slice(j));
}

function cmdDone() {
  const progress = loadProgress();
  const done = new Set(progress.days.map((d) => d.day));
  const open = existingDayNumbers().find((n) => !done.has(n));
  if (!open) {
    console.log('No open day. Start one with: node day.mjs new');
    return;
  }
  const dir = join(DAYS_DIR, folderName(open));
  const lines = codeLines(join(dir, 'solution.py'));
  if (lines < MIN_CODE_LINES) {
    console.log(`Day ${open} isn't finished yet: solution.py has ${lines} line(s) of code (needs at least ${MIN_CODE_LINES}).`);
    console.log('Write your solution first, then run this again.');
    process.exitCode = 1;
    return;
  }
  const c = CHALLENGES[open - 1];
  progress.days.push({ day: open, title: c.title, date: today() });
  progress.days.sort((a, b) => a.day - b.day);
  saveProgress(progress);
  writeReadme(progress);

  git('add', '-A');
  git('commit', '-m', `Day ${pad(open)}: ${c.title}`);
  try {
    git('push');
    console.log(`✅ Day ${open} recorded and pushed: ${c.title}`);
  } catch (e) {
    console.log(`✅ Day ${open} committed locally, but the push failed:\n${e.message}`);
    console.log('Check your internet connection, then run: git push');
    process.exitCode = 1;
  }
}

function cmdStatus() {
  const progress = loadProgress();
  console.log(renderProgress(progress).split('\n')[0]);
  const last = progress.days.at(-1);
  if (last) console.log(`Last completed: Day ${last.day} (${last.title}) on ${last.date}`);
  const next = progress.days.length + 1;
  if (next <= CHALLENGES.length) console.log(`Next: Day ${next}: ${CHALLENGES[next - 1].title}`);
}

const cmd = process.argv[2];
try {
  if (cmd === 'new') cmdNew();
  else if (cmd === 'done') cmdDone();
  else if (cmd === 'status' || !cmd) cmdStatus();
  else if (cmd === 'readme') writeReadme(loadProgress());
  else {
    console.log('Usage: node day.mjs <new|done|status|readme>');
    process.exitCode = 1;
  }
} catch (e) {
  console.error(`Error: ${e.message}`);
  process.exitCode = 1;
}
