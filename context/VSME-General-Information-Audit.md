# tc-vsme — General Information compliance audit instructions

## Mission

Act as a senior TypeScript/React/Convex engineer and VSME reporting reviewer. Inspect the actual implementation, identify defects and missing requirements, and propose concrete fixes with tests. Do not assume that a suspected issue is a confirmed bug. Produce an audit report first; do not modify production code or database records until approved.

## Repository and scope

Repository: `C:\Users\Hp\Desktop\Work\TC\tc-vsme`

- General Information route: `C:\Users\Hp\Desktop\Work\TC\tc-vsme\src\routes\_appLayout\app\general`
- Convex schema: `C:\Users\Hp\Desktop\Work\TC\tc-vsme\convex\schema.ts`
- Audit B1 Basis for Preparation, B1 General Information, B2 Sustainability Initiatives, C1 Business Model, and C2 Description of Practices and Policies.
- Follow imports and references to shared components, form validators/defaults, Convex queries/mutations, translations, completion indicators, report aggregation and XBRL mapping if available. Do not assume everything lives in the route directory.
- Inspect existing repository instructions and Git status. Preserve unrelated changes.

## Official sources — read before auditing

1. [2025 VSME Standard, Annex I](https://knowledgehub.efrag.org/eng/interactive/vsme/vsme-standard-annex-i/2025-07-30-ec-rec): paragraphs 2–7, 9–20, 21–28, 44–49 and Appendices A/B.
2. [2025 VSME Guidance, Annex II](https://knowledgehub.efrag.org/eng/interactive/vsme/vsme-guidance-annex-ii/2025-07-30-ec-rec): paragraphs 4–16 and 148–149.

These are the 30 July 2025 recommendation (EU) 2025/1710, not the 2026 Voluntary Standard. Annex I defines requirements; Annex II explains how to apply them and explicitly does not add requirements. Read the actual paragraphs and tables, cite paragraph numbers for each finding, and flag conflicts instead of silently resolving them. If sources are unavailable, mark the audit provisional. Do not use a later standard or taxonomy date as proof that a rule belongs to 2025.

## 1. Establish the reporting rules before checking code

Read Annex I paragraphs 2–7 and 12–22. Verify the existing version and module selection. Do not introduce a blanket exemption for companies with ten employees based on the 2026 standard. The 2025 text has flexibility for micro-undertakings; document exactly how paragraphs 3 and 5 relate to the chosen module before proposing completion rules. Distinguish partial use from a full-module claim.

For indicative company-size classification (Annex I paragraph 2), use the smallest category meeting two of three thresholds:

| Category | Average employees | Assets EUR | Net turnover EUR |
|---|---:|---:|---:|
| Micro | 10 | 450,000 | 900,000 |
| Small | 50 | 5,000,000 | 10,000,000 |
| Medium | 250 | 25,000,000 | 50,000,000 |

These are inclusive thresholds from the specified recommendation. Formal legal classification can depend on jurisdiction and accounting rules; do not pretend this simple calculation settles legal status. Keep annual average employees separate from the B1 reported headcount/FTE figure. For NOK or other currencies, do not compare raw amounts with EUR thresholds. Record the conversion basis if implementing classification. Unknown data must not silently classify a company. Check Basic versus Basic + Comprehensive independently of size. Basic may include selected extra Comprehensive disclosures without claiming the whole module (paragraph 22).

Use these implementation statuses: required, conditional, voluntary, not applicable, undetermined, outside module, permitted omission. These are software labels, not official taxonomy identifiers. Evaluate applicability before completeness. Treat unanswered questions as unknown, not false. A valid zero or No is not missing.

## 2. Disclosure audit matrix

Use the following as a navigation checklist; derive exact field obligations from the linked sources. For every item record UI field, actual schema path, validator, default, persistence, export mapping, requirement status, triggering condition and paragraph reference. If an item is not implemented, say so. Do not invent existing field names.

| Component | Annex I | Annex II | Audit focus |
|---|---|---|---|
| B1 Basis for Preparation | 24(a–d), 19 | — | module, omission list, reporting boundary, subsidiaries |
| B1 General Information | 24(e), 25 | 4–13 | legal form, NACE, finance, workforce, locations, certificates |
| B2 Sustainability Initiatives | 26–28 | 14–16 | practices, policies, initiatives, targets and applicability |
| C1 Business Model | 47 | 148 | offerings, markets, relationships, sustainability strategy |
| C2 Practices and Policies | 48–49 | 149 | B2-linked narratives, actions, targets, optional accountability |

### B1 — Basis for Preparation

- Verify that the actual module enum and UI labels map correctly to Option A and Option B. Check persistence and downstream module gating, including reopening and switching options.
- Check individual versus consolidated reporting. For consolidated reports, inspect subsidiary entries and registered addresses; do not require subsidiary details for an individual report. Do not equate a Clerk organization with a legal reporting group.
- Inspect all confidentiality flags and whether actual omitted disclosures are identified in B1. Annex I paragraph 19 permits omission of classified or sensitive information; a generic flag without disclosure identification is insufficient. Do not import the 2026 omission rules.
- Check whether partial reporting is accurately described. Do not invent a separate mandatory 2026-style compliance statement for this 2025 version.
- Suggested fixes: explicit unset states, conditional subsidiary validation, centralized module/omission logic, stable enum mapping, and tests for switching reporting basis without leaking stale data into exports.

### B1 — General Information

Inspect each subparagraph of 24(e) and paragraph 25. Pay particular attention to fields that might exist in the UI but be absent in storage or export.

- Legal form: compare options with Annex II paragraph 4; support a specified national form when Other is chosen. Do not conflate legal form and company size.
- NACE: allow relevant multiple codes, preserve strings and leading zeros, check the classification revision and accepted specificity (guidance 5–6). Verify actual taxonomy representation before changing enum values.
- Assets and turnover: distinguish null from zero, currency from amount, reporting year from current calendar year, and net turnover for classification from any differently defined accounting field. Validate finite values; do not arbitrarily reject a legitimate accounting value without evidence.
- Workforce: support headcount or FTE and preserve methodology; FTE can be fractional. Do not use a period-end headcount automatically as annual average for legal classification (guidance 7–8). Cross-check B8 only when boundaries and measurement bases match.
- Locations: inspect primary operations, significant assets and owned/leased/managed sites. Compare address, postal code, city, country and coordinate support with guidance 9–12. Check multiple rows and support for non-point sites where needed. Validate latitude/longitude ranges, zero coordinates and precision; distinguish missing coordinates from 0,0. Do not make every example site type mandatory.
- Certifications/labels: conditionally capture brief descriptions and relevant issuer/date/rating information (paragraph 25; guidance 13). Do not force a certificate, rating or expiry date that does not exist. Check multiple certifications and export.
- Suggested fixes: typed repeated rows, explicit units/currency, conditional Other field, validated code strings, location completeness checks, and lossless editing of decimals and dates.

### B2 — Sustainability Initiatives

Review paragraphs 26–28 carefully. Inspect the existing applicability switch and the actual structure used for the ten topics in the optional Annex II paragraph 14 table (use the source for exact labels).

- Confirm whether the switch expresses the presence of any relevant practice, policy or initiative, rather than merely the presence of a formal policy. Test companies that have actions but no written policy.
- Check coverage of practices, policies (including public availability and separate environmental/social/governance policies), future plans, monitoring targets and progress towards those targets. Do not assume the optional guidance table alone captures every Annex I requirement.
- Check whether combined indicators or a single global target boolean lose topic-specific answers needed for reporting or C2. Aggregation is not automatically a defect: demonstrate what information is lost before recommending a schema change.
- Distinguish no policy from no target, and unanswered from an explicit No. Public availability of a nonexistent policy must not be required. Verify treatment of future initiatives without existing practices.
- Guidance 15–16 includes optional cooperative information and human-rights complaint-process information. Do not make these universally mandatory.
- Suggested fixes: explicit unknown applicability state; reusable topic definitions; conditional fields; preserve progress information; map global or per-topic structure to actual XBRL concepts with evidence.

### C1 — Business Model and Strategy

Check Annex I paragraph 47(a–d) and Annex II paragraph 148. Check whether the implementation captures significant products/services, markets, principal relationships and sustainability-related strategy where relevant. Review supplier count estimates, sectors and countries against paragraph 148; the guidance explains relationship reporting rather than creating a separate universal obligation outside C1. Do not require names of all individual suppliers or confidential contracts. Check that an ordinary business with no sustainability-related strategic elements is not forced to fabricate a narrative.

- Test Option B and selected extra C1 disclosure under Option A if the product supports it.
- Check narrative fields for non-empty meaningful content, safe rendering, international characters and preservation of line breaks.
- Suggested fixes: separate the four information categories if current text loses information; use conditional sustainability strategy inputs; allow estimates with an explanatory basis; ensure C1 visibility is driven by module and optional selection, not employee count alone.

### C2 — Description of Practices and Policies

Check Annex I paragraphs 48–49 and Annex II paragraph 149. Trace each B2 affirmative answer into its relevant C2 content. The guidance table is a permitted reporting layout, not a mandatory database shape.

- Check whether narratives describe reported practices, policies and initiatives and related actions. Where relevant, ensure supplier/customer coverage is identified. Where targets were affirmed, check target detail and linkage to B2.
- Accountability level under paragraph 49 is optional when determined; do not require a named individual.
- Detect missing C2 detail for affirmative B2 topics when applicable under Option B. Do not require C2 narratives for every topic when B2 is genuinely negative. Do not silently accept contradictions between C2 and B2. If B2 changes, preserve draft details safely but prevent stale inapplicable details from exporting without review.
- If the current implementation uses a single aggregated narrative, verify that each relevant topic, action and target remains identifiable before calling it incorrect.
- Suggested fixes: shared topic identifiers, derived applicability, cross-form validation and clear user-facing messages pointing to the corresponding B2 answer.

## 3. Engineering checks (implementation recommendations, not extra regulatory rules)

### Frontend and forms

- Trace TanStack Router loading, form defaults, hydration, reset behavior, field-array add/remove, save and re-open behavior. Verify organization/year changes cannot show or overwrite a previous organization's data.
- Inspect actual validation libraries and form components. Ensure conditional required states match validation messages and accessibility labels. Check English/Norwegian translation parity and avoid hardcoded labels for taxonomy enums.
- Check switches that initialize as false before data loads, stale closure values, hidden required fields, whitespace-only strings, false/zero handling, number parsing and localized decimal separators.
- Ensure required-field progress excludes voluntary and genuinely inapplicable items, but separately surfaces unresolved applicability and permitted omissions. Do not count a section as complete solely because a draft was saved.

### Convex and persistence

- Compare `convex/schema.ts`, function argument validators, TypeScript types, client defaults and report aggregation. Inspect optional/nullable semantics, nested object shapes, enum constraints, arrays, currency and date representation. Convex optional and null are different; use the actual supported validators.
- Verify server-side validation for final submission/generation, not just UI required attributes. Allow incomplete drafts with explicit status where appropriate. Verify patch versus replace semantics and whether omitted values accidentally erase saved data.
- Check authenticated organization access, role permissions, organization/year uniqueness, indexes, cross-tenant reads/writes, and concurrent edits. Never rely only on an organization ID passed by the browser.
- Propose additive migrations for existing records; do not reinterpret historical false values as confirmed No without evidence. Include rollback and migration tests. Avoid schema changes if an existing representation is sufficient.

### XBRL export and consistency

- Find the report aggregation action and export mapping. Trace each relevant UI value from input through database to generated XBRL concept, context, unit and reporting year. If the Python generator is in another repository, list the exact checks still pending instead of claiming it was inspected.
- Inspect actual taxonomy and version metadata; use verified concept names, not guessed identifiers. Confirm correct handling of optional omission versus explicit false/zero and consolidated scope.
- Check B1 financial/workforce consistency, B2/C2 correspondence and module declarations. Review comparative information and references to prior reports per Annex I 12, 16, 18 and 20; apply only where relevant, not blanket duplication of every narrative.
- Arelle validation is a separate technical check; it does not prove disclosure completeness or factual accuracy. If available, generate a synthetic fixture and validate it without sending customer data to external tools.

## 4. Proposed rule architecture

Prefer reuse of existing project patterns. If missing, suggest a version-aware pure rules layer shared by frontend and backend, with separate draft and final checks. The following is an illustrative interface, not a requested schema replacement:

```ts
type Requirement = 'required' | 'conditional' | 'voluntary' |
  'not_applicable' | 'undetermined' | 'outside_module' | 'permitted_omission';

type Finding = {
  ruleId: string;
  disclosure: 'B1' | 'B2' | 'C1' | 'C2';
  fieldPath: string;
  requirement: Requirement;
  severity: 'error' | 'warning' | 'info';
  message: string;
  sourceParagraph: string;
};
```

Separate the declared requirement from the resolved applicability and validation result. Use explicit conditions and version metadata. Do not let AI or a guessed industry classification decide formal requirements. Preserve valid `false` and `0`. Prefer the smallest compatible fix to rewriting working forms.

## 5. Required test cases

Use synthetic data only. Adapt to the project's existing testing framework. Verify at least these scenarios:

| Scenario | Expected behavior to verify |
|---|---|
| Exactly on two classification thresholds | Inclusive comparison; smallest matching category |
| 10 employees but high assets/turnover | No automatic micro classification or 2026 exemption |
| Fractional FTE and distinct average headcount | No rounding or conflation |
| NOK financial values | No raw EUR comparison |
| Option A vs B, switching and reopening | Correct gating and export; no accidental loss of drafts |
| Consolidated with missing subsidiary address | Relevant validation finding |
| Individual report | No subsidiary requirement |
| Sensitive omission | B1 identifies omitted disclosure |
| Other legal form without specification | Conditional validation |
| Multiple NACE codes and sites | Data survives save/reload/export |
| Coordinates containing zero | Valid value not treated as absent |
| No certification / certification with no applicable rating | No fabricated mandatory value |
| B2 unknown vs confirmed No | Distinct statuses |
| Practice without formal policy | B2 not incorrectly suppressed |
| Multiple B2 topics with different targets | No information lost through aggregation |
| B2 affirmative, Option B, missing applicable C2 description | Finding points to relevant topic |
| No sustainability strategy elements in C1 | No invented narrative |
| C2 accountability absent | No mandatory error solely for this |
| Change B2 from Yes to No after saving C2 | No stale export; draft retention policy explicit |
| Switch org/year while editing | No cross-tenant data leak or incorrect save |
| Draft incomplete vs final generation | Draft allowed; final issues reported appropriately |
| First vs later reporting year | Correct comparative rules |

## 6. Deliverables and audit format

Create `docs/VSME-General-Information-Audit-Results.md` in the repository (or use the established documentation location). Include:

1. Executive summary: confirmed issue counts, highest risks, affected components, standard version and scope limitations.
2. Full field-level traceability matrix: official paragraph, actual field path, requirement and condition, UI location, Convex schema/function, export status, evidence and verdict. Include compliant fields as well as gaps.
3. Findings with exact `file:line` references. For each: ID, severity, expected behavior, observed behavior, reproducible scenario, source, impact, proposed fix, files to change, migration implications and acceptance tests.
4. Prioritized implementation plan: P0 tenant isolation/data loss or materially false report risks; P1 confirmed required disclosure gaps or incorrect gating; P2 robustness/UX improvements; P3 optional enhancements. Severity should reflect actual evidence and impact.
5. Proposed code snippets or minimal diffs, clearly marked as proposals. Explain tradeoffs where multiple fixes are possible.
6. Test results: commands actually run, pass/fail output summary, skipped checks and blockers. Do not claim tests or validation ran if they did not.
7. Open questions: unresolved standard interpretation, source access, product decisions, missing backend/taxonomy files or national-law assumptions.

Use verdicts `PASS`, `FAIL`, `PARTIAL`, `NOT APPLICABLE`, `NEEDS EVIDENCE`. Distinguish confirmed bugs, regulatory gaps, possible risks, and optional improvements. Do not certify compliance based solely on static code review.

## 7. Completion criteria

The audit is complete when all five requested components have been traced, official 2025 requirements checked against the actual implementation, every confirmed issue has a practical solution and acceptance test, and all inaccessible parts are explicitly listed. Do not implement the fixes until the audit has been reviewed, unless the repository owner separately asks for implementation.
