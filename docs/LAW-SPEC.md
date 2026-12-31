# LAW-SPEC: Belgium 2026 Meal Vouchers (€10 Max) & Ecocheques (€250/yr) (`be-ecocheque-meal`)

## 1. Metadata & Effective Window
- **App Slug**: `be-ecocheque-meal`
- **Jurisdiction**: Belgium (BE — RSZ / ONSS & FOD Financiën / SPF Finances)
- **Statute / Scheme**: Royal Decree on Social Security Exemptions (Effective 1 January 2026 — Meal Voucher Max €10.00/Day: Max €8.91 Employer + Min €1.09 Employee) & CAO No. 98 (Ecocheques Max €250/Year Full-Time, Prorated by FTE & Worked Months)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); integer eurocents (`moneyDigits = 2`), rounded `HALF_UP` to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Rijksdienst voor Sociale Zekerheid (RSZ / ONSS) | Maaltijdcheques 2026 — Verhoging Maximum €10,00 (Werkgever Max €8,91 / Werknemer Min €1,09 vanaf 1 januari 2026) | https://www.socialsecurity.be/employer/instructions/dmfa/nl/latest/intermediates/instructions/salary/particularcases/mealvouchers.html |
| S2 | Federale Overheidsdienst Werkgelegenheid (Belgium) | Ecocheques (CAO nr. 98 — Maximum €250 per Jaar RSZ- en Belastingvrij, Pro-Rata FTE & Prestatiemaanden) | https://werk.belgie.be/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `mealRegime` | enum | `cao10` \| `cao8` | `cao10` | `cao10`: 2026 statutory ceiling (€10.00 nominal / €8.91 max employer); `cao8`: optional 2025 legacy comparison (€8.00 nominal / €6.91 max employer). |
| `employerSharePerDayEur` | money (2dp) | `0.00..50.00` | `8.91` | Employer meal voucher contribution per worked day (`<= €8.91` under 2026 `cao10`, `<= €6.91` under legacy `cao8`). |
| `employeeSharePerDayEur` | money (2dp) | `0.00..50.00` | `1.09` | Employee meal voucher contribution per worked day (`>= €1.09` statutory minimum when meal voucher nominal > €0). |
| `workedDays` | integer | `0..366` | `220` | Number of effectively worked days in period. |
| `annualEcochequesEur` | money (2dp) | `0.00..1000.00` | `250.00` | Annual ecocheque allocation (`<= ecoProratedCapEur` for RSZ & tax exemption). |
| `ftePct` | integer | `10..100` | `100` | Work schedule FTE (%) used to prorate the €250/yr full-time ecocheque cap. |
| `workedMonths` | integer | `1..12` | `12` | Active months in reference period (`1..12`) used to prorate the €250/yr ecocheque cap. |
| `marginalTaxBps` | enum | `4280` \| `4815` \| `5350` | `4815` | Employee marginal PIT + municipal surcharge benchmark (42.80% / 48.15% / 53.50%) alongside statutory 13.07% employee RSZ & 25.00% employer RSZ for gross salary equivalence. |

### 3.2 Core Statutory Constants (Effective 1 January 2026, S1, S2)
1. **2026 Meal Vouchers (`cao10`, default)**: Max nominal **`€10.00/day`** (up from `€8.00`); max employer share **`€8.91/day`** (up from `€6.91`); min employee share **`€1.09/day`**.
2. **Legacy 2025 Comparison (`cao8`)**: Max nominal **`€8.00/day`**; max employer share **`€6.91/day`**; min employee share **`€1.09/day`**.
3. **Ecocheques (CAO nr. 98)**: Max **`€250.00/year`** per full-time employee (100% FTE, 12 months), prorated by `FTE% × workedMonths / 12` (`HALF_UP` to cents).
4. **Gross Salary Equivalence Benchmark**: Statutory Belgian employee RSZ **`13.07%`** (`1307 bps`), standard employer RSZ **`25.00%`** (`2500 bps`), and selectable marginal PIT + municipal tax (`42.80%`, `48.15%`, `53.50%`).

### 3.3 Exact Calculation Algorithm (Integer Eurocents, `HALF_UP`)
```text
nominalPerDayCents = employerSharePerDayCents + employeeSharePerDayCents
mealCapEmployerCents = (mealRegime == 'cao10') ? 891 : 691
mealCapNominalCents = (mealRegime == 'cao10') ? 1000 : 800
mealCompliant = (nominalPerDayCents == 0)
  OR (employerSharePerDayCents <= mealCapEmployerCents
      AND employeeSharePerDayCents >= 109
      AND nominalPerDayCents <= mealCapNominalCents)
annualNominalMealCents = nominalPerDayCents * workedDays
annualEmployerMealCents = employerSharePerDayCents * workedDays
annualEmployeeMealCents = employeeSharePerDayCents * workedDays

ecoProratedCapCents = roundHalfUp(25000 * ftePct * workedMonths / 1200)
ecoCompliant = (annualEcochequesCents <= ecoProratedCapCents)
allCompliant = mealCompliant AND ecoCompliant

totalEmployerPerksCents = annualEmployerMealCents + annualEcochequesCents
totalPurchasingPowerCents = annualNominalMealCents + annualEcochequesCents
monthlyEmployerPerksCents = roundHalfUp(totalEmployerPerksCents / 12)

netRetention100M = (10000 - 1307) * (10000 - marginalTaxBps)
grossEquivAnnualCents = roundHalfUp(totalEmployerPerksCents * 100000000 / netRetention100M)
grossEmployerCostCents = roundHalfUp(grossEquivAnnualCents * 12500 / 10000)
employerSavingsCents = max(0, grossEmployerCostCents - totalEmployerPerksCents)
employerSavingsBps = (grossEmployerCostCents > 0)
  ? roundHalfUp(employerSavingsCents * 10000 / grossEmployerCostCents)
  : 0
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (2026 max €10/day = €8.91 + €1.09, 220 workdays -> nominal €2,200.00, employer €1,960.20, employee €239.80)**: `mealRegime='cao10', employerSharePerDayEur='8.91', employeeSharePerDayEur='1.09', workedDays=220` -> `mealCompliant=true, annualNominalMealCents=220000, annualEmployerMealCents=196020, annualEmployeeMealCents=23980` (S1).
2. **Case 2 (Legacy €8/day = €6.91 + €1.09, 20 workdays/mo -> nominal €160.00, employer €138.20, employee €21.80)**: `mealRegime='cao8', employerSharePerDayEur='6.91', employeeSharePerDayEur='1.09', workedDays=20` -> `mealCompliant=true, annualNominalMealCents=16000, annualEmployerMealCents=13820, annualEmployeeMealCents=2180` (S1).
3. **Case 3 (Employer €9.00 > €8.91 2026 cap -> mealCompliant = false)**: `mealRegime='cao10', employerSharePerDayEur='9.00', employeeSharePerDayEur='1.09'` -> `mealCompliant=false` (S1).
4. **Case 4 (Employee €1.00 < €1.09 min -> mealCompliant = false)**: `employerSharePerDayEur='6.91', employeeSharePerDayEur='1.00'` -> `mealCompliant=false` (S1).
5. **Case 5 (Ecocheques €250/yr exact cap -> ecoCompliant = true; €300 -> false; 80% FTE / 6 mo -> cap €100.00)**: `annualEcochequesEur='250.00' (100%/12m) -> ecoCompliant=true`; `'300.00' -> ecoCompliant=false`; `ftePct=80, workedMonths=6 -> ecoProratedCapCents=10000` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Belgium 2026 meal voucher cap increase (€10 max: €8.91 employer / €1.09 employee eff. 1 Jan 2026) and €250/yr ecocheque cap across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `implementation-bug` | R0 runtime audit found OUTDATED_YEAR (MED): calc.js supports 2026 cao10 (€10/€8.91) when selected, but DEFAULT_CONFIG.mealRegime defaults to 2025 cao8 (€8/€6.91). | S1, S2 |
| 2027-01-01 | antigravity-v1.2-upgrade | `verified-enacted-in-force` | Fixed T1-URGENT #55: defaulted `mealRegime` to 2026 `cao10` (€10.00/day = €8.91 employer + €1.09 employee) and upgraded to `calculator-kit v1.2` (`v1.1.0-shell`) with 34 independent hand-calculated Oracles covering 2026 `cao10`, legacy `cao8`, compliance boundaries, and FTE/months eco-cheque proration. | S1, S2 |
