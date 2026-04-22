# 📥 Gerçek APK / App Store İndirme Rehberi

Bu dosya, `/app/mobile/` Expo projesini gerçek bir Android `.apk` veya iOS `.ipa` haline getirmek için gerekli tüm adımları içerir. Tek seferlik kurulum + tek komutla build.

## 🟢 Senaryo A — Android APK (En hızlı yol, ~15 dk)

Yan yükleme (sideload) — Play Store'a gerek yok. APK'yı indirip doğrudan telefona kurarsın.

### Adım 1: Projeyi bilgisayarına getir

**Seçenek 1 — Emergent'tan ZIP indirme:**
```bash
# Emergent arayüzünde "Download Code" butonu → zip indir
# Bilgisayarında aç:
unzip cnc-teklif-panosu.zip
cd mobile
```

**Seçenek 2 — GitHub üzerinden:**
```bash
# Emergent'ta "Save to GitHub" → repo oluştur
git clone https://github.com/<kullanici>/<repo>.git
cd <repo>/mobile
```

### Adım 2: Gerekli yazılımları yükle (tek seferlik)

**Node.js 18+** gerekir. Yüklü değilse: https://nodejs.org

```bash
npm install -g eas-cli
```

### Adım 3: Expo hesabı aç (tek seferlik, ücretsiz)

https://expo.dev/signup → email ile kayıt ol → confirm.

```bash
eas login
# email + şifre gir
```

### Adım 4: Build başlat

```bash
cd mobile
npm install          # bağımlılıklar (~3 dk)
eas build --platform android --profile preview
```

**İlk build sırasında sorulur:**
- `"Generate a new keystore?"` → **Y** (Expo senin için otomatik imzalar)
- `"What would you like your bundle identifier to be?"` → hazırda `com.cncteklif.panosu` var, Enter.

Build Expo'nun sunucusunda çalışır (~10 dk). Bittiğinde terminalde:

```
✔ Build finished
🤖 Android app:
https://expo.dev/artifacts/eas/abc123-xyz.apk
```

### Adım 5: Telefona kur

1. APK linkini **telefonun tarayıcısıyla** aç → indir
2. İndirilenler klasöründe tap → *"Bilinmeyen kaynaklardan yüklemeye izin ver"* (Android bunu ister, tek seferlik)
3. "Kur" → ikonun ekranına gelir
4. Aç ve kullan ✅

APK'yı Telegram, WhatsApp, Drive, e-mail ile paylaşabilirsin — herkes aynı linkle kurar.

---

## 🔵 Senaryo B — Google Play Store

APK yerine **AAB** (Android App Bundle) ve Play Console kaydı gerekir.

1. **Play Console hesabı aç:** https://play.google.com/console/signup → **$25 bir kerelik ödeme**
2. **Build:**
   ```bash
   eas build --platform android --profile production
   ```
3. **Submit:**
   ```bash
   eas submit --platform android --latest
   ```
4. Play Console'da uygulama sayfasını doldur (açıklama, ekran görüntüleri, gizlilik politikası URL'si, grafik öğeler 512x512 ikon + 1024x500 feature graphic).
5. "Closed testing" → "Production" review (genelde 1-3 gün).

---

## 🍎 Senaryo C — Apple App Store (iOS)

1. **Apple Developer hesabı:** https://developer.apple.com/programs/ → **$99/yıl**
2. **Build:**
   ```bash
   eas build --platform ios --profile production
   ```
3. **TestFlight'a gönder** (önce 100 test kullanıcısına dağıtabilirsin, App Store review gerektirmez):
   ```bash
   eas submit --platform ios --latest
   ```
4. App Store Connect'te uygulama bilgilerini doldur → "Submit for Review" (genelde 1-3 gün).

---

## ⚡ Hızlı Sorun Giderme

**"EAS project ID not configured"**
```bash
eas init
```

**"iOS build failed: No Apple Team"**
Apple Dev hesabı gerekli. Android ile başlamanı öneririz.

**"Expo account quota exceeded"**
Free tier'da ayda 30 build. Yetmezse Expo'nun $19/ay Production planı var.

**"Adaptive icon hatası"**
`/app/mobile/assets/adaptive-icon.png` mevcut olmalı (bu repo'da var).

---

## 💡 Tavsiye

- **Prototip aşamasında**: Senaryo A (APK sideload) — ücretsiz + hızlı
- **Müşterilere göstermek için**: TestFlight (iOS) veya APK link (Android) — review yok
- **Kamuya açık dağıtım**: Play Store + App Store — onay süreci var ama en profesyoneli

İlk APK'yı aldıktan sonra kod değişirse:
```bash
eas build --platform android --profile preview
# yeni link → eski APK üzerine kurulur (otomatik güncelleme yok)
```

Over-the-air güncelleme (kullanıcı yeniden kurmadan yeni kod) için `expo-updates` + `eas update` komutları var.
