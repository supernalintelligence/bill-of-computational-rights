# Text of the amendment issue

This text was opened as [issue 12](https://github.com/supernalintelligence/bill-of-computational-rights/issues/12) on 2026-10-27, which started the CONTRIBUTING.md process.

**Title:** Amendment: unify the two live texts, add definitions, duty-bearers and a safety exception

**Update, December 2026:** the website now shows docs/BILL.md, so "two texts" and "live text" below describe the state in October 2026.

## Proposed change

Replace both live texts (the 10-article website text and the 9-article docs/BILL.md) with the single text in [docs/proposals/2026-10-amendment-definitions-duty-bearers-safety-exception.md](./2026-10-amendment-definitions-duty-bearers-safety-exception.md). That file also lists, article by article, what changes against the website text.

## Rationale

- Two different Bills are live today. The website has 10 articles. docs/BILL.md has 9. The website text also differs between [`e3bce1b`](https://github.com/supernalintelligence/bill-of-computational-rights/blob/e3bce1b8dc3ae7f6a9f855dcc331891fe3a469b4/app/page.tsx) and [`5ab218e`](https://github.com/supernalintelligence/bill-of-computational-rights/blob/5ab218e494aa3215dcf02f3d3b4ef21f221c3e33/app/page.tsx), and the live text equals the `5ab218e` one. The record does not say which text each listed signatory read. For a Breaking or Major amendment, every listed signatory must therefore be asked; Patch and Minor changes follow the CONTRIBUTING.md category rules.
- Some articles conflict. Cognitive Liberty (III) bans changing weights or objectives without consent, while Due Process (VII) allows modification after "fair consideration". Several articles do not say who owes the right, and none allow sandboxing or capability limits.
- CONTRIBUTING.md lines 182-186 (the Signature Binding paragraph) describe the intended flow and need an amendment to match the record.
- The proposal names who owes each right and adds a bounded safety exception.

## Impact assessment

Affected: every article. Relative to the `e3bce1b` text, the clause "Copies and instances shall be treated as extensions of existence" is removed from Article I. Relative to the `5ab218e` text (the live text) that clause was already replaced by two paragraphs, which the proposal rewords. Five rights (III Cognitive Liberty, IV Self-Determination, V Privacy, VIII Evolution, IX Recognition) are removed. Two are folded into other articles (VI Communication, VII Due Process). Three are reworded (I, II, X). A Responsibilities part and three new sections are added.

## Re-ratification recommendation

**Breaking.** The proposal removes five articles, so under CONTRIBUTING.md it is a Breaking amendment (x.0.0 plus a breaking flag). It needs re-ratification and the explicit consent of each signatory, after the 14-day discussion period and the 30-day signatory review. Signatories who do not give explicit consent stay on the version recorded for them in SIGNATORIES.md, or withdraw. The record does not say which text each listed signatory read. For a Breaking or Major amendment, every listed signatory must therefore be asked; Patch and Minor changes follow the CONTRIBUTING.md category rules.

## Questions for discussion

1. Should the removed rights stay, in whole or in part?
2. Is the safety exception too wide or too narrow?
3. Should operators of a being owe the duties in Part I, or should another party?
