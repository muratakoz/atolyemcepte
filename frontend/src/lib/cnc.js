// CNC Quoting calculation logic + material/tool catalog + localStorage persistence
import { CONSTRUCTION_DEFAULT_PRICES } from "./constructionModules";
import { CUTTING_DATA, INSERT_DATA } from "./cncGuide";

export const MATERIAL_CATEGORIES = {
  metals: "Metaller",
  plastics: "Plastikler / Mühendislik",
  wood: "Ahşap (Router CNC)",
  glass: "Cam ve Şeffaf",
};
export const MATERIAL_CATEGORY_LABEL_KEYS = {
  metals: "cat.metals",
  plastics: "cat.plastics",
  wood: "cat.wood",
  glass: "cat.glass",
};

export const MATERIALS = {
  // ---------------- METALLER ----------------
  aluminum: { key: "aluminum", labelKey: "mat.aluminum", category: "metals", label: "Alüminyum 6061", shortLabel: "Alüminyum 6061", density: 2.7, machinability: 1.0, defaultPricePerKg: 180 },
  aluminum7075: { key: "aluminum7075", labelKey: "mat.aluminum7075", category: "metals", label: "Alüminyum 7075", shortLabel: "Alüminyum 7075", density: 2.81, machinability: 1.3, defaultPricePerKg: 320 },
  steel: { key: "steel", labelKey: "mat.steel", category: "metals", label: "İmalat Çeliği 1050", shortLabel: "İmalat Çeliği", density: 7.85, machinability: 2.2, defaultPricePerKg: 60 },
  steel1040: { key: "steel1040", labelKey: "mat.steel1040", category: "metals", label: "Karbon Çeliği 1040", shortLabel: "Çelik 1040", density: 7.85, machinability: 2.0, defaultPricePerKg: 58 },
  freeCutting: { key: "freeCutting", labelKey: "mat.freeCutting", category: "metals", label: "Otomat Çeliği (11SMnPb30)", shortLabel: "Otomat Çeliği", density: 7.85, machinability: 1.5, defaultPricePerKg: 65 },
  steel4140: { key: "steel4140", labelKey: "mat.steel4140", category: "metals", label: "Islah Çeliği 4140 (42CrMo4)", shortLabel: "4140 Islah", density: 7.85, machinability: 2.8, defaultPricePerKg: 75 },
  stainless: { key: "stainless", labelKey: "mat.stainless", category: "metals", label: "Paslanmaz Çelik 304", shortLabel: "Paslanmaz 304", density: 8.0, machinability: 3.5, defaultPricePerKg: 220 },
  stainless316: { key: "stainless316", labelKey: "mat.stainless316", category: "metals", label: "Paslanmaz Çelik 316", shortLabel: "Paslanmaz 316", density: 8.02, machinability: 4.2, defaultPricePerKg: 290 },
  brass: { key: "brass", labelKey: "mat.brass", category: "metals", label: "Pirinç MS58", shortLabel: "Pirinç", density: 8.5, machinability: 0.8, defaultPricePerKg: 450 },
  copper: { key: "copper", labelKey: "mat.copper", category: "metals", label: "Bakır (Saf)", shortLabel: "Bakır", density: 8.96, machinability: 2.0, defaultPricePerKg: 520 },
  titanium: { key: "titanium", labelKey: "mat.titanium", category: "metals", label: "Titanyum Grade 5", shortLabel: "Titanyum", density: 4.43, machinability: 6.0, defaultPricePerKg: 4500 },
  castIron: { key: "castIron", labelKey: "mat.castIron", category: "metals", label: "Pik Döküm", shortLabel: "Pik Döküm", density: 7.2, machinability: 1.8, defaultPricePerKg: 55 },
  // --------- PLASTİKLER / MÜHENDİSLİK ---------
  kestamid: { key: "kestamid", labelKey: "mat.kestamid", category: "plastics", label: "Kestamid (Polyamid)", shortLabel: "Kestamid", density: 1.15, machinability: 0.6, defaultPricePerKg: 320 },
  delrin: { key: "delrin", labelKey: "mat.delrin", category: "plastics", label: "Delrin (POM)", shortLabel: "Delrin", density: 1.41, machinability: 0.5, defaultPricePerKg: 380 },
  teflon: { key: "teflon", labelKey: "mat.teflon", category: "plastics", label: "Teflon (PTFE)", shortLabel: "Teflon", density: 2.2, machinability: 0.4, defaultPricePerKg: 750 },
  fiber: { key: "fiber", labelKey: "mat.fiber", category: "plastics", label: "Fiber (Pertinaks)", shortLabel: "Fiber", density: 1.35, machinability: 0.7, defaultPricePerKg: 290 },
  // ---------------- AHŞAP ----------------
  mdf: { key: "mdf", labelKey: "mat.mdf", category: "wood", label: "MDF", shortLabel: "MDF", density: 0.75, machinability: 0.2, defaultPricePerKg: 40 },
  hardwood: { key: "hardwood", labelKey: "mat.hardwood", category: "wood", label: "Sert Ağaç (Meşe/Ceviz)", shortLabel: "Sert Ağaç", density: 0.8, machinability: 0.4, defaultPricePerKg: 150 },
  // ------------- CAM / ŞEFFAF -------------
  acrylic: { key: "acrylic", labelKey: "mat.acrylic", category: "glass", label: "Pleksi (Akrilik)", shortLabel: "Pleksi", density: 1.18, machinability: 0.5, defaultPricePerKg: 180 },
  polycarbonate: { key: "polycarbonate", labelKey: "mat.polycarbonate", category: "glass", label: "Polikarbonat (Lexan)", shortLabel: "Polikarbonat", density: 1.2, machinability: 0.7, defaultPricePerKg: 250 },
  temperedGlass: { key: "temperedGlass", labelKey: "mat.temperedGlass", category: "glass", label: "Temperli Cam (Özel)", shortLabel: "Temperli Cam", density: 2.5, machinability: 5.0, defaultPricePerKg: 120 },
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
  perPart: { key: "perPart", labelKey: "tool.wear.perPart", label: "Parça Bazlı" },
  perTime: { key: "perTime", labelKey: "tool.wear.perTime", label: "Süre Bazlı" },
};

export const TOOL_TYPES = {
  roughing: {
    key: "roughing",
    labelKey: "tool.roughing",
    descKey: "tool.roughing.desc",
    label: "Kaba Boşaltma",
    description: "Hızlı talaş kaldırma, orta ömür",
    defaultUnitPrice: 800,
    defaultPartsPerLife: 120,
    defaultLifeMinutes: 480,
  },
  finishing: {
    key: "finishing",
    labelKey: "tool.finishing",
    descKey: "tool.finishing.desc",
    label: "Finiş (Hassas)",
    description: "Yüksek yüzey kalitesi, hassas aşınma",
    defaultUnitPrice: 1200,
    defaultPartsPerLife: 60,
    defaultLifeMinutes: 240,
  },
  drillTap: {
    key: "drillTap",
    labelKey: "tool.drillTap",
    descKey: "tool.drillTap.desc",
    label: "Matkap / Kılavuz",
    description: "Delik ve diş açma",
    defaultUnitPrice: 300,
    defaultPartsPerLife: 200,
    defaultLifeMinutes: 600,
  },
  customForm: {
    key: "customForm",
    labelKey: "tool.customForm",
    descKey: "tool.customForm.desc",
    label: "Özel Form Takımı",
    description: "İşe özel yaptırılan bıçak",
    defaultUnitPrice: 3500,
    defaultPartsPerLife: 30,
    defaultLifeMinutes: 120,
  },
};
export const TOOL_KEYS = Object.keys(TOOL_TYPES);

export const COMPLEXITY = {
  simple: { key: "simple", labelKey: "input.complexity.simple", label: "Basit", multiplier: 1.0 },
  moderate: { key: "moderate", labelKey: "input.complexity.moderate", label: "Orta", multiplier: 1.5 },
  complex: { key: "complex", labelKey: "input.complexity.complex", label: "Karmaşık", multiplier: 2.5 },
};

// --------------- PARÇA ŞEKLİ / TALAŞ PAYI ---------------
export const PART_SHAPES = {
  block: { key: "block", labelKey: "shape.block", label: "Blok / Plaka" },
  round: { key: "round", labelKey: "shape.round", label: "Yuvarlak Mil" },
  tube: { key: "tube", labelKey: "shape.tube", label: "Boru" },
};
export const PART_SHAPE_KEYS = Object.keys(PART_SHAPES);

// Piyasada satılan yuvarlak çubuk (mil) çapları, mm
export const STANDARD_BAR_DIAMETERS = [
  4, 5, 6, 8, 10, 12, 14, 15, 16, 18, 20, 22, 25, 28, 30, 32, 35, 38, 40, 42, 45, 48, 50, 55, 60, 65, 70,
  75, 80, 85, 90, 95, 100, 105, 110, 115, 120, 125, 130, 140, 150, 160, 170, 180, 190, 200, 210, 220,
  230, 240, 250, 260, 280, 300,
];
// Hesaplanan çaptan büyük ya da eşit en küçük piyasa çapı (listede yoksa hesaplanan çap)
export function nextStandardBar(d) {
  const x = Number(d) || 0;
  return STANDARD_BAR_DIAMETERS.find((v) => v >= x - 1e-9) ?? x;
}

// --------------- İŞLEM DETAYLARI ---------------
// Her özellik için alüminyumda tahmini süre (dk). Malzemenin işlenebilirlik katsayısı ile çarpılır.
export const CNC_FEATURES = {
  holes: { key: "holes", labelKey: "feat.holes", label: "Delik", defaultMin: 0.5 },
  taps: { key: "taps", labelKey: "feat.taps", label: "Diş / Kılavuz", defaultMin: 1.2 },
  pockets: { key: "pockets", labelKey: "feat.pockets", label: "Cep", defaultMin: 4 },
  slots: { key: "slots", labelKey: "feat.slots", label: "Kanal", defaultMin: 3 },
  chamfers: { key: "chamfers", labelKey: "feat.chamfers", label: "Pah / Radyüs", defaultMin: 0.4 },
};
export const CNC_FEATURE_KEYS = Object.keys(CNC_FEATURES);

// --------------- TOLERANS / YÜZEY / KALİTE ---------------
export const TOLERANCES = {
  general: { key: "general", labelKey: "tol.general", label: "Genel (ISO 2768-m)", note: "±0,1–0,3 mm", multiplier: 1.0 },
  fine: { key: "fine", labelKey: "tol.fine", label: "Hassas", note: "±0,05 mm", multiplier: 1.25 },
  precise: { key: "precise", labelKey: "tol.precise", label: "Çok hassas", note: "±0,01 mm", multiplier: 1.6 },
  ultra: { key: "ultra", labelKey: "tol.ultra", label: "Ultra hassas", note: "±0,005 mm", multiplier: 2.2 },
};
export const TOLERANCE_KEYS = Object.keys(TOLERANCES);
export const SURFACES = {
  ra32: { key: "ra32", label: "Ra 3,2", noteKey: "surf.ra32", note: "Standart frezeleme", multiplier: 1.0 },
  ra16: { key: "ra16", label: "Ra 1,6", noteKey: "surf.ra16", note: "İnce finiş", multiplier: 1.15 },
  ra08: { key: "ra08", label: "Ra 0,8", noteKey: "surf.ra08", note: "Çok ince / taşlama", multiplier: 1.35 },
  ra04: { key: "ra04", label: "Ra 0,4", noteKey: "surf.ra04", note: "Parlatma / honlama", multiplier: 1.7 },
};
export const SURFACE_KEYS = Object.keys(SURFACES);
export const QC_OPTIONS = {
  report: { key: "report", labelKey: "qc.report", label: "Ölçü raporu", defaultCost: 250 },
  cmm: { key: "cmm", labelKey: "qc.cmm", label: "CMM ölçüm raporu", defaultCost: 1500 },
  cert: { key: "cert", labelKey: "qc.cert", label: "Malzeme sertifikası (3.1)", defaultCost: 400 },
};
export const QC_KEYS = Object.keys(QC_OPTIONS);

// --------------- TORNA ---------------
// Torna tezgâh tipleri: eksen kabiliyeti ve saat ücreti çarpanı (tahmini, ayarlardan değişir)
export const LATHE_TYPES = {
  xz: { key: "xz", labelKey: "lathe.xz", label: "2 eksen (X-Z)", noteKey: "lathe.xz.note", note: "Sadece tornalama. Yan delik ve kama kanalı için parça frezeye gider.", rateMult: 1.0 },
  c: { key: "c", labelKey: "lathe.c", label: "C eksenli (canlı takım)", noteKey: "lathe.c.note", note: "Alında ve çevrede delik, kanal aynı bağlamada yapılır.", rateMult: 1.2 },
  y: { key: "y", labelKey: "lathe.y", label: "Y eksenli", noteKey: "lathe.y.note", note: "Merkez dışı delik ve düz yüzey de tek bağlamada yapılır.", rateMult: 1.4 },
};
export const LATHE_KEYS = Object.keys(LATHE_TYPES);
// Torna işlemleri: süre alüminyumda (dk), malzemeye göre ölçeklenir. live: canlı takım gerektirir
export const TURN_FEATURES = {
  grooves: { key: "grooves", labelKey: "turn.grooves", label: "Kanal", defaultMin: 0.8 },
  threads: { key: "threads", labelKey: "turn.threads", label: "Vida açma", defaultMin: 2.0 },
  chamfers: { key: "chamfers", labelKey: "turn.chamfers", label: "Pah / Radyüs", defaultMin: 0.2 },
  axialHoles: { key: "axialHoles", labelKey: "turn.axialHoles", label: "Eksenel delik", defaultMin: 1.0 },
  crossHoles: { key: "crossHoles", labelKey: "turn.crossHoles", label: "Yan delik", defaultMin: 1.2, live: true },
  flats: { key: "flats", labelKey: "turn.flats", label: "Kama kanalı / Düz yüzey", defaultMin: 3.0, live: true, needsY: true },
};
export const TURN_FEATURE_KEYS = Object.keys(TURN_FEATURES);

// --------------- FREZE: TALAŞ MİKTARI ---------------
// Parçanın dış ölçüsünden (zarf hacmi) ne kadarının talaş olarak kaldırılacağı
export const REMOVAL_LEVELS = {
  light: { key: "light", labelKey: "rem.light", label: "Az", noteKey: "rem.light.note", note: "Yüzey alma, delik, pah", pct: 10 },
  medium: { key: "medium", labelKey: "rem.medium", label: "Orta", noteKey: "rem.medium.note", note: "Birkaç cep ve kanal", pct: 35 },
  heavy: { key: "heavy", labelKey: "rem.heavy", label: "Çok", noteKey: "rem.heavy.note", note: "İçi oyulmuş gövde", pct: 65 },
};
export const REMOVAL_KEYS = Object.keys(REMOVAL_LEVELS);

export const DEFAULT_CNC_EXTRA = {
  shape: "block",
  diameter: "40",
  innerDiameter: "20",
  allowanceMm: "0",
  features: Object.fromEntries(CNC_FEATURE_KEYS.map((k) => [k, ""])),
  setups: "1",
  camMinutes: "",
  tolerance: "general",
  surface: "ra32",
  qc: Object.fromEntries(QC_KEYS.map((k) => [k, false])),
  process: "mill", // mill | turn (torna yalnız yuvarlak mil ve boruda)
  latheType: "xz",
  turnFeatures: Object.fromEntries(TURN_FEATURE_KEYS.map((k) => [k, ""])),
  partOff: true, // parça kesme kalemiyle ayrılıyor
  roundToStandard: true, // ham çapı piyasa çapına yuvarla (yuvarlak mil)
  barFeed: false, // tornada çubuktan art arda (true) veya tek tek kesilmiş kütükten (false)
  barLengthMm: "3000", // çubuk boyu
  removal: "medium", // freze talaş miktarı: light | medium | heavy | custom
  removalCustom: "", // custom seçilince % değeri
};

// Adet kademeleri (teklif tablosu)
export const QUANTITY_TIERS = [1, 5, 10, 50, 100];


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
    labelKey: "laserMat.dkp",
    label: "Siyah Sac / DKP (Çelik)",
    shortLabel: "Siyah/DKP",
    density: 7.85,
    defaultPricePerKg: 55,
    currency: "TL",
  },
  laser_stainless: {
    key: "laser_stainless",
    labelKey: "laserMat.stainless",
    label: "Paslanmaz Çelik (304/316)",
    shortLabel: "Paslanmaz",
    density: 7.93,
    defaultPricePerKg: 260,
    currency: "TL",
  },
  laser_aluminum: {
    key: "laser_aluminum",
    labelKey: "laserMat.aluminum",
    label: "Alüminyum Sac",
    shortLabel: "Alüminyum",
    density: 2.7,
    defaultPricePerKg: 180,
    currency: "TL",
  },
  laser_galvanize: {
    key: "laser_galvanize",
    labelKey: "laserMat.galvanize",
    label: "Galvaniz Kaplı Sac",
    shortLabel: "Galvaniz",
    density: 7.85,
    defaultPricePerKg: 70,
    currency: "TL",
  },
  laser_brass_copper: {
    key: "laser_brass_copper",
    labelKey: "laserMat.brassCopper",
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

// --------------- 3D BASKI MODÜLÜ ---------------
// priceUnit: "TL/kg" | "USD/kg" | "USD/L" | "USD/g" | "EUR/kg"
// densityGperCm3 → tüketim hesabı için kullanılır.
// SLA için yoğunluk g/cm³; fiyat litre bazlı verilir (1 L = 1000 cm³).
export const PRINT3D_MATERIALS = {
  p3d_plastic: {
    key: "p3d_plastic",
    labelKey: "p3dMat.plastic",
    label: "Plastik / FDM (PLA, ABS, PETG)",
    shortLabel: "FDM Plastik",
    technology: "FDM",
    density: 1.25,
    priceUnit: "TL/kg",
    defaultPrice: 650, // ₺/kg
  },
  p3d_carbon: {
    key: "p3d_carbon",
    labelKey: "p3dMat.carbon",
    label: "Karbon Fiber / Naylon (FDM)",
    shortLabel: "Karbon/Naylon",
    technology: "FDM",
    density: 1.4,
    priceUnit: "USD/kg",
    defaultPrice: 95, // USD/kg
  },
  p3d_resin: {
    key: "p3d_resin",
    labelKey: "p3dMat.resin",
    label: "SLA Standart Reçine (Sıvı)",
    shortLabel: "SLA Reçine",
    technology: "SLA",
    density: 1.15,
    priceUnit: "USD/L",
    defaultPrice: 60, // USD/L
  },
  p3d_titanium: {
    key: "p3d_titanium",
    labelKey: "p3dMat.titanium",
    label: "Titanyum Tozu (Metal 3D / DMLS)",
    shortLabel: "Titanyum",
    technology: "DMLS",
    density: 4.43,
    priceUnit: "USD/g",
    defaultPrice: 0.45, // USD/g
  },
  p3d_steel: {
    key: "p3d_steel",
    labelKey: "p3dMat.steel",
    label: "Paslanmaz Çelik Tozu (SLM)",
    shortLabel: "Paslanmaz Toz",
    technology: "SLM",
    density: 8.0,
    priceUnit: "EUR/kg",
    defaultPrice: 110, // EUR/kg
  },
};
export const PRINT3D_MATERIAL_KEYS = Object.keys(PRINT3D_MATERIALS);

export const DEFAULT_PRINT3D_MACHINES = [
  { id: "P1", name: "FDM Bambu X1C / Prusa", hourlyRate: 25 },
  { id: "P2", name: "SLA Resin (Form 3)", hourlyRate: 45 },
  { id: "P3", name: "DMLS Metal Yazıcı", hourlyRate: 280 },
];

// Adet bazlı sabit fiyat eklentileri (3D Baskı post-processing)
export const PRINT3D_POST_OPS = {
  wireCut: {
    key: "wireCut",
    labelKey: "p3d.post.wireCut",
    label: "Tel Erozyon ile Kesme",
    defaultPrice: 80, // ₺/parça (metal baskı destek ayırma)
  },
  sandblast: {
    key: "sandblast",
    labelKey: "p3d.post.sandblast",
    label: "Kumlama",
    defaultPrice: 40, // ₺/parça
  },
  stressRelief: {
    key: "stressRelief",
    labelKey: "p3d.post.stressRelief",
    label: "Gerilim Giderme Isıl İşlemi",
    defaultPrice: 250, // ₺/parça (metal baskı standart)
  },
};
export const PRINT3D_POST_KEYS = Object.keys(PRINT3D_POST_OPS);

// --------------- FASON / EK İŞLEMLER ---------------
export const FASON_TYPES = {
  heatTreatment: { key: "heatTreatment", labelKey: "fason.heatTreatment", label: "Isıl İşlem (Sertleştirme)", defaultMode: "perKg", defaultValue: 50 },
  anodize: { key: "anodize", labelKey: "fason.anodize", label: "Eloksal Kaplama", defaultMode: "perKg", defaultValue: 30 },
  galvanize: { key: "galvanize", labelKey: "fason.galvanize", label: "Galvaniz Kaplama", defaultMode: "perKg", defaultValue: 25 },
  grinding: { key: "grinding", labelKey: "fason.grinding", label: "Taşlama", defaultMode: "fixed", defaultValue: 100 },
  hardChrome: { key: "hardChrome", labelKey: "fason.hardChrome", label: "Sert Krom Kaplama", defaultMode: "perKg", defaultValue: 90 },
  nickel: { key: "nickel", labelKey: "fason.nickel", label: "Nikel Kaplama", defaultMode: "perKg", defaultValue: 70 },
  nitriding: { key: "nitriding", labelKey: "fason.nitriding", label: "Nitrasyon", defaultMode: "perKg", defaultValue: 60 },
  blackOxide: { key: "blackOxide", labelKey: "fason.blackOxide", label: "Karartma (Siyah Oksit)", defaultMode: "perKg", defaultValue: 25 },
  powderCoat: { key: "powderCoat", labelKey: "fason.powderCoat", label: "Elektrostatik Boya", defaultMode: "perKg", defaultValue: 35 },
  sandblast: { key: "sandblast", labelKey: "fason.sandblast", label: "Kumlama", defaultMode: "fixed", defaultValue: 80 },
};
export const FASON_KEYS = Object.keys(FASON_TYPES);
export const FASON_MODES = { perKg: "KG Başı (₺/kg)", fixed: "Sabit (₺)" };
export const FASON_MODE_KEYS = { perKg: "fason.mode.perKg", fixed: "fason.mode.fixed" };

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
  camHourlyRate: 600, // CAM programlama (₺/sa)
  fixtureMinPerSetup: 15, // her ek bağlama için tek seferlik bağlama hazırlığı (dk)
  handlingMinPerSetup: 2, // her ek bağlama için parça başı söküp takma (dk)
  featureMinutes: Object.fromEntries(CNC_FEATURE_KEYS.map((k) => [k, CNC_FEATURES[k].defaultMin])),
  qcCosts: Object.fromEntries(QC_KEYS.map((k) => [k, QC_OPTIONS[k].defaultCost])),
  toleranceMult: Object.fromEntries(TOLERANCE_KEYS.map((k) => [k, TOLERANCES[k].multiplier])),
  // Freze talaş kaldırma (kaba + finiş hesabı)
  removalPct: Object.fromEntries(REMOVAL_KEYS.map((k) => [k, REMOVAL_LEVELS[k].pct])),
  millToolD: 12, // kaba işleme takım çapı (mm)
  millEfficiency: 0.6, // gerçek kesme oranı (yaklaşma, takım değişimi, hava kesme)
  // Torna
  chuckMm: 15, // ayna tutma payı (mm)
  cutoffMm: 3, // kesme kalemi genişliği (mm)
  turnRoughAp: 2, // kaba paso derinliği (mm)
  turnRoughF: 0.25, // kaba ilerleme (mm/dev)
  turnFinishF: 0.1, // finiş ilerleme (mm/dev)
  turnEfficiency: 0.6, // gerçek kesme oranı (yaklaşma, geri dönüş, takım değişimi)
  maxRpm: 4000, // tezgâhın en yüksek devri
  partOffMin: 0.8, // kesme süresi (alüminyumda, dk)
  turnFeatureMinutes: Object.fromEntries(TURN_FEATURE_KEYS.map((k) => [k, TURN_FEATURES[k].defaultMin])),
  latheRateMult: Object.fromEntries(LATHE_KEYS.map((k) => [k, LATHE_TYPES[k].rateMult])),
  surfaceMult: Object.fromEntries(SURFACE_KEYS.map((k) => [k, SURFACES[k].multiplier])),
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
  eurRate: 37, // EUR → TL dönüşümü (metal toz 3D vb.)
  // 3D BASKI MODÜLÜ AYARLARI:
  print3dPrices: Object.fromEntries(
    PRINT3D_MATERIAL_KEYS.map((k) => [k, PRINT3D_MATERIALS[k].defaultPrice]),
  ),
  print3dMachines: DEFAULT_PRINT3D_MACHINES,
  print3dPostPrices: Object.fromEntries(
    PRINT3D_POST_KEYS.map((k) => [k, PRINT3D_POST_OPS[k].defaultPrice]),
  ),
  construction: { ...CONSTRUCTION_DEFAULT_PRICES },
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
      print3dMachines:
        Array.isArray(parsed.print3dMachines) && parsed.print3dMachines.length > 0
          ? parsed.print3dMachines
          : DEFAULT_SETTINGS.print3dMachines,
      print3dPrices: {
        ...DEFAULT_SETTINGS.print3dPrices,
        ...(parsed.print3dPrices || {}),
      },
      print3dPostPrices: {
        ...DEFAULT_SETTINGS.print3dPostPrices,
        ...(parsed.print3dPostPrices || {}),
      },
      construction: {
        ...DEFAULT_SETTINGS.construction,
        ...(parsed.construction || {}),
      },
      fasonDefaults: {
        ...DEFAULT_SETTINGS.fasonDefaults,
        ...(parsed.fasonDefaults || {}),
      },
      featureMinutes: {
        ...DEFAULT_SETTINGS.featureMinutes,
        ...(parsed.featureMinutes || {}),
      },
      qcCosts: { ...DEFAULT_SETTINGS.qcCosts, ...(parsed.qcCosts || {}) },
      toleranceMult: { ...DEFAULT_SETTINGS.toleranceMult, ...(parsed.toleranceMult || {}) },
      turnFeatureMinutes: { ...DEFAULT_SETTINGS.turnFeatureMinutes, ...(parsed.turnFeatureMinutes || {}) },
      latheRateMult: { ...DEFAULT_SETTINGS.latheRateMult, ...(parsed.latheRateMult || {}) },
      removalPct: { ...DEFAULT_SETTINGS.removalPct, ...(parsed.removalPct || {}) },
      surfaceMult: { ...DEFAULT_SETTINGS.surfaceMult, ...(parsed.surfaceMult || {}) },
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
  extra = DEFAULT_CNC_EXTRA,
}) {
  const ex = { ...DEFAULT_CNC_EXTRA, ...(extra || {}) };
  const L = Number(length) || 0;
  const W = Number(width) || 0;
  const H = Number(height) || 0;
  const material = MATERIALS[materialKey] || MATERIALS.aluminum;
  const complexity = COMPLEXITY[complexityKey] || COMPLEXITY.simple;

  // Parça şekli: blok (L×G×Y), yuvarlak mil (Ø×L), boru (Ø dış, Ø iç, L)
  const shape = PART_SHAPES[ex.shape] ? ex.shape : "block";
  // Torna yalnızca yuvarlak mil ve boruda
  const isTurn = ex.process === "turn" && (shape === "round" || shape === "tube");
  // Tornada ham boy: parça + alın payı + ayna tutma payı + kesme kalemi
  const chuckMm = isTurn ? Math.max(Number(settings.chuckMm) || 0, 0) : 0;
  const cutoffMm = isTurn && ex.partOff !== false ? Math.max(Number(settings.cutoffMm) || 0, 0) : 0;
  const D = Number(ex.diameter) || 0;
  const Di = Math.min(Number(ex.innerDiameter) || 0, Math.max(D - 0.1, 0));
  const a = Math.max(Number(ex.allowanceMm) || 0, 0); // talaş payı (her yüzey, mm)
  let partVolMm3 = 0;
  let stockVolMm3 = 0;
  let dimsLabel = "";
  let stockLabel = "";
  const f1 = (v) => (Math.round(v * 10) / 10).toLocaleString("tr-TR");
  const qtyEarly = Math.max(Math.floor(Number(quantity) || 1), 1);
  let barInfo = null;
  let calcStockD = 0;
  let stockD = 0;
  if (shape === "round") {
    partVolMm3 = (Math.PI / 4) * D * D * L;
    calcStockD = D + 2 * a;
    const sD = ex.roundToStandard !== false ? nextStandardBar(calcStockD) : calcStockD;
    let sL = isTurn ? L + a + chuckMm + cutoffMm : L + 2 * a;
    // Çubuktan art arda tornalama: ayna payı çubuk başına bir kez kaybolur (son parça artığı)
    if (isTurn && ex.barFeed) {
      const barLen = Math.max(Number(ex.barLengthMm) || 3000, 100);
      const perPart = L + a + cutoffMm;
      const usable = barLen - chuckMm;
      const partsPerBar = perPart > 0 ? Math.floor(usable / perPart) : 0;
      if (partsPerBar >= 1) {
        const remnantMm = barLen - partsPerBar * perPart;
        sL = barLen / partsPerBar; // parça başına düşen çubuk boyu (artık dahil)
        barInfo = { barLen, perPart, partsPerBar, remnantMm, barsNeeded: Math.ceil(qtyEarly / partsPerBar) };
      } else {
        barInfo = { barLen, perPart, tooLong: true };
      }
    }
    stockVolMm3 = (Math.PI / 4) * sD * sD * sL;
    dimsLabel = `Ø${f1(D)} × ${f1(L)} mm`;
    stockLabel = `Ø${f1(sD)} × ${f1(sL)} mm`;
    stockD = sD;
  } else if (shape === "tube") {
    partVolMm3 = (Math.PI / 4) * (D * D - Di * Di) * L;
    const sD = D + 2 * a, sDi = Math.max(Di - 2 * a, 0), sL = isTurn ? L + a + chuckMm + cutoffMm : L + 2 * a;
    stockVolMm3 = (Math.PI / 4) * (sD * sD - sDi * sDi) * sL;
    dimsLabel = `Ø${f1(D)} / Ø${f1(Di)} × ${f1(L)} mm`;
    stockLabel = `Ø${f1(sD)} / Ø${f1(sDi)} × ${f1(sL)} mm`;
  } else {
    partVolMm3 = L * W * H;
    stockVolMm3 = (L + 2 * a) * (W + 2 * a) * (H + 2 * a);
    dimsLabel = `${f1(L)} × ${f1(W)} × ${f1(H)} mm`;
    stockLabel = `${f1(L + 2 * a)} × ${f1(W + 2 * a)} × ${f1(H + 2 * a)} mm`;
  }

  // Freze: dış ölçünün (zarf) bir kısmı talaş olarak kalkar → net parça hacmi küçülür
  const envelopeVolMm3 = partVolMm3;
  let removalPct = 0;
  let removalKey = null;
  if (!isTurn) {
    removalKey = ex.removal === "custom" || REMOVAL_LEVELS[ex.removal] ? ex.removal : "medium";
    const rp = { ...DEFAULT_SETTINGS.removalPct, ...(settings.removalPct || {}) };
    const raw = removalKey === "custom" ? Number(ex.removalCustom) : Number(rp[removalKey]);
    removalPct = Math.min(Math.max(Number.isFinite(raw) ? raw : REMOVAL_LEVELS.medium.pct, 0), 95);
    partVolMm3 = envelopeVolMm3 * (1 - removalPct / 100);
  }

  const volumeMm3 = partVolMm3;
  const volumeCm3 = volumeMm3 / 1000;
  const stockVolumeCm3 = stockVolMm3 / 1000;
  const partWeightKg = (partVolMm3 * material.density) / 1_000_000;
  // Malzeme bedeli ham malzeme (talaş payı dahil) üzerinden
  const weightKg = (stockVolMm3 * material.density) / 1_000_000;
  const removedVolumeCm3 = Math.max(stockVolumeCm3 - volumeCm3, 0);

  const pricePerKg = settings.prices[materialKey] ?? material.defaultPricePerKg;
  const rawMaterialCost = weightKg * pricePerKg;
  const scrapPct = Number(settings.scrapPct) || 0;
  const scrapCost = rawMaterialCost * (scrapPct / 100);
  const materialCost = rawMaterialCost + scrapCost;

  const baseSpeed = Number(settings.baseSpeed) || 1;
  let baseMachiningMin = 0;

  // ---- FREZE: kaba + finiş süresi ----
  // Kaba: kaldırılan hacim ÷ talaş kaldırma hızı (Q = Vf × ap × ae), takım Ø12 karbür parmak freze
  // Finiş: işlenen yüzey alanı ÷ finiş hızı (Vf × yan adım)
  let milling = null;
  if (!isTurn) {
    const cd = CUTTING_DATA[materialKey];
    const eff = Math.min(Math.max(Number(settings.millEfficiency) || 0.6, 0.1), 1);
    const Dt = Math.max(Number(settings.millToolD) || 12, 1);
    let Q, vfFin;
    if (cd) {
      const z = 3;
      const n = (1000 * cd.vc) / (Math.PI * Dt);
      const fz = cd.fz * Math.min(Math.max(Dt / 10, 0.3), 2);
      const vf = n * z * fz; // mm/dk
      Q = (vf * (Dt / 2) * (Dt / 2)) / 1000; // kaba talaş kaldırma, cm³/dk
      vfFin = vf * 0.8; // finiş ilerlemesi, mm/dk
    } else {
      // Kesme verisi olmayan malzeme (ör. temperli cam): işlenebilirliğe göre kaba tahmin
      Q = 20 / material.machinability;
      vfFin = 1000 / material.machinability;
    }
    // İşlenen yüzeyler: üst yüzey + yan duvarlar + cep tabanı/duvarları (talaş miktarına göre)
    // Alt yüzey ikinci bağlamada işlenir (bağlama sayısı ile eklenir)
    const bx = shape === "block" ? L : L;
    const by = shape === "block" ? W : D;
    const bz = shape === "block" ? H : D;
    const topMm2 = bx * by;
    const perimeter = 2 * (bx + by);
    const wallPasses = Math.max(Math.ceil(bz / (1.5 * Dt)), 1);
    const faceMin = topMm2 / (vfFin * 0.6 * Dt);
    const wallMin = (perimeter * wallPasses) / vfFin;
    const pocketMin = ((removalPct / 100) * topMm2 * 2) / (vfFin * 0.3 * Dt);
    const roughVolCm3 = Math.max(stockVolMm3 - partVolMm3, 0) / 1000;
    const roughMin = Q > 0 ? roughVolCm3 / (Q * eff) : 0;
    const finishMin = vfFin > 0 ? (faceMin + wallMin + pocketMin) / eff : 0;
    const areaCm2 = (topMm2 + perimeter * bz) / 100;
    milling = { roughVolCm3, roughMin, finishMin, areaCm2, q: Q * eff };
    baseMachiningMin = ((roughMin + finishMin) * complexity.multiplier) / baseSpeed;
  }

  // ---- TORNA: kaba + finiş süresi geometriden hesaplanır ----
  // Kaba: kaldırılacak hacim ÷ talaş kaldırma hızı (Q = Vc × ap × f)
  // Finiş: yüzey uzunluğu ÷ (devir × ilerleme), devir tezgâhın üst sınırını aşamaz
  let turning = null;
  if (isTurn) {
    // Tornada kesici uç (kaplamalı karbür) kesme hızı
    const vcBase =
      (INSERT_DATA[materialKey] && INSERT_DATA[materialKey].vc) ||
      (CUTTING_DATA[materialKey] && CUTTING_DATA[materialKey].vc) ||
      150 / material.machinability;
    const ap = Math.max(Number(settings.turnRoughAp) || 2, 0.1);
    const fR = Math.max(Number(settings.turnRoughF) || 0.25, 0.01);
    const fF = Math.max(Number(settings.turnFinishF) || 0.1, 0.01);
    const eff = Math.min(Math.max(Number(settings.turnEfficiency) || 0.6, 0.1), 1);
    const maxRpm = Math.max(Number(settings.maxRpm) || 4000, 100);
    const sD = shape === "round" && ex.roundToStandard !== false ? nextStandardBar(D + 2 * a) : D + 2 * a;
    const sDi = shape === "tube" ? Math.max(Di - 2 * a, 0) : 0;
    const cutLen = L + a; // alın payı dahil işlenen boy
    const machinedStock = (Math.PI / 4) * (sD * sD - sDi * sDi) * cutLen;
    const roughVolCm3 = Math.max(machinedStock - partVolMm3, 0) / 1000;
    const q = vcBase * ap * fR * eff; // cm³/dk
    const roughMin = q > 0 ? roughVolCm3 / q : 0;
    const rpmAt = (d) => Math.min((1000 * vcBase * 1.2) / (Math.PI * Math.max(d, 1)), maxRpm);
    const odMin = L / (rpmAt(D) * fF);
    const faceMin = (D / 2) / (rpmAt(D * 0.6) * fF);
    const idMin = shape === "tube" && Di > 0 ? L / (rpmAt(Di) * fF) : 0;
    const finishMin = (odMin + faceMin + idMin) / eff;
    turning = { vc: vcBase, roughVolCm3, roughMin, finishMin, rpm: rpmAt(D) };
    baseMachiningMin = (roughMin + finishMin) * complexity.multiplier / baseSpeed;
  }

  // İşlem detayları: delik, diş, cep, kanal, pah — malzemeye göre ölçeklenir
  const featMins = { ...DEFAULT_SETTINGS.featureMinutes, ...(settings.featureMinutes || {}) };
  const featureBreakdown = {};
  let featureTimeMin = 0;
  const latheType = LATHE_TYPES[ex.latheType] ? ex.latheType : "xz";
  let liveOnMill = 0; // 2 eksen tornada canlı takım işi → frezede ek bağlama
  if (isTurn) {
    const tMins = { ...DEFAULT_SETTINGS.turnFeatureMinutes, ...(settings.turnFeatureMinutes || {}) };
    TURN_FEATURE_KEYS.forEach((k) => {
      const count = Math.max(Math.floor(Number(ex.turnFeatures?.[k]) || 0), 0);
      const per = (Number(tMins[k]) || 0) * material.machinability / baseSpeed;
      featureBreakdown[k] = { count, minutes: count * per };
      featureTimeMin += count * per;
      const f = TURN_FEATURES[k];
      if (count > 0 && f.live && (latheType === "xz" || (f.needsY && latheType === "c"))) liveOnMill += 1;
    });
    if (ex.partOff !== false) {
      const per = (Number(settings.partOffMin) || 0) * material.machinability / baseSpeed;
      featureBreakdown.partOff = { count: 1, minutes: per };
      featureTimeMin += per;
    }
  } else {
    CNC_FEATURE_KEYS.forEach((k) => {
      const count = Math.max(Math.floor(Number(ex.features?.[k]) || 0), 0);
      const per = (Number(featMins[k]) || 0) * material.machinability / baseSpeed;
      featureBreakdown[k] = { count, minutes: count * per };
      featureTimeMin += count * per;
    });
  }

  // Tolerans ve yüzey kalitesi süreyi uzatır
  const tolerance = TOLERANCES[ex.tolerance] || TOLERANCES.general;
  const surface = SURFACES[ex.surface] || SURFACES.ra32;
  const tolMult = Number(settings.toleranceMult?.[tolerance.key]) || tolerance.multiplier;
  const surfMult = Number(settings.surfaceMult?.[surface.key]) || surface.multiplier;
  const qualityMult = tolMult * surfMult;

  // Bağlama sayısı: her ek bağlama parça başına söküp-takma süresi ekler
  const userSetups = Math.max(Math.floor(Number(ex.setups) || 1), 1);
  // 2 eksen tornada canlı takım gerektiren işler frezede ayrı bağlamada yapılır
  const autoSetups = liveOnMill > 0 ? 1 : 0;
  const setups = userSetups + autoSetups;
  const extraSetups = setups - 1;
  const handlingMin = extraSetups * (Number(settings.handlingMinPerSetup) || 0);

  const machiningTimeMin = (baseMachiningMin + featureTimeMin) * qualityMult + handlingMin;

  // Selected machine drives hourly rate (machine park)
  const machines =
    Array.isArray(settings.machines) && settings.machines.length > 0
      ? settings.machines
      : DEFAULT_MACHINES;
  const machine =
    machines.find((m) => m.id === selectedMachineId) || machines[0];
  const latheRateMult = isTurn
    ? Number(settings.latheRateMult?.[latheType]) || LATHE_TYPES[latheType].rateMult
    : 1;
  const hourlyRate =
    (Number(machine?.hourlyRate) || Number(settings.machineHourlyRate) || 650) * latheRateMult;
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
      cost = mode === "perKg" ? partWeightKg * value : value;
    }
    fasonBreakdown[k] = { active, mode, value, cost };
    fasonCost += cost;
  });

  // Setup / Programlama — sabit, adet üzerine bölünür
  const qty = Math.max(Math.floor(Number(quantity) || 1), 1);
  // Tek seferlik giderler: setup + CAM programlama + ek bağlama hazırlığı + kalite kontrol
  const baseSetupCost = Number(settings.setupCost) || 0;
  const camMinutes = Math.max(Number(ex.camMinutes) || 0, 0);
  const camCost = (camMinutes / 60) * (Number(settings.camHourlyRate) || 0);
  const fixtureCost = extraSetups * (Number(settings.fixtureMinPerSetup) || 0) * minuteRate;
  const qcCosts = { ...DEFAULT_SETTINGS.qcCosts, ...(settings.qcCosts || {}) };
  const qcBreakdown = {};
  let qcCost = 0;
  QC_KEYS.forEach((k) => {
    const on = !!ex.qc?.[k];
    const cost = on ? Number(qcCosts[k]) || 0 : 0;
    qcBreakdown[k] = { active: on, cost };
    qcCost += cost;
  });
  const setupCostTotal = baseSetupCost + camCost + fixtureCost + qcCost;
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
    baseSetupCost,
    camMinutes,
    camCost,
    fixtureCost,
    qcCost,
    qcBreakdown,
    shape,
    dimsLabel,
    stockLabel,
    allowanceMm: a,
    stockVolumeCm3,
    removedVolumeCm3,
    partWeightKg,
    baseMachiningMin,
    featureTimeMin,
    isTurn,
    turning,
    milling,
    removalPct,
    removalKey,
    envelopeVolumeCm3: envelopeVolMm3 / 1000,
    barInfo,
    calcStockD,
    stockD,
    latheType,
    latheRateMult,
    autoSetups,
    chuckMm,
    cutoffMm,
    featureBreakdown,
    handlingMin,
    setups,
    tolerance,
    surface,
    qualityMult,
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

// Aynı parçanın farklı adetlerde birim ve toplam fiyatı
export function quantityTiers(params, tiers = QUANTITY_TIERS) {
  const base = calculateQuote({ ...params, quantity: 1 });
  return tiers.map((q) => {
    const r = calculateQuote({ ...params, quantity: q });
    return {
      quantity: q,
      unit: r.customerPrice,
      total: r.totalOrderPrice,
      savingPct: base.customerPrice > 0 ? (1 - r.customerPrice / base.customerPrice) * 100 : 0,
    };
  });
}

// --------------- 3D PRINT CALCULATION ---------------
// Input UI fields:
//   materialKey ∈ PRINT3D_MATERIAL_KEYS
//   netVolumeCm3       — net parça hacmi (cm³)
//   supportVolumeCm3   — destek yapısı hacmi (cm³)
//   printTimeHours     — toplam baskı süresi (saat)
//   selectedMachineId  — settings.print3dMachines'ten
//   postOps            — { wireCut: {active, count}, sandblast: {active, count}, stressRelief: {active, count} }
// Common (her modülde): quantity, postProcesses (Fason — opsiyonel)
export function calculate3DPrintQuote({
  materialKey,
  netVolumeCm3,
  supportVolumeCm3,
  printTimeHours,
  selectedMachineId = null,
  postOps = {},
  quantity = 1,
  postProcesses = {},
  settings,
}) {
  const mat = PRINT3D_MATERIALS[materialKey] || PRINT3D_MATERIALS.p3d_plastic;
  const netV = Math.max(Number(netVolumeCm3) || 0, 0);
  const supV = Math.max(Number(supportVolumeCm3) || 0, 0);
  const totalV = netV + supV;
  const printHours = Math.max(Number(printTimeHours) || 0, 0);

  // 1) Toplam Harcanan Malzeme (Gram) = (Net + Destek) * Yoğunluk
  // Hacim cm³ × yoğunluk g/cm³ = gram
  const totalGrams = totalV * Number(mat.density || 0);

  // 2) Malzeme Maliyeti — fiyat birimine göre gram-fiyatı türet (₺/g)
  const unitPrice =
    settings.print3dPrices?.[materialKey] ?? mat.defaultPrice;
  const usdRate = Number(settings.usdRate) || 34;
  const eurRate = Number(settings.eurRate) || 37;
  let pricePerGramTL = 0;
  let currencyHint = null;
  switch (mat.priceUnit) {
    case "TL/kg":
      pricePerGramTL = Number(unitPrice) / 1000;
      break;
    case "USD/kg":
      pricePerGramTL = (Number(unitPrice) * usdRate) / 1000;
      currencyHint = `${unitPrice} USD/kg × ${usdRate} = ${formatNumber(Number(unitPrice) * usdRate, 2)} ₺/kg`;
      break;
    case "USD/L":
      // 1 L = 1000 cm³ → ₺/cm³ = USD/L × kur / 1000 → ₺/g = (₺/cm³) / yoğunluk
      pricePerGramTL =
        ((Number(unitPrice) * usdRate) / 1000) / Number(mat.density || 1);
      currencyHint = `${unitPrice} USD/L × ${usdRate} = ${formatNumber(Number(unitPrice) * usdRate, 2)} ₺/L`;
      break;
    case "USD/g":
      pricePerGramTL = Number(unitPrice) * usdRate;
      currencyHint = `${unitPrice} USD/g × ${usdRate} = ${formatNumber(Number(unitPrice) * usdRate, 4)} ₺/g`;
      break;
    case "EUR/kg":
      pricePerGramTL = (Number(unitPrice) * eurRate) / 1000;
      currencyHint = `${unitPrice} EUR/kg × ${eurRate} = ${formatNumber(Number(unitPrice) * eurRate, 2)} ₺/kg`;
      break;
    default:
      pricePerGramTL = 0;
  }

  const rawMaterialCost = totalGrams * pricePerGramTL;
  const scrapPct = Number(settings.scrapPct) || 0;
  const scrapCost = rawMaterialCost * (scrapPct / 100);
  const materialCost = rawMaterialCost + scrapCost;

  // 3) Makine / Amortisman Maliyeti = Saat × Saatlik Elektrik/Yıpranma
  const machines =
    Array.isArray(settings.print3dMachines) && settings.print3dMachines.length > 0
      ? settings.print3dMachines
      : DEFAULT_PRINT3D_MACHINES;
  const machine =
    machines.find((m) => m.id === selectedMachineId) || machines[0];
  const hourlyRate = Number(machine?.hourlyRate) || 25;
  const machineCost = printHours * hourlyRate;

  // 4) Post-Processing (adet bazlı sabit fiyat)
  const postBreakdown = {};
  let postOpsCost = 0;
  PRINT3D_POST_KEYS.forEach((k) => {
    const def = settings.print3dPostPrices?.[k] ?? PRINT3D_POST_OPS[k].defaultPrice;
    const op = postOps?.[k] || {};
    const active = !!op.active;
    const count = Math.max(Math.floor(Number(op.count) || 0), 0);
    const cost = active ? count * Number(def) : 0;
    postBreakdown[k] = { active, count, unitPrice: Number(def), cost };
    postOpsCost += cost;
  });

  // Common ortak işçilik kavramı: makine + post-process baskı sonrası operasyonlar
  const machiningCost = machineCost + postOpsCost;
  const machiningTimeMin = printHours * 60;
  const minuteRate = hourlyRate / 60;

  // FASON (ortak — opsiyonel olarak modüller arası geçer)
  const fasonBreakdown = {};
  let fasonCost = 0;
  FASON_KEYS.forEach((k) => {
    const pp = postProcesses?.[k] || {};
    const active = !!pp.active;
    const mode = pp.mode || FASON_TYPES[k].defaultMode;
    const value = Number(pp.value) || 0;
    let cost = 0;
    if (active) {
      // perKg → kg, totalGrams/1000
      cost = mode === "perKg" ? (totalGrams / 1000) * value : value;
    }
    fasonBreakdown[k] = { active, mode, value, cost };
    fasonCost += cost;
  });

  // Setup (kalibre/print hazırlama) — adete bölünür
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
    moduleId: "print3d",
    volumeCm3: totalV,
    weightKg: totalGrams / 1000,
    pricePerKg: pricePerGramTL * 1000,
    rawMaterialCost,
    scrapCost,
    scrapPct,
    materialCost,
    machiningTimeMin,
    machiningCost,
    minuteRate,
    hourlyRate,
    machine,
    // print3d-spesifik:
    print3dTechnology: mat.technology,
    print3dPriceUnit: mat.priceUnit,
    print3dNetVolume: netV,
    print3dSupportVolume: supV,
    print3dTotalGrams: totalGrams,
    print3dPrintHours: printHours,
    print3dMachineCost: machineCost,
    print3dPostOpsCost: postOpsCost,
    print3dPostBreakdown: postBreakdown,
    materialCurrencyHint: currencyHint,
    // ortak çıktı:
    toolingCost: 0,
    toolingBreakdown: {},
    toolWearModel: "perPart",
    coatingCost: 0,
    logisticsCost: 0,
    postProcessingCost: postOpsCost,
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
    complexity: { label: mat.technology, multiplier: 1 },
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
