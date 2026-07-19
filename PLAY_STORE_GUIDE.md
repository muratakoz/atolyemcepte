# 📱 AtölyemCepte — Play Store Yayınlama Rehberi

## 🎯 Paket Adı (Package Name)

```
com.atolyemcepte.app
```

Play Console'da yeni uygulama oluştururken bu paket adını kullanın. **Bir kez kaydedilince değiştirilemez.**

---

## ✅ Yapılanlar (Kod Tarafı)

Kod tabanına aşağıdaki eklemeler yapıldı — uygulama artık **yüklenebilir PWA** durumunda:

- `public/manifest.json` — PWA metadata (isim, ikonlar, renk, orientation, shortcuts)
- `public/service-worker.js` — Offline cache, network-first navigation
- `public/index.html` — Meta tags, apple-touch-icon, theme-color, açıklama
- `public/icon-*.png` — 10 farklı boyut launcher iconlar (48/72/96/144/152/180/192/384/512 + maskable)
- `public/favicon-*.png`
- `public/play-feature-graphic.png` — Play Store banner 1024×500
- `public/.well-known/assetlinks.json` — TWA doğrulama (Play Console'dan gelen SHA-256 girilecek)
- `src/index.js` — Service worker registration (yalnızca production build'de aktif)

---

## 🚀 3 Adımda Play Store'a Yükleme

### ADIM 1 — Emergent Deploy ile HTTPS'e Deploy

1. Chat'te **"Save to Github"** ile kodu kaydedin
2. **Deploy** butonuna basın (Emergent otomatik HTTPS URL verir, örn. `atolyemcepte.emergentapp.io`)
3. Deploy tamamlanınca URL'i not edin — buna **PUBLIC_URL** diyeceğim

### ADIM 2 — PWABuilder.com ile AAB Üret (Ücretsiz)

1. Tarayıcıda **[https://www.pwabuilder.com](https://www.pwabuilder.com)** adresine gidin
2. Arama kutusuna **PUBLIC_URL**'inizi girin → **Start**
3. Analiz bittiğinde: **Report Card ≥ 30/30 puan** almalı (bizim manifest+SW ile alacaksınız)
4. **"Package For Stores"** → **Android** → **Store Package** seçin
5. Aşağıdaki değerleri girin:

| Alan | Değer |
|---|---|
| Package ID | `com.atolyemcepte.app` |
| App name | `AtölyemCepte` |
| Launcher name | `AtölyemCepte` |
| App version | `1.0.0` |
| App version code | `1` |
| Signing key | **New** (PWABuilder otomatik üretir) |
| Host | (Deploy URL'niz, ör. atolyemcepte.emergentapp.io) |
| Start URL | `/` |
| Theme color | `#020617` |
| Background color | `#020617` |
| Nav color | `#020617` |
| Display mode | `standalone` |
| Orientation | `portrait` |
| Include source | ✅ (opsiyonel, ileride Android Studio'da açmak isterseniz) |

6. **Generate** → İki dosya indirilir:
   - `app-release-signed.aab` → **Play Console'a yüklenecek**
   - `signing-key.keystore` + `signing-key-info.txt` → **KAYBETMEYİN!** Sonraki güncellemeler için ZORUNLU

### ADIM 3 — Play Console'a Yükleme

1. **Play Console → Uygulama oluştur** (paket adı: `com.atolyemcepte.app`)
2. **Yayın → Production → Yeni yayın oluştur**
3. **App bundle** olarak `app-release-signed.aab` yükleyin
4. Aşağıdaki yasal formları doldurun (şablonlar aşağıda)

---

## 📝 Play Console için Metin Şablonları (Türkçe)

### Kısa açıklama (80 karakter)
```
Ceptin atölyen. CNC, Lazer, 3D Baskı, İnşaat için anlık maliyet ve PDF teklif.
```

### Uzun açıklama (4000 karakter'e kadar)
```
AtölyemCepte, KOBİ ölçekli imalat, endüstri ve inşaat işletmeleri için tasarlanmış mobil-öncelikli bir maliyet hesaplama ve teklif oluşturma platformudur.

🔧 4 MODÜL, TEK UYGULAMA
• CNC Talaşlı İmalat (Freze / Torna)
• Lazer Kesim (Sac / Levha + Abkant Büküm + Kaynak)
• 3D Baskı (FDM / SLA / Metal DMLS-SLM)
• İnşaat (Kaba Yapı · İnce İşler · Mekanik & Elektrik — 11 alt modül)

💰 ANLIK MALİYET HESABI
Malzeme + İşçilik + Post-Processing/Ekipman/Lojistik + Kâr Marjı = Nihai Teklif
Gerçek zamanlı hesaplama, gelişmiş mod ile kuruşu kuruşuna analiz.

📄 KURUMSAL PDF TEKLİF
Tek dokunuşla profesyonel PDF teklif oluşturun. Türkçe karakter desteği (Roboto Unicode font gömülü). WhatsApp ile tek tıkla paylaşın.

🌍 4 DİLDE
Türkçe · English · Deutsch · Русский

💵 3 PARA BİRİMİ
Türk Lirası (₺) · US Dollar ($) · Euro (€)

🎯 KİMLERE UYGUNDUR?
• CNC atölye sahipleri ve teknik satış ekipleri
• Metal işleme ve lazer kesim atölyeleri
• 3D Baskı hizmet büroları
• Küçük ve orta ölçekli inşaat firmaları, taşeronlar

✨ ÖZELLİKLER
• Offline çalışır — internet gerekmez
• Teklif geçmişi (tarayıcı belleğinde şifreli saklanır)
• Yönetici paneli — malzeme fiyatları, tezgah saatlik ücretleri, KDV, kâr marjı özelleştirilebilir
• Ekip İşçilik Motoru — Usta + Çırak × Saat
• Ekipman ve Lojistik hesaplayıcıları
• Karanlık mod (endüstriyel tema)

📱 CEPTE ATÖLYE
İşyerinde, şantiyede, müşteri yanında — her yerde anlık teklif verin.

Verileriniz sadece cihazınızda saklanır. Sunucuya hiçbir bilgi gönderilmez.
```

### Kategori
**İş** (Business)

### İçerik Sınıflandırması
**Herkese uygun** — Şiddet, dil, kumar yok

### Uygulama Erişimi
**Uygulamanın tüm işlevleri özel bilgi olmadan kullanılabilir** ✅

### Reklam
**Reklam içermiyor** ✅ (ileride ekleme olursa güncellenir)

### Veri Güvenliği (Data Safety)
- **Toplanan veri: Yok** (LocalStorage cihazda kalır)
- **Paylaşılan veri: Yok**
- **Güvenlik uygulamaları: Verilerin şifrelenmesi (aktarımda değil, çünkü sunucuya gitmiyor)**

### Gizlilik Politikası
Kısa bir sayfa yeterli. GitHub Pages veya deploy URL altında `/privacy` sayfası koyabilirsiniz:

```
AtölyemCepte — Gizlilik Politikası
Son güncelleme: 04.02.2026

1. VERİ TOPLAMA
AtölyemCepte hiçbir kişisel veri toplamaz. Uygulama tamamen çevrim dışı
çalışır. Girdiğiniz tüm bilgiler (müşteri adları, projeler, teklif geçmişi,
malzeme fiyatları) yalnızca cihazınızın yerel deposunda (LocalStorage)
saklanır ve hiçbir sunucuya gönderilmez.

2. ÜÇÜNCÜ TARAFLAR
Uygulama üçüncü taraf servislere veri iletmez. WhatsApp paylaşımı ve PDF
oluşturma tamamen cihaz üzerinde yerel olarak gerçekleştirilir.

3. VERİ SİLME
Cihazınızın uygulama ayarlarından uygulama verilerini temizleyerek tüm
kayıtlı bilgileri silebilirsiniz.

4. İLETİŞİM
Sorularınız için: [buraya kendi e-posta adresinizi yazın]
```

Bunu deploy sonrası **`PUBLIC_URL/privacy.html`** olarak yayınlayabiliriz — söylerseniz eklerim.

---

## 🖼️ Play Console'a Yükleyeceğiniz Görsel Assetler

| Asset | Boyut | Dosya |
|---|---|---|
| Uygulama simgesi | 512×512 | `/app/frontend/public/icon-512.png` |
| Öne çıkan grafik | 1024×500 | `/app/frontend/public/play-feature-graphic.png` |
| Telefon ekran görüntüleri (min 2, max 8) | ≥1080×1920 | Playwright ile üretebilirim — söyleyin |

---

## 🔒 assetlinks.json — TWA Doğrulama (KRİTİK)

PWABuilder AAB üretirken SHA-256 fingerprint verir. Play Console **App Signing** sekmesinde de görünür. Bu değeri `/.well-known/assetlinks.json` içindeki `REPLACE_WITH_SHA256_FROM_PLAY_CONSOLE_APP_SIGNING` yerine yazmanız gerekir.

Play Store'da uygulama yayınlandıktan sonra:
1. Play Console → **Uygulama İmzalama** sekmesi
2. **SHA-256 sertifika parmak izi** kopyalayın
3. Bize söyleyin — `assetlinks.json` içine yazıp re-deploy ederiz
4. **Bu yapılmazsa** uygulama başlangıçta Chrome tarayıcı adres çubuğunu gösterir (kötü UX)

---

## ⏱️ Zaman Çizelgesi

| Adım | Süre |
|---|---|
| Deploy (Emergent) | 5 dakika |
| PWABuilder analiz + AAB üretimi | 10 dakika |
| Play Console form doldurma | 30-45 dakika |
| Google inceleme | 3-24 saat (ilk yayın) |
| **Toplam** | **~1 gün içinde canlı** |

---

## 📞 Yardıma İhtiyacınız Olacaksa

- Ekran görüntüleri üretmemi isterseniz: "ekran görüntülerini üret" deyin
- Gizlilik politikası HTML sayfası eklemem: "privacy sayfası ekle" deyin
- SHA-256'i alınca assetlinks.json güncelleme: "SHA şu: XX:YY:..." deyin

**Hazır! Kodlar Play Store'a yüklenmeye uygun. Deploy sonrası PWABuilder → Play Console akışıyla 1 gün içinde yayında olacaksınız.**
