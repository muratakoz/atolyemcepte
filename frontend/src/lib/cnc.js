// CNC Quoting calculation logic + material/tool catalog + localStorage persistence

export const MATERIAL_CATEGORIES = {
  metals: "Metaller",
  plastics: "Plastikler / Mühendislik",
  wood: "Ahşap (Router CNC)",
  glass: "Cam ve Şeffaf",
};

export const MATERIALS = {
  // ---------------- METALLER ----------------
  aluminum: { key: "aluminum", category: "metals", label: "Alüminyum 6061", shortLabel: "Alüminyum 6061", density: 2.7, machinability: 1.0, defaultPricePerKg: 180 },
  aluminum7075: { key: "aluminum7075", category: "metals", label: "Alüminyum 7075", shortLabel: "Alüminyum 7075", density: 2.81, machinability: 1.3, defaultPricePerKg: 320 },
  steel: { key: "steel", category: "metals", label: "İmalat Çeliği 1050", shortLabel: "İmalat Çeliği", density: 7.85, machinability: 2.2, defaultPricePerKg: 60 },
  stainless: { key: "stainless", category: "metals", label: "Paslanmaz Çelik 304", shortLabel: "Paslanmaz 304", density: 8.0, machinability: 3.5, defaultPricePerKg: 220 },
  stainless316: { key: "stainless316", category: "metals", label: "Paslanmaz Çelik 316", shortLabel: "Paslanmaz 316", density: 8.02, machinability: 4.2, defaultPricePerKg: 290 },
  brass: { key: "brass", category: "metals", label: "Pirinç MS58", shortLabel: "Pirinç", density: 8.5, machinability: 0.8, defaultPricePerKg: 450 },
  copper: { key: "copper", category: "metals", label: "Bakır (Saf)", shortLabel: "Bakır", density: 8.96, machinability: 2.0, defaultPricePerKg: 520 },
  titanium: { key: "titanium", category: "metals", label: "Titanyum Grade 5", shortLabel: "Titanyum", density: 4.43, machinability: 6.0, defaultPricePerKg: 4500 },
  castIron: { key: "castIron", category: "metals", label: "Pik Döküm", shortLabel: "Pik Döküm", density: 7.2, machinability: 1.8, defaultPricePerKg: 55 },
  // --------- PLASTİKLER / MÜHENDİSLİK ---------
  kestamid: { key: "kestamid", category: "plastics", label: "Kestamid (Polyamid)", shortLabel: "Kestamid", density: 1.15, machinability: 0.6, defaultPricePerKg: 320 },
  delrin: { key: "delrin", category: "plastics", label: "Delrin (POM)", shortLabel: "Delrin", density: 1.41, machinability: 0.5, defaultPricePerKg: 380 },
  teflon: { key: "teflon", category: "plastics", label: "Teflon (PTFE)", shortLabel: "Teflon", density: 2.2, machinability: 0.4, defaultPricePerKg: 750 },
  fiber: { key: "fiber", category: "plastics", label: "Fiber (Pertinaks)", shortLabel: "Fiber", density: 1.35, machinability: 0.7, defaultPricePerKg: 290 },
  // ---------------- AHŞAP ----------------
  mdf: { key: "mdf", category: "wood", label: "MDF", shortLabel: "MDF", density: 0.75, machinability: 0.2, defaultPricePerKg: 40 },
  hardwood: { key: "hardwood", category: "wood", label: "Sert Ağaç (Meşe/Ceviz)", shortLabel: "Sert Ağaç", density: 0.8, machinability: 0.4, defaultPricePerKg: 150 },
  // ------------- CAM / ŞEFFAF -------------
  acrylic: { key: "acrylic", category: "glass", label: "Pleksi (Akrilik)", shortLabel: "Pleksi", density: 1.18, machinability: 0.5, defaultPricePerKg: 180 },
  polycarbonate: { key: "polycarbonate", category: "glass", label: "Polikarbonat (Lexan)", shortLabel: "Polikarbonat", density: 1.2, machinability: 0.7, defaultPricePerKg: 250 },
  temperedGlass: { key: "temperedGlass", category: "glass", label: "Temperli Cam (Özel)", shortLabel: "Temperli Cam", density: 2.5, machinability: 5.0, defaultPricePerKg: 120 },
};

export const MATERIAL_KEYS = Object.keys(MATERIALS);

export function materialsByCategory() {
  const groups = {};
  Object.keys(MATERIAL_CATEGORIES).forEach((c) => (groups[c] = []));
  MATERIAL_KEYS.forEach((k) => {
    const cat = MATERIALS[k].category;
    if (groups[cat]) groups[cat].push(k);
  });
  return groups;
}

// --------------- TAKIM / UÇ KÜTÜPHANESİ ---------------
// Wear models:
//   perPart: maliyet = unitPrice / partsPerLife          (sabit, parça başı)
//   perTime: maliyet = unitPrice * machiningTimeMin / lifeMinutes (dinamik)
export const TOOL_WEAR_MODELS = {
  perPart: { key: "perPart", label: "Parça Bazlı" },
  perTime: { key: "perTime", label: "Süre Bazlı" },
};

export const TOOL_TYPES = {
  roughing: {
    key: "roughing",
    label: "Kaba Boşaltma",
    description: "Hızlı talaş kaldırma, orta ömür",
    defaultUnitPrice: 800,
    defaultPartsPerLife: 120,
    defaultLifeMinutes: 480,
  },
  finishing: {
    key: "finishing",
    label: "Finiş (Hassas)",
    description: "Yüksek yüzey kalitesi, hassas aşınma",
    defaultUnitPrice: 1200,
    defaultPartsPerLife: 60,
    defaultLifeMinutes: 240,
  },
  drillTap: {
    key: "drillTap",
    label: "Matkap / Kılavuz",
    description: "Delik ve diş açma",
    defaultUnitPrice: 300,
    defaultPartsPerLife: 200,
    defaultLifeMinutes: 600,
  },
  customForm: {
    key: "customForm",
    label: "Özel Form Takımı",
    description: "İşe özel yaptırılan bıçak",
    defaultUnitPrice: 3500,
    defaultPartsPerLife: 30,
    defaultLifeMinutes: 120,
  },
};
export const TOOL_KEYS = Object.keys(TOOL_TYPES);

export const COMPLEXITY = {
  simple: { key: "simple", label: "Basit", multiplier: 1.0 },
  moderate: { key: "moderate", label: "Orta", multiplier: 1.5 },
  complex: { key: "complex", label: "Karmaşık", multiplier: 2.5 },
};

// --------------- MAKINE PARKI ---------------
export const DEFAULT_MACHINES = [
  { id: "m1", name: "3 Eksen CNC Freze", hourlyRate: 650 },
  { id: "m2", name: "5 Eksen CNC Freze", hourlyRate: 1200 },
  { id: "m3", name: "CNC Torna", hourlyRate: 550 },
  { id: "m4", name: "Tel Erozyon", hourlyRate: 800 },
];

// --------------- LAZER KESİM MODÜLÜ ---------------
export const LASER_MATERIALS = {
  laser_dkp: {
    key: "laser_dkp",
    label: "Siyah Sac / DKP (Çelik)",
    shortLabel: "Siyah/DKP",
    density: 7.85,
    defaultPricePerKg: 55,
    currency: "TL",
  },
  laser_stainless: {
    key: "laser_stainless",
    label: "Paslanmaz Çelik (304/316)",
    shortLabel: "Paslanmaz",
    density: 7.93,
    defaultPricePerKg: 260,
    currency: "TL",
  },
  laser_aluminum: {
    key: "laser_aluminum",
    label: "Alüminyum Sac",
    shortLabel: "Alüminyum",
    density: 2.7,
    defaultPricePerKg: 180,
    currency: "TL",
  },
  laser_galvanize: {
    key: "laser_galvanize",
    label: "Galvaniz Kaplı Sac",
    shortLabel: "Galvaniz",
    density: 7.85,
    defaultPricePerKg: 70,
    currency: "TL",
  },
  laser_brass_copper: {
    key: "laser_brass_copper",
    label: "Pirinç / Bakır Levha",
    shortLabel: "Pirinç/Bakır",
    density: 8.9,
    defaultPricePerKg: 14, // USD/KG
    currency: "USD",
  },
};
export const LASER_MATERIAL_KEYS = Object.keys(LASER_MATERIALS);

export const DEFAULT_LASER_MACHINES = [
  { id: "L1", name: "Fiber Lazer 3 kW", hourlyRate: 900, defaultSpeed: 4500 },
  { id: "L2", name: "Fiber Lazer 6 kW", hourlyRate: 1400, defaultSpeed: 7500 },
  { id: "L3", name: "CO2 Lazer 2 kW", hourlyRate: 700, defaultSpeed: 2500 },
];

// --------------- FASON / EK İŞLEMLER ---------------
export const FASON_TYPES = {
  heatTreatment: { key: "heatTreatment", label: "Isıl İşlem (Sertleştirme)", defaultMode: "perKg", defaultValue: 50 },
  anodize: { key: "anodize", label: "Eloksal Kaplama", defaultMode: "perKg", defaultValue: 30 },
  galvanize: { key: "galvanize", label: "Galvaniz Kaplama", defaultMode: "perKg", defaultValue: 25 },
  grinding: { key: "grinding", label: "Taşlama", defaultMode: "fixed", defaultValue: 100 },
};
export const FASON_KEYS = Object.keys(FASON_TYPES);
export const FASON_MODES = { perKg: "KG Başı (₺/kg)", fixed: "Sabit (₺)" };

export const DEFAULT_SETTINGS = {
  prices: Object.fromEntries(
    MATERIAL_KEYS.map((k) => [k, MATERIALS[k].defaultPricePerKg]),
  ),
  machineHourlyRate: 650, // legacy fallback
  machineMinuteRate: 11, // advanced mode (₺/dk)
  baseSpeed: 1.0,
  profitMarginPct: 25,
  scrapPct: 10,
  taxRatePct: 20,
  toolWearModel: "perPart",
  toolLibrary: Object.fromEntries(
    TOOL_KEYS.map((k) => [
      k,
      {
        unitPrice: TOOL_TYPES[k].defaultUnitPrice,
        partsPerLife: TOOL_TYPES[k].defaultPartsPerLife,
        lifeMinutes: TOOL_TYPES[k].defaultLifeMinutes,
      },
    ]),
  ),
  // YENİ:
  machines: DEFAULT_MACHINES,
  setupCost: 150, // tek seferlik programlama/setup ücreti (₺)
  fasonDefaults: Object.fromEntries(
    FASON_KEYS.map((k) => [
      k,
      { mode: FASON_TYPES[k].defaultMode, value: FASON_TYPES[k].defaultValue },
    ]),
  ),
  // LAZER KESİM MODÜLÜ AYARLARI:
  laserPrices: Object.fromEntries(
    LASER_MATERIAL_KEYS.map((k) => [k, LASER_MATERIALS[k].defaultPricePerKg]),
  ),
  laserMachines: DEFAULT_LASER_MACHINES,
  laserPiercingCost: 5, // ₺/delme (lens/sarf bedeli)
  laserDefaultSpeed: 4500, // mm/dk
  laserBendingCostPerHit: 8, // ₺/vuruş (abkant)
  laserWelderHourlyRate: 450, // ₺/sa (kaynakçı)
  usdRate: 34, // USD → TL dönüşümü (pirinç/bakır gibi USD bazlı malzemeler için)
  currency: "₺",
};

const STORAGE_KEY = "cnc_dashboard_settings_v1";

export function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    const mergedTools = { ...DEFAULT_SETTINGS.toolLibrary };
    if (parsed.toolLibrary) {
      TOOL_KEYS.forEach((k) => {
        if (parsed.toolLibrary[k]) {
          mergedTools[k] = {
            ...DEFAULT_SETTINGS.toolLibrary[k],
            ...parsed.toolLibrary[k],
          };
        }
      });
    }
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      prices: { ...DEFAULT_SETTINGS.prices, ...(parsed.prices || {}) },
      toolLibrary: mergedTools,
      machines:
        Array.isArray(parsed.machines) && parsed.machines.length > 0
          ? parsed.machines
          : DEFAULT_SETTINGS.machines,
      laserMachines:
        Array.isArray(parsed.laserMachines) && parsed.laserMachines.length > 0
          ? parsed.laserMachines
          : DEFAULT_SETTINGS.laserMachines,
      laserPrices: { ...DEFAULT_SETTINGS.laserPrices, ...(parsed.laserPrices || {}) },
      fasonDefaults: {
        ...DEFAULT_SETTINGS.fasonDefaults,
        ...(parsed.fasonDefaults || {}),
      },
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

// --------------- CORE CALCULATION ---------------
export function calculateQuote({
  length,
  width,
  height,
  materialKey,
  complexityKey,
  settings,
  advancedMode = false,
  selectedTools = {},
  coatingCost = 0,
  logisticsCost = 0,
  selectedMachineId = null,
  quantity = 1,
  postProcesses = {},
}) {
  const L = Number(length) || 0;
  const W = Number(width) || 0;
  const H = Number(height) || 0;
  const material = MATERIALS[materialKey] || MATERIALS.aluminum;
  const complexity = COMPLEXITY[complexityKey] || COMPLEXITY.simple;

  const volumeMm3 = L * W * H;
  const volumeCm3 = volumeMm3 / 1000;
  const weightKg = (L * W * H * material.density) / 1_000_000;

  const pricePerKg = settings.prices[materialKey] ?? material.defaultPricePerKg;
  const rawMaterialCost = weightKg * pricePerKg;
  const scrapPct = Number(settings.scrapPct) || 0;
  const scrapCost = rawMaterialCost * (scrapPct / 100);
  const materialCost = rawMaterialCost + scrapCost;

  const baseSpeed = Number(settings.baseSpeed) || 1;
  const machiningTimeMin =
    volumeCm3 * material.machinability * complexity.multiplier * (1 / baseSpeed);

  // Selected machine drives hourly rate (machine park)
  const machines =
    Array.isArray(settings.machines) && settings.machines.length > 0
      ? settings.machines
      : DEFAULT_MACHINES;
  const machine =
    machines.find((m) => m.id === selectedMachineId) || machines[0];
  const hourlyRate =
    Number(machine?.hourlyRate) || Number(settings.machineHourlyRate) || 650;
  const minuteRate = advancedMode
    ? Number(settings.machineMinuteRate) || hourlyRate / 60
    : hourlyRate / 60;
  const machiningCost = machiningTimeMin * minuteRate;

  // Tooling cost (advanced only)
  const toolingBreakdown = {};
  let toolingCost = 0;
  const wearModel = settings.toolWearModel === "perTime" ? "perTime" : "perPart";
  if (advancedMode) {
    TOOL_KEYS.forEach((k) => {
      const active = !!selectedTools[k];
      const cfg = settings.toolLibrary?.[k] || {
        unitPrice: TOOL_TYPES[k].defaultUnitPrice,
        partsPerLife: TOOL_TYPES[k].defaultPartsPerLife,
        lifeMinutes: TOOL_TYPES[k].defaultLifeMinutes,
      };
      const unitPrice = Number(cfg.unitPrice) || 0;
      let per = 0;
      if (active) {
        if (wearModel === "perTime") {
          const life = Math.max(Number(cfg.lifeMinutes) || 1, 1);
          per = unitPrice * (machiningTimeMin / life);
        } else {
          const parts = Math.max(Number(cfg.partsPerLife) || 1, 1);
          per = unitPrice / parts;
        }
      }
      toolingBreakdown[k] = { active, perPartCost: per, wearModel };
      toolingCost += per;
    });
  }

  // Post-processing (advanced kaplama/lojistik sabit)
  const coating = advancedMode ? Number(coatingCost) || 0 : 0;
  const logistics = advancedMode ? Number(logisticsCost) || 0 : 0;
  const postProcessingCost = coating + logistics;

  // FASON / Ek İşlemler (her modda)
  const fasonBreakdown = {};
  let fasonCost = 0;
  FASON_KEYS.forEach((k) => {
    const pp = postProcesses?.[k] || {};
    const active = !!pp.active;
    const mode = pp.mode || FASON_TYPES[k].defaultMode;
    const value = Number(pp.value) || 0;
    let cost = 0;
    if (active) {
      cost = mode === "perKg" ? weightKg * value : value;
    }
    fasonBreakdown[k] = { active, mode, value, cost };
    fasonCost += cost;
  });

  // Setup / Programlama — sabit, adet üzerine bölünür
  const qty = Math.max(Math.floor(Number(quantity) || 1), 1);
  const setupCostTotal = Number(settings.setupCost) || 0;
  const setupCostPerUnit = setupCostTotal / qty;

  const productionCost =
    materialCost +
    machiningCost +
    toolingCost +
    postProcessingCost +
    fasonCost +
    setupCostPerUnit;

  const profitMarginPct = Number(settings.profitMarginPct) || 0;
  const profitAmount = productionCost * (profitMarginPct / 100);
  const subtotalBeforeTax = productionCost + profitAmount;

  const taxRatePct = advancedMode ? Number(settings.taxRatePct) || 0 : 0;
  const taxAmount = subtotalBeforeTax * (taxRatePct / 100);
  const customerPrice = subtotalBeforeTax + taxAmount; // birim
  const totalOrderPrice = customerPrice * qty; // toplam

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
    minuteRate,
    hourlyRate,
    machine,
    toolingCost,
    toolingBreakdown,
    toolWearModel: wearModel,
    coatingCost: coating,
    logisticsCost: logistics,
    postProcessingCost,
    fasonCost,
    fasonBreakdown,
    setupCostTotal,
    setupCostPerUnit,
    quantity: qty,
    productionCost,
    totalCost: productionCost,
    profitMarginPct,
    profitAmount,
    subtotalBeforeTax,
    taxRatePct,
    taxAmount,
    customerPrice,
    salePrice: customerPrice,
    totalQuote: customerPrice,
    totalOrderPrice,
    advancedMode,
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

// --------------- LASER CUT CALCULATION ---------------
// Input UI fields:
//   materialKey ∈ LASER_MATERIAL_KEYS
//   thicknessMm (t)      — sac kalınlığı (mm)
//   pieceX, pieceY       — parça dış ölçüleri (mm), fire dahil
//   cutLengthMm (L)      — toplam kesim çizgisi (mm)
//   piercings (P)        — patlatma/delme sayısı
//   cuttingSpeedMmPerMin — makinenin kalınlığa göre kesim hızı (mm/dk)
//   selectedMachineId    — settings.laserMachines'ten
//   quantity, postProcesses (Fason) — ortak motorla aynı
export function calculateLaserQuote({
  materialKey,
  thicknessMm,
  pieceX,
  pieceY,
  cutLengthMm,
  piercings,
  cuttingSpeedMmPerMin,
  selectedMachineId = null,
  quantity = 1,
  postProcesses = {},
  secondaryOps = {},
  settings,
}) {
  const mat = LASER_MATERIALS[materialKey] || LASER_MATERIALS.laser_dkp;
  const t = Number(thicknessMm) || 0;
  const X = Number(pieceX) || 0;
  const Y = Number(pieceY) || 0;
  const L = Number(cutLengthMm) || 0;
  const P = Math.max(Math.floor(Number(piercings) || 0), 0);

  // 1) Hacim (cm³) = (X/10) * (Y/10) * (t/10)
  const volumeCm3 = (X / 10) * (Y / 10) * (t / 10);
  // 2) Brüt Ağırlık (KG) = Hacim * Yoğunluk / 1000
  const weightKg = (volumeCm3 * mat.density) / 1000;

  // 3) Malzeme Maliyeti = Brüt Ağırlık * Malzemenin KG Fiyatı (currency-aware)
  const unitPriceRaw =
    settings.laserPrices?.[materialKey] ?? mat.defaultPricePerKg;
  const usdRate = Number(settings.usdRate) || 34;
  const pricePerKgTL =
    mat.currency === "USD" ? Number(unitPriceRaw) * usdRate : Number(unitPriceRaw);
  const rawMaterialCost = weightKg * pricePerKgTL;
  const scrapPct = Number(settings.scrapPct) || 0;
  const scrapCost = rawMaterialCost * (scrapPct / 100);
  const materialCost = rawMaterialCost + scrapCost;

  // Machine
  const machines =
    Array.isArray(settings.laserMachines) && settings.laserMachines.length > 0
      ? settings.laserMachines
      : DEFAULT_LASER_MACHINES;
  const machine =
    machines.find((m) => m.id === selectedMachineId) || machines[0];
  const hourlyRate = Number(machine?.hourlyRate) || 900;

  // 4) Kesim Süresi (dk) = L / Kesim Hızı (mm/dk)
  const speed =
    Number(cuttingSpeedMmPerMin) ||
    Number(machine?.defaultSpeed) ||
    Number(settings.laserDefaultSpeed) ||
    4500;
  const cuttingTimeMin = speed > 0 ? L / speed : 0;

  // 5) İşçilik = (Kesim Süresi * Saatlik) + (Patlatma * Sarf/Adet)
  const piercingCostPer = Number(settings.laserPiercingCost) || 0;
  const piercingCost = P * piercingCostPer;
  const minuteRate = hourlyRate / 60;
  const cuttingLaborCost = cuttingTimeMin * minuteRate + piercingCost;

  // 6) Ardıl İşlemler (Post-Processing) — Toplam İşçiliğe dahil edilir
  // Abkant Büküm:
  const bendingActive = !!secondaryOps?.bending?.active;
  const bendCount = Math.max(Math.floor(Number(secondaryOps?.bending?.count) || 0), 0);
  const bendCostPer = Number(settings.laserBendingCostPerHit) || 0;
  const bendingCost = bendingActive ? bendCount * bendCostPer : 0;
  // Kaynak İşçiliği:
  const weldingActive = !!secondaryOps?.welding?.active;
  const weldMinutes = Math.max(Number(secondaryOps?.welding?.minutes) || 0, 0);
  const welderHourly = Number(settings.laserWelderHourlyRate) || 0;
  const weldingCost = weldingActive ? (weldMinutes / 60) * welderHourly : 0;

  const secondaryLaborCost = bendingCost + weldingCost;
  const machiningCost = cuttingLaborCost + secondaryLaborCost;

  // FASON (ortak)
  const fasonBreakdown = {};
  let fasonCost = 0;
  FASON_KEYS.forEach((k) => {
    const pp = postProcesses?.[k] || {};
    const active = !!pp.active;
    const mode = pp.mode || FASON_TYPES[k].defaultMode;
    const value = Number(pp.value) || 0;
    let cost = 0;
    if (active) {
      cost = mode === "perKg" ? weightKg * value : value;
    }
    fasonBreakdown[k] = { active, mode, value, cost };
    fasonCost += cost;
  });

  // Setup (programlama / nest hazırlama) — adete bölünür
  const qty = Math.max(Math.floor(Number(quantity) || 1), 1);
  const setupCostTotal = Number(settings.setupCost) || 0;
  const setupCostPerUnit = setupCostTotal / qty;

  const productionCost =
    materialCost + machiningCost + fasonCost + setupCostPerUnit;
  const profitMarginPct = Number(settings.profitMarginPct) || 0;
  const profitAmount = productionCost * (profitMarginPct / 100);
  const subtotalBeforeTax = productionCost + profitAmount;
  const taxRatePct = Number(settings.taxRatePct) || 0;
  const taxAmount = subtotalBeforeTax * (taxRatePct / 100);
  const customerPrice = subtotalBeforeTax + taxAmount;
  const totalOrderPrice = customerPrice * qty;

  return {
    moduleId: "laser",
    // ortak alanlar (ResultsPanel/PDF/WhatsApp ile uyumlu):
    volumeCm3,
    weightKg,
    pricePerKg: pricePerKgTL,
    rawMaterialCost,
    scrapCost,
    scrapPct,
    materialCost,
    machiningTimeMin: cuttingTimeMin,
    machiningCost,
    minuteRate,
    hourlyRate,
    machine,
    // laser-spesifik:
    laserCuttingSpeed: speed,
    laserPiercings: P,
    laserPiercingCostTotal: piercingCost,
    laserPiercingCostPer: piercingCostPer,
    laserCuttingLaborCost: cuttingLaborCost,
    laserBendingActive: bendingActive,
    laserBendCount: bendCount,
    laserBendCostPer: bendCostPer,
    laserBendingCost: bendingCost,
    laserWeldingActive: weldingActive,
    laserWeldMinutes: weldMinutes,
    laserWelderHourly: welderHourly,
    laserWeldingCost: weldingCost,
    laserSecondaryLaborCost: secondaryLaborCost,
    laserThickness: t,
    laserPieceX: X,
    laserPieceY: Y,
    laserCutLength: L,
    materialCurrencyHint:
      mat.currency === "USD" ? `${unitPriceRaw} USD/kg × ${usdRate}` : null,
    // ortak çıktı (CNC ile birebir aynı şekil):
    toolingCost: 0,
    toolingBreakdown: {},
    toolWearModel: "perPart",
    coatingCost: 0,
    logisticsCost: 0,
    postProcessingCost: 0,
    fasonCost,
    fasonBreakdown,
    setupCostTotal,
    setupCostPerUnit,
    quantity: qty,
    productionCost,
    totalCost: productionCost,
    profitMarginPct,
    profitAmount,
    subtotalBeforeTax,
    taxRatePct,
    taxAmount,
    customerPrice,
    salePrice: customerPrice,
    totalQuote: customerPrice,
    totalOrderPrice,
    advancedMode: false,
    material: { label: mat.label, density: mat.density, machinability: 1 },
    complexity: { label: "-", multiplier: 1 },
  };
}
