---
task: TASK-golden-pelican-mountain
branch: worktree-bill-canonical-fix
reviewed_patch_id: b0a3f1cbb5c11cb7bec6cd4ef0511fd113c879b5
reviewer_model: opus
reviewer_agent_id: a96c87a78dcf91e1a
reviewer_output_sha256: 788c03547fa4679c5de8197c22d33225649cee24be116aeee4940d8665c2d18a
author_session_id: ""
verdict: fixed
findings: { critical: 0, high: 4, medium: 11, low: 13 }
resolved: { fixed: 23, skipped: 5 }
skip_class: ""
skip_reason: ""
size: { files: 23, lines: 1845 }
---
## Conclusion
Ready to land: yes
Nine review rounds with a fresh reviewer each time (agents a3b991a441224900b, a5107590bc5e79636, a920e252b01595ac7, ad76890767e82497e, adddbb656b0eeeaf9, a60dc0ee33f072c65, a744c6a7b250a080e, a96c87a78dcf91e1a). All high and critical findings are fixed. The live Bill text is unchanged from the base commit; the revised text is a proposal in docs/proposals that is not in force. Nothing is pushed. The round-10 hard stop applied, so the five round-9 items are recorded as skipped and tracked in TASK-playful-martin-hill.

## Reviewer report
No critical or high findings. I found two medium and three low problems; all are wording or completeness gaps in the documents, not code defects. The real jest run is unverified: the worktree has no node_modules. Under a minimal jest shim I wrote, all 22 tests in tests/unit/bill-integrity.test.js pass.

Checked against the source, and correct:
- Commits and dates: every UTC date and commit in SIGNATORIES.md and signatories.json matches git (a6ee17b, 234c853, be5eea0, 5ab218e, 642a1fc, e3bce1b). The listing facts are right.
- Site-text diff: the stated differences in app/page.tsx between e3bce1b and 5ab218e are exact. Article I goes from two paragraphs to three, the AI copy gets a new heading and goes from three paragraphs to four, and the Note on Scope block is added.
- Fixtures: the two at-*.json fixtures equal the text parsed from app/page.tsx at those commits.
- Live files: docs/BILL.md, app/page.tsx, README.md and CONTRIBUTING.md have no net change. BILL-before-proposal.md equals docs/BILL.md before the branch.
- CONTRIBUTING claims: Breaking means x.0.0 plus a flag and explicit consent, with a 14-day discussion and a 30-day review.
- Deleted files: nothing still references the deleted scripts, fixtures or tests. counts.total is 3, which matches both the unit test and validate-signatures.yml.
- PostHog: posthog-js is locked at 1.352.0. The e2e heading assertion matches an h3 that the page renders.

Findings:
1. Medium. docs/proposals/2026-10-amendment-definitions-duty-bearers-safety-exception.md:21-23, docs/proposals/amendment-issue-draft.md:9, SIGNATORIES.md:29. The proposal lists only two baselines, the two site texts, and gives a diff only against the website. It never says the proposed text is the current docs/BILL.md almost word for word. The pair was named inside the 9-article BILL.md at a6ee17b, so that text is a third baseline. Against docs/BILL.md the change is Major, not Breaking; the consent requirements stay at least as strict, which is why this is medium and not high.
2. Medium. app/sponsors/page.tsx:217 and :157, SPONSORS.md:17. The disclosure says no sponsorship tier gives a seat, a vote, or early input on amendments. The same page still lists Voting rights on community polls for the Community tier (SPONSORS.md keeps non-binding), and the Sustaining tier lists Invitation to sponsor-only discussions.
3. Low. app/legal/page.tsx:68. $geoip_disable is added in before_send, so it reaches captured events only. posthog-js by default also requests feature flags on init; that request carries no geoip-disable flag and the page does not name it.
4. Low. signatories.json, the signed keys: SIGNATORIES.md renamed the columns to Bound Version and Bound Commit, the JSON still uses the key signed.
5. Low. docs/proposals/amendment-issue-draft.md:15 cites CONTRIBUTING.md lines 182-186; the section runs from line 180 to 189 and the line numbers will drift. Quote the section heading instead.

## Checks run, and what each covered
Unit tests 38 of 38, eslint and tsc --noEmit clean, in a scratchpad copy with npm ci (the worktree has no node_modules). The reviewer re-ran the 22 integrity tests under a jest shim and re-parsed the fixtures from git.

## Not verified
Playwright e2e tests, a browser render of the site, the GitHub CI workflow, PostHog behavior against a live project.

## Findings
- [high] [fixed] round 1: changed text is a major amendment that skipped the CONTRIBUTING process; live text restored and the change moved to docs/proposals
- [high] [fixed] round 4: revised draft shown on the live site before the amendment process
- [high] [fixed] round 4: version 0.1 meant two different texts in the records
- [high] [fixed] round 7: records said nobody endorsed docs/BILL.md while history lists the pair in it
- [medium] [fixed] round 1: CI did not check the canonical text; generator removed, tests and CI now check the live text
- [medium] [fixed] round 1: PostHog statement depended on remote settings; flags set in code
- [medium] [fixed] round 1: sponsor principle contradicted the governance disclosure
- [medium] [fixed] round 1: safety-exception wording unclear on termination procedure
- [medium] [fixed] round 2: fallback duty-bearer was circular
- [medium] [fixed] round 5: records treated two different site texts as one endorsed text
- [medium] [fixed] round 7: ip false is a no-op in posthog-js 1.352; claim removed
- [medium] [fixed] round 8: Signed Commit column implied the commit at signing
- [medium] [fixed] round 8: re-ratification sentence conflicted with CONTRIBUTING categories
- [medium] [skipped] round 9: proposal lacks the docs/BILL.md baseline, reason: round-10 hard stop; wording gap in a proposal that is not in force, tracked in TASK-playful-martin-hill
- [medium] [skipped] round 9: sponsor tiers list voting rights beside a no-vote statement, reason: round-10 hard stop; nothing is pushed, tracked in TASK-playful-martin-hill
- [low] [fixed] round 1: issue templates had hand-written article lists
- [low] [fixed] round 1: generator markdown handling and ed25519 scan walked untracked files
- [low] [fixed] round 2: ratified wording and duplicate checkbox
- [low] [fixed] round 5: isolation line described as surviving
- [low] [fixed] round 7: 14-day rule stated for all amendments and PostHog host wording
- [low] [fixed] round 8: surveys not disabled and fragile site-text parser
- [low] [fixed] round 8: Article I paragraph count wording
- [low] [fixed] round 4: dates one day off in UTC
- [low] [fixed] round 3: PostHog and sponsor wording
- [low] [fixed] round 6: CHANGELOG duplicate heading
- [low] [skipped] round 9: feature-flags request not covered by geoip statement, reason: tracked in TASK-playful-martin-hill
- [low] [skipped] round 9: signatories.json key signed vs Bound columns, reason: tracked in TASK-playful-martin-hill
- [low] [skipped] round 9: CONTRIBUTING citation uses line numbers, reason: tracked in TASK-playful-martin-hill
