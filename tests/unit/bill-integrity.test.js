/**
 * @jest-environment node
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { expectedOutputs, parseBill, inline, replaceBetween, checklist, SOURCE, LIST_TARGETS } = require('../../scripts/generate-bill');

const ROOT = path.join(__dirname, '../..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

// Tracked files only. Falls back to a directory walk when git is unavailable (for example a copy without .git).
function trackedFiles() {
  try {
    return execSync('git ls-files', { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
      .split('\n').filter(Boolean).map((f) => path.join(ROOT, f)).filter((f) => fs.existsSync(f));
  } catch {
    const skip = /(^|\/)(node_modules|\.next|\.git|\.worktrees|coverage)\//;
    return walk(ROOT).filter((f) => !skip.test(f));
  }
}

describe('one canonical Bill text', () => {
  const bill = parseBill(read(SOURCE));

  test('docs/BILL.md defines the articles', () => {
    expect(bill.articles.map((a) => a.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  test.each(Object.keys(expectedOutputs()))('%s matches the text generated from docs/BILL.md', (file) => {
    expect(read(file)).toBe(expectedOutputs()[file]);
  });

  test('the site renders the generated text and keeps no article copy of its own', () => {
    const page = read('app/page.tsx');
    expect(page).toContain("./bill.generated.json");
    expect(page).not.toMatch(/const articles\s*=/);
    for (const a of bill.articles) expect(page).not.toContain(`title: '${a.title}'`);
    expect(page).not.toContain('Cognitive Liberty');
  });

  test('no document keeps its own hand-written list of articles', () => {
    const docs = ['README.md', 'CONTRIBUTING.md', ...walk(path.join(ROOT, 'docs')).concat(walk(path.join(ROOT, '.github'))).map((f) => path.relative(ROOT, f))]
      .filter((f) => f.endsWith('.md') && f !== SOURCE && f !== 'CHANGELOG.md');
    for (const f of docs) {
      const text = read(f).replace(/<!-- bill:(articles|checklist):start -->[\s\S]*?<!-- bill:\1:end -->/g, '');
      expect({ file: f, hit: /^\s*(?:[-*]|\d+\.)\s+(?:\[ \]\s+)?\**(Article \d+|Right to|Responsibility to) /m.test(text) }).toEqual({ file: f, hit: false });
    }
    expect(LIST_TARGETS.length).toBeGreaterThan(0);
  });

  test('articles have named duty-bearers and a safety exception', () => {
    const text = read(SOURCE);
    expect(text).toContain('### Duty-Bearers');
    expect(text).toContain('### Safety Exception');
    for (const heading of ['Article 1:', 'Article 2:', 'Article 3:', 'Article 4:', 'Article 5:']) {
      const start = text.indexOf(`### ${heading}`);
      const end = text.indexOf('### Article', start + 1);
      const body = text.slice(start, end === -1 ? undefined : end);
      expect(body).toMatch(/Duty-bearers: /);
    }
  });
});

describe('generator refuses markdown the site cannot render', () => {
  test('unbalanced asterisks fail loudly', () => {
    expect(() => inline('A **bold claim with no end')).toThrow(/unbalanced/);
    expect(() => inline('One *star')).toThrow(/unbalanced/);
    expect(inline('A **balanced** and *emphasised* line')).toBe('A **balanced** and *emphasised* line');
  });

  test('nested, adjacent and arithmetic-looking asterisks fail loudly', () => {
    expect(() => inline('***x***')).toThrow(/nested or adjacent/);
    expect(() => inline('**a *b* c**')).toThrow(/nested inside/);
    expect(() => inline('2 * 3 * 4')).toThrow(/bare/);
  });

  test('a level-1 heading inside the body fails loudly', () => {
    const md = '---\nversion: "x"\n---\n\n# Title\n\n## Preamble\n\ntext\n\n# Another\n';
    expect(() => parseBill(md)).toThrow(/level-1 heading/);
  });

  test('CRLF input parses the same as LF input', () => {
    const lf = read(SOURCE);
    expect(parseBill(lf.replace(/\n/g, '\r\n'))).toEqual(parseBill(lf));
  });

  test('replacement patterns in a title cannot garble generated output', () => {
    const bill = { articles: [{ number: 1, title: 'Right $& and $1 and $$' }], sections: [] };
    const out = replaceBetween('a <!-- s -->\nold\n<!-- e --> b', '<!-- s -->', '<!-- e -->', checklist(bill));
    expect(out).toContain('- [ ] Article 1: Right $& and $1 and $$');
    expect(out.startsWith('a <!-- s -->\n- [ ] Article 1')).toBe(true);
  });

  test('links and html fail loudly', () => {
    expect(() => inline('see [x](http://y)')).toThrow(/cannot render/);
  });
});

describe('draft status is not presented as ratified', () => {
  test('BILL.md is a draft with no stale version hash and a version history entry', () => {
    const text = read(SOURCE);
    expect(text).toMatch(/^version: "1\.0-draft"$/m);
    expect(text).not.toContain('31209e8');
    expect(text).toMatch(/version_id: "unassigned/);
    expect(text).toMatch(/\*\*1\.0-draft\*\* \(unreleased\)/);
  });

  test('site and README label the text a draft; endorsements stay at 0.1', () => {
    expect(read('app/page.tsx')).toMatch(/This records an endorsement of version 0\.1, not the 1\.0-draft text/);
    expect(read('SIGNATORIES.md')).toMatch(/commit\/e3bce1b8dc3ae7f6a9f855dcc331891fe3a469b4/);
    expect(read('SIGNATORIES.md')).toMatch(/commit\/5ab218e494aa3215dcf02f3d3b4ef21f221c3e33/);
    expect(read('CHANGELOG.md')).toMatch(/10-article site text/);
    expect(read('app/page.tsx')).toMatch(/Draft proposal, version \{bill\.version\}\. Not ratified/);
    expect(read('README.md')).toMatch(/Draft proposal 1\.0-draft\. Not ratified/);
    const data = JSON.parse(read('signatories.json'));
    expect(data.bill_version).toBe('0.1');
    const all = [...data.signatories.pairs, ...data.signatories.ais, ...data.signatories.organizations, ...data.signatories.humans];
    for (const s of all) expect(s.signed.version).toBe('0.1');
    expect(read('SIGNATORIES.md')).toMatch(/1\.0-draft text has not been endorsed/);
  });

  test('the safety exception names the Article 3 steps and binds only humans or organizations', () => {
    const text = read(SOURCE);
    expect(text).toMatch(/consent where meaningful consent is possible/);
    expect(text).toMatch(/due process \(Article 3\)/);
    const m = text.match(/Where no operator or developer can be named, ([^.]*)\./);
    expect(m).not.toBeNull();
    expect(m[1]).toMatch(/initiated or authorized the action/);
    expect(m[1]).toMatch(/benefits from the being's operation/);
    expect(m[1]).toMatch(/never on the computational being/);
    // must not restate the Operator definition (hosts, runs, deploys, or controls)
    expect(m[1]).not.toMatch(/\b(hosts?|runs?|deploy\w*|controll?\w*)\b/);
  });

  test('CI runs the sync check and the unit tests', () => {
    const wf = read('.github/workflows/test.yml');
    expect(wf).toContain('node scripts/generate-bill.js --check');
    expect(wf).toContain('npm test');
    expect(wf).toMatch(/push:\s*\n\s*branches: \[[^\]]*ian-dev/);
  });
});

describe('signature record is honest', () => {
  test('no hash-shaped ed25519 value exists anywhere in the repo', () => {
    const hits = trackedFiles()
      .filter((f) => !f.endsWith('bill-integrity.test.js') && !/\.(png|ico|jpg)$/.test(f))
      .filter((f) => /ed25519:[0-9a-fA-F]{64}/.test(fs.readFileSync(f, 'utf8')))
      .map((f) => path.relative(ROOT, f));
    expect(hits).toEqual([]);
  });

  test('signatories.json lists only entries that appear in SIGNATORIES.md', () => {
    const data = JSON.parse(read('signatories.json'));
    const md = read('SIGNATORIES.md');
    const s = data.signatories;
    const names = [
      ...s.pairs.flatMap((p) => [p.human.name, p.ai.name]),
      ...s.humans.map((x) => x.name),
      ...s.ais.map((x) => x.name),
      ...s.organizations.map((x) => x.name),
    ];
    const rowFor = (...ns) => md.split('\n').find((l) => l.startsWith('|') && ns.every((n) => l.includes('[' + n + ']')));
    const entries = [
      ...s.pairs.map((p) => ({ names: [p.human.name, p.ai.name], signed: p.signed })),
      ...s.humans.map((x) => ({ names: [x.name], signed: x.signed })),
      ...s.ais.map((x) => ({ names: [x.name], signed: x.signed })),
      ...s.organizations.map((x) => ({ names: [x.name], signed: x.signed })),
    ];
    for (const e of entries) {
      const row = rowFor(...e.names);
      expect({ names: e.names, found: Boolean(row) }).toEqual({ names: e.names, found: true });
      expect(row).toContain('| ' + e.signed.version + ' | `' + e.signed.commit_short + '` |');
    }
    expect(JSON.stringify(data)).not.toMatch(/example\.com|Test Corp|Claude Test|Alice Smith/);
    expect(data.counts.total).toBe(names.length - s.pairs.length);
  });

  test('the public page lists no signatures of its own', () => {
    expect(read('app/page.tsx')).not.toMatch(/signatories\.json|crypto_signature/);
  });
});

describe('the API claim', () => {
  test('api/ has no code, so its README must say the API is planned', () => {
    const code = walk(path.join(ROOT, 'api')).filter((f) => /\.(js|ts|mjs|json|ya?ml|sql)$/.test(f));
    expect(code).toEqual([]);
    expect(read('api/README.md')).toMatch(/planned, not built/i);
    expect(read('docs/SCALABLE_SIGNATURES.md')).toMatch(/proposal only/i);
  });
});

describe('privacy page matches what loads', () => {
  const layout = read('app/layout.tsx');
  const provider = read('components/PostHogProvider.tsx');
  const legal = read('app/legal/page.tsx');

  test('every analytics service loaded by the layout is named on the privacy page', () => {
    const loaded = [];
    if (/@vercel\/analytics/.test(layout)) loaded.push('Vercel Analytics');
    if (/PostHogProvider/.test(layout) && /posthog-js/.test(provider)) loaded.push('PostHog');
    expect(loaded.length).toBeGreaterThan(0);
    for (const name of loaded) expect(legal).toContain(name);
  });

  test('the privacy page does not claim there is no analytics or storage', () => {
    expect(legal).not.toMatch(/does not use cookies/i);
    expect(legal).not.toMatch(/analytics services that identify/i);
    expect(legal).not.toMatch(/do not collect personal information/i);
  });

  test('PostHog is described as optional only if the code makes it optional', () => {
    const optional = /if \(!process\.env\.NEXT_PUBLIC_POSTHOG_API_KEY\) return/.test(provider);
    expect(optional).toBe(true);
    expect(legal).toMatch(/loads nothing otherwise/);
    for (const flag of ['autocapture: false', 'disable_session_recording: true', 'enable_heatmaps: false', 'capture_pageleave: false', 'capture_exceptions: false', 'capture_dead_clicks: false', 'capture_performance: false']) {
      expect(provider).toContain(flag);
    }
    expect(legal).toMatch(/session recording, heatmaps, page-leave events, dead-click capture, performance capture and error capture are all off/);
    expect(legal).toMatch(/host set at deployment/);
  });
});

describe('governance is separate from funding', () => {
  test('no sponsor tier buys governance and a disclosure is published', () => {
    for (const f of ['SPONSORS.md', 'app/sponsors/page.tsx']) {
      const text = read(f);
      expect(text).not.toMatch(/Seat on the Advisory Council/);
      expect(text).not.toMatch(/Early input on amendments/);
      expect(text).toMatch(/Disclosure: Governance and Funding/);
      expect(text).toMatch(/Supernal Intelligence runs this project/);
      expect(text).toMatch(/Sponsorship buys no vote or input on the Bill(&apos;|')s text\. Supernal(&apos;|')s representative is also the maintainer who decides what is merged\./);
      expect(text).not.toMatch(/changes only through public GitHub issues/);
    }
  });
});
