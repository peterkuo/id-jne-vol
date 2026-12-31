'use strict';

const el = id => document.getElementById(id);
const storageKey = 'id-jne-vol.language';
const legacyStateKey = 'id-jne-vol.state.v1';
const stateKey = 'id-jne-vol.state.v2';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 2,
  courier: 'jne',
  lengthCm: 35,
  widthCm: 25,
  heightCm: 20,
  actualKg: 1.5,
  ratePerKg: 10000,
  packingKayu: false,
  toleranceMode: 'auto',
  kayuMethod: 'auto'
});

const safeStorage = CalculatorKit.createRevisionSafeStorage({
  appId: 'id-jne-vol',
  legacyKey: legacyStateKey,
  v2Key: stateKey,
  targetSchemaVersion: 2,
  defaultState: DEFAULT_STATE,
  validateV2: isValidV2State,
  transformV1ToV2: migrateLegacyV1ToV2,
  projectV2ToV1: projectV2ToV1
});

const loaded = safeStorage.load();
let state = normalizeConfig(loaded.state);
let rawDraft = {
  lengthCm: String(state.lengthCm),
  widthCm: String(state.widthCm),
  heightCm: String(state.heightCm),
  actualKg: String(state.actualKg),
  ratePerKg: String(state.ratePerKg)
};
let lastUndoSnapshot = null;
let storageConflictActive = false;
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

function persistState() {
  const payload = {
    schemaVersion: 2,
    courier: state.courier,
    lengthCm: state.lengthCm,
    widthCm: state.widthCm,
    heightCm: state.heightCm,
    actualKg: state.actualKg,
    ratePerKg: state.ratePerKg,
    packingKayu: state.packingKayu,
    toleranceMode: state.toleranceMode,
    kayuMethod: state.kayuMethod
  };
  const saved = safeStorage.save(payload);
  storageConflictActive = Boolean(saved && saved.conflict);
  const conflictBar = el('conflictBar');
  if (conflictBar) conflictBar.hidden = !storageConflictActive;
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatDecimal(val, decimals = 2, code = currentLang()) {
  const s = Number(val).toFixed(decimals);
  return code === 'id' ? s.replace('.', ',') : s;
}

function formatKg(val, decimals = 2, code = currentLang()) {
  return formatDecimal(val, decimals, code);
}

function formatSmartKg(val, code = currentLang()) {
  const n = Number(val);
  const needs3 = Math.abs(n * 100 - Math.round(n * 100)) > 1e-6;
  return formatDecimal(n, needs3 ? 3 : 2, code);
}

function formatTrimCm(val, code = currentLang()) {
  const s = String(val);
  return code === 'id' ? s.replace('.', ',') : s;
}

function formatIdr(amount) {
  return CalculatorKit.formatMinorCurrencyBigInt(amount, {
    digits: 0,
    decimal: ',',
    group: '.',
    symbol: 'Rp',
    space: ' '
  });
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderComparisonSvg(res, t, code) {
  const svg = el('compareSvg');
  if (!svg) return;
  const W = 420;
  const padL = 104;
  const padR = 82;
  const barW = W - padL - padR;
  const maxVal = Math.max(res.baseVolumetricKg, res.baseActualKg, res.baseRoundedKg, 1) * 1.14;
  const scaleX = v => Math.max(4, Math.min(barW, (v / maxVal) * barW));

  const nodes = [];
  const rows = [
    { label: code === 'id' ? 'Volume' : t.bdVol, val: res.baseVolumetricKg, y: 26, fill: res.baseWinner === 'volumetric' ? '#9a5b13' : '#9ca39b' },
    { label: code === 'id' ? 'Aktual' : t.bdActual, val: res.baseActualKg, y: 60, fill: res.baseWinner === 'actual' ? '#2f5746' : '#9ca39b' }
  ];

  const ceilTier = res.baseRoundedKg;
  const markerVal = res.effectiveTolMode === 'strict'
    ? Math.ceil(res.baseWinningRawKg)
    : Math.floor(res.baseWinningRawKg) + 0.3;
  if (markerVal > 0 && markerVal <= maxVal && res.effectiveTolMode !== 'strict') {
    const mx = padL + scaleX(markerVal);
    nodes.push(svgEl('line', {
      x1: mx, y1: 18, x2: mx, y2: 88,
      stroke: '#252f28', 'stroke-width': 1.4, 'stroke-dasharray': '3 3', 'stroke-opacity': 0.5
    }));
    const tolTag = res.effectiveTolMode === 'lt300'
      ? (code === 'id' ? '<0,3' : '<0.3')
      : (code === 'id' ? '≤0,3' : '≤0.3');
    nodes.push(svgEl('text', {
      x: Math.max(padL + 16, Math.min(padL + barW - 18, mx)), y: 103,
      'text-anchor': 'middle', fill: '#5b665e', 'font-size': 12, 'font-weight': 600
    }, tolTag));
  }

  for (const r of rows) {
    nodes.push(svgEl('text', {
      x: padL - 8, y: r.y + 17,
      'text-anchor': 'end', fill: '#5b665e', 'font-size': 15, 'font-weight': 600
    }, r.label));
    nodes.push(svgEl('rect', {
      x: padL, y: r.y, width: barW, height: 22, rx: 6, fill: '#ebe8dd'
    }));
    nodes.push(svgEl('rect', {
      x: padL, y: r.y, width: scaleX(r.val).toFixed(1), height: 22, rx: 6, fill: r.fill
    }));
    nodes.push(svgEl('text', {
      x: padL + barW + 8, y: r.y + 17,
      'text-anchor': 'start', fill: '#252f28', 'font-size': 15, 'font-weight': 700
    }, formatKg(r.val, 2, code) + '\u00a0kg'));
  }

  if (ceilTier > 0 && ceilTier <= maxVal) {
    const cx = padL + scaleX(ceilTier);
    nodes.push(svgEl('line', {
      x1: cx, y1: 18, x2: cx, y2: 88,
      stroke: '#2f5746', 'stroke-width': 1.8, 'stroke-opacity': 0.48
    }));
    nodes.push(svgEl('text', {
      x: Math.min(W - 4, cx + 10), y: 14,
      'text-anchor': 'end', fill: '#2f5746', 'font-size': 12, 'font-weight': 700
    }, ceilTier + '\u00a0kg'));
  }

  svg.replaceChildren(...nodes);
}

function buildTipText(res, t, code) {
  if (res.effectiveTolMode === 'strict') return t.tipStrict;
  const isLt = res.effectiveTolMode === 'lt300';
  const num30 = code === 'id' ? '0,30' : '0.30';
  const tolStr = isLt ? `< ${num30}` : `≤ ${num30}`;
  const bufStr = isLt ? formatKg(res.bufferKg, 3, code) : formatSmartKg(res.bufferKg, code);
  if (res.roundingStatus === 'min') {
    return t.tipMin
      .replace('{min}', String(res.minKg))
      .replace('{next}', String(res.minKg + 1))
      .replace('{buf}', bufStr);
  }
  if (res.roundingStatus === 'exact') {
    return t.tipExact
      .replace('{tol}', tolStr)
      .replace('{buf}', bufStr);
  }
  if (res.roundingStatus === 'rounded_down') {
    return t.tipSaved
      .replace('{tol}', tolStr)
      .replace('{buf}', bufStr);
  }
  if (res.trimCmHint > 0) {
    return t.tipTrim
      .replace('{over}', formatSmartKg(res.overTolKg, code))
      .replace('{cm}', formatTrimCm(res.trimCmHint, code))
      .replace('{next}', String(res.baseRoundedKg - 1));
  }
  if (isLt && res.overTolKg === 0) {
    return t.tipOverAtCliff.replace('{base}', String(res.baseRoundedKg));
  }
  return t.tipOver
    .replace('{over}', formatSmartKg(res.overTolKg, code))
    .replace('{tol}', tolStr)
    .replace('{base}', String(res.baseRoundedKg));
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
    const params = new URLSearchParams({ app: 'id-jne-vol', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

const INPUT_ID_MAP = {
  lengthCm: 'lenCm',
  widthCm: 'widCm',
  heightCm: 'heiCm',
  actualKg: 'actualKg',
  ratePerKg: 'ratePerKg'
};

function clearInvalidMarks() {
  for (const domId of Object.values(INPUT_ID_MAP)) {
    const node = el(domId);
    if (node) node.removeAttribute('aria-invalid');
  }
  const fe = el('fieldError');
  if (fe) { fe.hidden = true; fe.textContent = ''; }
}

function showRetractedState(errorField, t) {
  clearInvalidMarks();
  const domId = INPUT_ID_MAP[errorField];
  if (domId && el(domId)) el(domId).setAttribute('aria-invalid', 'true');
  const fe = el('fieldError');
  if (fe) {
    fe.hidden = false;
    fe.textContent = errorField === 'actualKg'
      ? t.fieldErrorActual
      : errorField === 'ratePerKg'
        ? t.fieldErrorRate
        : t.fieldErrorLen;
  }
  const pill = el('statusPill');
  pill.dataset.winner = 'invalid';
  pill.textContent = t.statusInvalid;
  CalculatorKit.retractDerivedOutputs([
    'billableKg', 'estCostValue', 'bdVol', 'bdActual', 'bdBase', 'bdFinal'
  ]);
  const exactNote = el('exactNote');
  if (exactNote) exactNote.textContent = '';
  const svg = el('compareSvg');
  if (svg) svg.replaceChildren();
  const svgWrap = svg?.closest('.svg-wrap');
  if (svgWrap) svgWrap.hidden = true;
  el('tipBox').textContent = t.tipInvalid;
  el('kayuFloorNote').hidden = true;
  el('surchargeNote').hidden = true;
  el('crateRefNote').hidden = true;
  el('copySummary').disabled = true;
}

function render() {
  const code = currentLang();
  const t = messages[code];

  const strictCheck = evaluateShipmentStrict({
    ...state,
    lengthCm: rawDraft.lengthCm,
    widthCm: rawDraft.widthCm,
    heightCm: rawDraft.heightCm,
    actualKg: rawDraft.actualKg,
    ratePerKg: rawDraft.ratePerKg
  });

  const lawWarn = el('lawWarning');
  if (lawWarn) {
    const notice = strictCheck.reviewNotice || CalculatorKit.checkLawReviewDue(LAW_META);
    lawWarn.hidden = !notice?.due;
  }

  // Update pressed buttons even during retracted draft state
  for (const btn of document.querySelectorAll('[data-courier]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.courier === state.courier));
  }
  for (const btn of document.querySelectorAll('[data-kayu]')) {
    btn.setAttribute('aria-pressed', String((btn.dataset.kayu === 'true') === state.packingKayu));
  }
  for (const btn of document.querySelectorAll('[data-rounding]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.rounding === state.toleranceMode));
  }
  for (const btn of document.querySelectorAll('[data-kayu-method]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.kayuMethod === state.kayuMethod));
  }
  const activeBox = `${state.lengthCm}x${state.widthCm}x${state.heightCm}`;
  for (const btn of document.querySelectorAll('[data-box]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.box === activeBox));
  }

  if (!strictCheck.ok) {
    showRetractedState(strictCheck.errorField, t);
    return;
  }

  clearInvalidMarks();
  const svgWrap = el('compareSvg')?.closest('.svg-wrap');
  if (svgWrap) svgWrap.hidden = false;
  el('copySummary').disabled = false;
  const res = strictCheck.result;
  state = { ...res.config };

  const pill = el('statusPill');
  if (state.packingKayu) {
    pill.dataset.winner = 'kayu';
    const m = res.effectiveKayuMethod;
    if (m === 'double') {
      pill.textContent = t.kayuFactor2x;
    } else if (m === 'crate') {
      pill.textContent = t.kayuFactorCrate.replace('{cm}', String(CRATE_MARGIN_CM)).replace('{kg}', String(CRATE_EXTRA_KG));
    } else if (m === 'jnt30') {
      const extra = Math.max(0, res.finalActualKg - res.baseActualKg);
      pill.textContent = t.kayuFactorJnt30.replace('{extra}', formatKg(extra, 2, code));
    } else {
      const pkLabel = m === 'jnePk1' ? 'PK1' : (m === 'jnePk2' ? 'PK2' : 'PK3');
      pill.textContent = t.kayuFactorPk.replace('{pk}', pkLabel);
    }
  } else {
    pill.dataset.winner = res.baseWinner;
    pill.textContent = res.baseWinner === 'volumetric'
      ? t.statusVol
      : res.baseWinner === 'actual'
        ? t.statusAct
        : t.statusTie;
  }

  el('billableKg').textContent = res.finalRoundedKg + ' ' + t.kgUnit;
  el('exactNote').textContent = state.packingKayu
    ? t.exactCompareKayu.replace('{base}', String(res.baseRoundedKg)).replace('{final}', String(res.finalRoundedKg))
    : t.exactCompare
        .replace('{vol}', formatKg(res.baseVolumetricKg, 2, code))
        .replace('{act}', formatKg(res.baseActualKg, 2, code))
        .replace('{div}', String(res.divisor));

  const chartBaseTag = el('chartBaseTag');
  if (chartBaseTag) chartBaseTag.hidden = !state.packingKayu;

  el('tipBox').textContent = buildTipText(res, t, code);
  el('estCostValue').textContent = state.ratePerKg > 0 ? formatIdr(res.finalCostBigInt) : t.estCostNone;

  const floorNote = el('kayuFloorNote');
  if (res.kayuFloorTriggered) {
    floorNote.hidden = false;
    floorNote.textContent = t.kayuFloorNote
      .replace('{base}', String(res.baseRoundedKg))
      .replace('{final}', String(res.finalRoundedKg));
  } else {
    floorNote.hidden = true;
  }

  const surchNote = el('surchargeNote');
  if (res.handlingSurchargeStatus === 'applied') {
    surchNote.hidden = false;
    surchNote.textContent = t.surchargeApplied.replace('{fee}', formatIdr(res.handlingSurchargeIdr));
  } else if (res.handlingSurchargeStatus === 'verify') {
    surchNote.hidden = false;
    surchNote.textContent = t.surchargeVerify;
  } else {
    surchNote.hidden = true;
  }

  const crateNote = el('crateRefNote');
  if (state.packingKayu && (state.courier === 'jtr' || res.effectiveKayuMethod.startsWith('jnePk'))) {
    crateNote.hidden = false;
    crateNote.textContent = t.crateRefNote
      .replace('{wood}', formatIdr(res.crateRefIdr))
      .replace('{triplek}', formatIdr(res.triplekRefIdr));
  } else {
    crateNote.hidden = true;
  }

  el('bdVol').textContent = formatKg(res.baseVolumetricKg, 2, code) + ' ' + t.kgUnit;
  el('bdActual').textContent = formatKg(res.baseActualKg, 2, code) + ' ' + t.kgUnit;
  el('bdBase').textContent = res.baseRoundedKg + ' ' + t.kgUnit;
  el('bdFinal').textContent = res.finalRoundedKg + ' ' + t.kgUnit;

  for (const [id, val] of [
    ['lenCm', state.lengthCm],
    ['widCm', state.widthCm],
    ['heiCm', state.heightCm],
    ['actualKg', state.actualKg],
    ['ratePerKg', state.ratePerKg]
  ]) {
    const input = el(id);
    if (input && document.activeElement !== input) input.value = String(val);
  }

  renderComparisonSvg(res, t, code);
}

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

const reloadLatestBtn = el('reloadLatest');
if (reloadLatestBtn) {
  reloadLatestBtn.onclick = () => {
    const refreshed = safeStorage.reloadFromExternal();
    state = normalizeConfig(refreshed.state);
    rawDraft = {
      lengthCm: String(state.lengthCm),
      widthCm: String(state.widthCm),
      heightCm: String(state.heightCm),
      actualKg: String(state.actualKg),
      ratePerKg: String(state.ratePerKg)
    };
    storageConflictActive = false;
    el('conflictBar').hidden = true;
    render();
  };
}

function patchState(patch) {
  state = normalizeConfig({ ...state, ...patch });
  for (const key of ['lengthCm', 'widthCm', 'heightCm', 'actualKg', 'ratePerKg']) {
    if (Object.hasOwn(patch, key)) rawDraft[key] = String(state[key]);
  }
  persistState();
  render();
}

for (const btn of document.querySelectorAll('[data-courier]')) {
  btn.onclick = () => patchState({ courier: btn.dataset.courier });
}
for (const btn of document.querySelectorAll('[data-kayu]')) {
  btn.onclick = () => patchState({ packingKayu: btn.dataset.kayu === 'true' });
}
for (const btn of document.querySelectorAll('[data-rounding]')) {
  btn.onclick = () => patchState({ toleranceMode: btn.dataset.rounding });
}
for (const btn of document.querySelectorAll('[data-kayu-method]')) {
  btn.onclick = () => patchState({ kayuMethod: btn.dataset.kayuMethod });
}
for (const btn of document.querySelectorAll('[data-box]')) {
  btn.onclick = () => {
    const [l, w, h] = btn.dataset.box.split('x').map(Number);
    patchState({ lengthCm: l, widthCm: w, heightCm: h });
  };
}

for (const [id, key] of Object.entries(INPUT_ID_MAP).map(([k, d]) => [d, k])) {
  const input = el(id);
  input.oninput = () => {
    rawDraft[key] = input.value;
    const probe = evaluateShipmentStrict({ ...state, ...rawDraft });
    if (probe.ok) {
      state = { ...probe.result.config };
      persistState();
    }
    render();
  };
  input.onblur = () => {
    // Keep invalid input visible if user intentionally left an error, or leave clean valid text
    if (evaluateShipmentStrict({ ...state, ...rawDraft }).ok) {
      rawDraft[key] = String(state[key]);
      input.value = String(state[key]);
    }
  };
}

el('actDown').onclick = () => patchState({ actualKg: Math.max(0.1, +(state.actualKg - 0.5).toFixed(3)) });
el('actUp').onclick = () => patchState({ actualKg: Math.min(1000, +(state.actualKg + 0.5).toFixed(3)) });
el('rateDown').onclick = () => patchState({ ratePerKg: Math.max(0, state.ratePerKg - 5000) });
el('rateUp').onclick = () => patchState({ ratePerKg: Math.min(5000000, state.ratePerKg + 5000) });

async function copyTextWithFallback(text) {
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

el('copySummary').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const probe = evaluateShipmentStrict({ ...state, ...rawDraft });
  if (!probe.ok) return;
  const res = probe.result;
  const courierNames = {
    jne: t.courierJne,
    jnt: t.courierJnt,
    pos: t.courierPos,
    jtr: t.courierJtr,
    cargo: t.courierCargo
  };
  const costPart = state.ratePerKg > 0 ? ` (${formatIdr(res.finalCostBigInt)})` : '';
  const text = t.summaryTemplate
    .replace('{courier}', courierNames[state.courier])
    .replace('{l}', formatTrimCm(state.lengthCm, code))
    .replace('{w}', formatTrimCm(state.widthCm, code))
    .replace('{h}', formatTrimCm(state.heightCm, code))
    .replace('{div}', String(res.divisor))
    .replace('{vol}', formatKg(res.baseVolumetricKg, 2, code))
    .replace('{act}', formatKg(res.baseActualKg, 2, code))
    .replace('{kayu}', state.packingKayu ? 'ON' : 'OFF')
    .replace('{final}', String(res.finalRoundedKg))
    .replace('{costPart}', costPart);
  const ok = await copyTextWithFallback(text);
  showToast(ok ? t.copied : t.copyFallback);
};

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const code = currentLang();
    const t = messages[code];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const ok = await copyTextWithFallback(summary);
    showToast(ok ? t.shareCopied : t.shareFailed);
  };
}

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  rawDraft = {
    lengthCm: String(state.lengthCm),
    widthCm: String(state.widthCm),
    heightCm: String(state.heightCm),
    actualKg: String(state.actualKg),
    ratePerKg: String(state.ratePerKg)
  };
  persistState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  rawDraft = {
    lengthCm: String(state.lengthCm),
    widthCm: String(state.widthCm),
    heightCm: String(state.heightCm),
    actualKg: String(state.actualKg),
    ratePerKg: String(state.ratePerKg)
  };
  persistState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast(messages[currentLang()].unexpectedError, { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast(messages[currentLang()].unexpectedError, { durationMs: 3000 });
});

translate();
