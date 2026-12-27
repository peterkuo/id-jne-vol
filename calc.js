'use strict';

// Indonesian domestic courier volumetric & rounding constants (2025-2026 baseline).
const COURIERS = Object.freeze({
  jne: { id: 'jne', divisor: 6000, defaultTolerance: 0.3, minKg: 1, defaultKayuMode: 'double' },
  jnt: { id: 'jnt', divisor: 6000, defaultTolerance: 0.3, minKg: 1, defaultKayuMode: 'double' },
  pos: { id: 'pos', divisor: 6000, defaultTolerance: 0.3, minKg: 1, defaultKayuMode: 'crate' },
  cargo: { id: 'cargo', divisor: 4000, defaultTolerance: 0.3, minKg: 1, defaultKayuMode: 'double' }
});

const CRATE_MARGIN_CM = 8;
const CRATE_EXTRA_KG = 2.5;

function clamp(n, min, max, fallback) {
  const num = Number(n);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function normalizeConfig(raw = {}) {
  const courier = Object.hasOwn(COURIERS, raw.courier) ? raw.courier : 'jne';
  const tolNum = Number(raw.tolerance);
  const tolerance = tolNum === 0 ? 0 : 0.3;
  const kayuMethod = ['auto', 'double', 'crate'].includes(raw.kayuMethod) ? raw.kayuMethod : 'auto';
  return {
    schemaVersion: 1,
    courier,
    lengthCm: Math.round(clamp(raw.lengthCm, 1, 500, 35) * 10) / 10,
    widthCm: Math.round(clamp(raw.widthCm, 1, 500, 25) * 10) / 10,
    heightCm: Math.round(clamp(raw.heightCm, 1, 500, 20) * 10) / 10,
    actualKg: Math.round(clamp(raw.actualKg, 0.1, 1000, 1.5) * 100) / 100,
    ratePerKg: Math.round(clamp(raw.ratePerKg, 0, 5000000, 10000)),
    packingKayu: Boolean(raw.packingKayu),
    tolerance,
    kayuMethod
  };
}

/**
 * Round raw weight in kg using integer-gram arithmetic to prevent IEEE-754
 * boundary errors (e.g. 1.30 kg from 30*20*13/6000 staying 1 kg under 0.30 kg tolerance).
 */
function roundCourierWeight(rawKg, tolerance = 0.3, minKg = 1) {
  const safeKg = Number.isFinite(rawKg) && rawKg > 0 ? rawKg : 0;
  const grams = Math.round(safeKg * 1000);
  if (grams <= 0) return minKg;
  const wholeKg = Math.floor(grams / 1000);
  const remGrams = grams % 1000;
  const tolGrams = Math.round(clamp(tolerance, 0, 0.99, 0.3) * 1000);

  let rounded;
  if (wholeKg < minKg) {
    rounded = minKg;
  } else if (remGrams === 0) {
    rounded = wholeKg;
  } else if (remGrams <= tolGrams) {
    rounded = wholeKg;
  } else {
    rounded = wholeKg + 1;
  }
  return Math.max(minKg, rounded);
}

function computeVolumetricKg(lengthCm, widthCm, heightCm, divisor = 6000) {
  return (lengthCm * widthCm * heightCm) / divisor;
}

function evaluateShipment(rawConfig = {}) {
  const config = normalizeConfig(rawConfig);
  const spec = COURIERS[config.courier];
  const divisor = spec.divisor;
  const minKg = spec.minKg;
  const tolerance = config.tolerance;

  const baseVolumetricKg = computeVolumetricKg(config.lengthCm, config.widthCm, config.heightCm, divisor);
  const baseActualKg = config.actualKg;
  const baseWinningRawKg = Math.max(baseVolumetricKg, baseActualKg);
  const baseWinner = Math.abs(baseVolumetricKg - baseActualKg) < 0.005
    ? 'tie'
    : baseVolumetricKg > baseActualKg
      ? 'volumetric'
      : 'actual';
  const baseRoundedKg = roundCourierWeight(baseWinningRawKg, tolerance, minKg);

  const effectiveKayuMethod = config.kayuMethod === 'auto' ? spec.defaultKayuMode : config.kayuMethod;
  let finalVolumetricKg = baseVolumetricKg;
  let finalActualKg = baseActualKg;
  let finalWinningRawKg = baseWinningRawKg;
  let finalRoundedKg = baseRoundedKg;

  if (config.packingKayu) {
    if (effectiveKayuMethod === 'double') {
      finalRoundedKg = baseRoundedKg * 2;
      finalWinningRawKg = baseWinningRawKg * 2;
    } else {
      finalVolumetricKg = computeVolumetricKg(
        config.lengthCm + CRATE_MARGIN_CM,
        config.widthCm + CRATE_MARGIN_CM,
        config.heightCm + CRATE_MARGIN_CM,
        divisor
      );
      finalActualKg = baseActualKg + CRATE_EXTRA_KG;
      finalWinningRawKg = Math.max(finalVolumetricKg, finalActualKg);
      finalRoundedKg = roundCourierWeight(finalWinningRawKg, tolerance, minKg);
    }
  }

  const finalWinner = config.packingKayu && effectiveKayuMethod === 'double'
    ? baseWinner
    : Math.abs(finalVolumetricKg - finalActualKg) < 0.005
      ? 'tie'
      : finalVolumetricKg > finalActualKg
        ? 'volumetric'
        : 'actual';

  // Tolerance buffer analysis on base winning raw weight
  const grams = Math.round(baseWinningRawKg * 1000);
  const wholeKg = Math.floor(grams / 1000);
  const remGrams = grams % 1000;
  const tolGrams = Math.round(tolerance * 1000);

  let roundingStatus = 'exact';
  let bufferKg = tolerance;
  let overTolKg = 0;

  if (wholeKg < minKg) {
    roundingStatus = 'min';
    bufferKg = Math.max(0, (minKg * 1000 + tolGrams - grams) / 1000);
  } else if (remGrams === 0) {
    roundingStatus = 'exact';
    bufferKg = tolerance;
  } else if (remGrams <= tolGrams) {
    roundingStatus = 'rounded_down';
    bufferKg = (tolGrams - remGrams) / 1000;
  } else {
    roundingStatus = 'rounded_up';
    overTolKg = (remGrams - tolGrams) / 1000;
    bufferKg = (1000 + tolGrams - remGrams) / 1000;
  }

  // Estimate max cm trim needed on largest side to drop 1 kg when volumetric wins & rounded up
  let trimCmHint = 0;
  if (roundingStatus === 'rounded_up' && baseWinner === 'volumetric' && wholeKg >= minKg) {
    const targetVolKg = wholeKg + tolerance;
    const targetVolume = targetVolKg * divisor;
    const maxDim = Math.max(config.lengthCm, config.widthCm, config.heightCm);
    const otherArea = (config.lengthCm * config.widthCm * config.heightCm) / maxDim;
    if (otherArea > 0) {
      const targetMaxDim = targetVolume / otherArea;
      const diff = maxDim - targetMaxDim;
      if (diff > 0 && diff <= 10 && maxDim - Math.ceil(diff) >= 1) {
        trimCmHint = Math.ceil(diff * 10) / 10;
      }
    }
  }

  const baseCost = baseRoundedKg * config.ratePerKg;
  const finalCost = finalRoundedKg * config.ratePerKg;
  const kayuExtraKg = finalRoundedKg - baseRoundedKg;
  const kayuExtraCost = finalCost - baseCost;

  return {
    config,
    divisor,
    minKg,
    effectiveKayuMethod,
    baseVolumetricKg,
    baseActualKg,
    baseWinningRawKg,
    baseWinner,
    baseRoundedKg,
    finalVolumetricKg,
    finalActualKg,
    finalWinningRawKg,
    finalWinner,
    finalRoundedKg,
    kayuExtraKg,
    baseCost,
    finalCost,
    kayuExtraCost,
    roundingStatus,
    bufferKg,
    overTolKg,
    trimCmHint
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    COURIERS,
    CRATE_MARGIN_CM,
    CRATE_EXTRA_KG,
    normalizeConfig,
    roundCourierWeight,
    computeVolumetricKg,
    evaluateShipment
  };
}
