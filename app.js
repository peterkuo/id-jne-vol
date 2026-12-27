'use strict';

const el = id => document.getElementById(id);
const storageKey = 'id-jne-vol.language';
const stateKey = 'id-jne-vol.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  courier: 'jne',
  lengthCm: 35,
  widthCm: 25,
  heightCm: 20,
  actualKg: 1.5,
  ratePerKg: 10000,
  packingKayu: false,
  tolerance: 0.3,
  kayuMethod: 'auto'
});

let state = loadState();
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

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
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

function formatKg(val, decimals = 2) {
  return Number(val).toFixed(decimals);
}

function formatIdr(amount) {
  return 'Rp ' + Math.round(amount).toLocaleString('id-ID');
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderComparisonSvg(res, t) {
  const svg = el('compareSvg');
  if (!svg) return;
  const W = 600;
  const padL = 94;
  const padR = 76;
  const barW = W - padL - padR;
  const maxVal = Math.max(res.baseVolumetricKg, res.baseActualKg, res.baseRoundedKg, 1) * 1.12;
  const scaleX = v => Math.max(4, Math.min(barW, (v / maxVal) * barW));

  const nodes = [];
  const rows = [
    { label: t.bdVol, val: res.baseVolumetricKg, y: 16, fill: res.baseWinner === 'volumetric' ? '#9a5b13' : '#9ca39b' },
    { label: t.bdActual, val: res.baseActualKg, y: 48, fill: res.baseWinner === 'actual' ? '#2f5746' : '#9ca39b' }
  ];

  // Threshold marker for base rounded tier (e.g. floor + tolerance)
  const ceilTier = res.baseRoundedKg;
  const markerVal = res.config.tolerance > 0 ? Math.floor(res.baseWinningRawKg) + res.config.tolerance : Math.ceil(res.baseWinningRawKg);
  if (markerVal > 0 && markerVal <= maxVal) {
    const mx = padL + scaleX(markerVal);
    nodes.push(svgEl('line', {
      x1: mx, y1: 8, x2: mx, y2: 74,
      stroke: '#252f28', 'stroke-width': 1.2, 'stroke-dasharray': '3 3', 'stroke-opacity': 0.45
    }));
  }

  for (const r of rows) {
    nodes.push(svgEl('text', {
      x: padL - 8, y: r.y + 15,
      'text-anchor': 'end', fill: '#5b665e', 'font-size': 12, 'font-weight': 600
    }, r.label));
    nodes.push(svgEl('rect', {
      x: padL, y: r.y, width: barW, height: 20, rx: 6, fill: '#ebe8dd'
    }));
    nodes.push(svgEl('rect', {
      x: padL, y: r.y, width: scaleX(r.val).toFixed(1), height: 20, rx: 6, fill: r.fill
    }));
    nodes.push(svgEl('text', {
      x: padL + barW + 8, y: r.y + 15,
      'text-anchor': 'start', fill: '#252f28', 'font-size': 12, 'font-weight': 700
    }, formatKg(r.val, 2) + ' kg'));
  }

  if (ceilTier > 0 && ceilTier <= maxVal) {
    const cx = padL + scaleX(ceilTier);
    nodes.push(svgEl('line', {
      x1: cx, y1: 8, x2: cx, y2: 74,
      stroke: '#2f5746', 'stroke-width': 1.5, 'stroke-opacity': 0.35
    }));
  }

  svg.replaceChildren(...nodes);
}

function buildTipText(res, t) {
  if (res.config.tolerance === 0) return t.tipStrict;
  const tolStr = formatKg(res.config.tolerance, 2);
  if (res.roundingStatus === 'min') {
    return t.tipMin.replace('{buf}', formatKg(res.bufferKg, 2));
  }
  if (res.roundingStatus === 'exact') {
    return t.tipExact.replace('{buf}', formatKg(res.bufferKg, 2));
  }
  if (res.roundingStatus === 'rounded_down') {
    return t.tipSaved
      .replace('{tol}', tolStr)
      .replace('{buf}', formatKg(res.bufferKg, 2));
  }
  if (res.trimCmHint > 0) {
    return t.tipTrim
      .replace('{over}', formatKg(res.overTolKg, 2))
      .replace('{tol}', tolStr)
      .replace('{cm}', String(res.trimCmHint));
  }
  return t.tipOver
    .replace('{over}', formatKg(res.overTolKg, 2))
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

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = evaluateShipment(state);
  state = res.config;

  const pill = el('statusPill');
  if (state.packingKayu) {
    pill.dataset.winner = 'kayu';
    pill.textContent = res.effectiveKayuMethod === 'double'
      ? t.kayuFactor2x
      : t.kayuFactorCrate.replace('{cm}', String(CRATE_MARGIN_CM)).replace('{kg}', String(CRATE_EXTRA_KG));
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
        .replace('{vol}', formatKg(res.baseVolumetricKg, 2))
        .replace('{act}', formatKg(res.baseActualKg, 2))
        .replace('{div}', String(res.divisor));

  el('tipBox').textContent = buildTipText(res, t);
  el('estCostValue').textContent = state.ratePerKg > 0 ? formatIdr(res.finalCost) : t.estCostNone;

  el('bdVol').textContent = formatKg(res.baseVolumetricKg, 2) + ' ' + t.kgUnit;
  el('bdActual').textContent = formatKg(res.baseActualKg, 2) + ' ' + t.kgUnit;
  el('bdBase').textContent = res.baseRoundedKg + ' ' + t.kgUnit;
  el('bdFinal').textContent = res.finalRoundedKg + ' ' + t.kgUnit;

  for (const btn of document.querySelectorAll('[data-courier]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.courier === state.courier));
  }
  for (const btn of document.querySelectorAll('[data-kayu]')) {
    btn.setAttribute('aria-pressed', String((btn.dataset.kayu === 'true') === state.packingKayu));
  }
  for (const btn of document.querySelectorAll('[data-rounding]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.rounding) === state.tolerance));
  }
  for (const btn of document.querySelectorAll('[data-kayu-method]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.kayuMethod === state.kayuMethod));
  }
  const activeBox = `${state.lengthCm}x${state.widthCm}x${state.heightCm}`;
  for (const btn of document.querySelectorAll('[data-box]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.box === activeBox));
  }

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

  renderComparisonSvg(res, t);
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

function patchState(patch) {
  state = normalizeConfig({ ...state, ...patch });
  saveState();
  render();
}

for (const btn of document.querySelectorAll('[data-courier]')) {
  btn.onclick = () => patchState({ courier: btn.dataset.courier });
}
for (const btn of document.querySelectorAll('[data-kayu]')) {
  btn.onclick = () => patchState({ packingKayu: btn.dataset.kayu === 'true' });
}
for (const btn of document.querySelectorAll('[data-rounding]')) {
  btn.onclick = () => patchState({ tolerance: Number(btn.dataset.rounding) });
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

for (const [id, key, min] of [
  ['lenCm', 'lengthCm', 1],
  ['widCm', 'widthCm', 1],
  ['heiCm', 'heightCm', 1],
  ['actualKg', 'actualKg', 0.1],
  ['ratePerKg', 'ratePerKg', 0]
]) {
  const input = el(id);
  input.oninput = () => {
    const v = Number(input.value);
    if (Number.isFinite(v) && v >= min) patchState({ [key]: v });
  };
  input.onblur = () => { input.value = String(state[key]); };
}

el('actDown').onclick = () => patchState({ actualKg: Math.max(0.1, +(state.actualKg - 0.5).toFixed(2)) });
el('actUp').onclick = () => patchState({ actualKg: Math.min(1000, +(state.actualKg + 0.5).toFixed(2)) });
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
  const res = evaluateShipment(state);
  const courierNames = {
    jne: t.courierJne,
    jnt: t.courierJnt,
    pos: t.courierPos,
    cargo: t.courierCargo
  };
  const costPart = state.ratePerKg > 0 ? ` (${formatIdr(res.finalCost)})` : '';
  const text = t.summaryTemplate
    .replace('{courier}', courierNames[state.courier])
    .replace('{l}', String(state.lengthCm))
    .replace('{w}', String(state.widthCm))
    .replace('{h}', String(state.heightCm))
    .replace('{div}', String(res.divisor))
    .replace('{vol}', formatKg(res.baseVolumetricKg, 2))
    .replace('{act}', formatKg(res.baseActualKg, 2))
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
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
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
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
