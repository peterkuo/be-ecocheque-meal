'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "be-ecocheque-meal",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "BE",
    "jurisdiction": "Belgium (RSZ / ONSS & FOD Financiën / SPF Finances)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "RSZ / ONSS & FOD Financiën / SPF Finances (Belgium)",
    "officialUrl": "https://www.socialsecurity.be/employer/instructions/dmfa/nl/latest/intermediates/instructions/salary/particularcases/mealvouchers.html",
    "checkedAt": "2027-01-01",
    "timeZone": "Europe/Brussels",
    "sources": [
      "RSZ / ONSS — Maaltijdcheques 2026: Maximum €10.00/day nominal (€8.91 max employer share + €1.09 min employee share) effective 1 January 2026.",
      "FOD Werkgelegenheid / SPF Emploi — Ecocheques (CAO nr. 98): Maximum €250.00/year full-time RSZ- and tax-exempt, prorated by work fraction (FTE) and worked months."
    ],
    "exclusions": [
      "Does not model sector-specific collective bargaining (PC / CP) eco-cheque brackets beyond pro-rata FTE and worked months.",
      "Gross salary equivalence uses standard 13.07% employee RSZ, 25.00% employer RSZ, and selected marginal PIT+municipal tax rate; excludes special social security contributions and werkbonus."
    ],
    "assumptions": [
      "All EUR amounts are computed in integer eurocents (moneyDigits = 2) using HALF_UP rounding.",
      "When nominal meal voucher value is €0.00/day, mealCompliant is true (no meal vouchers issued)."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "be-ecocheque-meal-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "be2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "mealRegime",
      "type": "enum",
      "options": [
        "cao10",
        "cao8"
      ],
      "default": "cao10",
      "privacy": "private",
      "required": true
    },
    {
      "id": "employerSharePerDayEur",
      "type": "money",
      "min": "0",
      "max": "5000",
      "default": "8.91",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "employeeSharePerDayEur",
      "type": "money",
      "min": "0",
      "max": "5000",
      "default": "1.09",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "workedDays",
      "type": "integer",
      "min": "0",
      "max": "366",
      "default": "220",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "annualEcochequesEur",
      "type": "money",
      "min": "0",
      "max": "100000",
      "default": "250.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "ftePct",
      "type": "integer",
      "min": "10",
      "max": "100",
      "default": "100",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "workedMonths",
      "type": "integer",
      "min": "1",
      "max": "12",
      "default": "12",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "marginalTaxBps",
      "type": "enum",
      "options": [
        "4280",
        "4815",
        "5350"
      ],
      "default": "4815",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "be2026": {
      "zero": "0",
      "one": "1",
      "twelve": "12",
      "thousandTwoHundred": "1200",
      "tenThousand": "10000",
      "hundredMillion": "100000000",
      "mealMinEmployeeCents": "109",
      "mealCapEmployerTable": {
        "cao10": "891",
        "cao8": "691"
      },
      "mealCapNominalTable": {
        "cao10": "1000",
        "cao8": "800"
      },
      "ecoMaxFullTimeCents": "25000",
      "empRszKeepBps": "8693",
      "erRszFactorBps": "12500",
      "pitKeepBpsTable": {
        "4280": "5720",
        "4815": "5185",
        "5350": "4650"
      }
    }
  },
  "nodes": [
    {
      "id": "guardEmployerShare",
      "op": "round.clamp",
      "args": [
        "$in.employerSharePerDayEur"
      ],
      "hardMin": "0",
      "hardMax": "5000",
      "errorField": "employerSharePerDayEur"
    },
    {
      "id": "guardEmployeeShare",
      "op": "round.clamp",
      "args": [
        "$in.employeeSharePerDayEur"
      ],
      "hardMin": "0",
      "hardMax": "5000",
      "errorField": "employeeSharePerDayEur"
    },
    {
      "id": "guardWorkedDays",
      "op": "round.clamp",
      "args": [
        "$in.workedDays"
      ],
      "hardMin": "0",
      "hardMax": "366",
      "errorField": "workedDays"
    },
    {
      "id": "guardEco",
      "op": "round.clamp",
      "args": [
        "$in.annualEcochequesEur"
      ],
      "hardMin": "0",
      "hardMax": "100000",
      "errorField": "annualEcochequesEur"
    },
    {
      "id": "guardFte",
      "op": "round.clamp",
      "args": [
        "$in.ftePct"
      ],
      "hardMin": "10",
      "hardMax": "100",
      "errorField": "ftePct"
    },
    {
      "id": "guardMonths",
      "op": "round.clamp",
      "args": [
        "$in.workedMonths"
      ],
      "hardMin": "1",
      "hardMax": "12",
      "errorField": "workedMonths"
    },
    {
      "id": "mealCapEmployerLookup",
      "op": "lookup.exact",
      "args": [
        "$p.mealCapEmployerTable",
        "$in.mealRegime"
      ],
      "errorField": "mealRegime"
    },
    {
      "id": "mealCapEmployerCents",
      "op": "round.clamp",
      "args": [
        "$n.mealCapEmployerLookup"
      ],
      "hardMin": "691",
      "hardMax": "891",
      "errorField": "mealRegime"
    },
    {
      "id": "mealCapNominalLookup",
      "op": "lookup.exact",
      "args": [
        "$p.mealCapNominalTable",
        "$in.mealRegime"
      ],
      "errorField": "mealRegime"
    },
    {
      "id": "mealCapNominalCents",
      "op": "round.clamp",
      "args": [
        "$n.mealCapNominalLookup"
      ],
      "hardMin": "800",
      "hardMax": "1000",
      "errorField": "mealRegime"
    },
    {
      "id": "pitKeepLookup",
      "op": "lookup.exact",
      "args": [
        "$p.pitKeepBpsTable",
        "$in.marginalTaxBps"
      ],
      "errorField": "marginalTaxBps"
    },
    {
      "id": "pitKeepBps",
      "op": "round.clamp",
      "args": [
        "$n.pitKeepLookup"
      ],
      "hardMin": "4650",
      "hardMax": "5720",
      "errorField": "marginalTaxBps"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "oneVal",
      "op": "math.add",
      "args": [
        "$p.one",
        "$p.zero"
      ]
    },
    {
      "id": "nominalPerDayCents",
      "op": "math.add",
      "args": [
        "$n.guardEmployerShare",
        "$n.guardEmployeeShare"
      ]
    },
    {
      "id": "isZeroMeal",
      "op": "logic.eq",
      "args": [
        "$n.nominalPerDayCents",
        "$p.zero"
      ]
    },
    {
      "id": "erWithinCap",
      "op": "logic.lte",
      "args": [
        "$n.guardEmployerShare",
        "$n.mealCapEmployerCents"
      ]
    },
    {
      "id": "empMeetsMin",
      "op": "logic.gte",
      "args": [
        "$n.guardEmployeeShare",
        "$p.mealMinEmployeeCents"
      ]
    },
    {
      "id": "nominalWithinCap",
      "op": "logic.lte",
      "args": [
        "$n.nominalPerDayCents",
        "$n.mealCapNominalCents"
      ]
    },
    {
      "id": "sharesCompliant",
      "op": "logic.and",
      "args": [
        "$n.erWithinCap",
        "$n.empMeetsMin"
      ]
    },
    {
      "id": "activeMealCompliant",
      "op": "logic.and",
      "args": [
        "$n.sharesCompliant",
        "$n.nominalWithinCap"
      ]
    },
    {
      "id": "mealCompliant",
      "op": "logic.or",
      "args": [
        "$n.isZeroMeal",
        "$n.activeMealCompliant"
      ]
    },
    {
      "id": "annualNominalMealCents",
      "op": "math.mul",
      "args": [
        "$n.nominalPerDayCents",
        "$n.guardWorkedDays"
      ]
    },
    {
      "id": "annualEmployerMealCents",
      "op": "math.mul",
      "args": [
        "$n.guardEmployerShare",
        "$n.guardWorkedDays"
      ]
    },
    {
      "id": "annualEmployeeMealCents",
      "op": "math.mul",
      "args": [
        "$n.guardEmployeeShare",
        "$n.guardWorkedDays"
      ]
    },
    {
      "id": "ecoProrateFactor",
      "op": "math.mul",
      "args": [
        "$n.guardFte",
        "$n.guardMonths"
      ]
    },
    {
      "id": "ecoProratedCapCents",
      "op": "math.mulDivRound",
      "args": [
        "$p.ecoMaxFullTimeCents",
        "$n.ecoProrateFactor",
        "$p.thousandTwoHundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ecoCompliant",
      "op": "logic.lte",
      "args": [
        "$n.guardEco",
        "$n.ecoProratedCapCents"
      ]
    },
    {
      "id": "allCompliant",
      "op": "logic.and",
      "args": [
        "$n.mealCompliant",
        "$n.ecoCompliant"
      ]
    },
    {
      "id": "totalEmployerPerksCents",
      "op": "math.add",
      "args": [
        "$n.annualEmployerMealCents",
        "$n.guardEco"
      ]
    },
    {
      "id": "totalPurchasingPowerCents",
      "op": "math.add",
      "args": [
        "$n.annualNominalMealCents",
        "$n.guardEco"
      ]
    },
    {
      "id": "monthlyEmployerPerksCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalEmployerPerksCents",
        "$p.one",
        "$p.twelve"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "netRetention100M",
      "op": "math.mul",
      "args": [
        "$p.empRszKeepBps",
        "$n.pitKeepBps"
      ]
    },
    {
      "id": "grossEquivAnnualCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalEmployerPerksCents",
        "$p.hundredMillion",
        "$n.netRetention100M"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "grossEmployerCostCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.grossEquivAnnualCents",
        "$p.erRszFactorBps",
        "$p.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rawEmployerSavings",
      "op": "math.sub",
      "args": [
        "$n.grossEmployerCostCents",
        "$n.totalEmployerPerksCents"
      ]
    },
    {
      "id": "employerSavingsCents",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.rawEmployerSavings"
      ]
    },
    {
      "id": "hasGrossCost",
      "op": "logic.gt",
      "args": [
        "$n.grossEmployerCostCents",
        "$p.zero"
      ]
    },
    {
      "id": "safeGrossCost",
      "op": "logic.if",
      "args": [
        "$n.hasGrossCost",
        "$n.grossEmployerCostCents",
        "$n.oneVal"
      ]
    },
    {
      "id": "rawSavingsBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.employerSavingsCents",
        "$p.tenThousand",
        "$n.safeGrossCost"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "employerSavingsBps",
      "op": "logic.if",
      "args": [
        "$n.hasGrossCost",
        "$n.rawSavingsBps",
        "$n.zeroVal"
      ]
    }
  ],
  "outputs": [
    {
      "id": "mealCapEmployerCents",
      "ref": "$n.mealCapEmployerCents",
      "type": "money",
      "primary": false
    },
    {
      "id": "mealCapNominalCents",
      "ref": "$n.mealCapNominalCents",
      "type": "money",
      "primary": false
    },
    {
      "id": "nominalPerDayCents",
      "ref": "$n.nominalPerDayCents",
      "type": "money",
      "primary": false
    },
    {
      "id": "mealCompliant",
      "ref": "$n.mealCompliant",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "annualNominalMealCents",
      "ref": "$n.annualNominalMealCents",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualEmployerMealCents",
      "ref": "$n.annualEmployerMealCents",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualEmployeeMealCents",
      "ref": "$n.annualEmployeeMealCents",
      "type": "money",
      "primary": false
    },
    {
      "id": "ecoProratedCapCents",
      "ref": "$n.ecoProratedCapCents",
      "type": "money",
      "primary": false
    },
    {
      "id": "ecoCompliant",
      "ref": "$n.ecoCompliant",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "allCompliant",
      "ref": "$n.allCompliant",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "totalEmployerPerksCents",
      "ref": "$n.totalEmployerPerksCents",
      "type": "money",
      "primary": true
    },
    {
      "id": "totalPurchasingPowerCents",
      "ref": "$n.totalPurchasingPowerCents",
      "type": "money",
      "primary": false
    },
    {
      "id": "monthlyEmployerPerksCents",
      "ref": "$n.monthlyEmployerPerksCents",
      "type": "money",
      "primary": false
    },
    {
      "id": "grossEquivAnnualCents",
      "ref": "$n.grossEquivAnnualCents",
      "type": "money",
      "primary": false
    },
    {
      "id": "grossEmployerCostCents",
      "ref": "$n.grossEmployerCostCents",
      "type": "money",
      "primary": false
    },
    {
      "id": "employerSavingsCents",
      "ref": "$n.employerSavingsCents",
      "type": "money",
      "primary": false
    },
    {
      "id": "employerSavingsBps",
      "ref": "$n.employerSavingsBps",
      "type": "integer",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
