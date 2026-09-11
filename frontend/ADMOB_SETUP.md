# 📱 AtölyemCepte — AdMob (Native / Capacitor) Kurulum Rehberi

Bu uygulama artık **AdMob'a hazır**. Web/PWA sürümü hiç değişmedi (web'de reklam yer
tutucusu görünür). AdMob banner **yalnızca native Android build'de** çalışır.

> ⚠️ ÖNEMLİ: AdMob için Play Store'a **Capacitor ile üretilen AAB**'yi yükleyeceksin.
> Bu, önceki **PWABuilder/TWA** yolunun yerine geçer. İkisini aynı anda yayınlama —
> AdMob istiyorsan bu (native) yolu kullan.

Kod tarafında hazır olanlar:
- `capacitor.config.json` (appId: `com.atolyemcepte.app`, webDir: `build`)
- `src/components/cnc/AdMobBanner.jsx` — native banner (adaptive, alt-orta, menü üstünde)
- `src/components/cnc/AdSlot.jsx` — native → AdMob, web → yer tutucu
- Paketler: `@capacitor/core`, `@capacitor-community/admob` (v6)

---

## 0) Gereksinimler (senin bilgisayarında)
- Node.js + Android Studio (Android SDK)
- AdMob hesabı → **App ID** ve **Banner reklam birimi ID'si**

## 1) Native araçları kur (bir kez)
```bash
cd frontend
yarn add -D @capacitor/cli @capacitor/android
```

## 2) Web'i derle + Android platformunu ekle
```bash
yarn build
npx cap add android
npx cap sync android
```

## 3) AdMob App ID'yi Android'e ekle
`android/app/src/main/res/values/strings.xml` içine:
```xml
<string name="admob_app_id">ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX</string>
```
`android/app/src/main/AndroidManifest.xml` içinde `<application>` etiketinin içine:
```xml
<meta-data
    android:name="com.google.android.gms.ads.APPLICATION_ID"
    android:value="@string/admob_app_id" />
```
> Buraya **App ID** (`~` içereni) yaz — banner ünite ID'sini DEĞİL.

## 4) Banner reklam birimi ID'si (production)
`frontend/.env` dosyasına ekle:
```env
REACT_APP_ADMOB_BANNER_AD_UNIT_ID=ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX
```
> Boş bırakırsan veya geliştirme modunda çalışırsan Google'ın **TEST reklamları** gösterilir
> (güvenli). Yayına çıkarken gerçek ID'yi koy ve `yarn build` + `npx cap sync` yap.

## 5) Çalıştır / test et
```bash
npx cap open android   # Android Studio açılır → emülatör/telefonda Run
```
- İlk açılışta **test reklamı** görürsün (kendi canlı reklamına tıklama!).
- Banner ekranın altında, **alt menünün üstünde** çıkar.

## 6) Banner konumu ince ayar
Banner menünün üstüne binerse: `src/components/cnc/AdMobBanner.jsx` içinde
`BOTTOM_MARGIN` (px) değerini artır/azalt (alt menü yüksekliğine göre, ~60).

## 7) Yayın (release AAB)
```bash
# Android Studio: Build > Generate Signed App Bundle/APK > AAB
```
- Release'de gerçek App ID + gerçek banner ID kullan.
- Play Console → Veri Güvenliği formunda "reklam/üçüncü taraf SDK" beyanını doldur.
- Reklam kimliği (Advertising ID) iznini Play Console'da belirt.

---

## Reklam politikası hatırlatmaları
- Banner navigasyon/butonların üstüne binmemeli (kodda menü üstüne konumlandırıldı).
- Kendi canlı reklamlarına tıklama.
- Uygulama gerçek içerikli olmalı (zaten öyle).

## Faydalı ID'ler (Google resmi TEST)
- Test App ID: `ca-app-pub-3940256099942544~3347511713`
- Test Banner: `ca-app-pub-3940256099942544/6300978111` (kodda otomatik fallback)
