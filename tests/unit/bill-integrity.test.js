/**
 * @jest-environment node
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.join(__dirname, '../..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const articles = () => [...read('docs/BILL.md').matchAll(/^### Article (\d+): (.+)$/gm)].map((m) => [m[1], m[2]]);
const PROPOSAL = 'docs/proposals/2026-10-amendment-definitions-duty-bearers-safety-exception.md';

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

describe('the Bill has one text, docs/BILL.md', () => {
  const later = JSON.parse(read('tests/fixtures/site-text/at-5ab218e.json'));
  const first = JSON.parse(read('tests/fixtures/site-text/at-e3bce1b.json'));

  test('the site text at e3bce1b and at 5ab218e differ only in Article I', () => {
    expect(first.articles).toHaveLength(10);
    expect(first.articles[0].paragraphs[1]).toMatch(/^Copies and instances/);
    expect(later.articles[0].paragraphs[1]).not.toMatch(/Copies and instances/);
    expect(first.articles.slice(1)).toEqual(later.articles.slice(1));
    expect(first.preambleQuote).toBe(later.preambleQuote);
  });

  test('the website holds no article text of its own', () => {
    expect(read('app/page.tsx')).toContain('{billMarkdown()}');
    const page = read('components/HomePage.tsx');
    expect(page).toContain('{children}');
    for (const [, title] of articles()) expect(page).not.toContain(title);
    for (const a of later.articles) expect(page).not.toContain(a.title);
  });

  test('billMarkdown() is docs/BILL.md without front matter and title', () => {
    const { billMarkdown, repoLink } = require('../../lib/bill');
    expect(read('docs/BILL.md').endsWith(billMarkdown() + '\n')).toBe(true);
    expect(billMarkdown()).toMatch(/^\*Version 0\.1/);
    expect(repoLink('/SIGNATORIES.md')).toMatch(/^https:\/\/github\.com\/.*\/blob\/main\/SIGNATORIES\.md$/);
    expect(() => repoLink('SIGNATORIES.md')).toThrow(/repository root/);
  });

  test('every hand-written article list matches docs/BILL.md', () => {
    expect(articles()).toHaveLength(9);
    for (const [n, title] of articles()) {
      expect(read('README.md')).toContain(`\n${n}. ${title}\n`);
      for (const f of ['docs/README.md', 'docs/index.md']) expect(read(f)).toContain(title);
      for (const f of ['amendment-proposal', 'discussion']) {
        expect(read(`.github/ISSUE_TEMPLATE/${f}.md`)).toContain(`- [ ] Article ${n}: ${title}\n`);
      }
    }
    expect(read('README.md').match(/^\d+\. /gm)).toHaveLength(9);
  });

  test('GitHub Issues is the only place pages and documents send people to talk', () => {
    for (const f of ['components/HomePage.tsx', 'app/sponsors/page.tsx', 'app/legal/page.tsx', 'app/layout.tsx', 'SPONSORS.md', 'CODE_OF_CONDUCT.md', 'docs/README.md', 'docs/index.md', '.github/ISSUE_TEMPLATE/config.yml']) {
      expect(read(f)).not.toMatch(/discord|moltbook|\/discussions/i);
    }
  });

  test('docs/BILL.md equals the text it had before the amendment work', () => {
    expect(read('docs/BILL.md')).toBe(read('tests/fixtures/site-text/BILL-before-proposal.md'));
  });

  test('no live file presents the proposal as the Bill', () => {
    const page = read('app/page.tsx') + read('components/HomePage.tsx');
    expect(page).not.toMatch(/Draft proposal|bill\.generated|Endorse Version/);
    expect(read('README.md')).not.toMatch(/Draft proposal|1\.0-draft/);
  });

  test('no tracked file outside docs/proposals and this test claims a draft version', () => {
    const hits = trackedFiles()
      .filter((f) => !f.includes(path.join('docs', 'proposals') + path.sep) && !f.endsWith('bill-integrity.test.js'))
      .filter((f) => !/\.(png|ico|jpg)$/.test(f))
      .filter((f) => /1\.0-draft|0\.2-draft/.test(fs.readFileSync(f, 'utf8')))
      .map((f) => path.relative(ROOT, f));
    expect(hits).toEqual([]);
  });
});

describe('the proposal is clearly not in force', () => {
  const text = read(PROPOSAL);
  const later = JSON.parse(read('tests/fixtures/site-text/at-5ab218e.json'));

  test('front matter and header say proposal, Breaking amendment, nothing in force', () => {
    expect(text).toMatch(/^status: proposal \(not ratified\)$/m);
    expect(text).toMatch(/^in_force: false$/m);
    expect(text).toMatch(/\*\*Nothing in this document is in force\.\*\*/);
    expect(text).toMatch(/^type: breaking amendment$/m);
    expect(text).toMatch(/Breaking amendment under/);
    expect(text).toMatch(/explicit consent/);
    expect(text).toMatch(/Copies and instances/);
    expect(text).toMatch(/not a change/);
    expect(text).toMatch(/Consent now enters only through Article 3 and the safety exception/);
    expect(text).toMatch(/Isolation shall not be used as punishment or control" is removed/);
    expect(text).not.toMatch(/survives only as commentary/);
    expect(text).toMatch(/CONTRIBUTING\.md/);
    expect(text).toMatch(/at least 14 days/);
    expect(text).toMatch(/re-ratification by signatories/);
    expect(text).toMatch(/does not solve the two-texts problem/);
  });

  test('the summary names every article of the site text', () => {
    for (const a of later.articles) expect(text).toContain(a.title);
  });

  test('the proposal has the added sections and the corrected rules', () => {
    expect(text).toContain('### Duty-Bearers');
    expect(text).toContain('### Safety Exception');
    expect(text).toMatch(/initiated or authorized the action/);
    expect(text).toMatch(/consent where meaningful consent is possible/);
  });

  test('the amendment issue text exists and names the issue it was opened as', () => {
    const issue = read('docs/proposals/amendment-issue-draft.md');
    expect(issue).toMatch(/opened as \[issue 12\]/);
    expect(issue).toMatch(/\*\*Breaking\.\*\*/);
    expect(issue).toMatch(/explicit consent/);
  });

  test('CHANGELOG says docs/BILL.md did not change and names the two-texts reason', () => {
    const log = read('CHANGELOG.md');
    expect(log).toMatch(/docs\/BILL\.md did not change/);
    expect(log).toMatch(/two different texts were live/);
    expect(log).toMatch(/Breaking amendment/);
    expect(log).toMatch(/does not say which text each listed signatory read/);
  });

  test('SIGNATORIES.md states only listing facts with commit links, and the neutral sentence', () => {
    const md = read('SIGNATORIES.md');
    for (const sha of ['a6ee17b93d73a9d3ce406f72d48b16bf0097daaf', '234c853da7630dd3c1f2e1be9cfaaee101c85aa8', 'be5eea0b87000da8ede8c516ebaadae0285b64bc', '642a1fc6a7d334f221a669aef91b0f165b608581', 'e3bce1b8dc3ae7f6a9f855dcc331891fe3a469b4', '5ab218e494aa3215dcf02f3d3b4ef21f221c3e33']) {
      expect(md).toContain(sha);
    }
    expect(md).toContain('The record does not say which text each listed signatory read. For a Breaking or Major amendment, every listed signatory must therefore be asked; Patch and Minor changes follow the CONTRIBUTING.md category rules.');
    expect(md).not.toMatch(/Signed Commit|at time of signing/);
    expect(md).toMatch(/Bound Commit/);
    expect(md).toMatch(/assigned by commit `642a1fc`, after the listing commits/);
    expect(md).toMatch(/two paragraphs became three/);
    expect(md).toMatch(/not in force and no listed signatory has been asked about it/);
  });

  test('records make no claim about who endorsed which text', () => {
    for (const f of ['SIGNATORIES.md', 'signatories.json', 'CHANGELOG.md', PROPOSAL, 'docs/proposals/amendment-issue-draft.md']) {
      expect({ f, hit: /\bendorsed\b|endorsed against|nobody (has )?endorsed/i.test(read(f)) }).toEqual({ f, hit: false });
    }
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
    expect(data.binding_added_in).toBe('642a1fc6a7d334f221a669aef91b0f165b608581');
    const listed = { 'Ian Derrington': '234c853', Clawd: 'be5eea0', 'Supernal Intelligence': '234c853' };
    const named = [...s.pairs.map((p) => [p.human.name, p]), ...s.ais.map((x) => [x.name, x]), ...s.organizations.map((x) => [x.name, x])];
    for (const [n, e] of named) {
      expect(e.listed.commit).toMatch(/^[0-9a-f]{40}$/);
      expect(e.listed.commit.startsWith(listed[n])).toBe(true);
      expect(e.listed.date).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
    }
    expect(s.pairs[0].also_named_in.commit.startsWith('a6ee17b')).toBe(true);
    expect(JSON.stringify(data)).not.toMatch(/example\.com|Test Corp|Claude Test|Alice Smith/);
    expect(data.counts.total).toBe(names.length - s.pairs.length);
  });

  test('the public page lists no signatures of its own', () => {
    expect(read('components/HomePage.tsx')).not.toMatch(/signatories\.json|crypto_signature/);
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
    for (const flag of ['autocapture: false', 'disable_session_recording: true', 'enable_heatmaps: false', 'capture_pageleave: false', 'capture_exceptions: false', 'capture_dead_clicks: false', 'capture_performance: false', 'disable_surveys: true', 'advanced_disable_flags: true']) {
      expect(provider).toContain(flag);
    }
    expect(legal).toMatch(/turn off autocapture of clicks and form input, session recording, heatmaps, page-leave events, dead-click capture, performance capture, exception capture and surveys/);
    expect(legal).toMatch(/does not load the PostHog account&apos;s remote settings, so they cannot turn on anything else, such as recording browser console messages/);
    expect(legal).toMatch(/host set at deployment/);
    expect(provider).not.toContain('ip: false');
    expect(provider).toContain('$geoip_disable: true');
    expect(legal).toMatch(/asks PostHog not to derive your location/);
    expect(legal).toMatch(/receives the IP address of your request and stores it unless the PostHog project is set to discard client IP data/);
    expect(legal).toMatch(/without a key PostHog makes no network calls/);
    expect(provider).toContain("'https://us.i.posthog.com'");
    expect(legal).toContain('https://us.i.posthog.com');
    expect(legal).not.toMatch(/us\.posthog\.com/);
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
      expect(text).toMatch(/at least 14 days of discussion for major amendments \(small changes go by direct pull request\), review by maintainers and affected signatories, and re-ratification by signatories for major changes/);
    }
  });
});

describe('CI', () => {
  test('runs the unit tests on pushes to ian-dev', () => {
    const wf = read('.github/workflows/test.yml');
    expect(wf).toContain('npm test');
    expect(wf).toMatch(/push:\s*\n\s*branches: \[[^\]]*ian-dev/);
  });
});
