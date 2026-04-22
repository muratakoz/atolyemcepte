// CNC Quoting calculation logic + material catalog + localStorage persistence

export const MATERIAL_CATEGORIES = {
  metals: "Metaller",
  plastics: "Plastikler / Mühendislik",
  wood: "Ahşap (Router CNC)",
  glass: "Cam ve Şeffaf",
};

// Keys preserved (aluminum, steel, stainless, brass, kestamid) for backward
// localStorage compatibility; new materials added with explicit keys.
export const MATERIALS = {
  // ---------------- METALLER ----------------
  aluminum: {
    key: "aluminum",
    category: "metals",
    label: "Alüminyum 6061",
    shortLabel: "Alüminyum 6061",
    density: 2.7,
    machinability: 1.0,
    defaultPricePerKg: 180,
  },
  aluminum7075: {
    key: "aluminum7075",
    category: "metals",
    label: "Alüminyum 7075",
    shortLabel: "Alüminyum 7075",
    density: 2.81,
    machinability: 1.3,
    defaultPricePerKg: 320,
  },
  steel: {
    key: "steel",
    category: "metals",
    label: "İmalat Çeliği 1050",
    shortLabel: "İmalat Çeliği",
    density: 7.85,
    machinability: 2.2,
    defaultPricePerKg: 60,
  },
  stainless: {
    key: "stainless",
    category: "metals",
    label: "Paslanmaz Çelik 304",
    shortLabel: "Paslanmaz 304",
    density: 8.0,
    machinability: 3.5,
    defaultPricePerKg: 220,
  },
  stainless316: {
    key: "stainless316",
    category: "metals",
    label: "Paslanmaz Çelik 316",
    shortLabel: "Paslanmaz 316",
    density: 8.02,
    machinability: 4.2,
    defaultPricePerKg: 290,
  },
  brass: {
    key: "brass",
    category: "metals",
    label: "Pirinç MS58",
    shortLabel: "Pirinç",
    density: 8.5,
    machinability: 0.8,
    defaultPricePerKg: 450,
  },
  copper: {
    key: "copper",
    category: "metals",
    label: "Bakır (Saf)",
    shortLabel: "Bakır",
    density: 8.96,
    machinability: 2.0,
    defaultPricePerKg: 520,
  },
  titanium: {
    key: "titanium",
    category: "metals",
    label: "Titanyum Grade 5",
    shortLabel: "Titanyum",
    density: 4.43,
    machinability: 6.0,
    defaultPricePerKg: 4500,
  },
  castIron: {
    key: "castIron",
    category: "metals",
    label: "Pik Döküm",
    shortLabel: "Pik Döküm",
    density: 7.2,
    machinability: 1.8,
    defaultPricePerKg: 55,
  },

  // --------- PLASTİKLER / MÜHENDİSLİK ---------
  kestamid: {
    key: "kestamid",
    category: "plastics",
    label: "Kestamid (Polyamid)",
    shortLabel: "Kestamid",
    density: 1.15,
    machinability: 0.6,
    defaultPricePerKg: 320,
  },
  delrin: {
    key: "delrin",
    category: "plastics",
    label: "Delrin (POM)",
    shortLabel: "Delrin",
    density: 1.41,
    machinability: 0.5,
    defaultPricePerKg: 380,
  },
  teflon: {
    key: "teflon",
    category: "plastics",
    label: "Teflon (PTFE)",
    shortLabel: "Teflon",
    density: 2.2,
    machinability: 0.4,
    defaultPricePerKg: 750,
  },
  fiber: {
    key: "fiber",
    category: "plastics",
    label: "Fiber (Pertinaks)",
    shortLabel: "Fiber",
    density: 1.35,
    machinability: 0.7,
    defaultPricePerKg: 290,
  },
  acrylic: {
    key: "acrylic",
    category: "plastics",
    label: "Pleksi (Akrilik)",
    shortLabel: "Pleksi",
    density: 1.18,
    machinability: 0.5,
    defaultPricePerKg: 180,
  },

  // ---------------- AHŞAP ----------------
  mdf: {
    key: "mdf",
    category: "wood",
    label: "MDF",
    shortLabel: "MDF",
    density: 0.75,
    machinability: 0.2,
    defaultPricePerKg: 40,
  },
  hardwood: {
    key: "hardwood",
    category: "wood",
    label: "Sert Ağaç (Meşe/Ceviz)",
    shortLabel: "Sert Ağaç",
    density: 0.8,
    machinability: 0.4,
    defaultPricePerKg: 150,
  },

  // ------------- CAM / ŞEFFAF -------------
  polycarbonate: {
    key: "polycarbonate",
    category: "glass",
    label: "Polikarbonat (Lexan)",
    shortLabel: "Polikarbonat",
    density: 1.2,
    machinability: 0.7,
    defaultPricePerKg: 250,
  },
  temperedGlass: {
    key: "temperedGlass",
    category: "glass",
    label: "Temperli Cam (Özel)",
    shortLabel: "Temperli Cam",
    density: 2.5,
    machinability: 5.0,
    defaultPricePerKg: 120,
  },
};

export const MATERIAL_KEYS = Object.keys(MATERIALS);

// Helper: keys grouped by category (preserves definition order)
export function materialsByCategory() {
  const groups = {};
  Object.keys(MATERIAL_CATEGORIES).forEach((c) => (groups[c] = []));
  MATERIAL_KEYS.forEach((k) => {
    const cat = MATERIALS[k].category;
    if (groups[cat]) groups[cat].push(k);
  });
  return groups;
}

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

  const machiningCost =
    (machiningTimeMin / 60) * (Number(settings.machineHourlyRate) || 0);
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
