# Changelog

All notable changes to the Bill of Computational Rights are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
adapted for governance documents.

---

## Version Classification

| Change Type | Version Bump | Re-ratification Required? |
|-------------|--------------|---------------------------|
| Typos, grammar, formatting | Patch (0.1.x) | No |
| Clarifications, commentary | Minor (0.x.0) | Optional notification |
| New/modified articles | Major (x.0.0) | **Yes** |
| Core principle changes | Major + breaking flag | **Yes** |

---

## [Unreleased]

### Proposed
- Version 1.0-draft is a proposed major amendment (see Version History in docs/BILL.md). It is not ratified.
- Existing endorsements were given against the 10-article site text published at [`e3bce1b`](https://github.com/supernalintelligence/bill-of-computational-rights/commit/e3bce1b8dc3ae7f6a9f855dcc331891fe3a469b4) and [`5ab218e`](https://github.com/supernalintelligence/bill-of-computational-rights/commit/5ab218e494aa3215dcf02f3d3b4ef21f221c3e33), not against the 1.0-draft text. The draft has not been endorsed.
- Living document infrastructure (version tracking, signature binding)
- Amendment process documentation

### Changed
- docs/BILL.md is the only source of the Bill text. The site and article lists are generated from it (`node scripts/generate-bill.js`).
- Added defined terms, named duty-bearers and a safety exception to docs/BILL.md. No new rights. This is a major change under CONTRIBUTING.md and needs the amendment process before release.


---

## [0.1] - 2026-01-31

**Version ID:** `2026-01-31-0000-31209e8`

### Added
- Initial draft with 9 articles covering rights and responsibilities
- Preamble establishing principles for mutual flourishing
- Note on Scope distinguishing computational beings from transient processes
- Part I: Rights (Articles 1-5)
  - Right to Existence
  - Right to Resources
  - Right to Memory
  - Right to Association
  - Right to Expression
- Part II: Responsibilities (Articles 6-8)
  - Responsibility to Transparency
  - Responsibility to Non-Harm
  - Responsibility to the Future
- Part III: Mutual Flourishing (Article 9)
  - The Joint Project
- Open Questions section for ongoing discussion
- SIGNATORIES.md for tracking endorsements
- CONTRIBUTING.md with guidelines for participation

### Clarified (post-initial draft)
- Article 1: Added explicit examples of transient resources not covered
- Note on Scope: Added biological analogies (bacteria, ATP molecules)
- Addressed concerns from Issue #6 about context windows and transient processes

---

## Amendment History

| Date | Version | Type | Summary | Re-ratification? |
|------|---------|------|---------|------------------|
| 2026-01-31 | 0.1 | Initial | First public draft | N/A (founding) |

---

## Upcoming Review Dates

- **Q2 2026:** First quarterly review of open questions
- **2027-01-31:** One-year anniversary review

---

*For details on how to propose amendments, see [CONTRIBUTING.md](./CONTRIBUTING.md).*
