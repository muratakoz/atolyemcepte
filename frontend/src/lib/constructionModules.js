// AtölyemCepte — İnşaat Modülü kayıt defteri (Generic Registry)
// 3 ana klasör · 11 alt modül · her biri için: inputs şeması + calculate() →
//   { materials: [{key,label,qty,unit,unitPrice,cost}], laborCost, laborDetails }
// Sağ taraftaki ortak Maliyet Özet Paneli normalize edilmiş result ile beslenir.

export const CONSTRUCTION_FOLDERS = [
  {
    id: "kaba",
    label: "Kaba Yapı",
    sub: "Çelik · Beton · Duvar · Çatı",
  },
  {
    id: "ince",
    label: "İnce İşler",
    sub: "Alçıpan · Zemin · Sıva · Doğrama",
  },
  {
    id: "mep",
    label: "Mekanik & Elektrik",
    sub: "Elektrik · Sıhhi · Isıtma",
  },
  {
    id: "dis",
    label: "Dış Cephe & Çevre",
    sub: "Mantolama · Kilit Taşı · Bordür",
  },
];

// Kalem bazında fire oranı (%). İçinde zaten fire hesabı olan kalemlerde 0
// (çelik ×1.05, duvar ×1.05, zemin seçilebilir fire). Ayarlardan değiştirilebilir.
export const CONS_WASTE_DEFAULTS = {
  steel: 0,
  betonarme: 3,
  duvar: 0,
  cati: 5,
  alcipan: 5,
  zemin: 0,
  sivaboya: 5,
  kapiPencere: 0,
  elektrik: 5,
  sihhi: 3,
  isitma: 3,
  hafriyat: 0,
  yikim: 0,
  sap: 5,
  fayans: 10,
  mantolama: 5,
  peyzaj: 5,
};

// Çelik profil ağırlık veritabanı (kg/m)
export const STEEL_PROFILES = {
  IPE200: { label: "IPE 200", kgPerM: 22.4 },
  HEA100: { label: "HEA 100", kgPerM: 16.7 },
  NPU140: { label: "NPU 140", kgPerM: 16.0 },
  KutuProfil: { label: "Kutu Profil 80×80×4", kgPerM: 9.41 },
};

// İnşaat varsayılan birim fiyatları (admin'de düzenlenir)
export const CONSTRUCTION_DEFAULT_PRICES = {
  // Çelik Yapı
  steelPerKg: 32, // ₺/kg
  steelLaborPerM: 120, // ₺/m (kesim/kaynak birim ücreti)
  // Beton & Demir
  concretePerM3: 2200, // ₺/m³
  rebarPerTon: 38000, // ₺/ton
  formworkPerM2: 450, // ₺/m² kalıp
  concreteLaborPerM3: 350, // ₺/m³ döküm işçiliği
  // Duvar Örme
  tuglaPiece: 6.5, // ₺/adet
  ytongPiece: 22, // ₺/adet
  masonryLaborPerM2: 280, // ₺/m²
  // Çatı & İzolasyon
  kiremitPiece: 4.5, // ₺/adet
  membranRolu: 1850, // ₺/rulo (9 m²)
  mantolamaPerM2: 320, // ₺/m² strafor
  roofLaborPerM2: 220, // ₺/m²
  // Alçıpan & Tavan (Knauf)
  alcipanFXPerM2: 145, // FX Beyaz
  alcipanWRPerM2: 195, // WR Yeşil (suya dayanıklı)
  alcipanGKFPerM2: 260, // GKF Kırmızı (yangına dayanıklı)
  knaufProfilePerM: 35, // DC/TC/DU/TU profil ortalama ₺/m
  knaufScrewEach: 0.45, // ₺/adet vida
  alcipanLaborPerM2: 180, // ₺/m²
  // Zemin Kaplama
  kalekimTorba25kg: 280, // ₺/torba
  flooringLaborPerM2: 220, // ₺/m²
  // Sıva & Boya
  paintBucket15L: 1850, // ₺/kova
  sivaTorba: 95, // ₺/torba
  paintLaborPerM2: 90, // ₺/m²
  // Kapı & Pencere
  pvcPerM: 850, // ₺/m PVC profil
  glassPerM2: 320, // ₺/m² cam
  doorPriceIc: 4500, // ₺/adet iç oda kapısı
  doorPriceSteel: 18000, // ₺/adet çelik kapı
  doorMontajLabor: 350, // ₺/doğrama montaj işçiliği
  // Elektrik Tesisatı
  spiralBoruPerM: 18, // ₺/m
  kablo15PerM: 22, // ₺/m 1.5mm
  kablo25PerM: 38, // ₺/m 2.5mm
  prizEach: 65, // ₺/adet
  anahtarEach: 55, // ₺/adet
  elektrikLaborPerM2: 110, // ₺/m²
  // Sıhhi Tesisat
  pprPerM: 75, // ₺/m PPRC temiz su
  pvcSuPerM: 95, // ₺/m PVC pis su
  dirsekVanaPaket: 2200, // ₺/paket
  bataryaEach: 1850, // ₺/adet musluk/batarya
  sihhiLaborPerBanyo: 5500, // ₺/banyo
  // Isıtma & İklimlendirme
  kombiPerKcal: 1.2, // ₺/kcal/h kombi birim fiyatı
  petekPerM: 380, // ₺/m petek
  ybrBoruPerM: 38, // ₺/m oksijen bariyerli boru
  isitmaLaborPerM2: 150, // ₺/m²

  // ---- EKİP İŞÇİLİK MOTORU (varsayılan saatlik ücretler) ----
  ustaHourly: 250, // Usta/Kalfa ₺/sa
  cirakHourly: 120, // Çırak/Düz İşçi ₺/sa

  // ---- EKİPMAN & AMORTİSMAN ----
  vincDailyRate: 8500, // ₺/gün
  vincHourlyRate: 1500, // ₺/sa (saatlik kira modu)
  iskeleM2PerDay: 4.5, // ₺/m²·gün

  // ---- LOJİSTİK / NAKLİYE (sefer başı sabit ücretler) ----
  truckSmall: 1500, // Küçük Kamyonet ₺/sefer
  truck10w: 4500, // 10 Teker Kamyon ₺/sefer
  truckTir: 12000, // Tır ₺/sefer

  // ---- KAZI & HAFRİYAT ----
  kepceHourly: 2800, // ₺/sa ekskavatör (operatörlü)
  hafriyatTripCost: 3500, // ₺/sefer (15 m³ kamyon)
  dokumPerM3: 120, // ₺/m³ döküm sahası ücreti
  dolguPerM3: 450, // ₺/m³ stabilize dolgu
  // ---- YIKIM & SÖKÜM ----
  yikimDuvarPerM2: 220, // ₺/m² duvar kırma
  sokumFayansPerM2: 110, // ₺/m² seramik/fayans söküm
  sokumParkePerM2: 70, // ₺/m² parke söküm
  molozPerM3: 1100, // ₺/m³ moloz atımı (konteyner + döküm)
  // ---- ŞAP ----
  cimentoTorba50: 260, // ₺/torba (50 kg)
  kumPerM3: 900, // ₺/m³
  hazirSapTorba25: 180, // ₺/torba (25 kg)
  sapLaborPerM2: 130, // ₺/m²
  // ---- SERAMİK & FAYANS (duvar) ----
  derzPerKg: 45, // ₺/kg derz dolgu
  fayansLaborPerM2: 320, // ₺/m²
  // ---- MANTOLAMA ----
  epsPerM2Cm: 18, // ₺/m² · cm
  xpsPerM2Cm: 32, // ₺/m² · cm
  tasyunuPerM2Cm: 40, // ₺/m² · cm
  mantoYapistirmaTorba: 240, // ₺/torba (25 kg)
  mantoSivaTorba: 260, // ₺/torba (25 kg)
  dubelEach: 4, // ₺/adet
  filePerM2: 20, // ₺/m²
  mantoLaborPerM2: 380, // ₺/m²
  // ---- ÇEVRE DÜZENLEME ----
  kilitTasPerM2: 260, // ₺/m²
  bordurPerM: 160, // ₺/m
  stabilizePerM3: 450, // ₺/m³ alt temel
  peyzajLaborPerM2: 150, // ₺/m²
  bordurLaborPerM: 90, // ₺/m
};

// Yardımcı: sıfırdan büyük sayıya çevir
const N = (v) => Math.max(Number(v) || 0, 0);

// ---- 11 Alt Modül Tanımları ----
export const CONSTRUCTION_SUBMODULES = {
  /* ============ KABA YAPI ============ */
  steel: {
    id: "steel",
    folder: "kaba",
    label: "Çelik Yapı",
    sub: "IPE · HEA · NPU · Kutu",
    inputs: [
      {
        key: "profileType",
        type: "select",
        label: "Profil Tipi",
        default: "IPE200",
        options: [
          { value: "IPE200", label: "IPE 200 (22.4 kg/m)" },
          { value: "HEA100", label: "HEA 100 (16.7 kg/m)" },
          { value: "NPU140", label: "NPU 140 (16.0 kg/m)" },
          { value: "KutuProfil", label: "Kutu Profil 80×80×4 (9.41 kg/m)" },
        ],
      },
      {
        key: "lengthM",
        type: "number",
        label: "Toplam Uzunluk",
        suffix: "m",
        default: 12,
      },
      {
        key: "count",
        type: "number",
        label: "Adet",
        suffix: "adet",
        step: "1",
        default: 4,
      },
      {
        key: "difficulty",
        type: "select",
        label: "Montaj Zorluk Çarpanı",
        default: "flat",
        options: [
          { value: "flat", label: "Düz Zemin (×1.0)", mult: 1.0 },
          { value: "roof", label: "Çatı / Yüksek İrtifa (×1.4)", mult: 1.4 },
          { value: "heavy", label: "Ağır Sanayi (×1.8)", mult: 1.8 },
        ],
      },
    ],
    calculate(v, s) {
      const p = STEEL_PROFILES[v.profileType] || STEEL_PROFILES.IPE200;
      const len = N(v.lengthM);
      const ct = Math.max(Math.floor(N(v.count)), 1);
      const totalKg = p.kgPerM * len * ct * 1.05; // +%5 fire
      const matCost = totalKg * N(s.steelPerKg);
      const diff =
        { flat: 1.0, roof: 1.4, heavy: 1.8 }[v.difficulty] ?? 1.0;
      const laborCost = len * ct * N(s.steelLaborPerM) * diff;
      return {
        materials: [
          {
            key: "steelProfile",
            label: `${p.label} · ${len} m × ${ct} ad × 1.05 fire`,
            qty: totalKg,
            unit: "kg",
            unitPrice: N(s.steelPerKg),
            cost: matCost,
          },
        ],
        laborCost,
        laborDetails: `Kesim/Kaynak · ${len * ct} m × ${N(s.steelLaborPerM)} ₺/m × ${diff}`,
      };
    },
  },

  betonarme: {
    id: "betonarme",
    folder: "kaba",
    label: "Kaba Yapı (Beton & Demir)",
    sub: "Beton · Demir · Kalıp",
    inputs: [
      { key: "en", type: "number", label: "En", suffix: "m", default: 6 },
      { key: "boy", type: "number", label: "Boy", suffix: "m", default: 8 },
      {
        key: "kalinlik",
        type: "number",
        label: "Kalınlık",
        suffix: "m",
        step: "0.01",
        default: 0.15,
      },
      {
        key: "demirDensity",
        type: "select",
        label: "Demir Yoğunluk Çarpanı",
        default: "standard",
        options: [
          { value: "light", label: "Hafif Yapı (80 kg/m³)", kg: 80 },
          { value: "standard", label: "Standart Konut (110 kg/m³)", kg: 110 },
          { value: "heavy", label: "Ağır Proje (140 kg/m³)", kg: 140 },
        ],
      },
    ],
    calculate(v, s) {
      const en = N(v.en),
        boy = N(v.boy),
        k = N(v.kalinlik);
      const volume = en * boy * k; // m³
      const dens =
        { light: 80, standard: 110, heavy: 140 }[v.demirDensity] ?? 110;
      const rebarTon = (volume * dens) / 1000;
      // Kalıp alanı: döşeme için (En × Boy) — basit varsayım
      const formworkM2 = en * boy + (2 * (en + boy)) * k; // alt + yanlar (mantıklı yaklaşım)
      const concreteCost = volume * N(s.concretePerM3);
      const rebarCost = rebarTon * N(s.rebarPerTon);
      const formworkCost = formworkM2 * N(s.formworkPerM2);
      const laborCost = volume * N(s.concreteLaborPerM3);
      return {
        materials: [
          {
            key: "concrete",
            label: "Beton (C25/30)",
            qty: volume,
            unit: "m³",
            unitPrice: N(s.concretePerM3),
            cost: concreteCost,
          },
          {
            key: "rebar",
            label: `İnşaat Demiri (${dens} kg/m³)`,
            qty: rebarTon,
            unit: "ton",
            unitPrice: N(s.rebarPerTon),
            cost: rebarCost,
          },
          {
            key: "formwork",
            label: "Kalıp Alanı (alt + yanlar)",
            qty: formworkM2,
            unit: "m²",
            unitPrice: N(s.formworkPerM2),
            cost: formworkCost,
          },
        ],
        laborCost,
        laborDetails: `Beton Döküm İşçiliği · ${volume.toFixed(2)} m³ × ${N(s.concreteLaborPerM3)} ₺/m³`,
      };
    },
  },

  duvar: {
    id: "duvar",
    folder: "kaba",
    label: "Duvar Örme",
    sub: "Tuğla / Ytong",
    inputs: [
      { key: "len", type: "number", label: "Duvar Uzunluğu", suffix: "m", default: 5 },
      { key: "height", type: "number", label: "Duvar Yüksekliği", suffix: "m", default: 2.8 },
      {
        key: "thickness",
        type: "select",
        label: "Duvar Kalınlığı",
        default: "iç",
        options: [
          { value: "iç", label: "10 cm İç Duvar" },
          { value: "dış", label: "20 cm Dış Duvar" },
        ],
      },
      {
        key: "opening",
        type: "number",
        label: "Kapı/Pencere Boşluğu",
        suffix: "m²",
        default: 2,
      },
      {
        key: "matType",
        type: "select",
        label: "Malzeme Tipi",
        default: "tugla",
        options: [
          { value: "tugla", label: "Tuğla (25 ad/m²)" },
          { value: "ytong", label: "Ytong / Gazbeton (6.6 ad/m²)" },
        ],
      },
    ],
    calculate(v, s) {
      const net = Math.max(N(v.len) * N(v.height) - N(v.opening), 0);
      const isTugla = v.matType === "tugla";
      const consumption = isTugla ? 25 : 6.6;
      const qty = net * consumption * 1.05;
      const unitPrice = isTugla ? N(s.tuglaPiece) : N(s.ytongPiece);
      const matCost = qty * unitPrice;
      const laborCost = net * N(s.masonryLaborPerM2);
      return {
        materials: [
          {
            key: "wallUnit",
            label: `${isTugla ? "Tuğla" : "Ytong/Gazbeton"} · ${net.toFixed(2)} m² × ${consumption} × 1.05 fire`,
            qty,
            unit: "adet",
            unitPrice,
            cost: matCost,
          },
        ],
        laborCost,
        laborDetails: `Duvar Ustası · ${net.toFixed(2)} m² × ${N(s.masonryLaborPerM2)} ₺/m²`,
      };
    },
  },

  cati: {
    id: "cati",
    folder: "kaba",
    label: "Çatı & İzolasyon",
    sub: "Kiremit · Membran / Mantolama",
    inputs: [
      { key: "en", type: "number", label: "Çatı Taban En", suffix: "m", default: 8 },
      { key: "boy", type: "number", label: "Çatı Taban Boy", suffix: "m", default: 10 },
      {
        key: "slope",
        type: "select",
        label: "Çatı Eğim Yüzdesi",
        default: "p30",
        options: [
          { value: "p30", label: "%30 Eğim (×1.04)", mult: 1.04 },
          { value: "p40", label: "%40 Eğim (×1.08)", mult: 1.08 },
        ],
      },
      {
        key: "insulation",
        type: "select",
        label: "Yalıtım Tipi",
        default: "membran",
        options: [
          { value: "membran", label: "Membran Su Yalıtımı (9 m²/rulo)" },
          { value: "mantolama", label: "Strafor Mantolama" },
        ],
      },
    ],
    calculate(v, s) {
      const baseArea = N(v.en) * N(v.boy);
      const mult = { p30: 1.04, p40: 1.08 }[v.slope] ?? 1.04;
      const realArea = baseArea * mult;
      const kiremitQty = realArea * 15;
      const kiremitCost = kiremitQty * N(s.kiremitPiece);
      const materials = [
        {
          key: "kiremit",
          label: `Kiremit · ${realArea.toFixed(2)} m² × 15 ad/m²`,
          qty: kiremitQty,
          unit: "adet",
          unitPrice: N(s.kiremitPiece),
          cost: kiremitCost,
        },
      ];
      if (v.insulation === "membran") {
        const ruloQty = realArea / 9;
        materials.push({
          key: "membran",
          label: `Membran Rulo · ${realArea.toFixed(2)} m² / 9`,
          qty: ruloQty,
          unit: "rulo",
          unitPrice: N(s.membranRolu),
          cost: ruloQty * N(s.membranRolu),
        });
      } else {
        materials.push({
          key: "mantolama",
          label: "Strafor Mantolama",
          qty: realArea,
          unit: "m²",
          unitPrice: N(s.mantolamaPerM2),
          cost: realArea * N(s.mantolamaPerM2),
        });
      }
      return {
        materials,
        laborCost: realArea * N(s.roofLaborPerM2),
        laborDetails: `Çatı Ustası · ${realArea.toFixed(2)} m² × ${N(s.roofLaborPerM2)} ₺/m²`,
      };
    },
  },

  /* ============ İNCE İŞLER ============ */
  alcipan: {
    id: "alcipan",
    folder: "ince",
    label: "Alçıpan & Tavan (Knauf)",
    sub: "W111 / D112",
    inputs: [
      {
        key: "applicationType",
        type: "select",
        label: "Uygulama Tipi",
        default: "W111",
        options: [
          { value: "W111", label: "W111 Bölme Duvar" },
          { value: "D112", label: "D112 Asma Tavan" },
        ],
      },
      {
        key: "boardType",
        type: "select",
        label: "Alçıpan Tipi",
        default: "FX",
        options: [
          { value: "FX", label: "Knauf FX Beyaz (standart)" },
          { value: "WR", label: "Knauf WR Yeşil (suya dayanıklı)" },
          { value: "GKF", label: "Knauf GKF Kırmızı (yangına dayanıklı)" },
        ],
      },
      {
        key: "area",
        type: "number",
        label: "Toplam İş Alanı",
        suffix: "m²",
        default: 30,
      },
    ],
    calculate(v, s) {
      const a = N(v.area);
      const isW111 = v.applicationType === "W111";
      const boardCoeff = isW111 ? 2 : 1; // m²/m²
      const profDcTc = isW111 ? 2 : 3.2; // m/m²
      const profDuTu = isW111 ? 0.7 : 1.1; // m/m²
      const screw = isW111 ? 29 : 17; // adet/m²
      const boardPrice =
        { FX: s.alcipanFXPerM2, WR: s.alcipanWRPerM2, GKF: s.alcipanGKFPerM2 }[
          v.boardType
        ] || s.alcipanFXPerM2;
      const boardQty = a * boardCoeff;
      const profQty = a * (profDcTc + profDuTu);
      const screwQty = a * screw;
      return {
        materials: [
          {
            key: "board",
            label: `Knauf ${v.boardType} Plaka (${isW111 ? "W111" : "D112"})`,
            qty: boardQty,
            unit: "m²",
            unitPrice: N(boardPrice),
            cost: boardQty * N(boardPrice),
          },
          {
            key: "profile",
            label: `Knauf Profil (${isW111 ? "DC + DU" : "TC + TU"})`,
            qty: profQty,
            unit: "m",
            unitPrice: N(s.knaufProfilePerM),
            cost: profQty * N(s.knaufProfilePerM),
          },
          {
            key: "screw",
            label: "Knauf Vida",
            qty: screwQty,
            unit: "adet",
            unitPrice: N(s.knaufScrewEach),
            cost: screwQty * N(s.knaufScrewEach),
          },
        ],
        laborCost: a * N(s.alcipanLaborPerM2),
        laborDetails: `Alçıpan Ustası · ${a} m² × ${N(s.alcipanLaborPerM2)} ₺/m²`,
      };
    },
  },

  zemin: {
    id: "zemin",
    folder: "ince",
    label: "Zemin Kaplama",
    sub: "Seramik · Parke",
    inputs: [
      { key: "en", type: "number", label: "Zemin En", suffix: "m", default: 4 },
      { key: "boy", type: "number", label: "Zemin Boy", suffix: "m", default: 5 },
      {
        key: "fire",
        type: "select",
        label: "Döşeme Fire Çarpanı",
        default: "duz",
        options: [
          { value: "duz", label: "Düz Döşeme (×1.05 / %5 fire)", mult: 1.05 },
          {
            value: "capraz",
            label: "Çapraz / Diyagonal (×1.12 / %12 fire)",
            mult: 1.12,
          },
        ],
      },
      {
        key: "matPrice",
        type: "number",
        label: "Birim Seramik/Parke Fiyatı",
        suffix: "₺/m²",
        default: 380,
      },
    ],
    calculate(v, s) {
      const net = N(v.en) * N(v.boy);
      const mult = { duz: 1.05, capraz: 1.12 }[v.fire] ?? 1.05;
      const buyArea = net * mult;
      const matPrice = N(v.matPrice);
      const torbaSayisi = (net * 5) / 25; // kg → torba
      return {
        materials: [
          {
            key: "tile",
            label: `Seramik/Parke · ${net.toFixed(2)} m² × ${mult} fire`,
            qty: buyArea,
            unit: "m²",
            unitPrice: matPrice,
            cost: buyArea * matPrice,
          },
          {
            key: "kalekim",
            label: "Kalekim Yapıştırıcı (25 kg torba)",
            qty: torbaSayisi,
            unit: "torba",
            unitPrice: N(s.kalekimTorba25kg),
            cost: torbaSayisi * N(s.kalekimTorba25kg),
          },
        ],
        laborCost: net * N(s.flooringLaborPerM2),
        laborDetails: `Zemin Ustası · ${net.toFixed(2)} m² × ${N(s.flooringLaborPerM2)} ₺/m²`,
      };
    },
  },

  sivaboya: {
    id: "sivaboya",
    folder: "ince",
    label: "Sıva & Boya",
    sub: "İç Cephe · Sıva · Boya",
    inputs: [
      {
        key: "area",
        type: "number",
        label: "Toplam Duvar Alanı",
        suffix: "m²",
        default: 80,
      },
      {
        key: "type",
        type: "select",
        label: "İşlem Türü",
        default: "boya",
        options: [
          { value: "boya", label: "Sadece İç Cephe Boya (çift kat)" },
          { value: "karaSivaBoya", label: "Kara Sıva + Boya" },
          { value: "alciSivaBoya", label: "Alçı Sıva + Boya" },
        ],
      },
    ],
    calculate(v, s) {
      const a = N(v.area);
      const kova = a / 90;
      const matCost = kova * N(s.paintBucket15L);
      const materials = [
        {
          key: "paint",
          label: `Boya Kova (15 L · çift kat) · ${a} m² / 90`,
          qty: kova,
          unit: "kova",
          unitPrice: N(s.paintBucket15L),
          cost: matCost,
        },
      ];
      let sivaCoeff = 0;
      if (v.type === "karaSivaBoya") sivaCoeff = 1.0; // torba/m²
      if (v.type === "alciSivaBoya") sivaCoeff = 0.6;
      if (sivaCoeff > 0) {
        const torba = a * sivaCoeff;
        materials.push({
          key: "siva",
          label: `Sıva Çimentosu (torba) · ${a} m² × ${sivaCoeff}`,
          qty: torba,
          unit: "torba",
          unitPrice: N(s.sivaTorba),
          cost: torba * N(s.sivaTorba),
        });
      }
      return {
        materials,
        laborCost: a * N(s.paintLaborPerM2),
        laborDetails: `Boya/Sıva Ustası · ${a} m² × ${N(s.paintLaborPerM2)} ₺/m²`,
      };
    },
  },

  kapiPencere: {
    id: "kapiPencere",
    folder: "ince",
    label: "Kapı & Pencere",
    sub: "PVC · Cam · İç/Çelik Kapı",
    inputs: [
      {
        key: "winCount",
        type: "number",
        label: "Pencere Adedi",
        suffix: "adet",
        step: "1",
        default: 6,
      },
      { key: "winW", type: "number", label: "Pencere En", suffix: "mm", default: 1200 },
      { key: "winH", type: "number", label: "Pencere Boy", suffix: "mm", default: 1400 },
      {
        key: "icKapi",
        type: "number",
        label: "İç Oda Kapısı",
        suffix: "adet",
        step: "1",
        default: 4,
      },
      {
        key: "celikKapi",
        type: "number",
        label: "Çelik Kapı",
        suffix: "adet",
        step: "1",
        default: 1,
      },
    ],
    calculate(v, s) {
      const wc = Math.max(Math.floor(N(v.winCount)), 0);
      const w = N(v.winW) / 1000;
      const h = N(v.winH) / 1000;
      const camM2 = w * h * wc;
      const pvcMetre = (w + h) * 2 * wc;
      const ic = Math.max(Math.floor(N(v.icKapi)), 0);
      const cel = Math.max(Math.floor(N(v.celikKapi)), 0);
      return {
        materials: [
          {
            key: "pvc",
            label: `PVC Profil · ${wc} pencere × çevre`,
            qty: pvcMetre,
            unit: "m",
            unitPrice: N(s.pvcPerM),
            cost: pvcMetre * N(s.pvcPerM),
          },
          {
            key: "glass",
            label: "Cam (m²)",
            qty: camM2,
            unit: "m²",
            unitPrice: N(s.glassPerM2),
            cost: camM2 * N(s.glassPerM2),
          },
          {
            key: "icKapi",
            label: "İç Oda Kapısı",
            qty: ic,
            unit: "adet",
            unitPrice: N(s.doorPriceIc),
            cost: ic * N(s.doorPriceIc),
          },
          {
            key: "celikKapi",
            label: "Çelik Kapı",
            qty: cel,
            unit: "adet",
            unitPrice: N(s.doorPriceSteel),
            cost: cel * N(s.doorPriceSteel),
          },
        ],
        laborCost: (wc + ic + cel) * N(s.doorMontajLabor),
        laborDetails: `Montaj İşçiliği · ${wc + ic + cel} doğrama × ${N(s.doorMontajLabor)} ₺`,
      };
    },
  },

  /* ============ MEKANİK & ELEKTRİK ============ */
  elektrik: {
    id: "elektrik",
    folder: "mep",
    label: "Elektrik Tesisatı",
    sub: "Kablo · Priz · Anahtar",
    inputs: [
      {
        key: "area",
        type: "number",
        label: "Yapı Alanı",
        suffix: "m²",
        default: 120,
      },
      {
        key: "rooms",
        type: "number",
        label: "Oda Sayısı",
        suffix: "adet",
        step: "1",
        default: 4,
      },
      {
        key: "priz",
        type: "number",
        label: "Priz Sayısı",
        suffix: "adet",
        step: "1",
        default: 18,
      },
      {
        key: "anahtar",
        type: "number",
        label: "Anahtar Sayısı",
        suffix: "adet",
        step: "1",
        default: 12,
      },
    ],
    calculate(v, s) {
      const a = N(v.area);
      const priz = Math.max(Math.floor(N(v.priz)), 0);
      const anh = Math.max(Math.floor(N(v.anahtar)), 0);
      const spiral = a * 2.5;
      const kablo15 = a * 1.5;
      const kablo25 = priz * 6;
      return {
        materials: [
          {
            key: "spiral",
            label: "Spiral Boru · alan × 2.5",
            qty: spiral,
            unit: "m",
            unitPrice: N(s.spiralBoruPerM),
            cost: spiral * N(s.spiralBoruPerM),
          },
          {
            key: "kablo15",
            label: "1.5 mm Aydınlatma Kablosu · alan × 1.5",
            qty: kablo15,
            unit: "m",
            unitPrice: N(s.kablo15PerM),
            cost: kablo15 * N(s.kablo15PerM),
          },
          {
            key: "kablo25",
            label: "2.5 mm Priz Kablosu · priz × 6",
            qty: kablo25,
            unit: "m",
            unitPrice: N(s.kablo25PerM),
            cost: kablo25 * N(s.kablo25PerM),
          },
          {
            key: "priz",
            label: "Priz",
            qty: priz,
            unit: "adet",
            unitPrice: N(s.prizEach),
            cost: priz * N(s.prizEach),
          },
          {
            key: "anahtar",
            label: "Anahtar",
            qty: anh,
            unit: "adet",
            unitPrice: N(s.anahtarEach),
            cost: anh * N(s.anahtarEach),
          },
        ],
        laborCost: a * N(s.elektrikLaborPerM2),
        laborDetails: `Elektrikçi · ${a} m² × ${N(s.elektrikLaborPerM2)} ₺/m²`,
      };
    },
  },

  sihhi: {
    id: "sihhi",
    folder: "mep",
    label: "Sıhhi Tesisat",
    sub: "PPRC · PVC · Batarya",
    inputs: [
      {
        key: "banyo",
        type: "number",
        label: "Islak Hacim Sayısı (Banyo/Mutfak)",
        suffix: "adet",
        step: "1",
        default: 3,
      },
      {
        key: "batarya",
        type: "number",
        label: "Batarya / Musluk Adedi",
        suffix: "adet",
        step: "1",
        default: 6,
      },
    ],
    calculate(v, s) {
      const b = Math.max(Math.floor(N(v.banyo)), 0);
      const bt = Math.max(Math.floor(N(v.batarya)), 0);
      const ppr = b * 15;
      const pvc = b * 12;
      return {
        materials: [
          {
            key: "ppr",
            label: "PPRC Temiz Su Borusu · banyo × 15",
            qty: ppr,
            unit: "m",
            unitPrice: N(s.pprPerM),
            cost: ppr * N(s.pprPerM),
          },
          {
            key: "pvc",
            label: "PVC Pis Su Borusu · banyo × 12",
            qty: pvc,
            unit: "m",
            unitPrice: N(s.pvcSuPerM),
            cost: pvc * N(s.pvcSuPerM),
          },
          {
            key: "dirsek",
            label: "Dirsek / Vana Paketi",
            qty: b,
            unit: "paket",
            unitPrice: N(s.dirsekVanaPaket),
            cost: b * N(s.dirsekVanaPaket),
          },
          {
            key: "batarya",
            label: "Batarya / Musluk",
            qty: bt,
            unit: "adet",
            unitPrice: N(s.bataryaEach),
            cost: bt * N(s.bataryaEach),
          },
        ],
        laborCost: b * N(s.sihhiLaborPerBanyo),
        laborDetails: `Tesisatçı · ${b} banyo × ${N(s.sihhiLaborPerBanyo)} ₺/banyo`,
      };
    },
  },

  isitma: {
    id: "isitma",
    folder: "mep",
    label: "Isıtma & İklimlendirme",
    sub: "Petekli · Yerden",
    inputs: [
      {
        key: "area",
        type: "number",
        label: "Isıtılacak Toplam Alan",
        suffix: "m²",
        default: 100,
      },
      {
        key: "type",
        type: "select",
        label: "Isıtma Tipi",
        default: "petek",
        options: [
          { value: "petek", label: "Radyatörlü / Petekli" },
          { value: "yerden", label: "Yerden Isıtma" },
        ],
      },
    ],
    calculate(v, s) {
      const a = N(v.area);
      if (v.type === "yerden") {
        const ybr = a * 7;
        return {
          materials: [
            {
              key: "ybr",
              label: "Oksijen Bariyerli Boru · alan × 7 m",
              qty: ybr,
              unit: "m",
              unitPrice: N(s.ybrBoruPerM),
              cost: ybr * N(s.ybrBoruPerM),
            },
          ],
          laborCost: a * N(s.isitmaLaborPerM2),
          laborDetails: `Yerden Isıtma · ${a} m² × ${N(s.isitmaLaborPerM2)} ₺/m²`,
        };
      }
      const kcal = a * 150;
      const kombiCost = kcal * N(s.kombiPerKcal);
      const petekM = a / 12;
      return {
        materials: [
          {
            key: "kombi",
            label: `Kombi Gücü · ${kcal} kcal/h`,
            qty: kcal,
            unit: "kcal/h",
            unitPrice: N(s.kombiPerKcal),
            cost: kombiCost,
          },
          {
            key: "petek",
            label: "Petek · alan / 12",
            qty: petekM,
            unit: "m",
            unitPrice: N(s.petekPerM),
            cost: petekM * N(s.petekPerM),
          },
        ],
        laborCost: a * N(s.isitmaLaborPerM2),
        laborDetails: `Tesisatçı · ${a} m² × ${N(s.isitmaLaborPerM2)} ₺/m²`,
      };
    },
  },
  /* ============ YENİ KALEMLER ============ */
  hafriyat: {
    id: "hafriyat",
    folder: "kaba",
    label: "Kazı & Hafriyat",
    sub: "Kazı · Nakliye · Dolgu",
    inputs: [
      { key: "en", type: "number", label: "Kazı En", suffix: "m", default: 10 },
      { key: "boy", type: "number", label: "Kazı Boy", suffix: "m", default: 12 },
      { key: "derinlik", type: "number", label: "Kazı Derinliği", suffix: "m", step: "0.1", default: 1.5 },
      {
        key: "zemin",
        type: "select",
        label: "Zemin Tipi",
        default: "yumusak",
        options: [
          { value: "yumusak", label: "Yumuşak toprak (40 m³/sa · kabarma %25)" },
          { value: "sert", label: "Sert / killi (25 m³/sa · kabarma %30)" },
          { value: "kaya", label: "Kaya (8 m³/sa · kabarma %50)" },
        ],
      },
      { key: "dolgu", type: "number", label: "Geri Dolgu (stabilize)", suffix: "m³", default: 0 },
    ],
    calculate(v, s) {
      const Z = { yumusak: { rate: 40, swell: 1.25 }, sert: { rate: 25, swell: 1.3 }, kaya: { rate: 8, swell: 1.5 } };
      const z = Z[v.zemin] || Z.yumusak;
      const kazi = N(v.en) * N(v.boy) * N(v.derinlik); // yerinde m³
      const gevsek = kazi * z.swell; // kamyona yüklenen m³
      const trips = Math.ceil(gevsek / 15);
      const hours = kazi > 0 ? Math.max(kazi / z.rate, 1) : 0; // en az 1 saat
      const dolgu = N(v.dolgu);
      const materials = [
        { key: "kepce", label: `Ekskavatör (operatörlü) · ${kazi.toFixed(1)} m³ ÷ ${z.rate} m³/sa`, qty: hours, unit: "sa", unitPrice: N(s.kepceHourly), cost: hours * N(s.kepceHourly) },
        { key: "nakliye", label: `Hafriyat nakliyesi · ${gevsek.toFixed(1)} m³ (kabarmalı) ÷ 15 m³`, qty: trips, unit: "sefer", unitPrice: N(s.hafriyatTripCost), cost: trips * N(s.hafriyatTripCost) },
        { key: "dokum", label: "Döküm sahası ücreti", qty: gevsek, unit: "m³", unitPrice: N(s.dokumPerM3), cost: gevsek * N(s.dokumPerM3) },
      ];
      if (dolgu > 0) materials.push({ key: "dolgu", label: "Stabilize geri dolgu", qty: dolgu, unit: "m³", unitPrice: N(s.dolguPerM3), cost: dolgu * N(s.dolguPerM3) });
      return {
        materials,
        laborCost: 0,
        laborDetails: "Operatör ekskavatör ücretine dahil",
        workHours: hours,
      };
    },
  },

  yikim: {
    id: "yikim",
    folder: "kaba",
    label: "Yıkım & Söküm",
    sub: "Duvar · Fayans · Parke · Moloz",
    inputs: [
      { key: "duvar", type: "number", label: "Kırılacak Duvar", suffix: "m²", default: 10 },
      { key: "fayans", type: "number", label: "Sökülecek Seramik/Fayans", suffix: "m²", default: 15 },
      { key: "parke", type: "number", label: "Sökülecek Parke", suffix: "m²", default: 0 },
    ],
    calculate(v, s) {
      const d = N(v.duvar), f = N(v.fayans), pk = N(v.parke);
      // Moloz: duvar 15 cm, fayans 3 cm (harçla), parke 2 cm; kabarma ×1.4
      const moloz = (d * 0.15 + f * 0.03 + pk * 0.02) * 1.4;
      const laborCost = d * N(s.yikimDuvarPerM2) + f * N(s.sokumFayansPerM2) + pk * N(s.sokumParkePerM2);
      return {
        materials: [
          { key: "moloz", label: `Moloz atımı · ${moloz.toFixed(2)} m³ (kabarma dahil)`, qty: moloz, unit: "m³", unitPrice: N(s.molozPerM3), cost: moloz * N(s.molozPerM3) },
        ],
        laborCost,
        laborDetails: `Kırım/söküm · duvar ${d} m², fayans ${f} m², parke ${pk} m²`,
      };
    },
  },

  sap: {
    id: "sap",
    folder: "ince",
    label: "Şap",
    sub: "Çimento Şap · Hazır Şap",
    inputs: [
      { key: "area", type: "number", label: "Şap Alanı", suffix: "m²", default: 60 },
      { key: "kalinlik", type: "number", label: "Şap Kalınlığı", suffix: "cm", step: "0.5", default: 5 },
      {
        key: "tip",
        type: "select",
        label: "Şap Tipi",
        default: "cimento",
        options: [
          { value: "cimento", label: "Çimento + kum (350 kg/m³ dozaj)" },
          { value: "hazir", label: "Hazır şap (20 kg/m²·cm)" },
        ],
      },
    ],
    calculate(v, s) {
      const a = N(v.area), cm = N(v.kalinlik);
      const m3 = a * (cm / 100);
      let materials;
      if (v.tip === "hazir") {
        const torba = (a * cm * 20) / 25;
        materials = [{ key: "hazirSap", label: `Hazır şap · ${a} m² × ${cm} cm × 20 kg ÷ 25 kg`, qty: torba, unit: "torba", unitPrice: N(s.hazirSapTorba25), cost: torba * N(s.hazirSapTorba25) }];
      } else {
        const cim = (m3 * 350) / 50;
        const kum = m3 * 1.1;
        materials = [
          { key: "cimento", label: `Çimento (50 kg) · ${m3.toFixed(2)} m³ × 350 kg`, qty: cim, unit: "torba", unitPrice: N(s.cimentoTorba50), cost: cim * N(s.cimentoTorba50) },
          { key: "kum", label: `Kum · ${m3.toFixed(2)} m³ × 1,1`, qty: kum, unit: "m³", unitPrice: N(s.kumPerM3), cost: kum * N(s.kumPerM3) },
        ];
      }
      return {
        materials,
        laborCost: a * N(s.sapLaborPerM2),
        laborDetails: `Şap ustası · ${a} m² × ${N(s.sapLaborPerM2)} ₺/m²`,
      };
    },
  },

  fayans: {
    id: "fayans",
    folder: "ince",
    label: "Seramik & Fayans (Duvar)",
    sub: "Banyo · Mutfak Duvarı",
    inputs: [
      { key: "area", type: "number", label: "Duvar Alanı", suffix: "m²", default: 25 },
      { key: "matPrice", type: "number", label: "Fayans Birim Fiyatı", suffix: "₺/m²", default: 420 },
    ],
    calculate(v, s) {
      const a = N(v.area);
      const torba = (a * 5) / 25; // 5 kg/m² yapıştırıcı
      const derz = a * 0.5; // 0,5 kg/m²
      return {
        materials: [
          { key: "fayans", label: `Fayans · ${a} m²`, qty: a, unit: "m²", unitPrice: N(v.matPrice), cost: a * N(v.matPrice) },
          { key: "yapistirici", label: "Seramik yapıştırıcı (5 kg/m² · 25 kg torba)", qty: torba, unit: "torba", unitPrice: N(s.kalekimTorba25kg), cost: torba * N(s.kalekimTorba25kg) },
          { key: "derz", label: "Derz dolgu (0,5 kg/m²)", qty: derz, unit: "kg", unitPrice: N(s.derzPerKg), cost: derz * N(s.derzPerKg) },
        ],
        laborCost: a * N(s.fayansLaborPerM2),
        laborDetails: `Fayans ustası · ${a} m² × ${N(s.fayansLaborPerM2)} ₺/m²`,
      };
    },
  },

  mantolama: {
    id: "mantolama",
    folder: "dis",
    label: "Dış Cephe Mantolama",
    sub: "EPS · XPS · Taşyünü",
    inputs: [
      { key: "area", type: "number", label: "Cephe Alanı (boşluklar düşülmüş)", suffix: "m²", default: 200 },
      {
        key: "malzeme",
        type: "select",
        label: "Yalıtım Levhası",
        default: "eps",
        options: [
          { value: "eps", label: "EPS (karbonlu)" },
          { value: "xps", label: "XPS" },
          { value: "tasyunu", label: "Taşyünü (yanmaz)" },
        ],
      },
      { key: "kalinlik", type: "number", label: "Levha Kalınlığı", suffix: "cm", step: "1", default: 5 },
    ],
    calculate(v, s) {
      const a = N(v.area), cm = N(v.kalinlik);
      const unit = { eps: N(s.epsPerM2Cm), xps: N(s.xpsPerM2Cm), tasyunu: N(s.tasyunuPerM2Cm) }[v.malzeme] ?? N(s.epsPerM2Cm);
      const name = { eps: "EPS", xps: "XPS", tasyunu: "Taşyünü" }[v.malzeme] || "EPS";
      const yap = (a * 5) / 25;
      const siva = (a * 5) / 25;
      const dubel = Math.ceil(a * 6);
      const file = a * 1.1;
      return {
        materials: [
          { key: "levha", label: `${name} levha · ${a} m² × ${cm} cm`, qty: a, unit: "m²", unitPrice: unit * cm, cost: a * unit * cm },
          { key: "yapistirma", label: "Yapıştırma harcı (5 kg/m² · 25 kg)", qty: yap, unit: "torba", unitPrice: N(s.mantoYapistirmaTorba), cost: yap * N(s.mantoYapistirmaTorba) },
          { key: "siva", label: "Sıva harcı, 2 kat (5 kg/m² · 25 kg)", qty: siva, unit: "torba", unitPrice: N(s.mantoSivaTorba), cost: siva * N(s.mantoSivaTorba) },
          { key: "dubel", label: "Dübel (6 ad/m²)", qty: dubel, unit: "adet", unitPrice: N(s.dubelEach), cost: dubel * N(s.dubelEach) },
          { key: "file", label: "Sıva filesi (bindirme ×1,1)", qty: file, unit: "m²", unitPrice: N(s.filePerM2), cost: file * N(s.filePerM2) },
        ],
        laborCost: a * N(s.mantoLaborPerM2),
        laborDetails: `Mantolama ustası · ${a} m² × ${N(s.mantoLaborPerM2)} ₺/m² (iskele ayrı)`,
      };
    },
  },

  peyzaj: {
    id: "peyzaj",
    folder: "dis",
    label: "Kilit Taşı & Bordür",
    sub: "Bahçe · Otopark · Yaya Yolu",
    inputs: [
      { key: "area", type: "number", label: "Kilit Taşı Alanı", suffix: "m²", default: 80 },
      { key: "bordur", type: "number", label: "Bordür Uzunluğu", suffix: "m", default: 36 },
      { key: "altTemel", type: "number", label: "Stabilize Alt Temel", suffix: "cm", step: "1", default: 15 },
    ],
    calculate(v, s) {
      const a = N(v.area), b = N(v.bordur), at = N(v.altTemel);
      const stab = a * (at / 100);
      const kum = a * 0.05; // 5 cm kum yatak
      return {
        materials: [
          { key: "kilit", label: `Kilit parke taşı · ${a} m²`, qty: a, unit: "m²", unitPrice: N(s.kilitTasPerM2), cost: a * N(s.kilitTasPerM2) },
          { key: "bordur", label: "Bordür", qty: b, unit: "m", unitPrice: N(s.bordurPerM), cost: b * N(s.bordurPerM) },
          { key: "stabilize", label: `Stabilize alt temel · ${at} cm`, qty: stab, unit: "m³", unitPrice: N(s.stabilizePerM3), cost: stab * N(s.stabilizePerM3) },
          { key: "kum", label: "Kum yatak · 5 cm", qty: kum, unit: "m³", unitPrice: N(s.kumPerM3), cost: kum * N(s.kumPerM3) },
        ],
        laborCost: a * N(s.peyzajLaborPerM2) + b * N(s.bordurLaborPerM),
        laborDetails: `Döşeme ${a} m² × ${N(s.peyzajLaborPerM2)} ₺ + bordür ${b} m × ${N(s.bordurLaborPerM)} ₺`,
      };
    },
  },
};


export const CONSTRUCTION_SUB_KEYS = Object.keys(CONSTRUCTION_SUBMODULES);

export function subsByFolder(folderId) {
  return CONSTRUCTION_SUB_KEYS.filter(
    (k) => CONSTRUCTION_SUBMODULES[k].folder === folderId,
  );
}

// Generic calculator → returns normalized result for ResultsPanel
export function calculateConstructionQuote({
  subId,
  values,
  quantity = 1,
  settings,
  crew = { active: false, ustaCount: 1, cirakCount: 1, hours: 8 },
  equipment = {
    vinc: { active: false, mode: "daily", days: 1, hours: 0 },
    iskele: { active: false, m2: 0, days: 1 },
  },
  logistics = { active: false, vehicle: "small", trips: 1, customCost: 0 },
}) {
  const cons = settings.construction || CONSTRUCTION_DEFAULT_PRICES;
  const sub =
    CONSTRUCTION_SUBMODULES[subId] || CONSTRUCTION_SUBMODULES.steel;
  const out = sub.calculate(values, cons);
  const materialCostRaw = out.materials.reduce(
    (sum, m) => sum + (Number(m.cost) || 0),
    0,
  );
  // Kalem bazında fire (genel fire oranı yerine; çift sayımı önler)
  const wasteMap = { ...CONS_WASTE_DEFAULTS, ...((cons && cons.wastePct) || {}) };
  const scrapPct = Math.max(Number(wasteMap[sub.id]) || 0, 0);
  const scrapCost = materialCostRaw * (scrapPct / 100);
  const materialCost = materialCostRaw + scrapCost;

  // Default labor (form bazlı)
  const defaultLabor = Number(out.laborCost) || 0;
  const defaultLaborDetails = out.laborDetails;

  // ---- EKİP (override) ----
  let crewCost = 0;
  let crewDetails = "";
  if (crew?.active) {
    const us = Math.max(Math.floor(Number(crew.ustaCount) || 0), 0);
    const ci = Math.max(Math.floor(Number(crew.cirakCount) || 0), 0);
    const h = Math.max(Number(crew.hours) || 0, 0);
    const ustaRate = Number(cons.ustaHourly) || 0;
    const cirakRate = Number(cons.cirakHourly) || 0;
    crewCost = (us * ustaRate + ci * cirakRate) * h;
    crewDetails = `${us} usta × ${ustaRate} + ${ci} çırak × ${cirakRate} × ${h} sa`;
  }
  // İşçilik = ekip override varsa o, yoksa default
  const laborCost = crew?.active ? crewCost : defaultLabor;
  const laborDetails = crew?.active ? crewDetails : defaultLaborDetails;

  // ---- EKİPMAN ----
  let equipmentCost = 0;
  const equipmentBreakdown = [];
  if (equipment?.vinc?.active) {
    const isDaily = equipment.vinc.mode !== "hourly";
    const cost = isDaily
      ? Math.max(Number(equipment.vinc.days) || 0, 0) *
        (Number(cons.vincDailyRate) || 0)
      : Math.max(Number(equipment.vinc.hours) || 0, 0) *
        (Number(cons.vincHourlyRate) || 0);
    equipmentBreakdown.push({
      key: "vinc",
      label: isDaily
        ? `Mobil Vinç · ${equipment.vinc.days} gün × ${cons.vincDailyRate} ₺/gün`
        : `Mobil Vinç · ${equipment.vinc.hours} sa × ${cons.vincHourlyRate} ₺/sa`,
      cost,
    });
    equipmentCost += cost;
  }
  if (equipment?.iskele?.active) {
    const m2 = Math.max(Number(equipment.iskele.m2) || 0, 0);
    const days = Math.max(Number(equipment.iskele.days) || 0, 0);
    const cost = m2 * days * (Number(cons.iskeleM2PerDay) || 0);
    equipmentBreakdown.push({
      key: "iskele",
      label: `İskele · ${m2} m² × ${days} gün × ${cons.iskeleM2PerDay} ₺/m²·gün`,
      cost,
    });
    equipmentCost += cost;
  }

  // ---- LOJİSTİK / NAKLİYE ----
  let logisticsCost = 0;
  let logisticsDetails = "";
  if (logistics?.active) {
    const trips = Math.max(Math.floor(Number(logistics.trips) || 0), 0);
    const vehicleRate =
      logistics.vehicle === "custom"
        ? Math.max(Number(logistics.customCost) || 0, 0)
        : logistics.vehicle === "tir"
          ? Number(cons.truckTir) || 0
          : logistics.vehicle === "truck10w"
            ? Number(cons.truck10w) || 0
            : Number(cons.truckSmall) || 0;
    logisticsCost = trips * vehicleRate;
    const vehicleLabel = {
      small: "Küçük Kamyonet",
      truck10w: "10 Teker Kamyon",
      tir: "Tır",
      custom: "Özel",
    }[logistics.vehicle];
    logisticsDetails = `${vehicleLabel} · ${trips} sefer × ${vehicleRate} ₺`;
  }

  // Tahmini iş süresi (iş günü, 1 usta + 1 çırak, günde 8 saat)
  const crewDayCost = 8 * ((Number(cons.ustaHourly) || 0) + (Number(cons.cirakHourly) || 0));
  let workHours;
  if (crew?.active) workHours = Math.max(Number(crew.hours) || 0, 0);
  else if (Number(out.workHours) > 0) workHours = Number(out.workHours);
  else workHours = crewDayCost > 0 ? (laborCost / crewDayCost) * 8 : 0;

  // Setup (proje hazırlama) — adete bölünür
  const qty = Math.max(Math.floor(Number(quantity) || 1), 1);
  const workDays = (workHours * qty) / 8;
  const setupCostTotal = Number(settings.setupCost) || 0;
  const setupCostPerUnit = setupCostTotal / qty;

  const productionCost =
    materialCost + laborCost + equipmentCost + logisticsCost + setupCostPerUnit;
  const profitMarginPct = Number(settings.profitMarginPct) || 0;
  const profitAmount = productionCost * (profitMarginPct / 100);
  const subtotalBeforeTax = productionCost + profitAmount;
  const taxRatePct = Number(settings.taxRatePct) || 0;
  const taxAmount = subtotalBeforeTax * (taxRatePct / 100);
  const customerPrice = subtotalBeforeTax + taxAmount;
  const totalOrderPrice = customerPrice * qty;

  return {
    moduleId: "construction",
    subId,
    subLabel: sub.label,
    folderId: sub.folder,
    // ortak alanlar:
    volumeCm3: 0,
    weightKg: 0,
    rawMaterialCost: materialCostRaw,
    scrapCost,
    scrapPct,
    materialCost,
    machiningTimeMin: 0,
    machiningCost: laborCost,
    minuteRate: 0,
    hourlyRate: 0,
    machine: null,
    toolingCost: 0,
    toolingBreakdown: {},
    coatingCost: 0,
    logisticsCost: 0,
    postProcessingCost: 0,
    fasonCost: 0,
    fasonBreakdown: {},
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
    material: { label: sub.label, density: 0, machinability: 1 },
    complexity: { label: sub.sub, multiplier: 1 },
    // construction-spesifik:
    constructionMaterials: out.materials,
    constructionLaborDetails: laborDetails,
    crewActive: !!crew?.active,
    crewCost,
    equipmentCost,
    equipmentBreakdown,
    consLogisticsCost: logisticsCost,
    consLogisticsDetails: logisticsDetails,
    workHours,
    workDays,
    laborCost,
  };
}

// ---- KEŞİF (çok kalemli proje) ----
// items: [{ id, subId, values, crew, equipment, logistics, quantity, title }]
// opts: { contingencyPct, payment: { advance, progress, final } }
export function calculateConstructionProject(items = [], settings, opts = {}) {
  const lines = (items || []).map((it) => {
    const r = calculateConstructionQuote({
      subId: it.subId,
      values: it.values,
      quantity: it.quantity,
      settings,
      crew: it.crew,
      equipment: it.equipment,
      logistics: it.logistics,
    });
    const q = r.quantity;
    // Proje hazırlık (setup) bedeli kalem başına değil, projede bir kez eklenir
    const unitCost = r.productionCost - r.setupCostPerUnit;
    return {
      id: it.id,
      subId: it.subId,
      title: it.title || r.subLabel,
      subLabel: r.subLabel,
      quantity: q,
      materialCost: r.materialCost * q,
      laborCost: r.laborCost * q,
      equipmentCost: r.equipmentCost * q,
      logisticsCost: r.consLogisticsCost * q,
      cost: unitCost * q,
      workDays: r.workDays,
      materials: r.constructionMaterials,
      scrapPct: r.scrapPct,
      result: r,
    };
  });
  const sum = (k) => lines.reduce((a, l) => a + (Number(l[k]) || 0), 0);
  const itemsCost = sum("cost");
  const setupCost = lines.length > 0 ? Number(settings.setupCost) || 0 : 0;
  const contingencyPct = Math.max(Number(opts.contingencyPct) || 0, 0);
  const contingencyAmount = (itemsCost + setupCost) * (contingencyPct / 100);
  const productionCost = itemsCost + setupCost + contingencyAmount;
  const profitMarginPct = Number(settings.profitMarginPct) || 0;
  const profitAmount = productionCost * (profitMarginPct / 100);
  const subtotalBeforeTax = productionCost + profitAmount;
  const taxRatePct = Number(settings.taxRatePct) || 0;
  const taxAmount = subtotalBeforeTax * (taxRatePct / 100);
  const grandTotal = subtotalBeforeTax + taxAmount;
  // Müşteriye gösterilen kalem fiyatı: maliyet × (1 + öngörülmeyen) × (1 + kâr), KDV hariç
  const saleFactor = (1 + contingencyPct / 100) * (1 + profitMarginPct / 100);
  lines.forEach((l) => {
    l.salePrice = l.cost * saleFactor;
  });
  const setupSale = setupCost * saleFactor;
  const pay = opts.payment || {};
  const payment = [
    ["advance", Number(pay.advance) || 0],
    ["progress", Number(pay.progress) || 0],
    ["final", Number(pay.final) || 0],
  ].map(([k, pct]) => ({ key: k, pct, amount: (grandTotal * pct) / 100 }));
  const paymentPctTotal = payment.reduce((a, p) => a + p.pct, 0);
  return {
    lines,
    count: lines.length,
    materialTotal: sum("materialCost"),
    laborTotal: sum("laborCost"),
    equipmentTotal: sum("equipmentCost"),
    logisticsTotal: sum("logisticsCost"),
    itemsCost,
    setupCost,
    setupSale,
    contingencyPct,
    contingencyAmount,
    productionCost,
    profitMarginPct,
    profitAmount,
    subtotalBeforeTax,
    taxRatePct,
    taxAmount,
    grandTotal,
    workDays: sum("workDays"),
    payment,
    paymentPctTotal,
  };
}
