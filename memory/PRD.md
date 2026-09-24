# PRD — CNC Teklif & Tahmin Panosu

## Implemented (2026-08 — v2.7 — Uygulama (PWA) Sürümü)
**Alt Menü (Mobil App Shell):**
- `BottomNav.jsx` — ikon-only, 5 sekme (Home/Calculator/FileText/BarChart3/User), aktif turuncu, safe-area; her boyutta görünür (lg'de ortalı floating pill).
- `mobileViews.jsx` — 4 görünüm: Ana Sayfa (hızlı başlat + özet), Teklifler (liste/geri yükle/sil), Raporlar (toplam/ciro/ortalama + modüle göre bar), Profil (dil/para birimi + Admin + geliştiriciler Murat Aköz & Sevde Nur Korkmaz + Gizlilik/Şartlar). Hesaplamalar sekmesi mevcut hesaplayıcı (mount korunur, `hidden` ile gizlenir). Default sekme: Ana Sayfa. İçerik pb-28 ile alt menünün altında kalmaz.
- Footer'a Gizlilik Politikası (/privacy.html) + Kullanım Şartları (/terms.html) linkleri; privacy.html geliştirici isimleri + "Anonim Kullanım İstatistikleri" bölümü ile güncellendi.
- Frontend testing agent ile tam doğrulandı (nav, tüm sekmeler, quick-launch, admin modal, hesaplama regresyonu, teklif akışı — hepsi PASS).
**"Webe uyumlu olanı app haline getir" — mevcut tam özellikli web app kurulabilir uygulamaya dönüştürüldü:**
- **`/components/cnc/InstallPrompt.jsx`**: Uygulama içi kurulum deneyimi.
  - Android/Chrome/Edge: `beforeinstallprompt` yakalanır → alt banner + "Uygulamayı Yükle" butonu → native install dialog.
  - iOS Safari (beforeinstallprompt yok): "Paylaş → Ana Ekrana Ekle" talimat kartı gösterilir.
  - Standalone modda (zaten kurulu) ve `appinstalled` sonrası gizlenir; "Daha Sonra"/X ile kapatılıp 7 gün hatırlanır (`atolyemcepte_install_dismissed_v1`).
  - 4 dilde i18n (`install.*` anahtarları TR/EN/DE/RU).
- **Standalone polish** (`index.css`): `@media (display-mode: standalone)` safe-area insets (notch/status bar) + dokunmatik cihazlarda min 44px tap hedefleri.
- Mevcut PWA altyapısı korunuyor: `manifest.json` (4 modül shortcut), 10 ikon + maskable, `service-worker.js` (prod'da register), TWA `assetlinks.json`, privacy/terms — Play Store'a AAB için hazır (bkz. PLAY_STORE_GUIDE.md).
- Not: Native Expo klasörü (`/app/mobile`) eski v1.2.1'de kaldı; app yolu olarak web PWA tercih edildi.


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

## Implemented (2026-02 — v2.6 — Tam Çeviri + Currency Seçici)
**Kullanıcı raporu sonrası 4 görev:**

### 🐛 Uygulama Yüklenmiyor (kullanıcı raporu)
- Browser cache + LanguageSwitcher trigger width sorunu birlikte ("TÜRKÇ..." kesilmesi). Trigger 120→150 px genişletildi. Cache temizlendi → app açıldı.

### 📋 InputPanel Tam Çeviri
- `Müşteri Bilgileri/Adı/Proje/Parça`, `Boyutlar/Uzunluk/Genişlik/Yükseklik`, `Malzeme`, `Karmaşıklık`, `Basit/Orta/Karmaşık` — 4 dilde
- Alman doğrulama: Kundendaten · Abmessungen · Länge/Breite/Höhe · Material · Komplexität · Einfach/Mittel/Komplex ✓

### 💰 ResultsPanel Cost-Breakdown Çevirileri
- 20+ yeni i18n anahtarı: Hammadde/Hurda Payı/İşçilik/Tezgah/Setup/Fason/Takım Aşınması/Ek Maliyetler/Üretim Maliyeti/Toplam Maliyet/Kâr Marjı/Vergi-KDV/Ekipman/Nakliye + headline (Maliyet→Satış · Gerçek Maliyet→Teklif) + badges (Analiz/Detaylı/KDV Dahil/Net)
- Alman doğrulama: Rohmaterial · Ausschuss · Lohn · Setup/Programmierung · Gesamtkosten · Gewinnmarge · Maschine · Netto ✓

### 💱 Currency Switcher
- `/components/cnc/CurrencySwitcher.jsx` — ₺ / $ / € seçici header'a eklendi
- `settings.currency` direkt güncellenir; tüm fiyat kalemleri yeni sembolle render edilir (5 yerel olarak doğrulandı: headline + breakdown + cost-card + WhatsApp + PDF)
- localStorage `cnc_dashboard_settings_v1`'de kalıcı

**Kalan:**
- Küçük dekoratif numara rozetleri ("00 · Teklif", "01 · Geometri") henüz TR — opsiyonel (görsel etki düşük)
- Laser/Print3D/Construction Inputs çevirileri (büyük modül-spesifik formlar) — ayrı sprint
- AdminSettings sözlüğü — ayrı sprint (uzun)
- PDF/WhatsApp body metinleri — ayrı sprint

## Implemented (2026-02 — v2.5 — Kâr Analizi + i18n + PDF Unicode)
**3 büyük yenilik tek sprintte:**

### 📈 Hızlı Kâr Analizi Rozeti
- Tüm modüllerde toplam fiyat altında otomatik görünür (`data-testid='profit-badge'`)
- 4 ton: 🚀 Yüksek Kâr (≥40% marj · sky) · 📈 Sağlıklı (25-40% · emerald) · 📊 Orta (15-25% · amber) · ⚠️ Düşük (<15% · rose)
- 3 hücre: **Net Kâr / Parça** · **Kâr Marjı %** (+ Markup %) · **Toplam Kâr × adet**
- Margin = profit / customerPrice; Markup = profit / productionCost

### 🌐 i18n — 4 Dil Desteği (TR / EN / DE / RU)
- `/lib/i18n.jsx` — bağımlılıksız Context tabanlı çözüm; `useI18n()` hook ile `t(key)` kullanımı
- 60+ string sözlüğü her dil için (header, modüller, sonuçlar, kâr analizi, butonlar, footer)
- `LanguageSwitcher` (lucide Globe + bayrak emoji) — header'da Geçmiş'in solunda
- localStorage `atolyemcepte_lang_v1` ile kalıcı; `<html lang="...">` da senkron
- Manuel doğrulama: TR→EN→RU geçişlerinde tüm yüzey çevriliyor (header, tablar, sonuçlar, butonlar, kâr badge)

### 📄 PDF Unicode TTF Gömme (Roboto)
- `/lib/pdfFonts.js` — runtime'da jsdelivr'dan Roboto Regular + Bold (TTF) çekilir
- `addFileToVFS` + `addFont` ile jsPDF'e gömülür → **tam Latin + Cyrillic + Türkçe diakritik desteği**
- Cache mekanizması: ilk PDF'te yüklenir, sonrasında modül scope'undan kullanılır
- Fail-safe fallback: font fetch başarısız olursa helvetica + ASCII transliterasyona düşer
- `generateQuotePDF` async oldu — Dashboard `handleGeneratePDF` await + try/catch
- ✅ Manuel doğrulama (analyze_file_tool): "Çağlar Köşemoğulları Ltd. Şti." ve "Yüksek Hassasiyetli İşleme Parçası" karakter bozulması olmadan render edildi
- PDF boyutu ~184 KB (Roboto Regular+Bold gömülü)
- Başlıklar artık tam Türkçe: "ATÖLYEMCEPTE · CNC TEKLİF FORMU" (büyük noktasız İ ile)

## Refactored (2026-02 — v2.4 — Hafif Refactor)
- **`CNCDashboard.jsx`**: 920 → 723 satır (−22%). Payload + snapshot + history-restore inline kodları (~250 satır) çıkarıldı.
- **Yeni `/lib/quotePayloads.js`** (244 satır, pure functions):
  - `buildQuotePayload(activeModule, ctx)` — PDF/WhatsApp için modül-aware payload
  - `buildHistorySnapshot(activeModule, ctx)` — localStorage'a yazılacak hafif snapshot
  - `restoreFromHistory(q, setters, defaults)` — geçmişten alanları geri yükle
- Kullanılmayan importlar temizlendi (LASER_MATERIALS, PRINT3D_MATERIALS, CONSTRUCTION_SUBMODULES, subsByFolder).
- Yeni modül ekleme için sadece **2 yerde değişiklik** gerekiyor artık: `calculate*` çağrısı (Dashboard useMemo) + `quotePayloads.js`'de branch.
- Smoke test: 4 modülün tümü önceki fiyatları birebir koruyor (CNC 6901,34 · Lazer 617,57 · 3D 550,55 · İnşaat 68474,09). History save + restore çalışıyor.

## Implemented (2026-02 — v2.3 — İnşaat Ekstreleri + History Fix)
**İnşaat modülü ileri özellikleri (iter10 — %95 geçti, ardından history bug düzeltildi):**
- **👥 Ekip İşçilik Motoru** (toggle): `(Usta×UstaSaatlik + Çırak×ÇırakSaatlik) × Süre`. Toggle açıkken formül-bazlı işçiliği geçersiz kılar; canlı "Ekip Toplamı" tile.
- **🏗️ Ekipman & Amortisman** (2 kart):
  - **Mobil Vinç**: Günlük (₺/gün) veya Saatlik (₺/sa) modu seçimi
  - **İskele**: m² × gün × ₺/m²·gün
- **🚚 Lojistik & Nakliye** (toggle): 4 araç tipi (Küçük Kamyonet 1500 / 10 Teker 4500 / Tır 12000 / Özel manuel) × sefer sayısı.
- **Sağ Panel — 5 kategorize satır** (sadece İnşaat'ta):
  - 📦 Toplam Malzeme · 👥 Toplam Ekip İşçilik · 🏗️ Toplam Ekipman · 🚚 Lojistik & Nakliye · 📈 Nihai Teklif Tutarı
  - Diğer modüller (CNC/Lazer/3D) eski 4-metric (Ağırlık/Malzeme/Süre/Hacim) gridini korur.
- **Admin'de 3 yeni grup**: Ekip İşçilik (Usta/Çırak ₺/sa), Ekipman & Amortisman (vinç günlük+saatlik, iskele ₺/m²·gün), Lojistik & Nakliye (3 araç tipi).
- **PDF & WhatsApp**: Ekipman ve Nakliye kalemleri ayrı satır olarak otomatik dahil.
- **🐛 Bug Fix**: `QuoteHistory.jsx`'de Radix Dialog re-mount race condition — `useEffect([open])` her açılışta tetiklenmiyordu. `useMemo(() => loadQuotes(), [open, tick])` ile düzeltildi; tick state mutation sonrası artıyor → list her açılışta + her silme sonrası taze yüklenir.

## Implemented (2026-02 — v2.2 — İnşaat Modülü)
**İnşaat modülü tamamlandı (iter9 21/21 PASS) — KOBİ/usta için en geniş pazar:**
- **Mimari**: Generic registry yaklaşımı — `/app/frontend/src/lib/constructionModules.js`. Tek dosyada 3 klasör × 11 alt modül + form girdileri + hesap formülleri. UI tek dinamik bileşen (`ConstructionInputs.jsx`).
- **3 Ana Klasör** seçici (Kaba Yapı · İnce İşler · Mekanik & Elektrik) + her klasörün altında alt-modül dropdown.
- **11 Alt Modül** (spec'deki tüm formüller birebir uygulandı):
  - **KABA YAPI**: Çelik Yapı (4 profil tipi · 3 zorluk çarpanı · +%5 fire), Beton & Demir (3 demir yoğunluk seviyesi · beton/demir/kalıp ayrı), Duvar Örme (tuğla 25 ad/m² · ytong 6.6 ad/m² · +%5 fire), Çatı & İzolasyon (eğim çarpanı · membran/mantolama).
  - **İNCE İŞLER**: Alçıpan Knauf (W111/D112 · FX/WR/GKF · profil + vida sarfiyat formülleri), Zemin Kaplama (Kalekim torba dahil · fire %5/%12), Sıva & Boya (boya/karasıva/alçısıva), Kapı & Pencere (PVC m + cam m² + kapı adet).
  - **MEKANİK & ELEKTRİK**: Elektrik Tesisatı (spiral, kablo 1.5/2.5, priz, anahtar), Sıhhi Tesisat (PPR + PVC + dirsek/vana + batarya), Isıtma (petek vs yerden iki şema).
- **Ham Malzeme Listesi kartı**: Her formül sonucu (qty · unit · birim fiyat · maliyet) ayrıca tablo halinde gösterilir → kullanıcı tek bakışta neyin ne kadar gerektiğini görür.
- **Admin → İnşaat Modülü · Birim Fiyatlar**: 11 grup × ~40 birim fiyat tek panelde düzenlenebilir (cons-{key} data-testid'leri).
- **PDF & WhatsApp**: "ATOLYEMCEPTE · INSAAT TEKLIFI" başlığı, modul/alt sektor spec'i + tüm ham malzeme listesi otomatik dahil.
- ResultsPanel adaptif: Tezgah/işleme süresi/ağırlık gizli; PostProcessing (Fason) kartı construction'da gösterilmez.
- Quote History: `moduleId='construction'` + nested constructionState (folderId/subId/values) saklanır ve geri yüklenir.

## Backlog
- P1 — `CNCDashboard.jsx` (820+ satır) refactor: `useCncModule`, `useLaserModule`, `usePrint3DModule`, `useConstructionModule` hooks. 5. modül eklemeden önce yapılmalı.
- P1 — `constructionModules.js` (1000 satır) — `/lib/construction/{kaba,ince,mep}.js` olarak böl + index.
- P2 — İnşaat: ekipman (vinç/iskele) ve nakliye kalemleri ek modül olarak.
- P2 — Sonuçta üretim/maliyet/kâr için "Hızlı Kâr Analizi" rozeti.
- P2 — Tolerans & Yüzey Kalitesi çarpanları (CNC).
- P2 — PDF Unicode TTF (Türkçe diakritik), Gelişmiş mod persist.
- P3 — Bulut backend (MongoDB) + auth + SaaS dönüşümü.

## Implemented (2026-02 — v2.1 — 3D Baskı Modülü)
**3D Baskı modülü tamamlandı (iter8 14/14 PASS):**
- **5 malzeme + 5 farklı fiyat birimi** (gerçek hayata yakın çevrim):
  - Plastik/FDM PLA/ABS/PETG (ρ 1.25 · TL/kg, 650 ₺/kg)
  - Karbon Fiber/Naylon (ρ 1.40 · USD/kg)
  - SLA Standart Reçine (ρ 1.15 · USD/L → /1000/ρ ile gram fiyatına çevrilir)
  - Titanyum Tozu DMLS (ρ 4.43 · USD/g)
  - Paslanmaz Çelik Tozu SLM (ρ 8.00 · EUR/kg)
- **Algoritma** (spec ile birebir): `Tüketim_g = (NetV + DestekV) · ρ` → `Malzeme = Tüketim_g · ₺/g` → `Makine = Saat · Elektrik/Yıpranma` → `+ PostOps (adet × sabit)`.
- **3 Yazıcı park varsayılanı**: FDM Bambu/Prusa (25 ₺/sa), SLA Form 3 (45 ₺/sa), DMLS Metal (280 ₺/sa). Admin'de ekle/sil/düzenle.
- **3 Post-Processing operasyonu** (adet × sabit fiyat): Tel Erozyon ile Kesme (80 ₺), Kumlama (40 ₺), Gerilim Giderme Isıl İşlemi (250 ₺). Hepsi admin'de düzenlenebilir.
- **EUR kuru** ayarı (default 37 ₺) — paslanmaz toz vb. için.
- **PDF & WhatsApp** modül-aware → "ATOLYEMCEPTE · 3D BASKI TEKLIFI" başlığı, spec satırları (Net Hacim, Destek, Toplam Tüketim, Baskı Süresi, Yazıcı, Adet) + Post-Processing alt-kalemler.
- Quote History `print3d` moduleId saklar; geçmişten tıklayınca modül + tüm form alanları geri yüklenir.

## Backlog
- P0 — **İnşaat** modülü (4. sekme — şu an "Yakında" kilitli): m²/m³ bazlı malzeme + işçilik + ekipman + nakliye.
- P1 — Refactor: `CNCDashboard.jsx` (~750+ satır) → `useCncModule`, `useLaserModule`, `usePrint3DModule` hooks; ortak `quotePayload` helper.
- P1 — Currency precision standardı (g vs kg vs L için ondalık basamak kuralı).
- P2 — PDF Unicode TTF gömme (Türkçe diakritik).
- P2 — Gelişmiş mod durumunu localStorage'a persist.
- P2 — Tolerans & Yüzey Kalitesi çarpanları (CNC).
- P3 — Bulut backend (MongoDB) + auth + SaaS dönüşümü.

## Implemented (2026-02 — v2.0 — AtölyemCepte)
**Çok-modüllü mimari + Lazer Kesim modülü (iter7 13/13 PASS):**
- **Marka**: Uygulama adı **AtölyemCepte** olarak yeniden adlandırıldı (mixed-case). Slogan: "Cepteki Atölyen · Çok modüllü maliyet & teklif platformu". Browser title, header H1, footer, PDF başlığı, WhatsApp mesajı tümü güncellendi.
- **Module Tabs**: Üst seviye sekme şeridi (`ModuleTabs.jsx`) — 4 modül: ✅ CNC Talaşlı, ✅ Lazer Kesim, 🔒 Kaynak (yakında), 🔒 Büküm (yakında). Aktif modül `localStorage["atolyemcepte_active_module_v1"]`'de saklanır.
- **Generic mimari**: Tüm modüller aynı normalize edilmiş `result` şeklini üretir → ResultsPanel, PDF ve WhatsApp **modül-agnostik** çalışır. Sol giriş alanları modüle göre tamamen değişir; sağdaki maliyet özeti aynı kalır.
- **Lazer Kesim Modülü** (`LaserInputs.jsx` + `calculateLaserQuote()`):
  - **5 sac malzemesi**: Siyah/DKP (7.85), Paslanmaz 304/316 (7.93), Alüminyum (2.70), Galvaniz (7.85), Pirinç/Bakır (8.90 USD/kg). Pirinç/Bakır için **otomatik USD→TL** çevrimi (`settings.usdRate`, default 34) + UI'da hint.
  - **UI Inputs**: Malzeme seçici, Parça Dış X/Y, Sac Kalınlığı (t), Toplam Kesim Yolu (L), Patlatma/Delme (P), Kesim Hızı (mm/dk).
  - **Algoritma**: `Hacim = (X/10)·(Y/10)·(t/10)` → `Brüt Ağırlık (kg) = Hacim·ρ/1000` → `Malzeme = Ağırlık·KGFiyatı` → `Kesim Süresi = L/Hız` → `İşçilik = Süre·SaatlikÜcret/60 + P·PatlatmaSarfı`.
  - **Lazer Tezgah Parkı** (`settings.laserMachines`): 3 default — Fiber 3kW (900₺/sa, 4500mm/dk), Fiber 6kW (1400, 7500), CO2 2kW (700, 2500). Admin'de ekle/sil/düzenle.
- **Admin → Lazer Kesim Modülü sekmesi**: Patlatma birim maliyeti (₺/delme), Varsayılan Kesim Hızı (mm/dk), USD→TL kuru, Lazer Tezgah listesi.
- **Quote History modül-aware**: Her teklif `moduleId` ile saklanır. Listeden tıklayınca uygun modüle geçer ve alanları geri yükler.
- **Ortak özellikler (her iki modül)**: Müşteri/Proje, Fason/Ek İşlemler, Adet (batch setup ÷ qty), Kâr Marjı, KDV, PDF, WhatsApp, Geçmiş (auto-save on PDF).

## Backlog
- P1: Refactor — `CNCDashboard.jsx` (~590 satır) → `useCncModule`, `useLaserModule` hooks ve `quotePayload` builder helper'a böl (yeni modüller eklemeden önce).
- P1: Kaynak (welding) modülünü aktive et — tel/elektrod tüketimi, gaz, ön/son ısıl işlem.
- P1: Büküm (sheet bending) modülü — büküm sayısı, presfren süresi, kalıp ücreti.
- P2: PDF'te Unicode TTF gömme (Türkçe diakritik).
- P2: Gelişmiş mod durumunu localStorage'a persist etme.
- P2: Tolerans & Yüzey Kalitesi çarpanları, çoklu para birimi UI seçici.
- P2: Lazer kalınlığa-göre kesim hızı **tablosu** (malzeme × kalınlık → mm/dk) — şu an tek input.
- P3: Bulut backend (MongoDB) + auth + çok-cihaz teklif senkronu (SaaS dönüşüm).


## Implemented (2026-02-04 — v2.1 — Tam i18n Kapsamı)
**4 dilde tam çeviri (TR/EN/DE/RU):**
- **LaserInputs / Print3DInputs / ConstructionInputs**: Tüm bölüm başlıkları, alt başlıklar, alan etiketleri, ipuçları, istatistik etiketleri, post-process etiketleri (Wire EDM / Sandblast / Stress Relief), CrewField etiketleri, ekipman/lojistik araç tipleri → `useI18n` ile bağlandı.
- **AdminSettings**: Diyalog başlık/açıklama, 8 bölüm başlığı (Material/Machine/Commercial/Machine Park/Setup&Fason/Laser/3D/Construction/Tools), tüm form alanları + ipuçları, "Tezgah Ekle"/"Lazer Ekle"/"Yazıcı Ekle" butonları, toast bildirimleri, takım kütüphanesi başlıkları, İnşaat fiyat grup başlıkları (CONS_PRICE_GROUPS `titleKey` ile yeniden modellendi).
- **ResultsPanel ConsCategory**: Toplam Malzeme/İşçilik/Ekipman/Lojistik kategori başlıkları + alt başlıkları çevrildi.
- **PDF (`pdf.js`)**: Yeniden yazıldı — `getTranslator()` ile aktif dile göre üretilir. Başlıklar, müşteri/proje etiketleri, spec tabloları, satır etiketleri (Hammadde/İşçilik/Ekipman/Nakliye/Setup/Fason/KDV/Profit), fiyat kutuları (UnitQuote/AdvCustomer/Sale/TotalOrder), footer hepsi i18n'den.
- **WhatsApp (`whatsapp.js`)**: Yeniden yazıldı — Title bloğu, advancedTag, customer/project/date, partSpecs, costItems, rawList, tüm satır etiketleri, BIRIM FIYAT/TOPLAM SIPARIS i18n'den.
- **i18n.jsx**: Yeni `getTranslator()` yardımcısı non-React contextler için (PDF/WhatsApp). 4 dilde ~150+ yeni anahtar (laser.*, p3d.*, cons.*, admin.*, pdf.*, wa.*, tag.*, consGroup.*, consResult.*).
- **Bug fix**: AdminSettings.jsx içinde `const t = FASON_TYPES[k]` ve `const t = TOOL_TYPES[k]` shadowing i18n `t()` fonksiyonunu üzerine yazıyordu → `ft` / `tt` olarak yeniden adlandırıldı (uygulama EN/DE/RU'ya geçildiğinde "t is not a function" crash veriyordu).
- Doğrulama: TR/EN/DE/RU dört dilde de CNC, Lazer, 3D Print, İnşaat tabları + AdminSettings + ConsCategory paneli sorunsuz render ediyor.

## Backlog (P2/P3)
- P2: cnc.js içindeki MATERIAL_CATEGORIES, FASON_TYPES, TOOL_TYPES, PRINT3D_MATERIALS, LASER_MATERIALS label'ları (statik veri tabanı — şu an TR) için optional i18n çevrim katmanı.
- P2: ResultsPanel CNC tarafındaki bazı statik metinler (BasitMod sub vb.) için anahtar denetimi.
- P3: Bulut backend (MongoDB) + auth + çok-cihaz teklif senkronu (SaaS dönüşüm).
- P3: AdminSettings.jsx 1200+ satır — sözlük config'leri ayrı dosyalara böl.

## Implemented (2026-08 — v2.8 — Reklam-Hazır Layout + Freemium İskeleti)
- `AdBanner.jsx` — sabit yükseklikli (h-14 ~ 320x50) yer tutucu reklam slotu; ileride gerçek AdMob (native/Capacitor) veya AdSense (web) ile değiştirilecek.
- `BottomNav.jsx` — flex-col; reklam banner'ı nav bar'ın TAM ÜSTÜne stack'lenir → menü/içerik ile asla çakışmaz. `showAd` prop'u ile kontrol.
- İçerik alt boşluğu dinamik: reklam varken pb-44, premium'da pb-28.
- Freemium: `isPremium` (localStorage `atolyemcepte_premium_v1`). Premium → reklam gizlenir. Profil'de Abonelik kartı (perkler + Premium'a Geç / İptal). **MOCKED: gerçek ödeme (Stripe/Play Billing) yok, yalnızca yerel demo toggle.**
- i18n: m.ad.*, m.sub.* 4 dilde.

## Implemented (2026-09 — v2.9 — AdMob-Ready (Native/Capacitor), web bozulmadı)
- Paketler: `@capacitor/core@6`, `@capacitor-community/admob@6`. `capacitor.config.json` (appId com.atolyemcepte.app, webDir build).
- `AdMobBanner.jsx` — YALNIZCA native Android'de çalışır (Capacitor.isNativePlatform + platform==='android'); AdMob plugin DİNAMİK import ile yüklenir → web bundle etkilenmez. Adaptive banner, BOTTOM_CENTER + margin (menü üstünde). Prod'da REACT_APP_ADMOB_BANNER_AD_UNIT_ID, yoksa Google TEST id fallback. Hata durumunda uygulama çökmüyor.
- `AdSlot.jsx` — native → AdMobBanner, web → yer tutucu AdBanner. BottomNav artık AdSlot render ediyor.
- `ADMOB_SETUP.md` — native build + AndroidManifest App ID + env banner ID + release adımları. NOT: AdMob için Play'e Capacitor AAB yüklenir (PWABuilder TWA yolunun yerine).
- Web derleme doğrulandı (hata yok); web'de yer tutucu banner görünür, menü çakışması yok.

## Implemented (2026-09 — Reklam gizlendi + Abonelik Planı)
- Reklam alanı KAPANDI: `ADS_ENABLED=false` (CNCDashboard). Banner slotu/çerçevesi artık görünmüyor; içerik pb-28'e döndü. Kod (AdSlot/AdMobBanner) dosyada duruyor; geri açmak = ADS_ENABLED=true. Web doğrulandı (adVisible=false, nav sağlam, bozulma yok).
- `SUBSCRIPTION_PLAN.md` — 3 kademe (Free/Premium/Pro-İşletme), fiyat önerileri, Play Console ürün ID'leri, gereken gerçek entegrasyon adımları (hesap+backend+Play Billing+paywall). Play için Play Billing zorunlu notu.

## Implemented (2026-09 — v3.0 Freemium güncelleme)
- Modüller (CNC/Lazer/3D/İnşaat) ÜCRETSİZ (PREMIUM_MODULES=[], ModuleTabs PREMIUM_ONLY=[]). Kilit kaldırıldı.
- Premium perkleri: Gelişmiş Mod (tüm modüllerde), filigransız PDF, WhatsApp, günde 5 teklif (ücretsiz 1), Ayarlar'da TÜM malzeme fiyatları (ücretsiz sadece ilk malzeme).
- AdminSettings: isPremium + onOpenPaywall props; ücretsizde ilk malzeme dışındaki price-input'lar disabled + 🔒, tıklayınca paywall. (doğrulandı: 1 enabled / 17 disabled)
- Paywall: Ruble kaldırıldı → ₺149,99 · $4.99 · €4.99. Tek plan.
- pw.feat*/m.sub.perk* TR+EN güncellendi. Doğrulandı (otomasyon: modüller açık, admin 1/17, paywall ruble yok).

## Fixed (2026-09 — v3.1 Malzeme anti-cheat + tıklama yuvarlama hatası)
- Stray-click bug: number input step=0.01 otomatik yuvarlaması (180->179.99) claim'i tetikliyordu → tolerans (|diff|>0.05) ile sadece gerçek değişiklik claim ediyor.
- Anti-cheat: 2 aşamalı model. draftMaterial (bellekte, KAYDET'ten önce 'Seçimi sıfırla' ile geri alınabilir, kalıcı DEĞİL) → KAYDET'te committedMaterial localStorage 'atolyemcepte_free_material_perm_v1' (KALICI, reset YOK). Kaydettikten sonra ücretsiz kullanıcı seçtiği tek malzemeyi asla değiştiremez → hile kapandı.
- Test agent doğruladı: 8/8 PASS (tıklama yuvarlaması kilitlenmez, kaydet öncesi reset çalışır, kaydet sonrası reset YOK/kalıcı, premium tümü açık).

## Implemented (2026-09 — v3.2 Ek premium bölümler + Play Store kontrol)
- Takım Kütüphanesi (tools-section) ve Setup+Fason (batch-fason-section) bölümleri PREMIUM: ücretsizde PremiumLock overlay (data-testid=section-premium-lock) + paywall; premiumda açık. Doğrulandı (free=2 lock, premium=0).
- Paket bilgileri tutarlı: manifest.id / capacitor appId / assetlinks package_name = com.atolyemcepte.app. assetlinks SHA256 hala placeholder (AAB imzasından gelecek).
