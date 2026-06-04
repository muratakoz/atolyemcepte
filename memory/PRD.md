# PRD — CNC Teklif & Tahmin Panosu

## Original Problem Statement
High-end, professional CNC Quoting and Estimation Dashboard. Dark industrial/futuristic theme, Slate-950 base + Electric Blue (Sky-500) + Neon Orange (Orange-500) accents. Glassmorphic cards, Lucide icons, fully mobile-responsive for workshop floor use. Turkish UI.

Inputs: Length/Width/Height (mm), Material dropdown (Aluminum 6061, Steel 1050, Stainless 304, Brass MS58, Kestamid), Complexity 3-step (Simple/Moderate/Complex).
Results: Real-time Weight (kg), Material Cost, Machining Time (min), Total Quote + Generate PDF button.
Admin modal: Per-material price, Machine Hourly Rate, Base Machining Speed.

## User Choices
- PDF: jsPDF (browser-side)
- Storage: localStorage (no backend/auth)
- No quote history
- No admin password
- UI language: Turkish

## Architecture
- Frontend-only React SPA (no backend used for logic).
- Calculations in `/app/frontend/src/lib/cnc.js` (pure functions).
- Persistence: `localStorage["cnc_dashboard_settings_v1"]`.
- PDF: `jspdf` via `/app/frontend/src/lib/pdf.js` (core Helvetica + TR→ASCII sanitizer).

## Constants
- Densities g/cm³: Al 2.70 · Steel 7.85 · Stainless 8.00 · Brass 8.50 · Kestamid 1.15
- Machinability: Al 1.0 · Brass 0.8 · Steel 2.2 · Stainless 3.5 · Kestamid 0.6
- Complexity: Simple 1.0 · Moderate 1.5 · Complex 2.5
- Defaults: prices 180/60/220/450/320 ₺/kg; Hourly 650 ₺/h; Base speed 1.0

## Formulas
- Weight(kg) = L·W·H·ρ / 1,000,000
- Volume(cm³) = L·W·H / 1000
- MachiningTime(min) = Volume · Machinability · Complexity · (1/BaseSpeed)
- MaterialCost = Weight · PricePerKg
- Total = MaterialCost + (Time/60 · HourlyRate)

## Implemented (2026-02)
- Industrial dark UI (glassmorphic, Exo 2/IBM Plex/JetBrains Mono, neon accents, carbon-grid bg).
- Input panel: müşteri/proje, boyutlar, malzeme (kategori-gruplu Select), karmaşıklık.
- **18 malzeme / 4 kategori**: Metaller (9), Plastikler/Mühendislik (4), Ahşap (2), Cam ve Şeffaf (3).
- **Gelişmiş Hesaplama Modu toggle** (header'da): açıldığında Takım & Uç kartı + Ek İşlemler kartı görünür.
- Takım kütüphanesi (4 uç: Kaba Boşaltma / Finiş / Matkap-Kılavuz / Özel Form); her uç için birim fiyat + parça ömrü (adet) + **süre ömrü (dk)** admin'de düzenlenir.
- **Takım Aşınma Modeli (v1.2.1)**: Admin'de `parça bazlı` ↔ `süre bazlı` switcher. 
  - perPart: `maliyet = unitPrice / partsPerLife` (sabit)
  - perTime: `maliyet = unitPrice × (machiningTime / lifeMinutes)` (dinamik, yüksek μ malzemelerde kârı korur)
- Ek İşlemler: Kaplama/Boya ve Lojistik/Paketleme sabit ₺ girişleri.
- Admin Ayarları: malzeme fiyatları (kategori-gruplu), saatlik ücret (basit), **tezgah dakika maliyeti (gelişmiş)**, temel hız, kâr marjı %, hurda payı %, **vergi/KDV %**, takım kütüphanesi.
- Formül (Advanced): `productionCost = material + machining + tooling + postProcessing`; `customerPrice = productionCost × (1+margin%) × (1+tax%)`. Simple modda formül değişmez.
- Sonuç ekranı: kalem kalem breakdown (Hammadde / Hurda / İşçilik / Takım Aşınması + detay / Ek İşlemler + detay / Üretim Maliyeti / Kâr / Vergi), üstte Müşteri Teklif Fiyatı + altta Gerçek Maliyet.
- PDF teklif (jsPDF): müşteri bloğu, spec, gelişmiş breakdown, Sale/Customer Price kutusu.
- WhatsApp Paylaş: wa.me linki ile ASCII Türkçe özet (gelişmiş modda vergi + kalem detay).
- Mobile-responsive. Sonner toasts.
- Tests: iter1 30/30 · iter2 30/30 · iter3 10/10 · iter4 15/15 · iter5 11/11 — 100% overall.

## Implemented (2026-02 — v1.3)
**4 Advanced Modules — fully wired & tested (iter6 9/9):**
- **Makine Parkı (Machine Library)**: `DEFAULT_MACHINES` (4 hat). Header altındaki `MachineSelector` ile parça-spesifik tezgah seçimi; saatlik ücret işçilik hesabını sürer. Admin'de Tezgah Ekle/Sil/Düzenle (name + ₺/sa).
- **Fason / Ek İşlemler**: 4 hizmet (Isıl İşlem, Eloksal, Galvaniz, Taşlama). Her biri toggle + mod (`perKg` veya `fixed`) + değer. perKg: `cost = weightKg × value`; fixed: `cost = value`. Admin'de varsayılan değerler düzenlenir (`fasonDefaults`).
- **Batch Quantity (Adet İndirimi)**: `QuantityInput` (+/-/inline). Setup maliyeti adete bölünür → `setupCostPerUnit = setupCost / qty`. Sonuç kartında **Birim Fiyat** + (qty>1 ise) **Toplam Sipariş × N** vurgulu kutu. PDF ve WhatsApp her ikisini de gösterir.
- **Teklif Geçmişi (Quote History)**: `localStorage["cnc_dashboard_quotes_v1"]` (son 100, newest-first). Header'da Geçmiş butonu → Dialog (modal). PDF oluştururken **otomatik kaydet**; ayrıca sağ alttaki kare Kaydet butonu ile manuel kayıt. Listeden teklife tıklayınca tüm alanlar yüklenir. Tekil sil + Tümünü Sil.

## Backlog
- P1: PDF'te Unicode TTF gömme (yerel Türkçe diakritik).
- P2: Gelişmiş mod durumunu localStorage'a persist etme.
- P2: Bulut tabanlı teklif geçmişi (MongoDB), çoklu parça sepeti, tolerans/yüzey kalitesi çarpanları, para birimi seçici.
- P2: Quote History delete butonu touch cihazlarda her zaman görünür yap (şu an hover-only).
- P2: PDF'i çift tıklayınca iki kayıt oluşması — opsiyonel dedupe.
- P3: "Hassas işleme uyarısı" rozeti (zorluk çarpanı ≥ 4).
