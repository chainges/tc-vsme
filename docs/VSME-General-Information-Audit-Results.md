# VSME General Information Audit Results

**Status: PROVISIONAL.** Static implementation audit completed on 14 December 2026 against the requested 30 July 2025 VSME Recommendation. The Annex II EFRAG page was readable, including paragraphs 4–16 and 148–149. The Annex I EFRAG pages redirected to a login page and EUR-Lex extraction failed. Accordingly, Annex I paragraph references below follow the supplied audit brief and have not been independently checked against the full official text. No compliance certification is made.

## Executive Summary

The audit traced B1 Basis for Preparation, B1 General Information, B2, C1 and C2 through the UI, Zod validation, Convex storage, readiness checks and the report-data handoff. Findings: **1 P0, 6 P1, 2 P2 confirmed implementation defects or material risks**, plus **3 items needing external/source evidence**. Several regulatory classifications remain provisional until Annex I is accessible.

The highest risk is cross-organization report-data access: two public Convex actions accept caller-supplied organization IDs and return report data without authenticating or binding the ID to the caller. Other concrete defects include rejecting fractional FTE, accepting untouched financial defaults as zero, making C2 narratives unconditionally required despite conditional UI, allowing blank C1 content to satisfy readiness, deleting subsidiary drafts when the report-type switch is turned off, and omitting legal form from B1.

The external Python/XBRL service is not present in this workspace. The audit can verify the payload handoff and collected confidentiality markers, but cannot verify XBRL concepts, contexts, units, omission filtering, or stale-data export behavior. The report is an audit deliverable only: production code and database records were not changed.

**Version guard:** `context/VSME-Reporting-Rules.md` explicitly describes the 2026 standard and is not authority for this audit. Its employee-count exemptions and classifications were not used as 2025 rules. The 2025 standard’s micro-undertaking flexibility under Annex I paragraphs 3 and 5 remains unresolved pending the official Annex I text.

## Scope and Method

- Inspected the General Information route, B1/B2/C1/C2 forms and schemas, Convex schema, save/submit/get functions, readiness calculation, report aggregation, auth helpers, translations and available tests.
- Checked the working tree before auditing. Existing modifications in `.content-collections/generated/index.js`, `src/routes/_appLayout/app/environmental/index.tsx`, `context/VSME-General-Information-Audit.md` and `context/VSME-Reporting-Rules.md` were preserved.
- The repository instruction `convex/_generated/ai/guidelines.md` was absent, so Convex-specific project guidance could not be consulted.
- Annex II confirms: legal-form choices and `Other` specification (¶4); NACE revision/specificity context (¶¶5–6); FTE and headcount meanings (¶¶7–8); site/address/coordinates requirements (¶¶9–12); certifications (¶13); optional B2 topic template (¶14); optional cooperative and complaint-process information (¶¶15–16); supplier estimate/sectors/geographies guidance for C1 (¶148); and the optional accountability field in the C2 template (¶149).

## Traceability Matrix

Requirement statuses below are software audit labels, not taxonomy identifiers. “Conditional” means dependent on the stated applicability; “undetermined” means the current data cannot resolve it. `PASS` is limited to the local implementation behavior described, not whole-standard compliance.

### B1 — Basis for Preparation

| Disclosure / source | UI and actual fields | Validator, default and persistence | Export trace | Status / verdict |
|---|---|---|---|---|
| Module selection, Annex I ¶24(a), ¶¶12–22 | `B1BasicForm`: `moduleScope` Option A or Option B | Zod enum; default Option A; saved by `basicModule` section in `formGeneral` | `evaluateReadiness` uses submitted scope to gate comprehensive modules; `getCompleteReportData` still returns all general form sections | Required selection; mapping is stable. `PARTIAL`: selected extra C1/C2 under Option A has no UI path; stale saved C data may still enter the external payload. Export behavior needs evidence. |
| Prior-period information, Annex I ¶¶16, 18, 20 (scope provisional) | `containsPreviousPeriodDisclosures`, `sectionsThatHasNotChanged`, `linkOfPreviousReport` | Boolean, string array, string; defaults false/empty; persisted with module section | Included in general form payload; XBRL use unknown | Conditional/voluntary per exact clause; `NEEDS EVIDENCE` pending Annex I and export mapping. |
| Individual/consolidated boundary, subsidiaries, Annex I ¶24(b–d) | `companyInfo.reportType`; `subsidiaries[]` with `id`, `name`, `address` | Boolean defaults false; subsidiary array optional; names/addresses required for rows, but no conditional requirement when consolidated; toggling false clears the array | In the general form payload; external mapping/filtering unknown | Conditional for consolidated reporting; `PARTIAL`. Potential draft data loss: see F-06. Do not equate Clerk org with a legal reporting group. |
| Sensitive omissions, Annex I ¶19 | `isB1Confidential`, `confidentialAreas[]`; B1 subarea values include general info, subsidiaries, properties and certifications | Confidentiality flag optional in Convex storage; UI defaults false; area list can identify broad subareas | `getCompleteReportData` aggregates area strings; external suppression and B1 omission identification unknown | Permitted omission only when applicable; `PARTIAL / NEEDS EVIDENCE`. No verified explicit disclosure-level omission manifest or XBRL suppression. |
| Partial/full module claim, Annex I ¶22 | Option A/B enum; no separate compliance assertion found | Module value required at final readiness; starts as Option A | Report payload includes all sections; generator behavior unknown | `PASS` for enum distinction; selected-extra-disclosure behavior and generated claim need evidence. No separate 2026-style compliance statement is proposed. |

### B1 — General Information

| Disclosure / source | UI field and actual stored path | Validator, default and persistence | Status / verdict |
|---|---|---|---|
| Legal form, Annex I ¶24(e)(i); Annex II ¶4 | No legal-form field found in B1 UI, schema or `companyInfoDataValidator` | Not validated or stored; no `Other` specification | Required (source check provisional); `FAIL` — implementation gap. |
| NACE, Annex I ¶24(e)(ii); Annex II ¶¶5–6 | `naceCode` is one string | Required nonempty string, defaults from organization record; no multi-code structure or code/revision validation | Required; `PARTIAL` — preserves text/leading zeros but only one code and no checked revision/specificity. |
| Revenue and assets, Annex I ¶24(e)(iii–iv) (subparagraph mapping provisional) | `revenue`, `balanceSheetTotal`; UI labels both `NOK`; reporting year stored in the form | Required nonnegative numbers; defaults to `0`; no explicit currency field. Convex stores numbers. An untouched input can submit as a valid zero | Required; `PARTIAL` — units are visible, but missing and true zero are indistinguishable and there is no currency/FX basis for classification. Do not infer formal size from these fields. |
| Workforce figure and basis, Annex I ¶24(e)(v); Annex II ¶¶7–8 | `employees`, `EmployeeCountingMethodology`, `TypeOfNumberOfEmployees` | Nonnegative integer validator for `employees`; method enum supports period-end/average and number type supports headcount/FTE. Defaults: 0, period-end, headcount | Required; `FAIL` for fractional FTE (F-02). No annual average employee field separate from B1 reported workforce figure; do not use this field for legal classification. |
| Primary operations and locations, Annex I ¶24(e)(vi–vii); Annex II ¶¶9–12 | `country`; optional `properties[]`: `formattedAddress`, `streetAddress`, `city`, `postalCode`, `country`, `countryCode`, `placeId`, `lat`, `lng` | Multiple rows; address strings required when a row exists; latitude/longitude are numbers with no range/precision validation; new row initializes coordinates to 0,0 | Conditional according to site scope; `PARTIAL`. Data shape supports multiple sites and zero is representable, but no range/precision checks or explicit unset coordinates. Site type and polygon/cluster representation absent. |
| Subsidiary registered details, Annex I ¶24(b–d) | `subsidiaries[]` with name/address; rendered only when `reportType` is true | Per-row text required; empty list accepted even when true; switching false empties saved-in-form state | Conditional; `PARTIAL` — no separate registered-address fields/country and no conditional consolidated validation; clearing behavior F-06. |
| Certifications/labels, Annex I ¶25; Annex II ¶13 | Optional repeated `certifications[]`: name, issuer, optional date and assessment | If a row is added, name and issuer are required; date/rating are optional; no certificate is required when none exists | Conditional; `PASS` for multiple entries and optional date/rating. Export mapping not available. |
| Contact, supplementary | `contactPersonName`, `contactPersonEmail`, optional `contactPersonPhone` in UI schema | Name required; email optional but valid if entered; phone optional | Supplementary; not treated as an Annex I disclosure. |

### B2 — Practices, Policies and Future Initiatives

| Disclosure / source | UI and stored fields | Validator, default and persistence | Status / verdict |
|---|---|---|---|
| Presence by sustainability topic, Annex I ¶¶26–28; Annex II ¶14 | `selectedSustainabilityIssueValues[]` contains selected main-topic values; `hasSustainabilityPractices` is derived from whether the list is nonempty | Topic list defaults empty; booleans default false; draft and submitted data stored by section | Conditional; `PARTIAL`. Topics cover the ten Annex II labels, but no explicit `undetermined` state exists: untouched/default false is indistinguishable from confirmed No. “Practice” is not limited to formal written policy in the UI, which is positive. |
| Topic public availability and targets, Annex II ¶14 guidance template | `arePracticesPubliclyAvailable`, `policiesHaveTargets` are global booleans, shown after any topic is selected | Default false; not represented per topic; target details are deferred to C2 global narrative | Conditional/voluntary layout guidance; `PARTIAL`. Different topics cannot carry different public-availability or target answers. This is a data-granularity limitation; do not treat the optional template itself as a new requirement. |
| Cooperative/human-rights complaint-process information, Annex II ¶¶15–16 | No matching B2 fields found | Not stored | Voluntary; `NOT APPLICABLE` as a universal requirement. No mandatory gap asserted. |

### C1 — Business Model and Strategy

| Disclosure / source | UI and stored fields | Validator, default and persistence | Status / verdict |
|---|---|---|---|
| Products/services, markets, relationships and sustainability strategy, Annex I ¶47(a–d); Annex II ¶148 | `productsAndServices`, `markets`, `businessRelationships`, `sustainabilityStrategy` strings; corresponding UI areas | All optional strings; defaults prefilled from organization record where present, otherwise empty; submitted schema accepts all four empty | Option B required scope subject to exact applicability; strategy conditional where relevant; `PARTIAL`. Empty values can pass readiness (F-05). |
| Supplier relationship detail, Annex II ¶148 | Free-text `businessRelationships`; prompt mentions suppliers, customers, distribution channels and consumers | No estimated supplier count, sector or country fields or validation | `PARTIAL / NEEDS EVIDENCE`: narrative can contain the detail, but UI does not prompt for the Annex II explanation. Do not require supplier names or confidential contracts. |
| Extra C1 when using Option A, Annex I ¶22 | C1 card only appears when selected scope is not Option A | No per-disclosure optional selection found | Voluntary; `NOT APPLICABLE` to full-module completion, but product does not appear to support selected extras under Option A. |

### C2 — Description of Practices and Policies

| Disclosure / source | UI and stored fields | Validator, default and persistence | Status / verdict |
|---|---|---|---|
| Practices/policies/initiatives and actions, Annex I ¶48; Annex II ¶149 | One global `c2_sustainability_practice_description` string | UI appears only if B2 `hasSustainabilityPractices` is true; base Zod schema nevertheless requires nonempty text | Conditional on affirmative B2 response; `FAIL` — contradictory validation (F-01). No topic linkage. |
| Targets, Annex I ¶48; Annex II ¶149 | One global `c2_monitoring_targets_description` string | UI appears only if B2 `policiesHaveTargets` is true; base Zod schema nevertheless requires nonempty text | Conditional on affirmative B2 target response; `FAIL` — contradictory validation (F-01). No per-topic target linkage. |
| Accountability, Annex I ¶49; Annex II ¶149 | Optional `c2_accountable_role_or_person` string | Optional in Zod and Convex schema | Voluntary; `PASS` for not requiring an accountability name. |
| Supplier/customer coverage, Annex II ¶149 | Can be entered in global practice text; no explicit structured flag | No validator | Conditional where applicable; `PARTIAL / NEEDS EVIDENCE` — depends on narrative content. |

## Findings

### F-01 — P0: Public report-data actions permit arbitrary organization IDs

**Type:** Confirmed security defect. **Expected:** Report data must be bound to the authenticated organization, or exposed only through a trusted internal/service identity. **Observed:** `convex/general.ts:33` exports public `getGeneralFormDataForXbrl`; its arguments include caller-supplied `orgId` at `convex/general.ts:34`, and it passes that ID into an internal query at `convex/general.ts:36`. `convex/report.ts:82` similarly exports `getCompleteReportData`; it accepts `orgId` at `convex/report.ts:83` and retrieves all general/environmental/social/governance/org/target data using it at `convex/report.ts:94`. Neither handler authenticates the caller or compares the ID to `requireOrgId`.

**Reproducible scenario:** An unauthenticated or differently authenticated caller invokes either public action with another organization’s ID and a reporting year. Static inspection shows the server will use that ID for the internal queries. No live tenant data was accessed for this audit.

**Source:** Engineering access-control requirement in the audit brief; not a VSME rule. **Impact:** Cross-tenant disclosure of business and sustainability report data. **Proposed fix:** Remove arbitrary `orgId` from user-facing actions and derive it from `requireOrgId`; for the Python service, use a narrowly scoped internal action or authenticated service credential and verify the requested organization server-side. **Files:** `convex/general.ts`, `convex/report.ts`, related caller/service authentication. **Migration:** None. **Acceptance tests:** unauthenticated invocation rejected; user from org A cannot read org B; authorized service can retrieve only explicitly authorized org/year; check both endpoints.

### F-02 — P1: Fractional FTE is rejected

**Type:** Confirmed validation defect. **Expected:** Accept fractional FTE and preserve precision; Annex II ¶7 gives 0.625 FTE as an example. **Observed:** `employees` uses `.int()` in `src/lib/forms/schemas/b1-general-schema.ts:59`, although `TypeOfNumberOfEmployees` supports FTE at `src/lib/forms/schemas/b1-general-schema.ts:64`. **Reproducible scenario:** B1 reports 0.625 using the FTE option; Zod rejects it. A synthetic validator probe confirmed rejection. **Impact:** Valid workforce data cannot be submitted. **Proposed fix:** Permit finite nonnegative decimal values for FTE; enforce integer only when the selected measurement is headcount. Keep annual-average classification input separate. **Files:** B1 schema, matching Convex validator if range/type rules are added, focused tests. **Migration:** Additive only if a separate annual average field is later approved; existing stored number is compatible with decimals. **Acceptance tests:** 0.625 FTE accepted and preserved across save/reload; fractional headcount rejected; zero accepted.

### F-03 — P1: Financial defaults turn unanswered values into zero

**Type:** Confirmed data-quality risk. **Expected:** Distinguish unanswered/null from a reported zero. **Observed:** Revenue and assets default to 0 in `src/components/forms/b1-general-form.tsx:107` and `src/components/forms/b1-general-form.tsx:108`; both validators require a number at `src/lib/forms/schemas/b1-general-schema.ts:53` and `src/lib/forms/schemas/b1-general-schema.ts:56`. The UI labels values NOK at `src/components/forms/b1-general-form.tsx:237` and `src/components/forms/b1-general-form.tsx:256`, but no currency/basis is stored. **Reproducible scenario:** Leave a defaulted amount untouched and submit; the schema accepts 0 as a valid amount. **Impact:** Reports may misstate unknown values as zero; any size classification based on these inputs would be unsafe. **Proposed fix:** Use explicit unanswered state until the user supplies a value; retain zero as a valid reported value; capture currency/reporting-year basis if classification is implemented. **Files:** B1 form/schema, Convex validators, export mapping. **Migration:** Additive; do not reinterpret historical zeroes. **Acceptance tests:** untouched amount remains unresolved; explicit zero submits and exports as zero; NOK is never compared raw with EUR thresholds.

### F-04 — P1: B1 lacks legal form and accepts only one unvalidated NACE code

**Type:** Confirmed implementation gap; regulatory classification provisional pending Annex I. **Expected:** B1 general information includes legal form and relevant NACE code(s); Annex II ¶4 requires a specified national form when “Other” is selected, and ¶¶5–6 discuss NACE codes and specificity. **Observed:** No legal-form field exists in the B1 UI/schema; `naceCode` is one required string at `src/lib/forms/schemas/b1-general-schema.ts:52`, with no array or revision/specificity check. **Reproducible scenario:** No user path can record a legal form or national `Other` value; a second NACE code has nowhere to persist. **Impact:** Required entity context may be absent from stored and generated reports. **Proposed fix:** Add a legal-form choice plus conditional national-form text, and a lossless repeated NACE-code structure only after confirming taxonomy representation. **Files:** B1 form/schema, Convex general validator, translations, report mapping/tests. **Migration:** Additive optional fields; leave historical records undetermined, not inferred. **Acceptance tests:** all Annex II ¶4 choices; “Other” without specification flagged; multiple codes including leading zeros survive save/reload/export.

### F-05 — P1: Option B can pass readiness with blank C1 disclosures

**Type:** Confirmed completeness gap; legal requirement mapping provisional. **Expected:** Under Option B, required C1 categories should be validated; sustainability strategy must not be fabricated when no relevant elements exist. **Observed:** All C1 fields are optional at `src/lib/forms/schemas/c1-business-model-schema.ts:5`, `src/lib/forms/schemas/c1-business-model-schema.ts:6`, `src/lib/forms/schemas/c1-business-model-schema.ts:7` and `src/lib/forms/schemas/c1-business-model-schema.ts:8`. `evaluateReadiness` validates schema shape but not substantive C1 presence at `convex/_utils/readiness.ts:148` and accepts a submitted C1 section if parsing succeeds. **Reproducible scenario:** Select Option B, submit C1 with four empty strings and submit the other required sections; C1 schema accepts those strings and readiness has no required-content check. **Impact:** A report may be marked ready while core business-model fields are absent. **Proposed fix:** Add conditional checks for products/services, markets and relationships under Option B; make strategy conditional only where applicable, with an explicit “no relevant strategy elements” state. Do not apply a blanket ≤10 employee exemption. **Files:** C1 schema/form, shared readiness rules, focused tests. **Migration:** No data migration needed; existing reports may become incomplete pending user confirmation. **Acceptance tests:** blank required fields flagged with field-specific paths; a legitimate no-strategy answer accepted; Option A and selected extra C disclosures behave as specified.

### F-06 — P1: Switching to individual reporting clears subsidiary draft data

**Type:** Confirmed data-loss behavior. **Expected:** Changing reporting basis should not irreversibly erase a draft; inapplicable data should be excluded from export or presented for review. **Observed:** Turning `reportType` false calls `setFieldValue("subsidiaries", [])` at `src/components/forms/b1-general-form.tsx:331`. **Reproducible scenario:** Add subsidiary rows, switch the report-type control off, then save/reopen; the rows are gone. **Impact:** User-entered draft data is lost during a reporting-basis change. **Proposed fix:** Preserve the array and conditionally validate/export it based on reporting basis, or require an explicit confirmation before deletion. **Files:** B1 form and regression tests; export gate if needed. **Migration:** None. **Acceptance tests:** toggle consolidated/individual and back, save/reopen, ensure values persist but individual-report export excludes them; confirm a consolidated report flags incomplete entered rows.

### F-07 — P1: C2 base schema requires narratives even when B2 is negative

**Type:** Confirmed UI/validator contradiction. **Expected:** Require practice narrative only after an affirmative applicable B2 answer, and target detail only after affirmative targets; Annex II ¶149 presents those fields conditionally. **Observed:** The conditional UI is in `src/components/forms/c2-description-paractices-policies-form.tsx:105` and `src/components/forms/c2-description-paractices-policies-form.tsx:113`, but the base schema uses `.min(1)` unconditionally at `src/lib/forms/schemas/c2-description-practices-policies-schema.ts:5` and `src/lib/forms/schemas/c2-description-practices-policies-schema.ts:8`. The UI’s `superRefine` adds conditional checks at `src/components/forms/c2-description-paractices-policies-form.tsx:42`, but it cannot remove base-schema issues. **Reproducible scenario:** B2 has no selected topic and no targets; C2 hides both textareas but submitting empty strings fails both base constraints. A synthetic validator probe confirmed both failures. **Impact:** A legitimate negative B2 result cannot complete C2 under Option B. **Proposed fix:** Make narrative values optional in the base schema, then add conditional validation from B2 status in a shared server/client rule. Preserve a distinct unknown status. **Files:** C2 schema/form and readiness rules; tests. **Migration:** Existing strings remain valid; no reinterpretation of empty historical values. **Acceptance tests:** B2 No with blank narratives succeeds; B2 affirmative practice requires practice text only; target Yes requires target detail; whitespace-only text fails when required; accountability may remain absent.

### F-08 — P2: B2 collapses unknown and topic-specific answers

**Type:** Confirmed information-model limitation; regulatory impact provisional. **Expected:** Keep unanswered distinct from No; retain differences between topics where the user reports them. **Observed:** B2 defaults all booleans false and topic selection empty at `src/components/forms/b2-sustainability-initiatives-form.tsx:111`; the selected list sets one global practice boolean at `src/components/forms/b2-sustainability-initiatives-form.tsx:190`. Public availability and targets are global fields at `src/components/forms/b2-sustainability-initiatives-form.tsx:236` and `src/components/forms/b2-sustainability-initiatives-form.tsx:239`. **Reproducible scenario:** Two topics with different target/publication states cannot be represented; an untouched form serializes false/empty rather than unknown. **Impact:** Less precise B2 answers and uncertain C2 linkage. Annex II ¶14’s table is optional guidance, so this is not by itself proof of a mandatory regulatory gap. **Proposed fix:** Introduce an explicit applicability status and only add per-topic fields if the 2025 taxonomy/export mapping needs them. Preserve old records as undetermined rather than converting false to No. **Files:** B2 form/schema, Convex validator, readiness rules, translations and tests. **Migration:** Additive, versioned backfill with legacy booleans marked unknown unless confirmed. **Acceptance tests:** unknown differs from No; practice without formal policy remains reportable; multiple topics can hold different values if product adopts per-topic capture.

### F-09 — P2: “≤10 employees” is used as a micro/voluntary shortcut

**Type:** Confirmed implementation behavior; 2025 regulatory classification needs evidence. **Expected:** Determine applicable module/disclosure status from the correct 2025 rule, not an unverified single employee cutoff; do not conflate B1 headcount/FTE with annual average employees or legal size. **Observed:** The route uses submitted `employees` or defaults to 0 at `src/routes/_appLayout/app/general/index.tsx:58`, sets `isMicroUnderTaking` from `<= 10` at `src/routes/_appLayout/app/general/index.tsx:60`, and applies the voluntary badge to C1/C2 at `src/routes/_appLayout/app/general/index.tsx:201` and `src/routes/_appLayout/app/general/index.tsx:215`. The UI also says bracketed fields for ≤10 may be skipped at `src/components/forms/b1-basic-form.tsx:88`. **Reproducible scenario:** Before B1 is submitted, absent `data` becomes 0, so the route labels the undertaking micro; after submission, an end-of-period headcount may control the label even if the selected metric is FTE. **Impact:** Potentially incorrect disclosure expectations and misleading UI. **Proposed fix:** Do not derive legal size or employee-specific applicability from this value. Implement only after Annex I ¶¶2–7, 12–22 and the 2025 micro flexibility are verified; separate average employees from reported B1 workforce and represent undetermined explicitly. **Files:** route, readiness rules, B1 model and tests. **Migration:** None until the rule and required input are approved. **Acceptance tests:** exactly two thresholds; high assets/turnover with 10 employees; fractional FTE and distinct average headcount; NOK conversion basis; Option A/B independent of size.

### F-10 — P2: C1/C2 and confidentiality export semantics are unverifiable

**Type:** Needs external evidence, not a confirmed export defect. **Expected:** Option A should not claim a full Comprehensive module; selected extras should be intentionally represented; confidential and inapplicable fields should be omitted or mapped as the 2025 taxonomy requires. B2/C2 changes should not leave stale narrative in the generated report. **Observed:** `convex/report.ts:131` returns the full form payload and a flattened `confidentialAreas` array. The external XBRL generator is configured through `XBRL_API_URL` in `src/lib/report/generate-xbrl.ts:14`; its source is absent here. **Reproducible scenario:** Not testable without that service and taxonomy. **Impact:** Possible false module claims, stale disclosures or incorrect omission handling. **Proposed fix:** Review the Python generator and exact taxonomy version; add synthetic fixtures for Option A/B, confidential omission, B2 Yes→No and explicit zero/No. **Files:** External service, integration contract and tests. **Migration:** None identified. **Acceptance tests:** Inspect generated XBRL facts, contexts, units and period; verify omitted disclosure IDs and verify no stale C2 text is emitted.

## Prioritized Implementation Plan

**P0**
- Fix and test tenant binding for both public report-data actions before exposing report contents.

**P1**
- Resolve FTE measurement validation and explicit financial missing-vs-zero state.
- Add B1 legal form and support multiple NACE codes after taxonomy confirmation.
- Fix C2 conditional validation and add substantive C1 Option B readiness rules.
- Preserve subsidiary draft data when reporting basis changes.
- Verify Annex I paragraphs and settle the ≤10/micro logic before using it as a reporting exemption.

**P2**
- Distinguish B2 undetermined from explicit No; decide if topic-level public/target details are needed by the 2025 output mapping.
- Validate coordinates/ranges and represent unset coordinates independently from 0,0.
- Verify C1 supplier narrative content and all confidentiality/stale-data handling against the external generator.

**P3**
- Support user-selected C1/C2 extra disclosures while using Option A, if product scope requires this capability.
- Add structured supplier estimates/sectors/geographies only if free-text C1 does not meet the verified disclosure and export needs.

## Proposed Fix Shapes (Not Applied)

These are sketches for review, not production changes.

**Conditional C2 rule:** Base fields should be optional; the shared rule should require each narrative only when its B2 condition is affirmatively true. Keep `undetermined` separate from `false` and reuse the same rule in client validation and final readiness.

**FTE rule:** Accept finite nonnegative decimals for FTE. Require integer values only when the selected employee measure is headcount. Do not use a period-end B1 number as annual-average legal-size input.

**Tenant-bound report action:** Derive organization ID from authenticated identity for interactive callers. If the Python service requires cross-request data access, use a separate authenticated service pathway with narrowly scoped authorization instead of a public action accepting arbitrary organization IDs.

**Financial data:** Preserve an unanswered state, capture explicit currency and reporting-year basis, and treat zero as a valid value. Do not backfill historical zeroes as missing without evidence.

**B2 state:** Model declared answer state separately from applicability and validation (e.g. `yes | no | unknown`), and only introduce topic-level fields once verified taxonomy/output requirements justify them.

## Test Results

- `bun run --bun vitest run src/lib/forms/schemas/__tests__/b2-sustainability-initiatives-schema.test.ts convex/forms/__tests__/integration.test.ts`: Vitest’s default worker pool failed on Windows with `TypeError: File URL path must be an absolute path`; no tests ran in that attempt.
- `bunx vitest run --pool=threads src/lib/forms/schemas/__tests__/b2-sustainability-initiatives-schema.test.ts convex/forms/__tests__/integration.test.ts`: **1 file passed, 1 failed; 3 tests passed, 4 failed.** The two B2 schema tests passed. One generic version-history test passed. Four existing integration assertions failed: draft data is now stored in `draftData` rather than the asserted `data`, and the generic test submits incomplete company-info data rejected by current schema. These failures are reported, not changed.
- Synthetic, no-write validator probe using `bun -e`: `employees: 0.625` with FTE was rejected; empty C2 narratives were rejected with both fields marked required. This confirms F-02 and F-07 at the schema level.
- No live Convex deployment, database, external Python/XBRL service or Arelle validation was used. No customer data was used.

## Required Acceptance Coverage Not Yet Run

| Scenario | Current audit status |
|---|---|
| Inclusive classification on exactly two thresholds; 10 employees with high assets/turnover; annual average distinct from reported headcount/FTE; NOK basis | Not implemented/tested; requires verified Annex I rule and classification design |
| Option A/B switch, reopening, selected extras, export and stale data | Readiness enum/gating inspected; UI/export round-trip not tested |
| Consolidated missing subsidiary address; individual no subsidiary requirement; sensitive omission identification | Schema/UI inspected; no targeted tests |
| `Other` legal form; multiple NACE codes/sites; zero coordinates; certificate with no rating | Legal form/multiple NACE absent; other cases not tested end-to-end |
| B2 unknown vs No; practice without formal policy; topic-specific target differences | Unknown/per-topic states absent; no targeted tests |
| Option B affirmative B2 with missing C2 narrative; B2 Yes→No after C2 save; optional accountability | Base-schema mismatch confirmed; no targeted integration tests |
| No C1 strategy elements; blank required C1 categories | No strategy can be left blank, but no explicit “not applicable” state; readiness currently accepts blanks |
| Organization/year switching; draft vs final generation; first vs later reporting year | Authenticated query scoping and useFormSubmission inspected; no regression tests or comparative-rule verification |
| Generated XBRL concept/context/unit, omissions and module declaration | Blocked: external generator and taxonomy source/version not present |

## Open Questions and Blockers

1. Please provide or enable a readable official Annex I copy (30 July 2025) so paragraphs 2–7, 9–20, 21–28, 44–49 and Appendices A/B can be verified verbatim. Until then this report remains provisional.
2. What deployment identity is intended for the external Python service when it calls Convex? The current public actions do not establish service authorization.
3. Where is the Python/XBRL generator repository, and which exact 2025 taxonomy package/version does it use?
4. Is `reportType` explicitly “consolidated reporting” in product terminology, and should subsidiary drafts be retained when users switch to individual reporting?
5. Which currencies can B1 financial values use, and should company-size classification be a product feature or only a separately sourced display hint?
6. Are B2 topic-level public-availability and target values required by the intended export, or is a global narrative a deliberate product decision?
7. National legal-form choices and NACE code presentation require a jurisdiction/product decision; the current form appears Norway-focused while the guidance examples are EU-wide.
