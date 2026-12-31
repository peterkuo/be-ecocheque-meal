/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.beEcochequeMealCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('be-ecocheque-meal: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "be-ecocheque-meal-2026",
    region: "BE",
    taxYear: 2026,
    effectiveFrom: "2026-01-01",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-15",
    authority: "RSZ / ONSS & FOD Financiën / SPF Finances (Belgium)",
    officialUrl: "https://www.socialsecurity.be/employer/instructions/dmfa/nl/latest/intermediates/instructions/salary/particularcases/mealvouchers.html",
    currency: "EUR",
    timeZone: "Europe/Brussels"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'be-ecocheque-meal-state-v2',
    mirrorV2: 'be-ecocheque-meal-mirror-v2',
    optIn: 'be-ecocheque-meal-optin-v2',
    optInGen: 'be-ecocheque-meal-optingen-v2',
    lang: 'be-ecocheque-meal-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "mealRegime": "cao10",
  "employerSharePerDayEur": "8.91",
  "employeeSharePerDayEur": "1.09",
  "workedDays": "220",
  "annualEcochequesEur": "250.00",
  "ftePct": "100",
  "workedMonths": "12",
  "marginalTaxBps": "4815"
});

  const PRESETS = Object.freeze({
  "max2026": {
    "mealRegime": "cao10",
    "employerSharePerDayEur": "8.91",
    "employeeSharePerDayEur": "1.09",
    "workedDays": "220",
    "annualEcochequesEur": "250.00",
    "ftePct": "100",
    "workedMonths": "12",
    "marginalTaxBps": "4815"
  },
  "legacy2025": {
    "mealRegime": "cao8",
    "employerSharePerDayEur": "6.91",
    "employeeSharePerDayEur": "1.09",
    "workedDays": "220",
    "annualEcochequesEur": "250.00",
    "ftePct": "100",
    "workedMonths": "12",
    "marginalTaxBps": "4815"
  },
  "partTime80": {
    "mealRegime": "cao10",
    "employerSharePerDayEur": "8.91",
    "employeeSharePerDayEur": "1.09",
    "workedDays": "176",
    "annualEcochequesEur": "200.00",
    "ftePct": "80",
    "workedMonths": "12",
    "marginalTaxBps": "4280"
  },
  "overCapCheck": {
    "mealRegime": "cao10",
    "employerSharePerDayEur": "9.00",
    "employeeSharePerDayEur": "1.09",
    "workedDays": "220",
    "annualEcochequesEur": "300.00",
    "ftePct": "100",
    "workedMonths": "12",
    "marginalTaxBps": "5350"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeBeEcochequeMeal: evaluate,
    evaluateRuntimeWithDrafts
  });
});
