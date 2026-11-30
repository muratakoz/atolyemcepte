// Atölye rehberi verileri: kesme değerleri, diş tablosu, malzeme notları, toleranslar.
// Değerler karbür takım için yaklaşık başlangıç değerleridir; takım üreticisinin kataloğu önceliklidir.

// Vc: karbür parmak freze kesme hızı (m/dk), fz: Ø10 mm için diş başı ilerleme (mm/diş)
// drill: matkapta devir başı ilerleme katsayısı (f = D × drill, mm/dev)
export const CUTTING_DATA = {
  aluminum: { vc: 300, fz: 0.06, drill: 0.02 },
  aluminum7075: { vc: 250, fz: 0.05, drill: 0.02 },
  steel: { vc: 140, fz: 0.04, drill: 0.015 },
  steel1040: { vc: 160, fz: 0.04, drill: 0.015 },
  freeCutting: { vc: 220, fz: 0.05, drill: 0.018 },
  steel4140: { vc: 120, fz: 0.035, drill: 0.013 },
  stainless: { vc: 90, fz: 0.03, drill: 0.012 },
  stainless316: { vc: 80, fz: 0.03, drill: 0.012 },
  brass: { vc: 200, fz: 0.05, drill: 0.02 },
  copper: { vc: 150, fz: 0.04, drill: 0.018 },
  titanium: { vc: 50, fz: 0.03, drill: 0.01 },
  castIron: { vc: 120, fz: 0.05, drill: 0.018 },
  kestamid: { vc: 250, fz: 0.08, drill: 0.025 },
  delrin: { vc: 250, fz: 0.08, drill: 0.025 },
  teflon: { vc: 200, fz: 0.08, drill: 0.025 },
  fiber: { vc: 150, fz: 0.05, drill: 0.02 },
  mdf: { vc: 400, fz: 0.1, drill: 0.03 },
  hardwood: { vc: 350, fz: 0.08, drill: 0.03 },
  acrylic: { vc: 250, fz: 0.06, drill: 0.02 },
  polycarbonate: { vc: 200, fz: 0.06, drill: 0.02 },
};

// Kaplamalı karbür kesici uç (uçlu freze ve torna) için kesme hızı (m/dk) ve uçlu frezede uç başı ilerleme (mm/uç)
// Ahşap/MDF için kesici uç kullanılmaz → tabloda yok
export const INSERT_DATA = {
  aluminum: { vc: 500, fz: 0.15 },
  aluminum7075: { vc: 450, fz: 0.15 },
  steel: { vc: 200, fz: 0.15 },
  steel1040: { vc: 210, fz: 0.15 },
  freeCutting: { vc: 260, fz: 0.15 },
  steel4140: { vc: 170, fz: 0.12 },
  stainless: { vc: 160, fz: 0.12 },
  stainless316: { vc: 150, fz: 0.12 },
  brass: { vc: 300, fz: 0.15 },
  copper: { vc: 250, fz: 0.12 },
  titanium: { vc: 60, fz: 0.1 },
  castIron: { vc: 180, fz: 0.18 },
  kestamid: { vc: 300, fz: 0.15 },
  delrin: { vc: 300, fz: 0.15 },
  teflon: { vc: 250, fz: 0.15 },
  fiber: { vc: 200, fz: 0.12 },
  acrylic: { vc: 300, fz: 0.12 },
  polycarbonate: { vc: 250, fz: 0.12 },
};

export const TOOL_MATERIALS = {
  carbide: { key: "carbide", labelKey: "guide.tool.carbide", label: "Karbür", factor: 1 },
  hss: { key: "hss", labelKey: "guide.tool.hss", label: "HSS", factor: 0.35 },
  // Sermet, seramik, CBN, PCD: malzemeye çok bağlı olduğu için tablo değeri verilmez, katalog değeri istenir
  other: { key: "other", labelKey: "guide.tool.other", label: "Diğer", factor: null },
};

export const MILL_TYPES = {
  end: { key: "end", labelKey: "guide.mill.end", label: "Parmak freze" },
  insert: { key: "insert", labelKey: "guide.mill.insert", label: "Uçlu freze" },
};

// Devir ve ilerleme hesabı
// op: mill | drill | turn · millType: end (parmak) | insert (uçlu)
// vcOverride / chipOverride: kullanıcı takım kataloğundaki değeri girerse tablo yerine o kullanılır
export function cuttingCalc({ materialKey, diameter, flutes, op = "mill", tool = "carbide", millType = "end", vcOverride, chipOverride }) {
  const d = CUTTING_DATA[materialKey];
  const D = Number(diameter) || 0;
  const z = Math.max(Math.floor(Number(flutes) || 1), 1);
  if (!d || D <= 0) return null;
  const tm = TOOL_MATERIALS[tool] || TOOL_MATERIALS.carbide;
  const useInsert = (op === "mill" && millType === "insert") || op === "turn";
  const ins = INSERT_DATA[materialKey];
  if (useInsert && !ins && !(Number(vcOverride) > 0)) return { unsupported: true };
  // Tablo kesme hızı
  let vcTable = null;
  if (tm.factor != null) {
    const base = useInsert ? ins.vc : op === "drill" ? d.vc * 0.6 : d.vc;
    vcTable = base * tm.factor;
  }
  const vc = Number(vcOverride) > 0 ? Number(vcOverride) : vcTable;
  // "Diğer" takımda katalog değeri olmadan hesap yapılmaz
  if (!(vc > 0)) return { needsCatalog: true };
  const rpm = (1000 * vc) / (Math.PI * D);
  if (op === "turn") {
    // Torna: D = iş parçası çapı, f = devir başı ilerleme (mm/dev)
    const fTable = 0.2;
    const f = Number(chipOverride) > 0 ? Number(chipOverride) : fTable;
    return { vc, vcTable, rpm, feedPerRev: f, chipTable: fTable, feed: rpm * f };
  }
  if (op === "drill") {
    const fTable = D * d.drill;
    const f = Number(chipOverride) > 0 ? Number(chipOverride) : fTable;
    return { vc, vcTable, rpm, feedPerRev: f, chipTable: fTable, feed: rpm * f };
  }
  const fzTable = useInsert ? ins.fz : d.fz * Math.min(Math.max(D / 10, 0.3), 2);
  const fz = Number(chipOverride) > 0 ? Number(chipOverride) : fzTable;
  return { vc, vcTable, rpm, fz, chipTable: fzTable, feed: rpm * z * fz };
}

// Metrik kaba diş: [ölçü, hatve, kılavuz matkabı, geçiş deliği (orta)]
export const METRIC_COARSE = [
  ["M2", 0.4, 1.6, 2.4],
  ["M2,5", 0.45, 2.05, 2.9],
  ["M3", 0.5, 2.5, 3.4],
  ["M4", 0.7, 3.3, 4.5],
  ["M5", 0.8, 4.2, 5.5],
  ["M6", 1.0, 5.0, 6.6],
  ["M8", 1.25, 6.8, 9.0],
  ["M10", 1.5, 8.5, 11.0],
  ["M12", 1.75, 10.2, 13.5],
  ["M14", 2.0, 12.0, 15.5],
  ["M16", 2.0, 14.0, 17.5],
  ["M18", 2.5, 15.5, 20.0],
  ["M20", 2.5, 17.5, 22.0],
  ["M22", 2.5, 19.5, 24.0],
  ["M24", 3.0, 21.0, 26.0],
];
// Metrik ince diş: [ölçü, hatve, kılavuz matkabı]
export const METRIC_FINE = [
  ["M8 × 1", 1.0, 7.0],
  ["M10 × 1", 1.0, 9.0],
  ["M10 × 1,25", 1.25, 8.8],
  ["M12 × 1,25", 1.25, 10.8],
  ["M12 × 1,5", 1.5, 10.5],
  ["M14 × 1,5", 1.5, 12.5],
  ["M16 × 1,5", 1.5, 14.5],
  ["M20 × 1,5", 1.5, 18.5],
  ["M24 × 2", 2.0, 22.0],
];

// Malzeme notları (işleme ipuçları ve kullanım alanı)
export const MATERIAL_NOTES = {
  aluminum: "Genel amaçlı, kolay işlenir. Talaş sıvanmasına karşı keskin ve parlak takım kullanın.",
  aluminum7075: "Yüksek mukavemetli; havacılık, kalıp ve fikstür parçaları. 6061'den daha iyi yüzey verir.",
  steel: "Orta karbonlu imalat çeliği. Isıl işlem görebilir; bol soğutma sıvısıyla işleyin.",
  steel1040: "Genel makine parçaları, miller ve cıvatalar. Kolay işlenir, ısıl işlem görebilir.",
  freeCutting: "Kükürt ve kurşun katkılı; talaşı kırılır, tornada çok hızlı işlenir. Seri torna parçaları için ilk tercih. Kaynak ve ısıl işleme uygun değildir.",
  steel4140: "Krom-molibden ıslah çeliği; mil, dişli ve yüksek dayanımlı parçalar. 1050'den zor işlenir, ıslah edilmiş halde daha da sertleşir.",
  stainless: "İşlerken sertleşir. Düşük devir, sabit ve kesintisiz ilerleme; takımı yerinde bekletmeyin.",
  stainless316: "Gıda, kimya ve denizcilik için. 304'ten daha zor işlenir, takım ömrü kısadır.",
  brass: "Çok kolay işlenir, talaşı kırılır. Sıfır talaş açılı takım uygun; delerken matkap çekmesine dikkat.",
  copper: "Yumuşak ve yapışkandır. Çok keskin takım ve bol soğutma gerekir.",
  titanium: "Isıyı takıma verir. Düşük kesme hızı, yüksek basınçlı soğutma ve sağlam bağlama şart.",
  castIron: "Kuru işlenebilir, toz yapar. Aspirasyon kullanın, makine kızaklarını koruyun.",
  kestamid: "Aşınmaya dayanıklı; dişli, burç ve makara. Isınınca genleşir, son ölçüyü soğuyunca alın.",
  delrin: "Ölçü kararlılığı yüksek ve çok iyi işlenir. Hassas plastik parçalar için ilk tercih.",
  teflon: "Kaygan ve yumuşaktır, baskı altında sünebilir. Sıkı toleransı tutturmak zordur.",
  fiber: "Elektrik yalıtım malzemesi. Tozu zararlıdır; maske ve aspirasyon kullanın.",
  mdf: "Ucuz ve düzgün yüzeyli. Kompresyon freze ile temiz kenar alınır, tozu yoğundur.",
  hardwood: "Lif yönüne dikkat edin. Yukarı/aşağı spiral freze ile kenar yırtılmasını önleyin.",
  acrylic: "Tek ağızlı (O-flute) freze ile parlak kenar. Isınırsa erir; ilerlemeyi düşürmeyin.",
  polycarbonate: "Darbeye dayanıklıdır, akrilik gibi çatlamaz. Kesme ısısını düşük tutun.",
  temperedGlass: "Temperli cam sonradan kesilemez ve delinemez. Tüm işlemler tavlı camda yapılıp sonra temperlenir.",
};

// ISO 2768 genel toleranslar (± mm): [aralık, f, m, c, v]
export const ISO2768 = [
  ["0,5 – 3", "0,05", "0,1", "0,2", "—"],
  ["3 – 6", "0,05", "0,1", "0,3", "0,5"],
  ["6 – 30", "0,1", "0,2", "0,5", "1"],
  ["30 – 120", "0,15", "0,3", "0,8", "1,5"],
  ["120 – 400", "0,2", "0,5", "1,2", "2,5"],
  ["400 – 1000", "0,3", "0,8", "2", "4"],
  ["1000 – 2000", "0,5", "1,2", "3", "6"],
];

// ISO 286 — H7 delik ve h6 mil toleransı (µm): [aralık, H7 üst, h6 alt]
export const ISO286 = [
  ["3 – 6", "+12", "−8"],
  ["6 – 10", "+15", "−9"],
  ["10 – 18", "+18", "−11"],
  ["18 – 30", "+21", "−13"],
  ["30 – 50", "+25", "−16"],
  ["50 – 80", "+30", "−19"],
  ["80 – 120", "+35", "−22"],
  ["120 – 180", "+40", "−25"],
];

// Yaygın geçmeler
export const FITS = [
  ["H7 / g6", "Hareketli geçme", "Kayan miller, kılavuz pimler"],
  ["H7 / h6", "Kayar geçme", "Elle takılıp sökülen parçalar"],
  ["H7 / k6", "Geçiş geçmesi", "Rulman iç bileziği, kaplin"],
  ["H7 / p6", "Sıkı geçme", "Pres ile takılan burç ve dişli"],
];

// Yüzey pürüzlülüğü
export const ROUGHNESS = [
  ["Ra 6,3", "Kaba frezeleme / tornalama"],
  ["Ra 3,2", "Standart talaşlı işleme"],
  ["Ra 1,6", "İnce finiş, sızdırmazlık yüzeyleri"],
  ["Ra 0,8", "Taşlama, rulman yatakları"],
  ["Ra 0,4", "Hassas taşlama, honlama, parlatma"],
];

// Torna eksenleri ve tezgâh kabiliyetleri
export const LATHE_AXES = [
  ["Z", "Fener mili (iş mili) ekseni boyunca boyuna hareket. Aynaya doğru −Z, puntaya doğru +Z."],
  ["X", "Takımın iş mili eksenine dik, çap yönündeki hareketi. Merkeze doğru −X, merkezden uzağa +X."],
  ["C", "Aynanın (iş milinin) açısal olarak döndürülüp konumlanması. Canlı takımla alında ve çevrede delik, kanal açılır."],
  ["Y", "X ve Z eksenlerine dik hareket. Merkez dışı delik, frezeleme ve düz yüzey tek bağlamada yapılır."],
];
export const LATHE_CONFIGS = [
  ["2 eksen", "X · Z", "Dış/iç çap, alın, kanal, vida açma, eksenel delik"],
  ["3 eksen", "X · Z · C", "Yukarıdakiler + canlı takımla alında ve çevrede delik, merkezden geçen kanal"],
  ["4 eksen", "X · Z · C · Y", "Yukarıdakiler + merkez dışı delik, düz yüzey, kama kanalı"],
  ["Çift taret", "X1 · Z1 · X2 · Z2", "İki takım aynı anda keser; seri üretimde süre kısalır"],
];
