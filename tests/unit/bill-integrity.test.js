/**
 * @jest-environment node
 */
const fs = require('fs');
const path = require('path');
const { expectedOutputs, parseBill, SOURCE, LIST_TARGETS } = require('../../scripts/generate-bill');

const ROOT = path.join(__dirname, '../..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

function walk(dir, out = []) {
  const skip = new Set(['node_modules', '.next', '.git', '.worktrees', '.cursor', '.beads', 'coverage']);
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (!/\.(png|ico|jpg|lock)$/.test(entry.name) && entry.name !== 'package-lock.json') out.push(full);
  }
  return out;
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
    const docs = ['README.md', 'CONTRIBUTING.md', ...walk(path.join(ROOT, 'docs')).map((f) => path.relative(ROOT, f))]
      .filter((f) => f.endsWith('.md') && f !== SOURCE && f !== 'CHANGELOG.md');
    for (const f of docs) {
      const text = read(f).replace(/<!-- bill:articles:start -->[\s\S]*?<!-- bill:articles:end -->/, '');
      expect({ file: f, hit: /^\s*(?:[-*]|\d+\.)\s+\**(Right to|Responsibility to) /m.test(text) }).toEqual({ file: f, hit: false });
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

describe('signature record is honest', () => {
  test('no hash-shaped ed25519 value exists anywhere in the repo', () => {
    const hits = walk(ROOT)
      .filter((f) => !f.endsWith('bill-integrity.test.js'))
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
    for (const n of names) expect(md).toContain(n);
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
    expect(provider).toMatch(/autocapture: false/);
    expect(legal).toMatch(/Autocapture[^.]*off/);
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
    }
  });
});
