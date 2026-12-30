import fs from 'fs';
import path from 'path';

const REPO_FILES = 'https://github.com/supernalintelligence/bill-of-computational-rights/blob/main';

/** The text of docs/BILL.md without its front matter and title. The page shows its own title. */
export function billMarkdown() {
  const raw = fs.readFileSync(path.join(process.cwd(), 'docs/BILL.md'), 'utf8');
  const match = raw.match(/^---\n[\s\S]*?\n---\n\s*# [^\n]+\n([\s\S]+)$/);
  if (!match) throw new Error('docs/BILL.md must start with front matter and one "# " title');
  return match[1].trim();
}

/** Links to files in the repository open on GitHub, because the site does not serve them. */
export function repoLink(url) {
  if (/^(https?:\/\/|#)/.test(url)) return url;
  if (url.startsWith('/')) return REPO_FILES + url;
  throw new Error(`docs/BILL.md: use an absolute URL or a path from the repository root, not "${url}"`);
}
