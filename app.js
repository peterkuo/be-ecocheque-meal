'use strict';

const el = id => document.getElementById(id);
const storageKey = 'be-ecocheque-meal.language';
const stateKey = 'be-ecocheque-meal.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

let state = loadInitialState();
let activeTab = 'inputs';
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadInitialState() {
  const fromHash = typeof location !== 'undefined' ? decodeShareHash(location.hash) : null;
  if (fromHash) return fromHash;
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_CONFIG);
    const parsed = JSON.parse(raw);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_CONFIG);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatEur(cents, decimals = 2) {
  const value = cents / 100;
  return '€ ' + value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

function formatPlainDec(num, decimals = 2) {
  return Number(num).toFixed(decimals);
}

function parseLocaleDecimal(raw) {
  if (typeof raw !== 'string') return NaN;
  const cleaned = raw.trim().replace(/\s+/g, '').replace(',', '.');
  if (!cleaned) return NaN;
  return Number(cleaned);
}

function fillTemplate(tpl, vars) {
  let out = String(tpl ?? '');
  for (const [k, v] of Object.entries(vars)) {
    out = out.replaceAll('{' + k + '}', String(v));
  }
  return out;
}

function switchTab(tab) {
  activeTab = tab === 'result' ? 'result' : 'inputs';
  const isInputs = activeTab === 'inputs';
  el('tabInputs').setAttribute('aria-selected', String(isInputs));
  el('tabResult').setAttribute('aria-selected', String(!isInputs));
  el('panelInputs').classList.toggle('is-active', isInputs);
  el('panelResult').classList.toggle('is-active', !isInputs);
}

el('tabInputs').onclick = () => switchTab('inputs');
el('tabResult').onclick = () => switchTab('result');

function syncInputsFromState(skipFocused = true) {
  const focused = document.activeElement;
  const setVal = (id, val) => {
    const node = el(id);
    if (!node) return;
    if (skipFocused && focused === node) return;
    node.value = val;
  };
  setVal('mealFaceInput', formatPlainDec(state.mealFaceCents / 100, 2));
  setVal('mealEmpInput', formatPlainDec(state.mealEmpCents / 100, 2));
  setVal('workedDaysInput', String(state.workedDays));
  setVal('ecoInput', formatPlainDec(state.ecoAnnualCents / 100, 2));
  setVal('homeOfficeInput', formatPlainDec(state.homeOfficeMonthlyCents / 100, 2));
  setVal('homeMonthsInput', String(state.homeOfficeMonths));
  setVal('ftePctInput', String(state.ftePct));
  setVal('pitPctInput', (state.pitBps / 100).toFixed(2).replace(/\.00$/, ''));
  setVal('erRszInput', (state.erRszBps / 100).toFixed(2));
}

function updateLawBanner(t) {
  const banner = el('lawExpiryBanner');
  const txt = el('lawExpiryText');
  if (!banner || !txt) return;
  const expired = isLawReviewDue(new Date(), LAW_META);
  banner.hidden = !expired;
  if (expired) {
    txt.textContent = fillTemplate(t.lawExpiredBanner, { date: LAW_META.reviewDue });
  }
}

function buildShareSummary(res, t) {
  const mealStr = formatEur(res.meal.erAnnualCents) + ' (' + res.config.workedDays + 'd)';
  const ecoStr = formatEur(res.eco.annualCents);
  const homeStr = formatEur(res.home.totalAnnualCents) + ' (' + res.config.homeOfficeMonths + 'm)';
  return fillTemplate(t.shareSummaryTemplate, {
    net: formatEur(res.totals.totalNetPerkCents),
    monthly: formatEur(res.totals.monthlyNetPerkCents),
    meal: mealStr,
    eco: ecoStr,
    home: homeStr,
    gross: formatEur(res.totals.grossEquivAnnualCents),
    erPerks: formatEur(res.totals.perkEmployerCostCents, 0),
    erGross: formatEur(res.totals.grossEmployerCostCents, 0),
    savedPct: res.totals.employerSavingsPct.toFixed(1)
  });
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = calculatePerksPackage(state);
  state = res.config;

  updateLawBanner(t);
  syncInputsFromState(true);

  // Regime buttons & custom meal inputs
  for (const btn of document.querySelectorAll('[data-regime]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.regime === state.mealRegime));
  }
  el('mealCustomRow').hidden = state.mealRegime !== 'custom';

  const mealPill = el('mealPill');
  if (res.meal.compliant) {
    mealPill.className = 'pill pill-ok';
    mealPill.textContent = fillTemplate(t.mealPillCompliant, {
      er: formatPlainDec(res.meal.erPerDayCents / 100, 2),
      emp: formatPlainDec(res.meal.empPerDayCents / 100, 2)
    });
  } else {
    mealPill.className = 'pill pill-warn';
    mealPill.textContent = t.mealPillNonCompliant;
  }

  el('mealDaySummary').textContent =
    `${state.workedDays} × ${formatEur(res.meal.erPerDayCents)} = ${formatEur(res.meal.erAnnualCents)}`;

  // Preset highlights
  for (const btn of document.querySelectorAll('[data-days]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.days) === state.workedDays));
  }
  for (const btn of document.querySelectorAll('[data-eco]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.eco) === state.ecoAnnualCents));
  }
  for (const btn of document.querySelectorAll('[data-home]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.home) === state.homeOfficeMonthlyCents));
  }
  for (const btn of document.querySelectorAll('[data-months]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.months) === state.homeOfficeMonths));
  }
  for (const btn of document.querySelectorAll('[data-pit]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.pit) === state.pitBps));
  }

  // Eco & Home hints
  const ecoHint = el('ecoHint');
  const ecoCapStr = formatPlainDec(res.eco.proRataCapCents / 100, 0);
  ecoHint.classList.toggle('is-warn', !res.eco.compliant);
  ecoHint.textContent = fillTemplate(res.eco.compliant ? t.ecoCapHint : t.ecoOverHint, {
    cap: ecoCapStr,
    fte: state.ftePct
  });

  const homeHint = el('homeHint');
  homeHint.classList.toggle('is-warn', !res.home.compliant);
  homeHint.textContent = res.home.compliant ? t.homeHintOk : t.homeHintOver;

  el('homeAnnualPreview').textContent =
    `${state.homeOfficeMonths} × ${formatEur(state.homeOfficeMonthlyCents)} = ${formatEur(res.home.officeAnnualCents)}`;

  el('toggleInternet').setAttribute('aria-pressed', String(state.includeInternet));
  el('togglePc').setAttribute('aria-pressed', String(state.includePrivatePc));

  // Mobile strip + Hero
  el('stripNetVal').textContent = formatEur(res.totals.totalNetPerkCents);
  el('stripGrossVal').textContent = formatEur(res.totals.grossEquivAnnualCents);
  el('heroNetValue').textContent = formatEur(res.totals.totalNetPerkCents);
  el('heroSub').textContent = fillTemplate(t.heroSub, {
    monthly: formatEur(res.totals.monthlyNetPerkCents),
    face: formatEur(res.totals.totalPurchasingPowerCents)
  });

  const compBadge = el('complianceBadge');
  compBadge.className = res.totals.allCompliant ? 'pill pill-ok' : 'pill pill-warn';
  compBadge.textContent = res.totals.allCompliant ? t.statusCompliant : t.statusWarning;

  // KPIs
  el('kpiGrossVal').textContent = formatEur(res.totals.grossEquivAnnualCents);
  el('kpiCostVal').textContent =
    `${formatEur(res.totals.perkEmployerCostCents, 0)} vs ${formatEur(res.totals.grossEmployerCostCents, 0)}`;
  el('kpiSavingsVal').textContent =
    `${res.totals.employerSavingsPct.toFixed(1)}% · ${formatEur(res.totals.employerSavingsCents, 0)}`;

  // Proportional bar comparison for €1 of employer cost
  const grossCost = res.totals.grossEmployerCostCents;
  if (grossCost > 0) {
    const netShare = (res.totals.totalNetPerkCents / grossCost) * 100;
    const empTaxShare = ((res.totals.empRszOnGrossCents + res.totals.empPitOnGrossCents) / grossCost) * 100;
    const erRszShare = Math.max(0, 100 - netShare - empTaxShare);
    el('barPerkNet').style.width = '100%';
    el('barPerkPct').textContent = '100%';
    el('barGrossNet').style.width = netShare.toFixed(1) + '%';
    el('barGrossEmpTax').style.width = empTaxShare.toFixed(1) + '%';
    el('barGrossErRsz').style.width = erRszShare.toFixed(1) + '%';
    el('barGrossNetPct').textContent = netShare.toFixed(1) + '%';
  } else {
    el('barPerkNet').style.width = '0%';
    el('barPerkPct').textContent = '0%';
    el('barGrossNet').style.width = '0%';
    el('barGrossEmpTax').style.width = '0%';
    el('barGrossErRsz').style.width = '0%';
    el('barGrossNetPct').textContent = '0%';
  }

  // Breakdown table
  el('bdMealTitle').textContent = fillTemplate(t.rowMeal, {
    days: state.workedDays,
    er: formatPlainDec(res.meal.erPerDayCents / 100, 2)
  });
  el('bdMealSub').textContent = fillTemplate(t.rowMealSub, {
    face: formatEur(res.meal.faceAnnualCents),
    emp: formatEur(res.meal.empAnnualCents)
  });
  el('bdMealNet').textContent = formatEur(res.meal.erAnnualCents);
  el('bdMealEr').textContent = formatEur(res.meal.erAnnualCents);

  el('bdEcoTitle').textContent = fillTemplate(t.rowEco, { fte: state.ftePct });
  el('bdEcoNet').textContent = formatEur(res.eco.annualCents);
  el('bdEcoEr').textContent = formatEur(res.eco.annualCents);

  el('bdHomeTitle').textContent = fillTemplate(t.rowHome, {
    months: state.homeOfficeMonths,
    rate: formatPlainDec(res.home.monthlyCents / 100, 2)
  });
  const extrasTotal = res.home.internetAnnualCents + res.home.pcAnnualCents;
  const extrasNode = el('bdHomeExtras');
  if (extrasTotal > 0) {
    extrasNode.hidden = false;
    extrasNode.textContent = fillTemplate(t.rowHomeExtras, { months: state.homeOfficeMonths }) +
      ': +' + formatEur(extrasTotal);
  } else {
    extrasNode.hidden = true;
  }
  el('bdHomeNet').textContent = formatEur(res.home.totalAnnualCents);
  el('bdHomeEr').textContent = formatEur(res.home.totalAnnualCents);

  el('bdTotalNet').textContent = formatEur(res.totals.totalNetPerkCents);
  el('bdTotalEr').textContent = formatEur(res.totals.perkEmployerCostCents);

  el('bdGrossDetail').textContent = fillTemplate(t.rowGrossDetail, {
    rsz: formatEur(res.totals.empRszOnGrossCents),
    pit: formatEur(res.totals.empPitOnGrossCents)
  });
  el('bdGrossNet').textContent = formatEur(res.totals.totalNetPerkCents);
  el('bdGrossSal').textContent = formatEur(res.totals.grossEquivAnnualCents);

  el('bdGrossErTitle').textContent = fillTemplate(t.rowGrossEmployer, {
    erPct: (state.erRszBps / 100).toFixed(2).replace(/\.?0+$/, '')
  });
  el('bdGrossFinalNet').textContent = formatEur(res.totals.totalNetPerkCents);
  el('bdGrossErCost').textContent = formatEur(res.totals.grossEmployerCostCents);
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'be-ecocheque-meal', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

function updateState(patch) {
  state = normalizeConfig({ ...state, ...patch });
  saveState();
  render();
}

// Language switching
language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

// Meal regime buttons
for (const btn of document.querySelectorAll('[data-regime]')) {
  btn.onclick = () => {
    const reg = btn.dataset.regime;
    if (reg === 'cao8') updateState({ mealRegime: 'cao8', mealFaceCents: 800, mealEmpCents: 109 });
    else if (reg === 'cao10') updateState({ mealRegime: 'cao10', mealFaceCents: 1000, mealEmpCents: 109 });
    else updateState({ mealRegime: 'custom' });
  };
}

// Custom meal decimal inputs
el('mealFaceInput').oninput = e => {
  const n = parseLocaleDecimal(e.target.value);
  if (Number.isFinite(n) && n >= 0) {
    updateState({ mealRegime: 'custom', mealFaceCents: Math.round(n * 100) });
  }
};
el('mealFaceInput').onblur = () => syncInputsFromState(false);

el('mealEmpInput').oninput = e => {
  const n = parseLocaleDecimal(e.target.value);
  if (Number.isFinite(n) && n >= 0) {
    updateState({ mealRegime: 'custom', mealEmpCents: Math.round(n * 100) });
  }
};
el('mealEmpInput').onblur = () => syncInputsFromState(false);

// Worked days
el('workedDaysInput').oninput = e => {
  const n = Number(e.target.value);
  if (Number.isFinite(n) && n >= 0) updateState({ workedDays: n });
};
el('workedDaysInput').onblur = () => syncInputsFromState(false);
for (const btn of document.querySelectorAll('[data-days]')) {
  btn.onclick = () => updateState({ workedDays: Number(btn.dataset.days) });
}

// Ecocheques
el('ecoInput').oninput = e => {
  const n = parseLocaleDecimal(e.target.value);
  if (Number.isFinite(n) && n >= 0) updateState({ ecoAnnualCents: Math.round(n * 100) });
};
el('ecoInput').onblur = () => syncInputsFromState(false);
for (const btn of document.querySelectorAll('[data-eco]')) {
  btn.onclick = () => updateState({ ecoAnnualCents: Number(btn.dataset.eco) });
}

// Home-office
el('homeOfficeInput').oninput = e => {
  const n = parseLocaleDecimal(e.target.value);
  if (Number.isFinite(n) && n >= 0) updateState({ homeOfficeMonthlyCents: Math.round(n * 100) });
};
el('homeOfficeInput').onblur = () => syncInputsFromState(false);
for (const btn of document.querySelectorAll('[data-home]')) {
  btn.onclick = () => updateState({ homeOfficeMonthlyCents: Number(btn.dataset.home) });
}

el('homeMonthsInput').oninput = e => {
  const n = Number(e.target.value);
  if (Number.isFinite(n) && n >= 0) updateState({ homeOfficeMonths: n });
};
el('homeMonthsInput').onblur = () => syncInputsFromState(false);
for (const btn of document.querySelectorAll('[data-months]')) {
  btn.onclick = () => updateState({ homeOfficeMonths: Number(btn.dataset.months) });
}

// PIT brackets & advanced controls
for (const btn of document.querySelectorAll('[data-pit]')) {
  btn.onclick = () => updateState({ pitBps: Number(btn.dataset.pit) });
}

el('toggleInternet').onclick = () => updateState({ includeInternet: !state.includeInternet });
el('togglePc').onclick = () => updateState({ includePrivatePc: !state.includePrivatePc });

el('ftePctInput').oninput = e => {
  const n = Number(e.target.value);
  if (Number.isFinite(n) && n >= 10) updateState({ ftePct: n });
};
el('ftePctInput').onblur = () => syncInputsFromState(false);

el('pitPctInput').oninput = e => {
  const n = parseLocaleDecimal(e.target.value);
  if (Number.isFinite(n) && n >= 0) updateState({ pitBps: Math.round(n * 100) });
};
el('pitPctInput').onblur = () => syncInputsFromState(false);

el('erRszInput').oninput = e => {
  const n = parseLocaleDecimal(e.target.value);
  if (Number.isFinite(n) && n >= 0) updateState({ erRszBps: Math.round(n * 100) });
};
el('erRszInput').onblur = () => syncInputsFromState(false);

// Date.UTC weekday counter helper
(() => {
  const y = new Date().getUTCFullYear();
  el('workdayStart').value = y + '-01-01';
  el('workdayEnd').value = y + '-12-31';
})();

el('applyWorkdaysBtn').onclick = () => {
  const days = countWorkdaysUtc(el('workdayStart').value, el('workdayEnd').value);
  const clamped = clampInt(days, 0, 265, state.workedDays);
  lastUndoSnapshot = { ...state };
  updateState({ workedDays: clamped });
  const t = messages[currentLang()];
  showToast(fillTemplate(t.workdaysApplied, { days: clamped }), { canUndo: true, durationMs: 3200 });
};

// Copy text helper
async function copyText(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

// Share button on main results card (R053)
el('share').onclick = async () => {
  const t = messages[currentLang()];
  const res = calculatePerksPackage(state);
  const summary = buildShareSummary(res, t);
  const hash = encodeShareHash(state);
  const shareUrl = /^https?:$/.test(location.protocol)
    ? location.origin + location.pathname + hash
    : '';
  const payload = shareUrl ? summary + '\n' + shareUrl : summary;

  if (typeof navigator.share === 'function') {
    try {
      await navigator.share(shareUrl ? { title: document.title, text: summary, url: shareUrl } : { title: document.title, text: summary });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  const ok = await copyText(payload);
  showToast(ok ? t.shareCopied : t.shareFailed);
};

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = calculatePerksPackage(state);
  const ok = await copyText(buildShareSummary(res, t));
  showToast(ok ? t.copied : t.copyFallback);
};

el('printBtn').onclick = () => {
  if (typeof window.print === 'function') window.print();
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_CONFIG);
  saveState();
  syncInputsFromState(false);
  render();
  const t = messages[currentLang()];
  showToast(t.resetDone, { canUndo: true, durationMs: 3600 });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  syncInputsFromState(false);
  render();
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

translate();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
