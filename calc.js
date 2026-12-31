'use strict';

// Thin deterministic adapter wrapping calculator-kit v1.1 (pure L1 descriptor.json).
// Single source of truth: all volumetric, rounding, packing-kayu, cost, crate-reference,
// and JTR surcharge rules execute inside CalculatorKit.createCalculatorEngine.
const _ck = (typeof module !== 'undefined' && typeof require === 'function')
  ? require('./calc-kit.js')
  : globalThis.CalculatorKit;
const _desc = (typeof module !== 'undefined' && typeof require === 'function')
  ? require('./calc-descriptor.js')
  : globalThis.CalculatorDescriptor;

const _engine = _ck.createCalculatorEngine(_desc);
const _params = _desc.params[_desc.ruleSets[0].paramsRef];

const LAW_META = Object.freeze({
  region: 'ID',
  jurisdiction: 'ID-National',
  taxYear: 2026,
  effectiveFrom: '2025-01-01',
  effectiveTo: '2026-12-31',
  reviewDue: '2026-12-31',
  authority: 'JNE Express / J&T Express / Pos Indonesia',
  officialUrl: 'https://jne.co.id/jtr-en',
  checkedAt: '2026-12-31',
  timeZone: 'Asia/Jakarta'
});

const COURIERS = Object.freeze({
  jne: { id: 'jne', divisor: 6000, defaultTolerance: 0.3, defaultToleranceMode: 'lte300', minKg: 1, defaultKayuMode: 'double', isOfficialDivisor: false },
  jnt: { id: 'jnt', divisor: 6000, defaultTolerance: 0.3, defaultToleranceMode: 'lte300', minKg: 1, defaultKayuMode: 'jnt30', isOfficialDivisor: true },
  pos: { id: 'pos', divisor: 6000, defaultTolerance: 0.3, defaultToleranceMode: 'lte300', minKg: 1, defaultKayuMode: 'crate', isOfficialDivisor: true },
  jtr: { id: 'jtr', divisor: 5000, defaultTolerance: 0.3, defaultToleranceMode: 'lt300', minKg: 10, defaultKayuMode: 'jnePk1', isOfficialDivisor: true },
  cargo: { id: 'cargo', divisor: 4000, defaultTolerance: 0.3, defaultToleranceMode: 'lte300', minKg: 1, defaultKayuMode: 'double', isOfficialDivisor: false }
});

const VALID_TOLERANCE_MODES = ['auto', 'lte300', 'lt300', 'strict'];
const VALID_KAYU_METHODS = ['auto', 'double', 'crate', 'jnt30', 'jnePk1', 'jnePk2', 'jnePk3'];
const CRATE_MARGIN_CM = 8;
const CRATE_EXTRA_KG = 2.5;

const DEFAULT_CONFIG = Object.freeze({
  schemaVersion: 2,
  courier: 'jne',
  lengthCm: 35,
  widthCm: 25,
  heightCm: 20,
  actualKg: 1.5,
  ratePerKg: 10000,
  packingKayu: false,
  toleranceMode: 'auto',
  tolerance: 0.3,
  kayuMethod: 'auto'
});

function _clamp(n, min, max, fallback) {
  const num = Number(n);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function _resolveToleranceMode(raw) {
  if (raw && VALID_TOLERANCE_MODES.includes(raw.toleranceMode)) {
    return raw.toleranceMode;
  }
  if (raw && Object.hasOwn(raw, 'tolerance')) {
    const t = Number(raw.tolerance);
    if (t === 0) return 'strict';
    if (Number.isFinite(t) && t > 0) return 'lte300';
  }
  return 'auto';
}

function normalizeConfig(raw = {}) {
  const input = raw && typeof raw === 'object' ? raw : {};
  const courier = Object.hasOwn(COURIERS, input.courier) ? input.courier : 'jne';
  const toleranceMode = _resolveToleranceMode(input);
  const tolerance = toleranceMode === 'strict' ? 0 : 0.3;
  const kayuMethod = VALID_KAYU_METHODS.includes(input.kayuMethod) ? input.kayuMethod : 'auto';
  return {
    schemaVersion: 2,
    courier,
    lengthCm: Math.round(_clamp(input.lengthCm, 1, 500, 35) * 10) / 10,
    widthCm: Math.round(_clamp(input.widthCm, 1, 500, 25) * 10) / 10,
    heightCm: Math.round(_clamp(input.heightCm, 1, 500, 20) * 10) / 10,
    actualKg: Math.round(_clamp(input.actualKg, 0.1, 1000, 1.5) * 1000) / 1000,
    ratePerKg: Math.round(_clamp(input.ratePerKg, 0, 5000000, 10000)),
    packingKayu: Boolean(input.packingKayu),
    toleranceMode,
    tolerance,
    kayuMethod
  };
}

function isValidV2State(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
  if (obj.schemaVersion !== 2) return false;
  if (!Object.hasOwn(COURIERS, obj.courier)) return false;
  if (!VALID_TOLERANCE_MODES.includes(obj.toleranceMode)) return false;
  if (!VALID_KAYU_METHODS.includes(obj.kayuMethod)) return false;
  if (typeof obj.packingKayu !== 'boolean') return false;
  const checks = [
    [obj.lengthCm, 1, 500],
    [obj.widthCm, 1, 500],
    [obj.heightCm, 1, 500],
    [obj.actualKg, 0.1, 1000],
    [obj.ratePerKg, 0, 5000000]
  ];
  for (const [val, min, max] of checks) {
    if (typeof val !== 'number' || !Number.isFinite(val) || val < min || val > max) return false;
  }
  return true;
}

function migrateLegacyV1ToV2(v1) {
  if (!v1 || typeof v1 !== 'object' || Array.isArray(v1)) {
    throw new Error('Invalid legacy v1 state');
  }
  const normalized = normalizeConfig(v1);
  return {
    schemaVersion: 2,
    courier: normalized.courier,
    lengthCm: normalized.lengthCm,
    widthCm: normalized.widthCm,
    heightCm: normalized.heightCm,
    actualKg: normalized.actualKg,
    ratePerKg: normalized.ratePerKg,
    packingKayu: normalized.packingKayu,
    toleranceMode: normalized.toleranceMode,
    kayuMethod: normalized.kayuMethod
  };
}

function projectV2ToV1(v2) {
  if (!isValidV2State(v2)) return { lossless: false };
  if (
    v2.courier === 'jtr' ||
    v2.toleranceMode === 'lt300' ||
    ['jnt30', 'jnePk1', 'jnePk2', 'jnePk3'].includes(v2.kayuMethod)
  ) {
    return { lossless: false };
  }
  return {
    lossless: true,
    v1State: {
      schemaVersion: 1,
      courier: v2.courier,
      lengthCm: v2.lengthCm,
      widthCm: v2.widthCm,
      heightCm: v2.heightCm,
      actualKg: v2.actualKg,
      ratePerKg: v2.ratePerKg,
      packingKayu: v2.packingKayu,
      tolerance: v2.toleranceMode === 'strict' ? 0 : 0.3,
      kayuMethod: v2.kayuMethod
    }
  };
}

function _toEngineInput(cfg) {
  return {
    courier: String(cfg.courier),
    lengthCm: String(cfg.lengthCm),
    widthCm: String(cfg.widthCm),
    heightCm: String(cfg.heightCm),
    actualKg: String(cfg.actualKg),
    ratePerKg: String(cfg.ratePerKg),
    packingKayu: Boolean(cfg.packingKayu),
    toleranceMode: String(cfg.toleranceMode),
    kayuMethod: String(cfg.kayuMethod)
  };
}

/**
 * Exact integer-gram rounding using CalculatorKit BigInt arithmetic.
 * Accepts legacy numeric tolerance (0 or 0.3) or explicit mode ('lte300' | 'lt300' | 'strict').
 */
function roundCourierWeight(rawKg, tolerance = 0.3, minKg = 1) {
  const safeKg = Number.isFinite(rawKg) && rawKg > 0 ? rawKg : 0;
  const minVal = Math.max(1, Math.trunc(Number(minKg) || 1));
  if (safeKg <= 0) return minVal;
  const grams = _ck.roundMajorNumberToMinorBigInt(safeKg, 3, 'HALF_UP');
  const wholeKg = grams / 1000n;
  const remGrams = grams % 1000n;

  let rounded;
  if (wholeKg < BigInt(minVal)) {
    rounded = BigInt(minVal);
  } else if (remGrams === 0n) {
    rounded = wholeKg;
  } else if (tolerance === 'lt300') {
    rounded = remGrams >= 300n ? wholeKg + 1n : wholeKg;
  } else if (tolerance === 'strict' || Number(tolerance) === 0) {
    rounded = wholeKg + 1n;
  } else {
    const tolNum = tolerance === 'lte300' ? 0.3 : _clamp(tolerance, 0, 0.99, 0.3);
    const tolGrams = _ck.roundMajorNumberToMinorBigInt(tolNum, 3, 'HALF_UP');
    rounded = remGrams <= tolGrams ? wholeKg : wholeKg + 1n;
  }
  return Number(rounded < BigInt(minVal) ? BigInt(minVal) : rounded);
}

function computeVolumetricKg(lengthCm, widthCm, heightCm, divisor = 6000) {
  const lenT = _ck.roundMajorNumberToMinorBigInt(Number(lengthCm), 1, 'HALF_UP');
  const widT = _ck.roundMajorNumberToMinorBigInt(Number(widthCm), 1, 'HALF_UP');
  const heiT = _ck.roundMajorNumberToMinorBigInt(Number(heightCm), 1, 'HALF_UP');
  const div = BigInt(Math.round(Number(divisor)));
  const grams = _ck.divRoundBigInt(lenT * widT * heiT, div, 'HALF_UP');
  return Number(grams) / 1000;
}

function _computeTrimCmHint(config, out) {
  const roundingStatus = out.roundingStatus;
  const baseWinner = out.baseWinner;
  const baseWholeKg = Number(out.baseWholeKg);
  const minKg = Number(out.minKg);
  const tolMode = out.effectiveTolMode;
  const divisor = Number(out.divisor);
  const currentFinalKg = Number(out.finalRoundedKg);

  if (roundingStatus !== 'rounded_up' || baseWinner !== 'volumetric' || tolMode === 'strict' || baseWholeKg < minKg) {
    return 0;
  }

  const targetVolKg = tolMode === 'lt300' ? baseWholeKg + 0.299 : baseWholeKg + 0.3;
  if (config.actualKg > targetVolKg) return 0;

  const targetVolume = targetVolKg * divisor;
  const maxDim = Math.max(config.lengthCm, config.widthCm, config.heightCm);
  const otherArea = (config.lengthCm * config.widthCm * config.heightCm) / maxDim;
  if (otherArea <= 0) return 0;

  const targetMaxDim = targetVolume / otherArea;
  const diff = maxDim - targetMaxDim;
  if (diff <= 0 || diff > 10) return 0;

  let trimCm = Math.ceil(diff * 10) / 10;
  if (maxDim - trimCm < 1) return 0;

  // Full re-evaluation guard (ID-JNE-VOL-P1-001): verify trimmed box actually lowers
  // finalRoundedKg considering actualKg, minKg, and active packingKayu mode.
  const axis = config.lengthCm === maxDim ? 'lengthCm' : (config.widthCm === maxDim ? 'widthCm' : 'heightCm');
  const candidate = { ...config, [axis]: Math.round((maxDim - trimCm) * 10) / 10 };
  const check = _engine.evaluate(_toEngineInput(candidate));
  if (!check.actionsAllowed || Number(check.snapshot.outputs.finalRoundedKg) >= currentFinalKg) {
    // Try one extra 0.1 cm step only if still within 10 cm and >= 1 cm
    const nextTrim = Math.round((trimCm + 0.1) * 10) / 10;
    if (nextTrim <= 10 && maxDim - nextTrim >= 1) {
      const candidate2 = { ...config, [axis]: Math.round((maxDim - nextTrim) * 10) / 10 };
      const check2 = _engine.evaluate(_toEngineInput(candidate2));
      if (check2.actionsAllowed && Number(check2.snapshot.outputs.finalRoundedKg) < currentFinalKg) {
        return nextTrim;
      }
    }
    return 0;
  }
  return trimCm;
}

function evaluateShipmentStrict(rawInputs = {}) {
  const res = _engine.evaluate({
    courier: String(rawInputs.courier ?? 'jne'),
    lengthCm: String(rawInputs.lengthCm ?? ''),
    widthCm: String(rawInputs.widthCm ?? ''),
    heightCm: String(rawInputs.heightCm ?? ''),
    actualKg: String(rawInputs.actualKg ?? ''),
    ratePerKg: String(rawInputs.ratePerKg ?? ''),
    packingKayu: Boolean(rawInputs.packingKayu),
    toleranceMode: String(rawInputs.toleranceMode ?? 'auto'),
    kayuMethod: String(rawInputs.kayuMethod ?? 'auto')
  });
  if (!res.actionsAllowed) {
    return {
      ok: false,
      status: res.status,
      errorField: res.errorField,
      reason: res.reason,
      reviewNotice: res.reviewNotice
    };
  }
  return {
    ok: true,
    reviewNotice: res.reviewNotice,
    result: _formatEngineResult(normalizeConfig(rawInputs), res.snapshot.outputs)
  };
}

function _formatEngineResult(config, out) {
  const baseWinG = Number(out.baseWinningG);
  const wholeKg = Number(out.baseWholeKg);
  const remGrams = baseWinG - wholeKg * 1000;
  const minKg = Number(out.minKg);
  const effectiveTolMode = out.effectiveTolMode;
  const tolGrams = effectiveTolMode === 'strict' ? 0 : 300;
  const roundingStatus = out.roundingStatus;

  let bufferKg = effectiveTolMode === 'strict' ? 0 : 0.3;
  let overTolKg = 0;

  if (roundingStatus === 'min') {
    const capG = effectiveTolMode === 'lt300' ? minKg * 1000 + 299 : minKg * 1000 + tolGrams;
    bufferKg = Math.max(0, (capG - baseWinG) / 1000);
  } else if (roundingStatus === 'exact') {
    bufferKg = effectiveTolMode === 'strict' ? 0 : (effectiveTolMode === 'lt300' ? 0.299 : 0.3);
  } else if (roundingStatus === 'rounded_down') {
    const capG = effectiveTolMode === 'lt300' ? 299 : tolGrams;
    bufferKg = Math.max(0, (capG - remGrams) / 1000);
  } else {
    overTolKg = Math.max(0, (remGrams - tolGrams) / 1000);
    const nextCapG = effectiveTolMode === 'lt300' ? 1299 : 1000 + tolGrams;
    bufferKg = Math.max(0, (nextCapG - remGrams) / 1000);
  }

  const trimCmHint = _computeTrimCmHint(config, out);

  return {
    config: { ...config, tolerance: effectiveTolMode === 'strict' ? 0 : 0.3 },
    divisor: Number(out.divisor),
    minKg,
    effectiveTolMode,
    effectiveKayuMethod: out.effectiveKayuMethod,
    baseVolumetricKg: Number(out.baseVolumetricG) / 1000,
    baseActualKg: Number(out.baseActualG) / 1000,
    baseWinningRawKg: Number(out.baseWinningG) / 1000,
    baseWinner: out.baseWinner,
    baseRoundedKg: Number(out.baseRoundedKg),
    finalVolumetricKg: Number(out.finalVolumetricG) / 1000,
    finalActualKg: Number(out.finalActualG) / 1000,
    finalWinningRawKg: Number(out.finalWinningG) / 1000,
    finalWinner: out.finalWinner,
    finalRoundedKg: Number(out.finalRoundedKg),
    kayuExtraKg: Number(out.kayuExtraKg),
    kayuFloorTriggered: Boolean(out.kayuFloorTriggered),
    baseCost: Number(out.baseCostIdr),
    baseCostBigInt: out.baseCostIdr,
    finalCost: Number(out.finalCostIdr),
    finalCostBigInt: out.finalCostIdr,
    kayuExtraCost: Number(out.kayuExtraCostIdr),
    kayuExtraCostBigInt: out.kayuExtraCostIdr,
    crateRefIdr: BigInt(out.crateRefIdr),
    triplekRefIdr: BigInt(out.triplekRefIdr),
    handlingSurchargeIdr: BigInt(out.handlingSurchargeIdr),
    handlingSurchargeStatus: out.handlingSurchargeStatus,
    roundingStatus,
    bufferKg,
    overTolKg,
    trimCmHint
  };
}

function evaluateShipment(rawConfig = {}) {
  const config = normalizeConfig(rawConfig);
  const res = _engine.evaluate(_toEngineInput(config));
  if (!res.actionsAllowed) {
    throw new Error(`CalculatorKit evaluation failed (${res.errorField}): ${res.reason}`);
  }
  return _formatEngineResult(config, res.snapshot.outputs);
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    COURIERS,
    CRATE_MARGIN_CM,
    CRATE_EXTRA_KG,
    DEFAULT_CONFIG,
    normalizeConfig,
    isValidV2State,
    migrateLegacyV1ToV2,
    projectV2ToV1,
    roundCourierWeight,
    computeVolumetricKg,
    evaluateShipment,
    evaluateShipmentStrict,
    _descriptor: _desc,
    _params
  };
}
