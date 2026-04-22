# CNC Teklif Panosu — Mobile (Expo / React Native)

Native iOS + Android uygulaması. Web sürümünün birebir özellik paritesi ile port edildi.

## Özellikler

- 18 malzeme / 4 kategori (Metaller, Plastikler, Ahşap, Cam ve Şeffaf)
- Basit + **Gelişmiş Hesaplama Modu** (takım kütüphanesi + ek işlemler + vergi + tezgah dakika maliyeti)
- Parça bazlı ↔ **Süre bazlı** dinamik takım aşınması
- Kâr marjı + hurda payı + KDV kademeli hesaplama
- Müşteri/proje alanları, kalem kalem breakdown
- **PDF Teklif** (expo-print → paylaş)
- **WhatsApp paylaşımı** (Linking)
- Offline çalışır — tüm ayarlar `AsyncStorage`'da (`cnc_dashboard_settings_v1`)
- Dark endüstriyel tema (Slate-950 + Sky-500 + Orange-500 neon)

## Kurulum

```bash
cd /app/mobile
npm install          # veya: yarn install
npx expo start
```

Expo CLI başlatıldıktan sonra:
- **Android**: telefonda *Expo Go* aç → QR kodu tara
- **iOS**: telefonda *Expo Go* aç → QR kodu tara
- **Simulator**: terminalde `a` (Android emulator) veya `i` (iOS simulator)

## Production Build (.apk / .ipa)

```bash
npm install -g eas-cli
eas login
eas build --platform android   # veya ios
```

`eas.json` ilk build sırasında otomatik oluşturulur.

## Klasör Yapısı

```
/app/mobile/
├── App.js                    # Kök bileşen (font yükleme + SafeArea)
├── app.json                  # Expo config
├── babel.config.js
├── package.json
├── src/
│   ├── theme.js              # Renk/spacing/typography tokens
│   ├── lib/
│   │   ├── cnc.js            # Hesaplama motoru (web'den birebir)
│   │   ├── pdf.js            # expo-print ile PDF
│   │   ├── whatsapp.js       # Linking.openURL wa.me
│   │   └── storage.js        # AsyncStorage wrapper
│   ├── components/
│   │   ├── Header.js
│   │   ├── InputPanel.js
│   │   ├── AdvancedInputs.js
│   │   ├── ResultsPanel.js
│   │   ├── AdminSettingsModal.js
│   │   ├── MaterialPicker.js # Gruplu modal picker
│   │   ├── Segmented.js      # 3-step toggle
│   │   ├── NumberField.js    # Suffix'li numeric input
│   │   ├── MetricCard.js     # Sonuç metrikleri
│   │   └── ToggleRow.js      # Switch'li satır
│   └── screens/
│       └── CNCDashboardScreen.js
└── assets/                   # icon.png, splash.png (kullanıcı sağlar)
```

## Dönüşüm Notları

| Web | Mobile |
|---|---|
| `localStorage` | `AsyncStorage` |
| `jsPDF` | `expo-print` + `expo-sharing` |
| `wa.me` link | `Linking.openURL('whatsapp://send?text=...')` with wa.me fallback |
| Shadcn Dialog | `<Modal>` + custom styled card |
| Shadcn Select | Custom `MaterialPicker` modal |
| Shadcn Switch | React Native `<Switch>` |
| Shadcn Tabs | Custom `Segmented` |
| Tailwind | `StyleSheet` with `theme.js` tokens |
| lucide-react | `lucide-react-native` |
| Exo 2 / IBM Plex / JetBrains Mono | Expo Google Fonts |

`src/lib/cnc.js` dosyası **hiç değişmeden** web'den taşındı — tüm malzeme sabitleri, takım kütüphanesi ve `calculateQuote()` formülü aynıdır.
