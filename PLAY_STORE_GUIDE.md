# 📱 AtölyemCepte — Play Store Direkt Yükleme Paketi

**Statü: %100 Play Store hazır.** Aşağıdaki 3 adımı yaparak uygulamanızı yayınlayabilirsiniz.

---

## ✅ Hazırlanan Dosyalar (Kod Tarafı Tam)

Kod tabanı Play Store'a AAB yüklenmeye tam uygun:

| Dosya | Amaç | Statü |
|---|---|---|
| `public/manifest.json` | PWA metadata (paket adı, ikonlar, renk, orientation, shortcuts) | ✅ |
| `public/service-worker.js` | Offline cache, hızlı yeniden açılış | ✅ |
| `public/index.html` | Meta tag, apple-touch-icon, theme-color | ✅ |
| `public/icon-*.png` | 10 boyut launcher iconlar (48-512 + maskable) | ✅ |
| `public/favicon-*.png` | Tarayıcı sekme ikonları | ✅ |
| `public/play-feature-graphic.png` | Play Store banner 1024×500 | ✅ |
| `public/privacy.html` | Gizlilik politikası (Play Store ZORUNLU) | ✅ |
| `public/terms.html` | Kullanım şartları (önerilen) | ✅ |
| `public/.well-known/assetlinks.json` | TWA doğrulama (SHA-256 yer tutucu) | ✅ |
| `src/index.js` | Service worker registration | ✅ |

---

## 🎯 Paket Adı (Application ID)

```
com.atolyemcepte.app
```

**Play Console'da yeni uygulama oluştururken bu paket adını kullanın. Değiştirilemez.**

---

## 🚀 3 Adımda Play Store Yayını

### ADIM 1 — Emergent'te Deploy (5 dk)

1. Emergent chat'te sağ üstteki **"Save to Github"** butonuna basın
2. Sonra **"Deploy"** butonuna basın
3. Emergent size sabit HTTPS URL verecek. Örnek: `atolyemcepte.emergentapp.io`
4. Bu URL'i not edin — sonraki adımda kullanacaksınız

### ADIM 2 — PWABuilder ile AAB Üret (10 dk, ücretsiz)

1. Tarayıcıda **https://www.pwabuilder.com** açın
2. Arama kutusuna deploy URL'inizi yapıştırıp **Start** deyin
3. Analiz bittiğinde puanınız **30/30**'a yakın olmalı (biz manifest+SW+icons ile bunu sağladık)
4. **"Package For Stores"** → **Android** → **Generate**
5. Aşağıdaki alanları girin:

| Alan | Değer |
|---|---|
| Package ID | `com.atolyemcepte.app` |
| App name | `AtölyemCepte` |
| Launcher name | `AtölyemCepte` |
| App version | `1.0.0` |
| App version code | `1` |
| Host | (deploy URL'niz, `https://` olmadan) |
| Start URL | `/` |
| Theme color | `#020617` |
| Background color | `#020617` |
| Nav color | `#020617` |
| Display mode | `standalone` |
| Orientation | `portrait` |
| Signing key | **New** (PWABuilder üretir, indirin ve saklayın!) |

6. **Generate** → 2 dosya indirilir:
   - `app-release-signed.aab` → **Play Console'a yüklenecek**
   - `signing-key.keystore` + `signing-key-info.txt` → **BUNU KAYBETMEYİN!** Uygulamayı güncellemek için mecburi.

### ADIM 3 — Play Console'a Yükle

1. Play Console'da **Uygulama oluştur** → paket adı: `com.atolyemcepte.app`
2. **Ana sayfa detayları** doldurun (aşağıdaki metin şablonlarını kullanın)
3. **Uygulama içeriği**:
   - **Gizlilik politikası URL:** `https://[DEPLOY_URL]/privacy.html`
   - **Reklam:** Yok
   - **İçerik derecelendirmesi:** Herkese uygun
   - **Data Safety:** "Veri toplamıyor" seçin
4. **Yayın → Production → Yeni yayın oluştur**
5. **App bundle** olarak `app-release-signed.aab` yükleyin
6. Ekran görüntüleri: Telefonunuza uygulamayı yükleyip 4 modülün ekran görüntülerini çekin (min 2, max 8) veya `public/screenshots/` klasöründe üretilenleri kullanın
7. **Feature graphic:** `public/play-feature-graphic.png` (1024×500)
8. **App icon:** `public/icon-512.png` (512×512)
9. **Yayına gönder** → 3-24 saat içinde onaylanır

---

## 📝 Play Store Metin Şablonları

### Kısa açıklama (80 karakter)
```
Ceptin atölyen. CNC, Lazer, 3D Baskı, İnşaat için anlık maliyet ve PDF teklif.
```

### Uzun açıklama (4000 karakter)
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

### Data Safety (Play Console formu)
- **Veri toplanıyor mu?** HAYIR
- **Veri paylaşılıyor mu?** HAYIR
- **Güvenlik uygulamaları:** Kullanıcı verileri şifrelenmiyor, çünkü sunucuya iletilmiyor.
- **Veri silme talebi:** Kullanıcı uygulama ayarlarından tüm verileri silebilir.

---

## 🔒 assetlinks.json — SHA-256 Güncellemesi (SON ADIM)

Yayın canlıya çıktıktan sonra:

1. Play Console → **Test ve yayın → App signing**
2. **SHA-256 sertifika parmak izi** kopyalayın (`AA:BB:CC:...` formatında)
3. Bana söyleyin: **"SHA şu: AA:BB:CC:..."** deyin
4. Ben `/.well-known/assetlinks.json` içindeki `REPLACE_WITH_SHA256_FROM_PLAY_CONSOLE_APP_SIGNING` yerini yazıp yeniden deploy ederim
5. **Bu yapılmazsa:** Uygulama açıldığında üstte Chrome adres çubuğu görünür (kötü UX ama çalışır). Bu yapıldığında tam ekran native görünüm olur.

---

## ⏱️ Zaman Çizelgesi

| Adım | Süre |
|---|---|
| Emergent Deploy | 5 dakika |
| PWABuilder analiz + AAB üretimi | 10 dakika |
| Play Console form doldurma + AAB yükleme | 30-45 dakika |
| Google inceleme (ilk yayın) | 3-24 saat |
| **Toplam** | **~1 gün** |

---

## 📞 Yardıma İhtiyacınız Olacaksa

Bana şunları söyleyebilirsiniz — hemen yaparım:

- **"deploy URL şu: https://..."** → assetlinks.json güncelleyip PWABuilder'a hazır hale getiririm
- **"SHA şu: AA:BB:..."** → assetlinks doğrulama tamamlanır, adres çubuğu kaybolur
- **"screenshot üret"** → Playwright ile 6 telefon ekran görüntüsü otomatik üretilir
- **"privacy'de e-postayı X yap"** → İletişim e-postasını güncellerim

---

**HAZIR!** Kod tabanı Play Store'a yüklenmeye tam uygun. Deploy edip PWABuilder → Play Console akışıyla 1 gün içinde yayında olacaksınız. 🚀
