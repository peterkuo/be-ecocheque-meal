# HANDOFF — be-ecocheque-meal

- **Status**: `PUBLISHED` (`v003` pushed to `origin/main` — legacy published repo upgraded to `calculator-kit v1.2`)
- **Updated**: `2027-01-01`
- **Shell**: `calculator-kit v1.2` / locked `v1.1.0-shell` (`SHELL_VERIFIED: true`)
- **Law Spec**: `docs/LAW-SPEC.md` — `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS; fixed T1-URGENT #55: default `mealRegime` now 2026 `cao10` €10.00/day = €8.91 max employer + €1.09 min employee, plus optional 2025 `cao8` €8.00/€6.91 comparison and CAO nr. 98 €250/yr eco-cheque FTE/months proration)
- **Test Profile**: `tools/test-profile.json` (`R219 confirmed v003`)
- **Oracles**: 34 independent hand-calculated Oracles (`tools/oracles/compact.json` → `tools/oracles/index.json`) + 12 R230 probes
- **Hard Gates**: 8/8 PASS via `run-all-gates.mjs be-ecocheque-meal` (`0` errors, `0` warnings, `overflow: false`)
- **Independent Jury 2.2 Audit**: **98/100 PASS** (Round 1, 0 P0 / 0 P1)
