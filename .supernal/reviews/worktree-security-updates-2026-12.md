---
task: TASK-bright-mink-willow
branch: worktree-security-updates-2026-12
reviewed_patch_id: 3bdab00ae260a35627647098eca25fc076352e06
reviewer_model: sonnet
reviewer_agent_id: ab68e556583aae35e
reviewer_output_sha256: a43c834c65e377f96e2589ff1676d13c01840c4034de2456c58e4ddd13e6646e
author_session_id: "143e6d4c-2e09-47b2-adac-a93554bdf20d"
verdict: pass
findings: { critical: 0, high: 0, medium: 0, low: 3 }
resolved: { fixed: 0, skipped: 3 }
skip_class: ""
skip_reason: ""
size: { files: 1, lines: 3982 }
review_scope: full
---
## Conclusion
Ready to land: yes
Lock file only. No finding needs a change in this diff.

## Reviewer report
I found no critical, high or medium problems. The diff changes only `package-lock.json`, and I see nothing in it that blocks landing once CI is green. I ran no tests, build, install or `npm audit`.

All paths are under `/Users/ianderrington/git/supernal-nova/families/bill-of-computational-rights/.worktrees/security-updates-2026-12/`.

**Findings**

1. **Low: the privacy text has not been rechecked against the much newer PostHog.** `package-lock.json:10330` moves `posthog-js` from 1.352.0 to 1.467.18. It also adds `@posthog/browser-common` and a second copy of `web-vitals`, and removes the OpenTelemetry packages.
   - **What I checked:** `components/PostHogProvider.tsx` does not set `logs.captureConsoleLogs` or `disable_conversations`. The published 1.430.2 types say the PostHog project setting can turn console log capture on.
   - **Concrete failure:** a maintainer turns that setting on, and visitors' `console.*` output is sent to PostHog. `app/legal/page.tsx` does not mention this. The `$geoip_disable` hook is `before_send`, and logs have a separate `beforeSend`, so I would not assume it covers them.
   - **Limits:** this probably predates the diff, because the old lockfile already carried a log exporter. I did not inspect the SDK code. The existing tests read the source text, so they would not catch a change in SDK behaviour.

2. **Low: 284 lockfile entries have no `resolved` or `integrity` fields, including runtime packages.** Examples are `react` (`package-lock.json:10487`) and `react-dom` (`:10494`). `npm ci` has no pinned hash to check these downloads against. This predates the diff, which reduces the count from 345 to 284 and adds none.

3. **Low: `package.json` still allows the old versions.** `package.json:17` says `next: ^16.2.2` and line 18 says `posthog-js: ^1.352.0`. If a merge conflict is resolved by taking an older lockfile, `npm ci` accepts it and ships 16.2.2 again with no error. Raising the minimum to `^16.5.3` would prevent that.

**Checked, with no problem found**

- **Dependency graph:** my own range check found no new unmet dependencies. The one item it flags is under the bundled `@tailwindcss/oxide-wasm32-wasi`, where the old lockfile also had an unmet range.
- **`fsevents` removal:** the top-level entry is gone because `jest-haste-map` 30.5.1 now uses `@parcel/watcher`. Playwright keeps its own nested copy.
- **New install script:** `@parcel/watcher` (`:2556`) adds one. It is a development dependency.
- **New image package:** `@next/safe-image-optimization` 0.0.5 comes in with Next. The registry shows Vercel maintainers and build provenance.
- **Node version:** CI uses Node 20.x, which meets the new `>=20.9.0` floor as well as the stricter `^20.19.0` on one lint dependency.
- **Next 16.2.2 to 16.5.3:** `next.config.ts` is empty, and my search of `app`, `components` and `lib` found no `next/image` use. I saw no middleware.

**Not verified**

- The commit message says no runtime vulnerabilities remain and 22 remain in test tools, 4 of them high. I did not rerun the audit.
- I did not compare the lockfile's hashes with the registry.
- The Jest upgrade from 30.2 to 30.5 replaces its file watcher and pulls in several new major versions of its dependencies. Only a test run can show that it works.

**Verdict:** ready to land, provided `npm ci`, `npm test` and `npm run build` pass in CI on this commit. None of the findings needs a change first. Check the PostHog project settings for console log capture separately.

## Checks run, and what each covered
On a scratch copy with the same lock file: unit tests 40 of 40, production build, Chrome check that the page text equals docs/BILL.md, npm audit --omit=dev (0 vulnerabilities), npm ci dry run (exit 0). The posthog-js 1.352.0 package from the registry was compared with 1.467.18.

## Not verified
GitHub CI (Actions is switched off for the repository), and tests/e2e.

## Findings
- [low] [skipped] PostHog project settings can turn on console log capture, reason: 1.352.0 has the same setting, so this diff does not add it
- [low] [skipped] 284 lock entries have no resolved or integrity field, reason: predates this diff, which lowers the count from 345
- [low] [skipped] package.json still allows the old versions, reason: the lock file pins the installed versions
