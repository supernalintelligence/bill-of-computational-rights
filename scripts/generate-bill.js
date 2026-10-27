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
const CHECKLIST_TARGETS = ['.github/ISSUE_TEMPLATE/amendment-proposal.md', '.github/ISSUE_TEMPLATE/discussion.md'];
const START = '<!-- bill:articles:start -->';
const END = '<!-- bill:articles:end -->';
const CL_START = '<!-- bill:checklist:start -->';
const CL_END = '<!-- bill:checklist:end -->';

// Inline text keeps ** and * emphasis (the site renders it). Anything else the
// site cannot render is an error, so it never reaches the page as raw markup.
function inline(text) {
  const t = text.trim();
  if (/\[[^\]]*\]\([^)]*\)|`|<[a-zA-Z/]|!\[|(^|\s)_[^_\s]/.test(t)) {
    throw new Error(`${SOURCE}: markdown the site cannot render (link, code, html, image or underscore emphasis): ${t.slice(0, 80)}`);
  }
  checkBalanced(t);
  return t;
}

function checkBalanced(t) {
  if (/\*\*\*/.test(t)) throw new Error(`${SOURCE}: nested or adjacent emphasis (***) is not supported: ${t.slice(0, 80)}`);
  for (const m of t.matchAll(/\*\*(.+?)\*\*/g)) {
    if (m[1].includes('*')) throw new Error(`${SOURCE}: emphasis nested inside ** is not supported: ${t.slice(0, 80)}`);
  }
  if (/\s\*\s/.test(t)) throw new Error(`${SOURCE}: a bare ' * ' is not supported (use x or "times" for arithmetic): ${t.slice(0, 80)}`);
  const strong = (t.match(/\*\*/g) || []).length;
  const single = (t.replace(/\*\*/g, '').match(/\*/g) || []).length;
  if (strong % 2 || single % 2) throw new Error(`${SOURCE}: unbalanced * or ** emphasis: ${t.slice(0, 80)}`);
}

function checkLine(line) {
  const bad =
    /^\s+[-*] /.test(line) ? 'nested list' :
    /^\d+[.)] /.test(line) ? 'numbered list' :
    /^>/.test(line) ? 'blockquote' :
    /^#{4,} /.test(line) ? 'heading deeper than ###' :
    /^\s*\|/.test(line) ? 'table' : null;
  if (bad) throw new Error(`${SOURCE}: ${bad} is not supported by the site renderer: ${line.slice(0, 80)}`);
}

function stripEmphasis(text) {
  return text.replace(/\*\*/g, '').replace(/\*/g, '').trim();
}

function parseBill(rawMarkdown) {
  const markdown = rawMarkdown.replace(/\r\n?/g, '\n');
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
    if (/^\*Commentary:/.test(raw)) current.blocks.push({ kind: 'note', text: inline(raw.replace(/^\*|\*$/g, '')) });
    else current.blocks.push({ kind: 'p', text: inline(raw) });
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
    if (/^# /.test(line) && current) throw new Error(`${SOURCE}: a level-1 heading inside the body is not supported: ${line.slice(0, 80)}`);
    if (!current) continue;
    checkLine(line);
    if (/^---\s*$/.test(line) || line.trim() === '') {
      flushPara();
      flushList();
      continue;
    }
    const li = line.match(/^- (.+)$/);
    if (li) {
      flushPara();
      (list = list || []).push(inline(li[1]));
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

function checklist(bill) {
  const lines = bill.articles.map((a) => `- [ ] Article ${a.number}: ${a.title}`);
  const idx = bill.sections.findIndex((s) => s.level === 2 && s.heading === 'Definitions and Limits');
  if (idx >= 0) {
    const subs = [];
    for (let i = idx + 1; i < bill.sections.length && bill.sections[i].level === 3; i++) subs.push(bill.sections[i].heading);
    lines.push(`- [ ] Definitions and Limits (${subs.join(', ')})`);
  }
  lines.push('- [ ] Preamble / Note on Scope');
  return lines.join('\n');
}

function replaceBetween(text, start, end, body) {
  const re = new RegExp(`${start}[\\s\\S]*?${end}`);
  if (!re.test(text)) return null;
  return text.replace(re, () => `${start}\n${body}\n${end}`);
}

function expectedOutputs() {
  const bill = parseBill(fs.readFileSync(path.join(ROOT, SOURCE), 'utf8'));
  const outputs = { [JSON_OUT]: JSON.stringify(bill, null, 2) + '\n' };
  for (const f of LIST_TARGETS) {
    const next = replaceBetween(fs.readFileSync(path.join(ROOT, f), 'utf8'), START, END, articleList(bill));
    if (next === null) throw new Error(`${f} is missing the ${START} markers`);
    outputs[f] = next;
  }
  for (const f of CHECKLIST_TARGETS) {
    const next = replaceBetween(fs.readFileSync(path.join(ROOT, f), 'utf8'), CL_START, CL_END, checklist(bill));
    if (next === null) throw new Error(`${f} is missing the ${CL_START} markers`);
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

module.exports = { parseBill, inline, replaceBetween, checklist, articleList, expectedOutputs, SOURCE, JSON_OUT, LIST_TARGETS, CHECKLIST_TARGETS };
