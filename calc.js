'use strict';

// Belgium (BE) tax-optimized salary perks calculation engine.
// Covers Maaltijdcheques / Chèques-repas, Ecocheques / Éco-chèques (CAO nr. 98),
// and structural home-office allowances (RSZ/ONSS & FOD Financiën / SPF Finances).
// All monetary values are computed in integer eurocents; percentages use basis points (10000 = 100%).

const LAW_META = Object.freeze({
  region: 'BE',
  taxYear: '2025-2026',
  effectiveFrom: '2025-01-01',
  reviewDue: '2027-01-01',
  authority: 'RSZ / ONSS & FOD Financiën / SPF Finances',
  officialUrl: 'https://www.socialsecurity.be/employer/instructions/dmfa/nl/latest/instructions/salary/particularcases/mealvouchers.html'
});

const MEAL_MAX_FACE_2025_CENTS = 800;   // €8.00 / worked day
const MEAL_MAX_ER_2025_CENTS = 691;     // €6.91 / worked day max employer share
const MEAL_MAX_FACE_2026_CENTS = 1000;  // €10.00 / worked day (2026 Royal Decree CAO ceiling)
const MEAL_MAX_ER_2026_CENTS = 891;     // €8.91 / worked day max employer share under €10 CAO
const MEAL_MIN_EMP_CENTS = 109;         // €1.09 / worked day statutory minimum employee share
const ECO_MAX_ANNUAL_CENTS = 25000;     // €250.00 / year full-time (CAO nr. 98)
const HOME_OFFICE_2025_CENTS = 15783;   // €157.83 / month (up to 28 Feb 2026)
const HOME_OFFICE_2026_H1_CENTS = 16099;// €160.99 / month (Mar–Aug 2026)
const HOME_OFFICE_MAX_CENTS = 16421;    // €164.21 / month (from 1 Sep 2026)
const INTERNET_MAX_CENTS = 2000;        // €20.00 / month private internet allowance
const PC_MAX_CENTS = 2000;              // €20.00 / month private PC allowance
const EMP_RSZ_BPS = 1307;               // 13.07% Belgian employee RSZ / ONSS contribution
const DEFAULT_PIT_BPS = 4815;           // 48.15% marginal tax (45% bracket + ~7% municipal surcharge)
const DEFAULT_ER_RSZ_BPS = 2500;        // 25.00% standard Belgian employer RSZ contribution

const DEFAULT_CONFIG = Object.freeze({
  schemaVersion: 1,
  mealRegime: 'cao8',
  mealFaceCents: MEAL_MAX_FACE_2025_CENTS,
  mealEmpCents: MEAL_MIN_EMP_CENTS,
  workedDays: 220,
  ecoAnnualCents: ECO_MAX_ANNUAL_CENTS,
  ftePct: 100,
  homeOfficeMonthlyCents: HOME_OFFICE_MAX_CENTS,
  homeOfficeMonths: 12,
  includeInternet: false,
  includePrivatePc: false,
  pitBps: DEFAULT_PIT_BPS,
  erRszBps: DEFAULT_ER_RSZ_BPS
});

function clampInt(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function parseIsoDateUtc(iso) {
  if (typeof iso !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mon = Number(m[2]);
  const d = Number(m[3]);
  const utc = Date.UTC(y, mon - 1, d);
  const check = new Date(utc);
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mon - 1 || check.getUTCDate() !== d) {
    return null;
  }
  return utc;
}

function isLawReviewDue(now = new Date(), meta = LAW_META) {
  const dueUtc = parseIsoDateUtc(meta?.reviewDue);
  if (dueUtc === null) return false;
  const dt = now instanceof Date ? now : new Date(now);
  if (Number.isNaN(dt.getTime())) return false;
  const todayUtc = Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
  return todayUtc >= dueUtc;
}

function countWorkdaysUtc(startIso, endIso) {
  const start = parseIsoDateUtc(startIso);
  const end = parseIsoDateUtc(endIso);
  if (start === null || end === null || end < start) return 0;
  const DAY_MS = 86_400_000;
  let count = 0;
  for (let t = start; t <= end && count < 366; t += DAY_MS) {
    const dow = new Date(t).getUTCDay();
    if (dow >= 1 && dow <= 5) count++;
  }
  return count;
}

function normalizeConfig(input = {}) {
  const src = input && typeof input === 'object' ? input : {};
  const mealRegime = src.mealRegime === 'cao10' || src.mealRegime === 'custom' ? src.mealRegime : 'cao8';
  let mealFaceCents = clampInt(src.mealFaceCents, 0, 1500, DEFAULT_CONFIG.mealFaceCents);
  let mealEmpCents = clampInt(src.mealEmpCents, 0, 1500, DEFAULT_CONFIG.mealEmpCents);
  if (mealRegime === 'cao8') {
    mealFaceCents = MEAL_MAX_FACE_2025_CENTS;
    mealEmpCents = MEAL_MIN_EMP_CENTS;
  } else if (mealRegime === 'cao10') {
    mealFaceCents = MEAL_MAX_FACE_2026_CENTS;
    mealEmpCents = MEAL_MIN_EMP_CENTS;
  }
  if (mealEmpCents > mealFaceCents) mealEmpCents = mealFaceCents;

  return {
    schemaVersion: 1,
    mealRegime,
    mealFaceCents,
    mealEmpCents,
    workedDays: clampInt(src.workedDays, 0, 265, DEFAULT_CONFIG.workedDays),
    ecoAnnualCents: clampInt(src.ecoAnnualCents, 0, 50000, DEFAULT_CONFIG.ecoAnnualCents),
    ftePct: clampInt(src.ftePct, 10, 100, DEFAULT_CONFIG.ftePct),
    homeOfficeMonthlyCents: clampInt(src.homeOfficeMonthlyCents, 0, 30000, DEFAULT_CONFIG.homeOfficeMonthlyCents),
    homeOfficeMonths: clampInt(src.homeOfficeMonths, 0, 12, DEFAULT_CONFIG.homeOfficeMonths),
    includeInternet: Boolean(src.includeInternet),
    includePrivatePc: Boolean(src.includePrivatePc),
    pitBps: clampInt(src.pitBps, 0, 6500, DEFAULT_CONFIG.pitBps),
    erRszBps: clampInt(src.erRszBps, 0, 4000, DEFAULT_CONFIG.erRszBps)
  };
}

function calculatePerksPackage(input = {}) {
  const cfg = normalizeConfig(input);

  // 1. Maaltijdcheques / Chèques-repas (integer cents)
  const mealErPerDayCents = cfg.mealFaceCents - cfg.mealEmpCents;
  const mealFaceAnnualCents = cfg.mealFaceCents * cfg.workedDays;
  const mealEmpAnnualCents = cfg.mealEmpCents * cfg.workedDays;
  const mealErAnnualCents = mealErPerDayCents * cfg.workedDays;
  const mealCapFaceCents = cfg.mealRegime === 'cao8' ? MEAL_MAX_FACE_2025_CENTS : MEAL_MAX_FACE_2026_CENTS;
  const mealCapErCents = cfg.mealRegime === 'cao8' ? MEAL_MAX_ER_2025_CENTS : MEAL_MAX_ER_2026_CENTS;
  const mealCompliant = cfg.mealFaceCents === 0 || (
    cfg.mealEmpCents >= MEAL_MIN_EMP_CENTS &&
    mealErPerDayCents <= mealCapErCents &&
    cfg.mealFaceCents <= mealCapFaceCents
  );

  // 2. Ecocheques / Éco-chèques (pro-rata FTE ceiling)
  const ecoProRataCapCents = Math.round((ECO_MAX_ANNUAL_CENTS * cfg.ftePct) / 100);
  const ecoAnnualCents = cfg.ecoAnnualCents;
  const ecoCompliant = ecoAnnualCents <= ecoProRataCapCents;

  // 3. Home-office allowance + optional Internet & PC lump sums
  const homeOfficeAnnualCents = cfg.homeOfficeMonthlyCents * cfg.homeOfficeMonths;
  const internetAnnualCents = cfg.includeInternet ? INTERNET_MAX_CENTS * cfg.homeOfficeMonths : 0;
  const pcAnnualCents = cfg.includePrivatePc ? PC_MAX_CENTS * cfg.homeOfficeMonths : 0;
  const homeTotalAnnualCents = homeOfficeAnnualCents + internetAnnualCents + pcAnnualCents;
  const homeCompliant = cfg.homeOfficeMonthlyCents <= HOME_OFFICE_MAX_CENTS;

  // 4. Totals & Net-vs-Gross Equivalence (integer cents, zero rounding drift)
  const totalNetPerkCents = mealErAnnualCents + ecoAnnualCents + homeTotalAnnualCents;
  const totalPurchasingPowerCents = totalNetPerkCents + mealEmpAnnualCents;
  const monthlyNetPerkCents = Math.round(totalNetPerkCents / 12);

  const netRetentionRatio = ((10000 - EMP_RSZ_BPS) / 10000) * ((10000 - cfg.pitBps) / 10000);
  const grossEquivAnnualCents = netRetentionRatio > 0
    ? Math.round(totalNetPerkCents / netRetentionRatio)
    : totalNetPerkCents;
  const monthlyGrossEquivCents = Math.round(grossEquivAnnualCents / 12);

  const empRszOnGrossCents = Math.round((grossEquivAnnualCents * EMP_RSZ_BPS) / 10000);
  const empPitOnGrossCents = Math.max(0, grossEquivAnnualCents - empRszOnGrossCents - totalNetPerkCents);

  // 5. Employer Cost Comparison
  const perkEmployerCostCents = totalNetPerkCents;
  const grossEmployerRszCents = Math.round((grossEquivAnnualCents * cfg.erRszBps) / 10000);
  const grossEmployerCostCents = grossEquivAnnualCents + grossEmployerRszCents;
  const employerSavingsCents = Math.max(0, grossEmployerCostCents - perkEmployerCostCents);
  const employerSavingsPct = grossEmployerCostCents > 0
    ? (employerSavingsCents / grossEmployerCostCents) * 100
    : 0;
  const employeeNetGainRatio = grossEquivAnnualCents > 0
    ? (totalNetPerkCents / grossEquivAnnualCents) * 100
    : 0;

  return {
    config: cfg,
    meal: {
      facePerDayCents: cfg.mealFaceCents,
      empPerDayCents: cfg.mealEmpCents,
      erPerDayCents: mealErPerDayCents,
      faceAnnualCents: mealFaceAnnualCents,
      empAnnualCents: mealEmpAnnualCents,
      erAnnualCents: mealErAnnualCents,
      capFaceCents: mealCapFaceCents,
      capErCents: mealCapErCents,
      compliant: mealCompliant
    },
    eco: {
      annualCents: ecoAnnualCents,
      proRataCapCents: ecoProRataCapCents,
      compliant: ecoCompliant
    },
    home: {
      monthlyCents: cfg.homeOfficeMonthlyCents,
      months: cfg.homeOfficeMonths,
      officeAnnualCents: homeOfficeAnnualCents,
      internetAnnualCents,
      pcAnnualCents,
      totalAnnualCents: homeTotalAnnualCents,
      capMonthlyCents: HOME_OFFICE_MAX_CENTS,
      compliant: homeCompliant
    },
    totals: {
      totalNetPerkCents,
      totalPurchasingPowerCents,
      monthlyNetPerkCents,
      grossEquivAnnualCents,
      monthlyGrossEquivCents,
      empRszOnGrossCents,
      empPitOnGrossCents,
      perkEmployerCostCents,
      grossEmployerRszCents,
      grossEmployerCostCents,
      employerSavingsCents,
      employerSavingsPct,
      employeeNetGainRatio,
      netRetentionPct: netRetentionRatio * 100,
      allCompliant: mealCompliant && ecoCompliant && homeCompliant
    }
  };
}

function encodeShareHash(cfgInput) {
  const cfg = normalizeConfig(cfgInput);
  const params = new URLSearchParams({
    r: cfg.mealRegime,
    f: String(cfg.mealFaceCents),
    e: String(cfg.mealEmpCents),
    d: String(cfg.workedDays),
    eco: String(cfg.ecoAnnualCents),
    fte: String(cfg.ftePct),
    ho: String(cfg.homeOfficeMonthlyCents),
    m: String(cfg.homeOfficeMonths),
    in: cfg.includeInternet ? '1' : '0',
    pc: cfg.includePrivatePc ? '1' : '0',
    pit: String(cfg.pitBps),
    er: String(cfg.erRszBps)
  });
  return '#s=' + params.toString();
}

function decodeShareHash(hashStr) {
  if (typeof hashStr !== 'string' || !hashStr.startsWith('#s=')) return null;
  try {
    const params = new URLSearchParams(hashStr.slice(3));
    if (!params.has('f') && !params.has('d') && !params.has('ho')) return null;
    return normalizeConfig({
      mealRegime: params.get('r') || 'cao8',
      mealFaceCents: params.get('f'),
      mealEmpCents: params.get('e'),
      workedDays: params.get('d'),
      ecoAnnualCents: params.get('eco'),
      ftePct: params.get('fte'),
      homeOfficeMonthlyCents: params.get('ho'),
      homeOfficeMonths: params.get('m'),
      includeInternet: params.get('in') === '1',
      includePrivatePc: params.get('pc') === '1',
      pitBps: params.get('pit'),
      erRszBps: params.get('er')
    });
  } catch {
    return null;
  }
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    DEFAULT_CONFIG,
    MEAL_MAX_FACE_2025_CENTS,
    MEAL_MAX_ER_2025_CENTS,
    MEAL_MAX_FACE_2026_CENTS,
    MEAL_MAX_ER_2026_CENTS,
    MEAL_MIN_EMP_CENTS,
    ECO_MAX_ANNUAL_CENTS,
    HOME_OFFICE_2025_CENTS,
    HOME_OFFICE_2026_H1_CENTS,
    HOME_OFFICE_MAX_CENTS,
    INTERNET_MAX_CENTS,
    PC_MAX_CENTS,
    EMP_RSZ_BPS,
    DEFAULT_PIT_BPS,
    DEFAULT_ER_RSZ_BPS,
    clampInt,
    parseIsoDateUtc,
    isLawReviewDue,
    countWorkdaysUtc,
    normalizeConfig,
    calculatePerksPackage,
    encodeShareHash,
    decodeShareHash
  };
}
