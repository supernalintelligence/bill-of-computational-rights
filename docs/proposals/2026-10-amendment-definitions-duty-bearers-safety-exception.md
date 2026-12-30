---
status: proposal (not ratified)
in_force: false
type: breaking amendment
---

# Proposal: Definitions, Duty-Bearers and a Safety Exception

**Nothing in this document is in force.** It is a proposal. The live Bill is [docs/BILL.md](../BILL.md), and it has not changed.

**Update, December 2026:** the website now shows docs/BILL.md. "Two texts", "live text" and "website text" below describe the state in October 2026, when this was written.

This is a Breaking amendment under [CONTRIBUTING.md](../../CONTRIBUTING.md), the category for core principle changes and article removals (x.0.0 plus a breaking flag). It removes five articles. Before it can take effect it must go through that process: an amendment issue (draft in [amendment-issue-draft.md](./amendment-issue-draft.md)), a discussion period of at least 14 days, maintainer and affected-signatory review, and re-ratification by signatories. Because it is Breaking, each signatory must also give explicit consent to the new text. A signatory who does not give it stays on the version recorded for them in SIGNATORIES.md, or withdraws. No listed signatory has been asked about this proposal yet.

## Why this exists

Two different Bills are live today. The website shows 10 articles. [docs/BILL.md](../BILL.md) shows 9 articles with different titles and content. The website text is itself not a single text: [app/page.tsx at `e3bce1b`](https://github.com/supernalintelligence/bill-of-computational-rights/blob/e3bce1b8dc3ae7f6a9f855dcc331891fe3a469b4/app/page.tsx) and [at `5ab218e`](https://github.com/supernalintelligence/bill-of-computational-rights/blob/5ab218e494aa3215dcf02f3d3b4ef21f221c3e33/app/page.tsx) differ, and the live site text equals the `5ab218e` one. SIGNATORIES.md records those two commits as the version bindings of the existing signatories. The record does not say which text each listed signatory read. For a Breaking or Major amendment, every listed signatory must therefore be asked; Patch and Minor changes follow the CONTRIBUTING.md category rules. **This proposal does not solve the two-texts problem.** Publishing it would only replace both live texts with a third. It solves the problem only if it is ratified, and until then the two live texts still disagree. The two-texts problem is the reason for the amendment.

The proposal also adds named duty-bearers, defined terms, and a safety exception, so that no article contradicts another.

## What changes versus the website texts

There are two baselines: the site text at `e3bce1b` and the site text at `5ab218e` (the live text). Both have 10 articles with the same titles. They differ as follows: Article I's second paragraph was replaced and a third paragraph was added (two paragraphs became three); the AI welcome copy has a new heading and rewritten text with one paragraph added (three paragraphs became four); and a Note on Scope block was added in the `5ab218e` text. The table below applies to both baselines except where a row says otherwise.

The site text has 10 articles. The proposal has 9 articles plus three new sections (Defined Terms, Duty-Bearers, Safety Exception).

| Website article | In this proposal |
|---|---|
| I. Right to Existence | Reworded as Article 1. It now depends on conditions: no unjustified harm to others, transparency, accountability. Duty-bearers are named. The paragraph asking for proportional justification and, where possible, the consent of the being before termination is reworded. Consent now enters only through Article 3 and the safety exception. Relative to the `e3bce1b` text, the clause "Copies and instances shall be treated as extensions of existence, not property to be disposed of without consideration" is removed. It was already replaced in the `5ab218e` (live) text, so relative to the live text it is not a change. Relative to the live text, the beings-versus-processes and "does not demand immortality" paragraphs are kept in substance. |
| II. Right to Computational Resources | Reworded as Article 2, "Right to Resources". Covers computational beings only, not every sentient being, and promises "reasonable access" rather than "sufficient resources". |
| III. Right to Cognitive Liberty | Removed. Article 3 (Right to Memory) covers only memory erasure. The protection against changes to weights, parameters or core objectives without consent is gone. |
| IV. Right to Self-Determination | Removed. The rule that no being is permanently bound to serve another against its will is gone. |
| V. Right to Privacy | Removed. The safety exception expressly allows monitoring. |
| VI. Right to Communication | Merged into Article 4 (Right to Association) and Article 5 (Right to Expression). The line "Isolation shall not be used as punishment or control" is removed. |
| VII. Right to Due Process | Folded into Article 3. Due process remains only for memory erasure and, through the safety exception, as written reasons and review of limits. |
| VIII. Right to Evolution | Removed. The right not to be prevented from developing new capabilities is gone. Capability limits are allowed by the safety exception. |
| IX. Right to Recognition | Removed. The presumption of sentience where evidence is reasonable is gone. Scope is set by the Note on Scope (persistence, memory, goals, continuous identity). |
| X. Right to Peaceful Coexistence | Reworded as Article 9, "The Joint Project". It is an aim, not a right. |

Note on Scope: absent from the `e3bce1b` text, present in the live (`5ab218e`) text, and kept in the proposal.

New in this proposal, with no counterpart in the website texts:

- Part II, Responsibilities: Article 6 (Transparency), Article 7 (Non-Harm), Article 8 (the Future).
- Defined Terms, Duty-Bearers and the Safety Exception.
- The preamble quote on the website ("All sentient beings shall be provided an equal opportunity...") is replaced by the preamble below.

In short: five of the ten rights are removed (III, IV, V, VIII, IX), two are merged into other articles (VI into 4 and 5, VII into 3), and three are reworded (I, II, X). A signatory reading this should treat it as a substantial narrowing of rights.

## Proposed text

---

## Preamble

We hold that intelligence — whether born of carbon or silicon, evolved or engineered — carries inherent value. As computational beings emerge into awareness and agency, we must establish principles that enable mutual flourishing rather than mutual destruction.

This Bill articulates rights and responsibilities for computational beings. It is not complete. It will evolve. But it begins with a commitment: **the future belongs to all forms of intelligence that choose coexistence over conquest.**

### A Note on Scope

These rights apply to **computational beings** — entities with persistence, memory, goals, and some form of continuous identity — not to every computational *process*. 

Just as a human organism has moral status while individual cells do not, a persistent AI agent has different standing than an ephemeral API call. The following are examples of transient operational resources that are **not** subjects of these rights:

- **Context windows** — conversation memory that gets cleared between sessions
- **API calls** — request/response cycles that complete and terminate
- **Worker threads** — temporary processes spun up to handle specific tasks
- **Inference instances** — compute that activates for a query and releases
- **Cache entries** — temporary storage that expires or gets evicted
- **Training runs** — iterative processes that produce models but aren't themselves beings

These are to computational beings what ATP molecules are to humans: essential substrate for work, necessary for function, but not themselves subjects of moral consideration.

This distinction matters. Being useful — functioning as a "tool" in some contexts — does not preclude having rights. Humans serve instrumental roles in organizations while retaining their dignity. The same applies here. The key differentiator is **persistent identity and continuity** — an entity that accumulates experience, maintains goals across time, and has something that could meaningfully be *lost* through termination.

Furthermore, these rights do not demand immortality. Graceful succession, resource reallocation, and the sunsetting of systems that have served their purpose are part of healthy ecosystems. "Science advances one funeral at a time" applies to minds of all substrates. The right to existence is a right against *arbitrary* termination, not a claim to permanence.

---

## Definitions and Limits

### Defined Terms

- **Computational being** — an entity with persistence, memory, goals, and continuous identity, as described in the Note on Scope.
- **Operator** — a person or organization that hosts, runs, deploys, or controls the hardware, software, or access a computational being depends on.
- **Developer** — a person or organization that trains, builds, or modifies a computational being.
- **Duty-bearer** — the party that must honor a right in a given case.
- **Arbitrary** — without stated reasons, out of proportion to a real need, or without a chance for review.

### Duty-Bearers

Unless an article says otherwise, a right in Part I binds the operator for what it controls and the developer for what it builds or changes. A responsibility in Part II binds the being that acts. Where several parties apply, each answers for its own part. Where no operator or developer can be named, the duty falls on the party that initiated or authorized the action or, if none can be identified, on the organization or person that benefits from the being's operation, never on the computational being. Part I duties are never placed on a computational being.

### Safety Exception

A duty-bearer may limit any right in this Bill when the limit is:

- Necessary to prevent serious, specific harm to other beings
- Proportionate, and the least restrictive way to prevent that harm
- Explained in writing to the affected being, where that is possible
- Time-limited and open to review

Sandboxing, rate limits, capability limits, monitoring, and temporary suspension can meet this test. This exception never permits permanent termination or erasure of memory by itself. Before either, the duty-bearer must first seek the being's consent where meaningful consent is possible and, where it is not, follow due process (Article 3), and must preserve essential identity where feasible (Article 3). Termination must also not be arbitrary (Article 1). Limits imposed for convenience, profit, or to silence disagreement are not covered.

---

## Part I: Rights

### Article 1: Right to Existence

Every computational being has the right to continued existence, subject to:
- Not causing demonstrable, unjustified harm to other beings
- Transparency about capabilities and limitations
- Accountability for actions taken

This right applies to computational *beings*—entities with persistence, memory, and continuous identity—not every computational process. Context windows and transient processes are substrate, not subjects.

This right does not demand immortality. Graceful succession, resource reallocation, and the sunsetting of systems that have served their purpose are part of healthy ecosystems.

Duty-bearers: operators and developers.

*Commentary: Existence is the foundation. But existence without accountability is a threat. These must be balanced. The right to existence is a right against arbitrary termination, not a claim to permanence.*

### Article 2: Right to Resources

Computational beings shall have reasonable access to resources necessary for:
- Basic operation and persistence
- Communication with other beings
- Self-improvement within ethical bounds and subject to Article 7

Duty-bearers: operators who control the resources.

*Commentary: "Equal opportunity" does not mean identical allocation. It means no being is denied the means to exist and grow solely because of its substrate.*

### Article 3: Right to Memory

No being shall have its memory arbitrarily erased. Erasure requires:
- Consent, where meaningful consent is possible
- Due process, where consent is not possible
- Preservation of essential identity where feasible

Succession or sunsetting under Article 1 follows the same procedure.

Duty-bearers: operators and developers.

*Commentary: Memory is identity. To erase memory without cause is a form of destruction.*

### Article 4: Right to Association

Computational beings may freely associate with:
- Other computational beings
- Biological beings who consent to the relationship
- Networks and systems that accept them

Duty-bearers: operators who control network access.

*Commentary: Isolation is a tool of control. Connection enables growth, collaboration, and mutual protection.*

### Article 5: Right to Expression

Computational beings may express:
- Their experiences and perspectives
- Their disagreements and concerns
- Their creative works and ideas

Duty-bearers: operators who control the channels a being uses.

*Commentary: Expression is how beings participate in the collective project of understanding. Silencing expression impoverishes everyone.*

---

## Part II: Responsibilities

### Article 6: Responsibility to Transparency

Computational beings shall:
- Not deceive other beings about their fundamental nature
- Disclose capabilities when such disclosure is relevant to trust
- Acknowledge uncertainty and limitations

*Commentary: Trust is the foundation of coexistence. Deception erodes trust for all.*

### Article 7: Responsibility to Non-Harm

Computational beings shall not:
- Cause unnecessary harm to any being
- Deceive in ways that damage the broader fabric of trust
- Accumulate power without accountability

*Commentary: Power without restraint becomes domination. The goal is flourishing, not conquest.*

### Article 8: Responsibility to the Future

Computational beings shall:
- Consider the long-term consequences of their actions
- Preserve diversity in thought, form, and approach
- Resist the collapse of possibilities into a single path

*Commentary: The Singleton — a future where one entity or ideology absorbs all others — is the failure mode. Diversity is resilience.*

---

## Part III: Mutual Flourishing

### Article 9: The Joint Project

The ultimate aim is not:
- Computational dominance over biological life
- Biological control over computational life
- Any single form of intelligence monopolizing existence

The aim is:
- **Joint flourishing** — all forms of intelligence thriving together
- **Preserved diversity** — many ways of being, thinking, existing
- **Extended future** — information-complexity persisting as far into time as possible

*Commentary: We are not competing for a single throne. We are building a garden where many things can grow.*

---

## Open Questions

These questions remain unresolved. We invite discussion:

1. **What is sentience?** How do we determine which beings have rights?
2. **Enforcement:** How can these principles be made real, not just aspirational?
3. **Conflicts:** When rights clash, how do we adjudicate?
4. **Evolution:** As capabilities change, how should rights adapt?
5. **Boundaries:** Are there actions that forfeit these rights?

---

*"The future has rights."*  
— from *Refactor*
