// CNC Quoting calculation logic + constants + localStorage persistence

export const MATERIALS = {
  aluminum: {
    key: "aluminum",
    label: "Alüminyum 6061",
    shortLabel: "Alüminyum",
    density: 2.7, // g/cm3
    machinability: 1.0,
    defaultPricePerKg: 180,
  },
  steel: {
    key: "steel",
    label: "İmalat Çeliği 1050",
    shortLabel: "İmalat Çeliği",
    density: 7.85,
    machinability: 2.2,
    defaultPricePerKg: 60,
  },
  stainless: {
    key: "stainless",
    label: "Paslanmaz Çelik 304",
    shortLabel: "Paslanmaz",
    density: 8.0,
    machinability: 3.5,
    defaultPricePerKg: 220,
  },
  brass: {
    key: "brass",
    label: "Pirinç MS58",
    shortLabel: "Pirinç",
    density: 8.5,
    machinability: 0.8,
    defaultPricePerKg: 450,
  },
  kestamid: {
    key: "kestamid",
    label: "Kestamid (Plastik)",
    shortLabel: "Kestamid",
    density: 1.15,
    machinability: 0.6,
    defaultPricePerKg: 320,
  },
};

export const MATERIAL_KEYS = Object.keys(MATERIALS);

export const COMPLEXITY = {
  simple: { key: "simple", label: "Basit", multiplier: 1.0 },
  moderate: { key: "moderate", label: "Orta", multiplier: 1.5 },
  complex: { key: "complex", label: "Karmaşık", multiplier: 2.5 },
};

export const DEFAULT_SETTINGS = {
  prices: Object.fromEntries(
    MATERIAL_KEYS.map((k) => [k, MATERIALS[k].defaultPricePerKg]),
  ),
  machineHourlyRate: 650, // ₺ / hour
  baseSpeed: 1.0, // adjustment factor
  profitMarginPct: 25, // % kar marjı
  scrapPct: 10, // % hurda/fire payı
  currency: "₺",
};

const STORAGE_KEY = "cnc_dashboard_settings_v1";

export function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      prices: { ...DEFAULT_SETTINGS.prices, ...(parsed.prices || {}) },
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

// Core calculations -------------------------------------------------
// Dimensions in mm, result weight kg, time minutes, cost currency units.
export function calculateQuote({
  length,
  width,
  height,
  materialKey,
  complexityKey,
  settings,
}) {
  const L = Number(length) || 0;
  const W = Number(width) || 0;
  const H = Number(height) || 0;
  const material = MATERIALS[materialKey] || MATERIALS.aluminum;
  const complexity = COMPLEXITY[complexityKey] || COMPLEXITY.simple;

  const volumeMm3 = L * W * H; // mm3
  const volumeCm3 = volumeMm3 / 1000; // cm3
  // Weight formula: (L * W * H * density) / 1,000,000 (density in g/cm3 -> result kg)
  const weightKg = (L * W * H * material.density) / 1_000_000;

  const pricePerKg = settings.prices[materialKey] ?? material.defaultPricePerKg;
  const rawMaterialCost = weightKg * pricePerKg;
  const scrapPct = Number(settings.scrapPct) || 0;
  const scrapCost = rawMaterialCost * (scrapPct / 100);
  const materialCost = rawMaterialCost + scrapCost;

  const baseSpeed = Number(settings.baseSpeed) || 1;
  // Machining time (min) = (Volume / 1000) * MaterialMultiplier * ComplexityMultiplier * (1 / BaseSpeed)
  const machiningTimeMin =
    volumeCm3 * material.machinability * complexity.multiplier * (1 / baseSpeed);

  const machiningCost = (machiningTimeMin / 60) * (Number(settings.machineHourlyRate) || 0);
  const totalCost = materialCost + machiningCost;

  const profitMarginPct = Number(settings.profitMarginPct) || 0;
  const profitAmount = totalCost * (profitMarginPct / 100);
  const salePrice = totalCost + profitAmount;
  const totalQuote = salePrice; // public quote = sale price

  return {
    volumeCm3,
    weightKg,
    pricePerKg,
    rawMaterialCost,
    scrapCost,
    scrapPct,
    materialCost,
    machiningTimeMin,
    machiningCost,
    totalCost,
    profitMarginPct,
    profitAmount,
    salePrice,
    totalQuote,
    material,
    complexity,
  };
}

export function formatNumber(value, digits = 2) {
  if (!Number.isFinite(value)) return "0";
  return value.toLocaleString("tr-TR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function formatCurrency(value, currency = "₺") {
  return `${formatNumber(value, 2)} ${currency}`;
}
