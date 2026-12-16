# VSME reporting rules — tc-vsme

Developer reference in plain English. Based on the preceding discussion of the 2026 Voluntary Standard. This is an implementation summary, not an official legal opinion or independently verified exhaustive rulebook. Check the official paragraph and matching taxonomy before making a rule a production blocker.

## 1. Which companies can use the standard?

The 2026 standard is voluntary and is intended for undertakings with an average of no more than 1,000 employees. Do not confuse eligibility, legal company size and individual disclosure exemptions.

### Legal company size (EU Accounting Directive)

| Size | Average employees | Total assets (EUR) | Net turnover (EUR) |
|---|---:|---:|---:|
| Micro | ≤10 | ≤450,000 | ≤900,000 |
| Small | ≤50 | ≤5,000,000 | ≤10,000,000 |
| Medium | ≤250 | ≤25,000,000 | ≤50,000,000 |
| Large | Exceeds at least two medium thresholds | — | — |

Start with the smallest category. A company must meet at least two of its three limits. National small-company thresholds may be higher (up to EUR 7.5 million assets and EUR 15 million turnover). Formal classification also depends on national law and consecutive-year rules. Convert currencies appropriately before comparing financial thresholds.

### Employee bands for disclosure rules

- **0–10 employees:** reduced reporting requirements for certain datapoints.
- **11–50, 51–250 and 251–1,000 employees:** generally the same ordinary datapoint requirements, subject to module and circumstances.
- **Over 1,000 employees:** outside the intended employee scope; review eligibility.

Use the average annual employee count, not the legal size label, for employee-based exemptions. A legally small company can still qualify for the ≤10 employee exemptions.

## 2. Modules and field statuses

- Option A: Basic Module, B1–B11.
- Option B: Basic and Comprehensive Modules, B1–B11 and C1–C9.
- Option A may include selected C disclosures without claiming full Comprehensive compliance.
- Company size does not automatically require Option B.

**R = Required:** must be answered when the module applies. A genuine zero or No may be valid.
**C = Conditional:** required only if the specified condition applies.
**V = Voluntary:** may be left unanswered.
**S = Supplementary:** additional application field, not a separate mandatory disclosure.
**I = Calculation input:** needed only when necessary to calculate a reported metric.

For a conditional field, distinguish Yes, No and Unknown. Unknown is not the same as No. If a smaller company voluntarily reports a value, it should still be accurate.

## 3. Basic Module (B1–B11)

### B1 — Basis for preparation (paragraphs 27–28)

| Field | ≤10 | >10 |
|---|---|---|
| Module selection and explicit compliance statement | R | R |
| Individual or consolidated reporting | R | R |
| Legal form | R | R |
| NACE codes | R | R |
| Assets and turnover | R | R |
| Employees and headcount/FTE methodology | R | R |
| Country of primary operations | R | R |
| Location of significant assets and site geolocation | R | R |
| Subsidiary names and registered addresses | C | C |
| Sustainability certifications and issuer, date, rating | C | C |
| Identification of protected information omitted | C | C |

Require subsidiary details for consolidated reports, certification details when relevant certifications exist, and identification of omissions when a permitted exemption is used. Do not fabricate a compliance statement if the selected module is incomplete.

### B2 — Practices, policies and future initiatives (29–31)

Both employee bands: conditional. Ask whether relevant sustainability practices, policies or initiatives exist. If applicable, capture practices, policies, public availability, environmental/social/governance coverage, future initiatives and monitoring targets as relevant. Reuse your existing B2 switch; keep unanswered applicability distinct from confirmed No.

### B3 — Energy and greenhouse gas emissions (32–33; Scope 3 guidance 49–52)

| Field | ≤10 | >10 |
|---|---|---|
| Total energy consumption | V | R |
| Renewable/non-renewable electricity and total electricity | V | C |
| Renewable/non-renewable fuels and total fuels | V | C |
| Scope 1 emissions | V | R |
| Location-based Scope 2 emissions | V | R |
| Scope 3 emissions | V | V |
| Significant Scope 3 categories when reporting Scope 3 | C | C |
| GHG intensity and market-based Scope 2 | S | S |

Energy breakdown depends on whether the information is obtainable. Total energy = total electricity + total fuel; do not double count overlapping categories. Scope 1 + location-based Scope 2 = combined emissions. Use consistent units (e.g. MWh and tCO2e). GHG intensity is retained as supplementary in this 2026 summary; do not assume the same for 2025.

### B4 — Pollution (34)

Both bands: conditional. Applicable if legally required to report pollutant emissions OR reporting them through an environmental management system. Capture pollutant names, relevant emissions to air/water/soil, quantities and units. A reference to existing publicly available information may be an alternative. NACE alone cannot determine applicability.

### B5 — Biodiversity (35)

Both bands: conditional for sites in or near biodiversity-sensitive areas; identify relevant sites and sensitive areas. Total land use, sealed area, nature-oriented area on-site and off-site are supplementary in this 2026 summary. Keep your existing applicability switch, but allow supplementary information independently.

### B6 — Water (36–37)

| Field | ≤10 | >10 |
|---|---|---|
| Total water withdrawal | V | R |
| Water consumption in significant production processes | V | C |
| Water consumption in water-stress areas | V | C |
| Water discharge | I | I |
| Water withdrawal in water-stress areas | S | S |

Ask about significant water-consuming processes and water-stress locations. Water consumption = withdrawal minus discharge, using matching boundaries and units. Do not exempt a company solely because it is a consulting business.

### B7 — Resource use, circular economy and waste (38–39)

| Field | ≤10 | >10 |
|---|---|---|
| Whether circular economy principles are applied | V | R |
| Description of circular practices | V | C |
| Total waste, hazardous waste, non-hazardous waste | V | R |
| Proportion recycled or prepared for reuse | V | R |
| Annual mass flow of relevant materials | V | C |
| Individual waste codes | S | S |

Ask about significant material flows. Total waste = hazardous + non-hazardous waste (compatible units only). Recycling percentage = recycled or prepared-for-reuse waste / total waste × 100. If total is zero, handle separately; do not invent a percentage. Preserve unanswered values as missing, not zero.

### B8 — Workforce characteristics (40)

| Field | ≤10 | >10 |
|---|---|---|
| Permanent and temporary employees | R | R |
| Employees by gender | R | R |
| Employees by country | C | C |
| Employee turnover rate | See C5 | See C5 |

Country breakdown applies when operating in multiple countries. Contract and gender breakdowns should reconcile with employee totals using the same measurement basis and reporting boundary.

### B9 — Workforce health and safety (41)

Both bands: required recordable accident count and rate, and combined fatalities from work-related accidents and ill health, subject to applicable legal restrictions. Separate fatality inputs are optional implementation details. Hours worked are a calculation input. Accident rate = recordable accidents / hours worked × 200,000. Handle zero hours separately. Record genuine zero incidents explicitly.

### B10 — Remuneration, collective bargaining and training (42)

| Field | ≤10 | >10 |
|---|---|---|
| Minimum wage compliance | R | R |
| Gender pay gap | C | C |
| Collective bargaining coverage | R | R |
| Overall average annual training hours per employee | R | R |
| Average training hours by gender | S | S |
| Total training hours | I | I |

Gender pay gap depends on applicable EU or national reporting obligations; do not hardcode a universal 150-employee rule. Collective bargaining coverage = covered employees / total employees × 100. Average training hours = total hours / employees. Handle zero denominators separately.

### B11 — Corruption and bribery (43)

Both bands: conditional when relevant convictions or fines occurred. Require number of convictions, total fines and currency when applicable; allow genuine zero where appropriate. Reuse the B11 switch.

## 4. Comprehensive Module (C1–C9)

Apply these rules for Option B. For Option A, selected additional disclosures may be provided voluntarily.

### C1 — Strategy and business model (46)

| Field | ≤10 | >10 |
|---|---|---|
| Main products/services, markets, business relationships | V | R |
| Sustainability-related strategy elements | V | C |

### C2 — Practices and policies (47–48)

Both bands: conditional descriptions of applicable B2 practices, policies, future initiatives, supplier/customer coverage and monitoring targets. Senior person responsible for implementation is voluntary. Reuse B2 applicability, but evaluate each relevant item.

### C3 — GHG targets and climate transition (53–55)

| Field | ≤10 | >10 |
|---|---|---|
| Scope 1, Scope 2 and significant Scope 3 reduction targets | V | C |
| Target year/value, base year/value, unit and emissions coverage | V | C |
| Actions to achieve targets | V | C |
| Existing transition plan description | V | V |
| Intention to adopt a plan and expected adoption date | C | C |

Check whether targets exist, whether the company is in a high-climate-impact sector, and whether a transition plan exists. Do not apply the paragraph 53 employee exemption automatically to paragraph 55.

### C4 — Climate risks (56–57)

| Field | ≤10 | >10 |
|---|---|---|
| Climate hazards, transition risks | V | C |
| Exposure/sensitivity, time horizons and adaptation actions | V | C |
| Potential financial impacts and risk severity | V | V |

Conditional information depends on identified climate hazards or transition events.

### C5 — Additional workforce characteristics (58–60)

| Field | ≤10 | >10 |
|---|---|---|
| Employee turnover rate | V | R |
| Female-to-male management ratio | V | V |
| Exclusive self-employed workers | V | V |
| Agency-provided temporary workers | V | V |

### C6 — Human rights policies (61)

| Field | ≤10 | >10 |
|---|---|---|
| Whether human rights policy/code exists | V | R |
| Coverage of child labour, forced labour, trafficking, discrimination, accident prevention and other issues | C | C |
| Description of other issues | C | C |
| Whether complaints mechanism exists | V | R |

Policy coverage is relevant when a policy exists. No is a valid answer to whether a policy exists; the standard does not require inventing a policy. For voluntary disclosures, do not make dependent fields mandatory merely because the user has not opted in.

### C7 — Human rights incidents (62)

| Field | ≤10 | >10 |
|---|---|---|
| Confirmed child labour, forced labour, trafficking, discrimination and other incidents indicators | V | R |
| Description of other incidents | C | C |
| Remediation actions | V | V |
| Known value-chain incidents indicator | V | R |
| Description of known value-chain incidents | C | C |

For ordinary reporting, require the relevant Yes/No answers even if there were no incidents. Descriptions depend on the answers.

### C8 — Revenue from certain activities (63)

Both bands: conditional revenues from prohibited weapons, tobacco cultivation/production, fossil fuels (coal, oil, gas) and specified chemical production (NACE 20.2). Determine whether each activity actually applies; do not assume solely from company size.

### C9 — Governance gender diversity (64)

Both bands: conditional governance body gender diversity ratio if a governance body exists. Female and male member counts can be calculation inputs. Handle zero denominator and follow the standard's ratio definition.

## 5. Quick reference by employee count

The following table is a section-level guide, not a replacement for individual field rules. An R section may contain voluntary and conditional fields.

| Disclosure | 0–10 | 11–50 | 51–250 | 251–1,000 |
|---|---|---|---|---|
| B1 | R | R | R | R |
| B2 | C | C | C | C |
| B3 | V | R | R | R |
| B4 | C | C | C | C |
| B5 | C | C | C | C |
| B6 | V | R | R | R |
| B7 | V | R | R | R |
| B8 | R | R | R | R |
| B9 | R | R | R | R |
| B10 | R | R | R | R |
| B11 | C | C | C | C |
| C1 | V | R | R | R |
| C2 | C | C | C | C |
| C3 | Mixed | Mixed | Mixed | Mixed |
| C4 | V | C | C | C |
| C5 | V | R | R | R |
| C6 | Mixed | Mixed | Mixed | Mixed |
| C7 | Mixed | Mixed | Mixed | Mixed |
| C8 | C | C | C | C |
| C9 | C | C | C | C |

## 6. Other reporting principles

| Paragraph | Rule | Implementation |
|---|---|---|
| 11 | Information quality | Check accuracy, consistency and clarity. |
| 12–13 | Sector-specific information | Allow extra relevant metrics. |
| 14 | Comparative information | Provide previous-year figures from the second reporting year, subject to exceptions for newly reported metrics. |
| 15 | Applicability | Permit omission of genuinely inapplicable conditional information. |
| 16–17 | Group reporting | Support consolidated reports and relevant subsidiary exemptions. |
| 18 | Reporting period and unchanged information | Align periods with financial reporting; support permitted previous-year references. |
| 19 | EMAS | Avoid unnecessary duplication of common information. |
| 21 | References | Support accessible references to other documents where permitted. |
| 22 | Protected information | Permit qualifying omissions and identify them under B1. |
| 23 | Financial consistency | Reconcile with relevant financial information. |
| 27 | Module compliance | Check all applicable requirements of the selected module. |

### Confidentiality

A confidentiality switch alone should not automatically exempt a field. Establish whether the specific conditions for omission are met, including qualifying serious commercial prejudice, protected intellectual property or trade secrets, classified information or applicable legal protections. Identify permitted omissions in B1 and reassess at each reporting date.

### Value-chain cap

The value-chain cap concerns information requests. Do not treat it as an automatic exemption from all requirements of a voluntarily selected module. Annex II needs a separate rule mapping; it is not covered in detail in this guide.

## 7. Implementation in tc-vsme

### Company reporting profile

Collect the standard version, reporting year, module, average annual employee count, assets, turnover, currency, country/jurisdiction, NACE codes, individual/consolidated basis and first reporting year status.

Collect applicability answers for sustainability practices, pollution reporting obligations, environmental management system reporting, biodiversity-sensitive sites, significant water consumption, water stress, material flows, multiple countries, gender pay gap reporting obligations, corruption convictions/fines, GHG targets, high-climate-impact activities, transition plans, climate risks, human rights policies, relevant revenue activities and governance bodies.

Reuse existing B2, B4, B5 and B11 switches rather than asking the same questions twice. Store unknown answers as `null` and confirmed answers as `true` or `false`.

### Rule engine

```ts
type FieldRequirement =
  | 'required'
  | 'voluntary'
  | 'not_applicable'
  | 'undetermined'
  | 'outside_module'
  | 'exempted';

// Example only: 2026 B3 core datapoints.
function getB3Requirements(averageEmployeeCount: number | null) {
  const status = averageEmployeeCount === null ||
    !Number.isFinite(averageEmployeeCount) || averageEmployeeCount < 0
    ? 'undetermined'
    : averageEmployeeCount <= 10 ? 'voluntary' : 'required';

  return {
    totalEnergyConsumption: status,
    scope1Emissions: status,
    scope2LocationBased: status,
    scope3Emissions: 'voluntary',
    ghgIntensity: 'voluntary',
  } as const;
}

function getB4Applicability(legal: boolean | null, ems: boolean | null) {
  if (legal === true || ems === true) return 'required';
  if (legal === false && ems === false) return 'not_applicable';
  return 'undetermined';
}

function hasValue(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return true;
}
```

Use `hasValue` only as a presence check; also validate types, units, ranges and nested values. Zero and false are valid answers, not missing data.

Suggested folders:

```text
src/lib/vsme/
  types.ts
  company-size.ts
  applicability.ts
  validation.ts
  rules/2025/basic.ts
  rules/2025/comprehensive.ts
  rules/2026/basic.ts
  rules/2026/comprehensive.ts
```

Keep the same rules available to frontend forms and Convex backend validation. The backend must enforce applicable mandatory fields; frontend validation alone is not enough.

### Progress and report generation

Mandatory completion = completed applicable required fields / applicable required fields × 100. Exclude voluntary unanswered fields, permitted exemptions and genuinely inapplicable fields. Track unknown applicability separately so a user cannot achieve a misleading 100% by ignoring questions. Handle a zero denominator explicitly.

Workflow: company profile → select module → determine applicability → validate required data and calculations → generate XBRL → Arelle technical validation → upload to GCS → mark report completed.

AI may explain rules, extract source-backed information and suggest corrections, but should not invent figures or make final compliance decisions.

## 8. Development checklist

- [ ] Separate legal company size from employee-based reporting exemptions.
- [ ] Maintain separate 2025 and 2026 rule configurations and matching taxonomies.
- [ ] Add average annual employee count and reporting jurisdiction.
- [ ] Implement individual B3, B6 and B7 voluntary datapoints for ≤10 employees.
- [ ] Reuse B2, B4, B5 and B11 applicability switches with unknown states.
- [ ] Add significant water consumption, water-stress and material-flow conditions.
- [ ] Implement C1, C3–C7 exemptions and conditional requirements at field level.
- [ ] Move employee turnover reporting to C5 for the 2026 configuration.
- [ ] Implement jurisdiction-dependent gender pay gap rules.
- [ ] Add overall average training hours to B10.
- [ ] Implement comparative information and permitted omission rules.
- [ ] Calculate progress using applicable required fields only; flag unknown applicability.
- [ ] Validate calculations and preserve genuine zeros and No answers.
- [ ] Enforce backend validation before report generation.
- [ ] Run Arelle after generation and distinguish technical validity from disclosure compliance.
- [ ] Map each application field to the matching taxonomy concept and official paragraph.

## 9. Official references and limitations

- [EFRAG Voluntary Standard — Official Journal publication](https://knowledgehub.efrag.org/eng/interactive/voluntary-standard/standard-for-voluntary-use/voluntary-standard-official-journal-publication)
- [EU delegated regulation referenced in the preceding guide](https://eur-lex.europa.eu/eli/reg/2026/1560/oj)
- [EU Accounting Directive](https://eur-lex.europa.eu/legal-content/EN/ALL/?uri=CELEX%3A02013L0034-20260318)
- [EFRAG digital template and taxonomy](https://www.efrag.org/en/vs-digital-template-and-xbrl-taxonomy)

This Markdown document restates the preceding guide in simpler language. The official sources were not independently rechecked during file creation. It is not a complete taxonomy datapoint mapping, legal assessment of Norwegian obligations or Annex II implementation. Some grouped rows describe suggested application fields rather than individual legally required datapoints. Confirm exact paragraph wording, scope, exemptions and taxonomy version before enforcing any rule. Arelle passing does not establish full disclosure compliance or accuracy of company data.
