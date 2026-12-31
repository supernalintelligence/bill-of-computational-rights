---
task: TASK-steady-dolphin-grove
branch: worktree-posthog-local-settings
reviewed_patch_id: 0895b24d1428dc293554a7865713cf8324394afb
reviewer_model: sonnet
reviewer_agent_id: a29364da6456c91db
reviewer_output_sha256: 902bf060bce51a8b1111539ea60bfb5f804b01d4dcab56760782ec4a2fca547d
author_session_id: "143e6d4c-2e09-47b2-adac-a93554bdf20d"
verdict: fixed
findings: { critical: 0, high: 0, medium: 0, low: 3 }
resolved: { fixed: 1, skipped: 2 }
skip_class: ""
skip_reason: ""
size: { files: 4, lines: 11 }
review_scope: full
---
## Conclusion
Ready to land: yes
The reviewer read commit c811c12. The privacy page date (one line, finding 1) was changed after that, and the patch id above includes it.

## Reviewer report
**Verdict: ready to land.** I found no critical, high or medium problems, only the three low ones below. I reviewed commit c811c12 against 7c62be0. I read the code only and ran no tests or browser check.

**The fix works in posthog-js 1.467.18**, the version in the lock file and in the scratchpad install.
- **Remote config:** `RemoteConfigLoader.load()` in `lib/src/remote-config.js` returns early when `advanced_disable_flags` is set. It fetches neither the JSON config nor `config.js`, and it does not load flags.
- **Preloaded config:** the one path ahead of that check reads `window._POSTHOG_REMOTE_CONFIG`. The hosted `array.js` sets that, and this npm import does not use it.
- **Returning visitors:** console log capture could have been a concern, because an earlier visit may have saved "logs enabled" in the browser. `@posthog/browser-common/dist/logs.js:152` ignores that saved value when no remote config will arrive.
- **Other features:** conversations (chat) needs remote config before it can start. Session recording, heatmaps, dead clicks, exception capture, performance capture, surveys and autocapture are already off in local config. Site apps, metrics and web experiments are off by default.
- **Skipped remote-config side effects:** the defaults still apply for compression (gzip-js) and person profiles (`identified_only`), so page views should still send.

**Findings**

1. **Low: the privacy page date was not updated.** `app/legal/page.tsx:53` still says "Last updated: October 27, 2026", while line 68 changes the PostHog statement on December 30. The same page says "Changes will be posted on this page with an updated date." A reader comparing dates would conclude the policy has not changed since October. The fix is to update the date in this commit.

2. **Low: the test only checks that the source contains a string.** `tests/unit/bill-integrity.test.js:247-249` uses `toContain('advanced_disable_flags: true')`.
   - It still passes if the line is commented out (`// advanced_disable_flags: true`), while the page goes on saying remote settings are not loaded.
   - It also cannot detect a later posthog-js upgrade that changes what the option does. `package.json:18` allows `^1.352.0`, and only the lock file pins 1.467.18.
   - A test that initialises posthog with these options and asserts there is no request for remote config or flags would cover both.

3. **Low, optional: the PostHog toolbar is a separate path the flag does not close.** This comes from the library's design, not from this diff. A link with a `#__posthog=...` fragment, normally opened by someone on the PostHog account, can still make the page load PostHog's toolbar script in that browser. It is not a remote setting and does not affect ordinary visitors, so the new sentence on the privacy page remains accurate. I saw this in the toolbar's URL-hash handling and did not trace it through to the script load.

## Checks run, and what each covered
Unit tests 40 of 40 and a production build on a scratch copy with the same files. In Chrome, with a stand-in PostHog server whose settings turn on console log capture and chat: the old code sent console text, the new code sent none, did not load chat, and still sent the page view.

## Not verified
The real PostHog account's settings. GitHub CI is switched off for the repository.

## Findings
- [low] [fixed] the privacy page date was not updated, app/legal/page.tsx:53
- [low] [skipped] the unit test only checks the source text, reason: the behavior was checked in Chrome, and the lock file pins the version
- [low] [skipped] a PostHog toolbar link can load the toolbar, reason: it needs a link made by someone on the account and does not affect ordinary visitors
