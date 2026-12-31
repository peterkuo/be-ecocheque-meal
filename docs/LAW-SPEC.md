# LAW-SPEC: Belgium 2026 Meal Vouchers (€10 Max) & Ecocheques (€250/yr) (`be-ecocheque-meal`)

## 1. Metadata & Effective Window
- **App Slug**: `be-ecocheque-meal`
- **Jurisdiction**: Belgium (BE — RSZ / ONSS & FOD Financiën)
- **Statute / Scheme**: Royal Decree on Social Security Exemptions (Effective 1 January 2026 — Meal Voucher Max €10.00/Day: Max €8.91 Employer + Min €1.09 Employee) & CAO No. 98 (Ecocheques Max €250/Year)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Rijksdienst voor Sociale Zekerheid (RSZ / ONSS) | Maaltijdcheques 2026 — Verhoging Maximum €10,00 (Werkgever Max €8,91 / Werknemer Min €1,09 vanaf 1 januari 2026) | https://www.socialsecurity.be/employer/instructions/dmfa/nl/latest/intermediates/instructions/salary/particularcases/mealvouchers.html |
| S2 | Federale Overheidsdienst Werkgelegenheid (Belgium) | Ecocheques (CAO nr. 98 — Maximum €250 per Jaar RSZ- en Belastingvrij) | https://werk.belgie.be/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `employerSharePerDayEur` | number | `>= 0` | `8.91` | Employer meal voucher contribution per worked day (`<= €8.91` from `2026-01-01`). |
| `employeeSharePerDayEur` | number | `>= 0` | `1.09` | Employee meal voucher contribution per worked day (`>= €1.09` statutory minimum). |
| `workedDays` | integer | `0..366` | `220` | Number of effectively worked days in period. |
| `annualEcochequesEur` | number | `>= 0` | `250` | Annual ecocheque allocation (`<= €250.00` tax/RSZ-exempt cap). |

### 3.2 Core Statutory Constants (Effective 1 January 2026, S1, S2)
1. **2026 Meal Vouchers**: Max nominal **`€10.00/day`** (up from `€8.00`); max employer share **`€8.91/day`** (up from `€6.91`); min employee share **`€1.09/day`**.
2. **Ecocheques**: Max **`€250.00/year`** per full-time employee.

### 3.3 Exact Calculation Algorithm
```text
nominalPerDayEur = round2(employerSharePerDayEur + employeeSharePerDayEur)
mealCompliant = (employerSharePerDayEur <= 8.91) and (employeeSharePerDayEur >= 1.09)
annualNominalMealEur = round2(nominalPerDayEur * workedDays)
annualEmployerMealEur = round2(employerSharePerDayEur * workedDays)
annualEmployeeMealEur = round2(employeeSharePerDayEur * workedDays)
ecoCompliant = (annualEcochequesEur <= 250)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (2026 max €10/day = €8.91 + €1.09, 220 workdays -> nominal €2,200.00, employer €1,960.20, employee €239.80)**: `employerSharePerDayEur=8.91, employeeSharePerDayEur=1.09, workedDays=220, mealCompliant=true, annualNominalMealEur=2200, annualEmployerMealEur=1960.2` (S1).
2. **Case 2 (Legacy €8/day = €6.91 + €1.09, 20 workdays/mo -> nominal €160.00, employer €138.20, employee €21.80)**: `employerSharePerDayEur=6.91, employeeSharePerDayEur=1.09, workedDays=20, mealCompliant=true, annualNominalMealEur=160` (S1).
3. **Case 3 (Employer €9.00 > €8.91 2026 cap -> mealCompliant = false)**: `employerSharePerDayEur=9.00, employeeSharePerDayEur=1.09, mealCompliant=false` (S1).
4. **Case 4 (Employee €1.00 < €1.09 min -> mealCompliant = false)**: `employerSharePerDayEur=6.91, employeeSharePerDayEur=1.00, mealCompliant=false` (S1).
5. **Case 5 (Ecocheques €250/yr exact cap -> ecoCompliant = true; €300 -> false)**: `eco250Compliant=true, eco300Compliant=false` (S2).

## 5. Uncertainties & Open Questions
- Runtime audit (`OUTDATED_YEAR`, `MED`): `calc.js` (lines 20-23, 32-36) and `index.html` (line 75) implement the 2026 `€10/day` `cao10` regime (`€8.91` employer + `€1.09` employee) and `€250/yr` ecocheque cap passing all 5 spot checks when selected, but `DEFAULT_CONFIG.mealRegime` defaults to 2025 `cao8` (`€8/day`, `€6.91` employer).

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Belgium 2026 meal voucher cap increase (€10 max: €8.91 employer / €1.09 employee eff. 1 Jan 2026) and €250/yr ecocheque cap across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `implementation-bug` | R0 runtime audit found OUTDATED_YEAR (MED): calc.js supports 2026 cao10 (€10/€8.91) when selected, but DEFAULT_CONFIG.mealRegime defaults to 2025 cao8 (€8/€6.91). | S1, S2 |
