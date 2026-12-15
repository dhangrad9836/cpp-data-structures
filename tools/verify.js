#!/usr/bin/env node
/* Structural + behavioural check of every content file.
   Loads content/*.js in a fake window, checks the schema, then compiles and
   runs every C++ program with g++ and compares stdout to `output`. */
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { spawnSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const contentDir = path.join(root, 'content');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'liangcpp-'));

const ctx = { window: { CURRICULUM: { chapters: [], add(c) { this.chapters.push(c); } } }, console };
vm.createContext(ctx);
let loadError = false;
for (const f of fs.readdirSync(contentDir).filter((f) => f.endsWith('.js')).sort()) {
  try {
    vm.runInContext(fs.readFileSync(path.join(contentDir, f), 'utf8'), ctx, { filename: f });
  } catch (e) {
    console.log('JS SYNTAX ERROR in ' + f + ': ' + e.message);
    loadError = true;
  }
}
if (loadError) process.exit(1);

const chapters = ctx.window.CURRICULUM.chapters.slice().sort((a, b) => a.id - b.id);
const issues = [];
function err(ch, where, msg) { issues.push(`ch${ch ? ch.id : '?'} ${where}: ${msg}`); }

/* ---------- structure ---------- */
const seen = new Set();
for (const ch of chapters) {
  if (seen.has(ch.id)) err(ch, 'id', 'duplicate chapter id');
  seen.add(ch.id);
  if (!ch.title) err(ch, 'title', 'missing');
  if (![1, 2, 3].includes(ch.part)) err(ch, 'part', 'must be 1, 2 or 3');
  if (!Array.isArray(ch.sections) || !ch.sections.length) err(ch, 'sections', 'missing');
  (ch.sections || []).forEach((s, i) => {
    if (!s.title) err(ch, 'section ' + i, 'missing title');
    if (!Array.isArray(s.body) || !s.body.length) err(ch, 'section ' + (s.id || i), 'missing body');
    (s.body || []).forEach((b, bi) => {
      if ((b.match(/```/g) || []).length % 2) err(ch, 'section ' + (s.id || i), 'unbalanced fence in body[' + bi + ']');
      if (/\\u[0-9a-fA-F]{4}/.test(b)) err(ch, 'section ' + (s.id || i), 'literal \\u escape in body');
    });
    (s.code || []).forEach((c) => {
      if (!c.code) err(ch, 'section ' + (s.id || i), 'empty code');
      if (!/int\s+main\s*\(/.test(c.code || '')) err(ch, 'section ' + (s.id || i), 'listing has no main()');
    });
    if (s.callout && !['note', 'tip', 'warning', 'key'].includes(s.callout.type)) err(ch, 'section ' + (s.id || i), 'bad callout type');
    const wt = s.walkthrough;
    if (wt) {
      const n = String(wt.code || '').split('\n').length;
      (wt.steps || []).forEach((st, si) => {
        if (!(st.line >= 1 && st.line <= n)) err(ch, 'section ' + (s.id || i), `walkthrough step ${si + 1} line ${st.line} outside 1..${n}`);
        if (!st.note) err(ch, 'section ' + (s.id || i), `walkthrough step ${si + 1} has no note`);
      });
      if (!(wt.steps || []).length) err(ch, 'section ' + (s.id || i), 'walkthrough has no steps');
    }
  });
  (ch.examples || []).forEach((ex, i) => {
    if (!ex.title) err(ch, 'example ' + (i + 1), 'missing title');
    if (!ex.code) err(ch, 'example ' + (i + 1), 'missing code');
    if (ex.code && !/int\s+main\s*\(/.test(ex.code)) err(ch, 'example ' + (i + 1), 'program has no main()');
  });
  (ch.problems || []).forEach((p, i) => {
    if (!p.title) err(ch, 'problem ' + (i + 1), 'missing title');
    if (!p.prompt) err(ch, 'problem ' + (i + 1), 'missing prompt');
    if (!p.solution) err(ch, 'problem ' + (i + 1), 'missing solution');
  });
  (ch.quiz || []).forEach((q, i) => {
    if (!q.q) err(ch, 'quiz ' + (i + 1), 'missing stem');
    if (!Array.isArray(q.options) || q.options.length < 2) err(ch, 'quiz ' + (i + 1), 'needs 2+ options');
    if (!(q.answer >= 0 && q.answer < (q.options || []).length)) err(ch, 'quiz ' + (i + 1), 'answer index out of range');
  });
  if (/\\u[0-9a-fA-F]{4}/.test(JSON.stringify(ch))) err(ch, 'whole chapter', 'literal \\u escape somewhere');
}

/* ---------- compile + run ---------- */
let run = 0, mismatch = 0, compileFail = 0, skipped = 0;
const failures = [];

function check(ch, label, code, stdin, expected, strict) {
  run++;
  const base = path.join(tmp, 's' + run);
  fs.writeFileSync(base + '.cpp', code);
  const build = spawnSync('g++', ['-std=c++17', '-O0', '-o', base, base + '.cpp'], { encoding: 'utf8', timeout: 60000 });
  if (build.status !== 0) {
    compileFail++;
    failures.push(`ch${ch.id} ${label}: COMPILE ERROR\n${(build.stderr || '').split('\n').slice(0, 8).join('\n')}`);
    return;
  }
  const exec = spawnSync(base, [], { input: stdin || '', encoding: 'utf8', timeout: 15000 });
  const got = (exec.stdout || '').replace(/\r\n/g, '\n').replace(/\s+$/, '');
  const want = String(expected == null ? '' : expected).replace(/\r\n/g, '\n').replace(/\s+$/, '');
  if (exec.error) {
    failures.push(`ch${ch.id} ${label}: RUN FAILED (${exec.error.message})`);
    return;
  }
  if (!strict || expected == null) return;
  if (got !== want) {
    mismatch++;
    failures.push(`ch${ch.id} ${label}: OUTPUT MISMATCH\n--- want ---\n${want}\n--- got ----\n${got}${exec.stderr ? '\n--- stderr ---\n' + exec.stderr.split('\n').slice(0, 4).join('\n') : ''}`);
  }
}

for (const ch of chapters) {
  (ch.sections || []).forEach((s, si) => {
    (s.code || []).forEach((c, ci) => {
      check(ch, `§${s.id || si + 1} listing ${ci + 1} (${c.title || 'code'})`, c.code, c.stdin, c.output, !!c.output);
    });
    if (s.walkthrough) check(ch, `§${s.id || si + 1} walkthrough`, s.walkthrough.code, '', null, false);
  });
  (ch.examples || []).forEach((ex, i) => {
    check(ch, `example ${i + 1} (${ex.title})`, ex.code, ex.stdin, ex.output, !!ex.output);
  });
  (ch.problems || []).forEach((p, i) => {
    check(ch, `problem ${i + 1} (${p.title})`, p.solution, p.stdin, p.output, !!p.output);
  });
}

/* ---------- report ---------- */
const counts = chapters.reduce((a, c) => {
  a.sections += (c.sections || []).length;
  a.examples += (c.examples || []).length;
  a.problems += (c.problems || []).length;
  a.quiz += (c.quiz || []).length;
  return a;
}, { sections: 0, examples: 0, problems: 0, quiz: 0 });

console.log(`chapters: ${chapters.length} [${chapters.map((c) => c.id).join(', ')}]`);
console.log(`content: ${counts.sections} sections, ${counts.examples} examples, ${counts.problems} problems, ${counts.quiz} quiz`);
console.log(`C++ programs compiled and run: ${run} | output mismatches: ${mismatch} | compile errors: ${compileFail} | structural issues: ${issues.length} | skipped: ${skipped}`);
if (issues.length) {
  console.log('\nSTRUCTURE');
  issues.slice(0, 40).forEach((p) => console.log(' - ' + p));
}
if (failures.length) {
  console.log('\nBEHAVIOUR');
  failures.slice(0, 25).forEach((f) => console.log('\n' + f));
}
const missing = [];
for (let i = 1; i <= 27; i++) if (!seen.has(i)) missing.push(i);
if (missing.length) console.log('\nMISSING CHAPTERS: ' + missing.join(', '));
process.exit(issues.length || mismatch || compileFail ? 1 : 0);
