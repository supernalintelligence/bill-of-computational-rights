---
task: TASK-rustic-osprey-arbor
branch: worktree-bill-one-source
reviewed_patch_id: 24e66d9fa64b611c03e2e541f5f84a6a0f5773f6
reviewer_model: opus
reviewer_agent_id: a47a2d8d8df44752e
reviewer_output_sha256: 300843ebed9f7d3a5cc99f256f86eada6c91cd9f5bb8855b5fa665e27327a53d
author_session_id: "143e6d4c-2e09-47b2-adac-a93554bdf20d"
verdict: fixed
findings: { critical: 0, high: 0, medium: 8, low: 8 }
resolved: { fixed: 12, skipped: 4 }
skip_class: ""
skip_reason: ""
size: { files: 20, lines: 2849 }
review_scope: full
---
## Conclusion
Ready to land: yes
Three rounds, a fresh reviewer each time (abc7616aa609da765, a370c5fe2a50be2d4, a47a2d8d8df44752e). The last one read the whole diff at 4ef019ba. The three-line commit 4e9c6f0 fixes its findings and came after it, so no reviewer has read that commit. Nothing is pushed.

## Reviewer report
**Verdict: pass. No critical or high findings; 1 medium and 6 low.** The core request is met: `app/page.tsx` renders `docs/BILL.md` directly, and the page component holds no article text of its own. The medium finding should be fixed or consciously accepted before landing.

This was a review by reading only. I ran no build, test or browser, so the appearance of the rendered page is not verified. `node_modules` is absent in this work copy.

**Findings**

1. **[medium] `components/HomePage.tsx:39` (removed `if (!mounted) return null`): returning visitors see the wrong page first.**
   - The static HTML now always paints the light theme and the Overview. The saved theme and view are applied only after the page's script runs.
   - A visitor with `bor-theme=dark` gets a white flash on each load. A visitor with `bor-view=document` sees the Overview, then the whole hero section disappears and the content jumps.
   - Before, the page stayed blank until the saved settings were read.
   - Keep the server-rendered Bill, because it puts the text in the HTML. Set the theme and view with a small inline script before first paint.

2. **[low] `components/HomePage.tsx:118-123, 184-196`: the page still has hand-written text that restates the Bill.**
   - The "I am an AI" panel paraphrases the Note on Scope and Article 1 (persistence and memory, the ATP comparison, "a right against arbitrary termination, not a claim to permanence").
   - If `docs/BILL.md` changes its scope, the Bill section updates and this panel does not. The page would then contradict itself.
   - The integrity test checks only article titles, so it would not catch this.
   - The motto is also not in `docs/BILL.md`, but it does match the README. The changelog openly calls the overview an introduction, so this is a remaining risk and not a false claim.

3. **[low] `tests/unit/bill-integrity.test.js:55, 62, 80`: a valid change to the Bill fails CI.**
   - The new README line says to change the Bill by changing `docs/BILL.md`.
   - The tests require that file to equal a frozen second copy, `tests/fixtures/site-text/BILL-before-proposal.md` (this check existed before). The diff adds checks for "Version 0.1" and exactly 9 articles.
   - A one-word typo fix therefore fails `npm test` until someone also edits the fixture. The README and CONTRIBUTING.md do not mention that step.

4. **[low] `lib/bill.js:15-19`: section links in the Bill break the build.**
   - `repoLink` throws on anything that is not `http(s)://` or a path starting with `/`. A normal link such as `[Article 3](#article-3)` or a `mailto:` link stops the site build.
   - No such link exists today. Failing loudly on relative paths is reasonable, but `#` links are valid Markdown and work on GitHub.

5. **[low] `CHANGELOG.md:24`: the count is wrong by its own test.**
   - It says eight website articles have "no article of the same name" in `docs/BILL.md`. The real number is nine: "Right to Computational Resources" is not named the same as "Right to Resources".
   - Either say nine, or say that eight have no matching article.

6. **[low] `docs/proposals/amendment-issue-draft.md:3`: "This text was opened as issue 12" is not exact.**
   - The live issue has a different opening paragraph and includes the full proposed text in a collapsed section. The file links to the proposal instead.
   - The open issue also still says two different Bills are live and that the website has 10 articles. That becomes false once this deploys, and the update note was added only to the repo files.

7. **[low] `tests/unit/bill-integrity.test.js:45-51`: the main guarantee is checked by searching source text, not output.**
   - The test looks for the strings `{billMarkdown()}` and `{children}`. It would still pass if the rendered Bill were hidden or cut short.
   - The browser test checks one heading from the Bill ("Right to Existence"), and CI runs only unit tests and the build. A check that all nine headings appear in the built HTML would prove the owner's requirement.

**For the owner to know**

The public page stops showing eight articles, including Cognitive Liberty, Privacy, Due Process and Self-Determination. The listed signatories are bound to commits where the website showed the 10-article text. The changelog and SIGNATORIES.md disclose the change. Making `docs/BILL.md` the source fits the existing documents, which already link to it as the full Bill, but his quoted words do not say which text should win.

**Checked and clean**

- **Signature commits:** `docs/BILL.md` is not changed by this diff.
- **Lockfile:** 77 packages added, none removed, no version changes to existing packages, and no new install scripts.
- **Article lists:** the README, `docs/README.md`, `docs/index.md` and both issue templates match the nine articles.
- **Discord:** no Discord links remain in the pages or public documents. GitHub Discussions is enabled on the repository.
- **Links:** the Bill's only link, `/SIGNATORIES.md`, resolves to the `main` branch, which is the default branch.
- **Headings:** the page still has exactly one top-level heading in each view.

## Checks run, and what each covered
On a scratch copy with the same files as this branch (work copies have no node_modules here): unit tests 40 of 40, production build, and a Chrome run on the built site. The Chrome run compared the document section with docs/BILL.md (equal, ignoring white space), read the served HTML without JavaScript, and took screenshots in three themes and at phone width.

## Not verified
The Playwright files in tests/e2e, the GitHub CI workflow, Safari and Firefox, and the deployed site.

## Findings
- [medium] [fixed] round 1: motto and fixed Draft line sat inside the document section
- [medium] [fixed] round 1: browser test matched three elements
- [medium] [fixed] round 1: removal of old website articles not stated; the changelog names them
- [medium] [fixed] round 1: footer year could cause a hydration mismatch
- [medium] [fixed] round 2: footer year would have stayed stale; now set after mount
- [medium] [fixed] round 2: changelog named five removed articles, there are eight
- [medium] [fixed] round 2: changelog claim that the site holds no Bill text was too broad
- [medium] [fixed] round 3: flash of the wrong theme and view; page stays hidden until settings load, text stays in the HTML
- [low] [fixed] round 1: issue draft, Discord mentions, README instruction, article names, changelog direction
- [low] [fixed] round 2: issue draft wording and a browser test that could pass without checking
- [low] [fixed] round 3: section links in the Bill no longer break the build
- [low] [fixed] round 3: changelog wording on the eight articles
- [low] [skipped] round 3: overview text paraphrases the Bill, reason: it is an introduction; rewriting it is the owner's call
- [low] [skipped] round 3: a change to the Bill needs a fixture update, reason: the check existed before and guards against unreviewed changes
- [low] [skipped] round 3: issue 12 still says two texts are live, reason: true until this is published; update it then
- [low] [skipped] round 3: unit test reads source, not output, reason: the rendered page was compared with docs/BILL.md in a browser before landing
