#!/usr/bin/env node
/**
 * Single source of truth: docs/BILL.md.
 * Writes app/bill.generated.json (read by the site) and rewrites the article
 * lists between <!-- bill:articles:start --> and <!-- bill:articles:end -->
 * in the files listed in LIST_TARGETS.
 * Usage: node scripts/generate-bill.js [--check]
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SOURCE = 'docs/BILL.md';
const JSON_OUT = 'app/bill.generated.json';
const LIST_TARGETS = ['README.md', 'docs/README.md', 'docs/index.md', 'docs/features/FEAT-001-rights-framework.md'];
const START = '<!-- bill:articles:start -->';
const END = '<!-- bill:articles:end -->';

function plain(text) {
  return text.replace(/\*\*/g, '').replace(/\*/g, '').trim();
}

function parseBill(markdown) {
  const front = markdown.match(/^---\n([\s\S]*?)\n---\n/);
  const meta = {};
  if (front) {
    for (const line of front[1].split('\n')) {
      const m = line.match(/^(\w+):\s*"?(.*?)"?$/);
      if (m) meta[m[1]] = m[2];
    }
  }
  const body = front ? markdown.slice(front[0].length) : markdown;
  const sections = [];
  let current = null;
  let list = null;
  let para = [];

  const flushPara = () => {
    if (!para.length || !current) return;
    const raw = para.join(' ').trim();
    if (/^\*Commentary:/.test(raw)) current.blocks.push({ kind: 'note', text: plain(raw) });
    else current.blocks.push({ kind: 'p', text: plain(raw) });
    para = [];
  };
  const flushList = () => {
    if (list && current) current.blocks.push({ kind: 'ul', items: list });
    list = null;
  };

  for (const line of body.split('\n')) {
    const h = line.match(/^(##|###) (.+)$/);
    if (h) {
      flushPara();
      flushList();
      if (h[1] === '##' && h[2].trim() === 'Signatories') break;
      current = { level: h[1].length, heading: h[2].trim(), blocks: [] };
      sections.push(current);
      continue;
    }
    if (!current) continue;
    if (/^---\s*$/.test(line) || line.trim() === '') {
      flushPara();
      flushList();
      continue;
    }
    const li = line.match(/^- (.+)$/);
    if (li) {
      flushPara();
      (list = list || []).push(plain(li[1]));
      continue;
    }
    flushList();
    para.push(line.trim());
  }
  flushPara();
  flushList();

  const articles = sections
    .map((s) => s.heading.match(/^Article (\d+): (.+)$/))
    .filter(Boolean)
    .map((m) => ({ number: Number(m[1]), title: m[2] }));

  return { version: meta.version, status: meta.status, articles, sections };
}

function articleList(bill) {
  return bill.articles.map((a) => `${a.number}. ${a.title}`).join('\n');
}

function replaceList(text, bill) {
  const re = new RegExp(`${START}[\\s\\S]*?${END}`);
  if (!re.test(text)) return null;
  return text.replace(re, `${START}\n${articleList(bill)}\n${END}`);
}

function expectedOutputs() {
  const bill = parseBill(fs.readFileSync(path.join(ROOT, SOURCE), 'utf8'));
  const outputs = { [JSON_OUT]: JSON.stringify(bill, null, 2) + '\n' };
  for (const f of LIST_TARGETS) {
    const next = replaceList(fs.readFileSync(path.join(ROOT, f), 'utf8'), bill);
    if (next === null) throw new Error(`${f} is missing the ${START} markers`);
    outputs[f] = next;
  }
  return outputs;
}

function main() {
  const check = process.argv.includes('--check');
  let stale = 0;
  for (const [file, content] of Object.entries(expectedOutputs())) {
    const full = path.join(ROOT, file);
    const current = fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : null;
    if (current === content) continue;
    if (check) {
      console.error(`out of sync with ${SOURCE}: ${file}`);
      stale += 1;
    } else {
      fs.writeFileSync(full, content);
      console.log(`wrote ${file}`);
    }
  }
  if (stale) process.exit(1);
}

if (require.main === module) main();

module.exports = { parseBill, articleList, expectedOutputs, SOURCE, JSON_OUT, LIST_TARGETS };
