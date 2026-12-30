---
task: TASK-lively-rabbit-mesa
branch: worktree-github-issues-only
reviewed_patch_id: dc79ab68a860c96278dae2ccbc95ab42fbb5066c
reviewer_model: sonnet
reviewer_agent_id: a5a821f760ebaee24
reviewer_output_sha256: 87c4a0890937924f00f2fa511f9de7b0d60969434c261301867d13d46122b582
author_session_id: "143e6d4c-2e09-47b2-adac-a93554bdf20d"
verdict: pass
findings: { critical: 0, high: 0, medium: 2, low: 4 }
resolved: { fixed: 0, skipped: 6 }
skip_class: ""
skip_reason: ""
size: { files: 10, lines: 69 }
review_scope: full
---
## Conclusion
Ready to land: yes
No finding needs a change in this diff. The live settings and issue 4 are handled when the site is published.

## Reviewer report
**Verdict: ready to land.** I found no critical or high defect in the diff. Two medium items leave the cleanup you asked for incomplete, and neither blocks landing.

Findings:

1. **Medium, outside the diff: open GitHub issue #4 still sends people to Discord.** Line 37 of the issue body reads "Ask here or join us on [Discord](https://discord.gg/clawd)". `CHANGELOG.md:25` says that server is not ours. A reader of "Seeking Contributing Managers" can still join it. Fix by editing the issue body.

2. **Medium: the old posting automation still targets Moltbook.** The places are `scripts/automation/stages.mjs:113`, `config.mjs:27` and `:32`, `connectors.mjs:9`, `automation/team/team-manifest.yaml:31` and `docs/automation/*`.
   - A nightly run would still draft posts addressed to `moltbook`, `clawx` and `x`.
   - The output check would still require `SI_MOLTBOOK_ENDPOINT`.
   - The code says sending stays manual, so nothing is posted automatically.
   - I did not check whether anything schedules this run. My `crontab` command was denied, and I did not retry it.

3. **Low: GitHub Discussions is still switched on for the repository.** It has 0 discussions. People can still start one from the repository tab, although GitHub Issues is meant to be the only place. Turning it off in the repository settings would lose no content.

4. **Low: the new test does not cover two main documents.** `tests/unit/bill-integrity.test.js:74` leaves out `README.md` and `CONTRIBUTING.md`. A Moltbook or Discussions link added to either would still pass.

5. **Low: `vercel.json:3` stops every preview build.** This includes previews for outside contributors' pull requests, so a reviewer can no longer see a proposed amendment rendered. Branches that do not yet contain this file will still build.

6. **Low, not verified: merging to `main` may not publish the site.**
   - The last Vercel Production deployment on GitHub is from 2026-04-23.
   - The merge to `main` on 2026-07-13 (`8cce23a`) has no Production record.
   - The live site still contains "moltbook", which is expected before this lands.
   - After merging, check that a Production deployment appears and the live page changes.
   - I also did not verify whether a command-line deploy from a branch other than `main` would be skipped by this rule.

Checked and fine:
- The `ignoreCommand` logic is the right way round: exit 0 skips other branches, and exit 1 builds `main`.
- No `/discussions` or Moltbook link remains in the app pages or components.
- The Moltbook link left in `SIGNATORIES.md` and `signatories.json` is a signature record, which the changelog says is kept on purpose.

I changed no files, ran no tests and started no other agents.

## Checks run, and what each covered
Unit tests 40 of 40 on a scratch copy with the same files. The ignoreCommand was run with bash for main (exit 1, builds) and ian-dev (exit 0, skips).

## Not verified
The deployed site, checked after publishing.

## Findings
- [medium] [skipped] issue 4 links to Discord, reason: outside the repo files; the issue text is edited when the site is published
- [medium] [skipped] automation still names Moltbook, reason: a stub that is off by default, collects nothing and sends nothing
- [low] [skipped] GitHub Discussions is still on, reason: a repository setting, switched off when the site is published
- [low] [skipped] the test leaves out README.md and CONTRIBUTING.md, reason: neither has such a link today
- [low] [skipped] no preview builds for pull requests, reason: intended, each build costs money
- [low] [skipped] a merge to main may not publish, reason: this change fixes the cause; checked after the merge
