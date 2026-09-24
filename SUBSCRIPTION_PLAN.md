# 💼 AtölyemCepte — Abonelik (Subscription) Planı

> Amaç: Play Store'da **freemium** abonelik. Uygulama ücretsiz indirilir; ek hizmetler
> abonelikle açılır. Bu dosya, tier/paket yapısı + fiyat + hangi özelliğin hangi pakette
> olduğunu tanımlar. Ödeme entegrasyonu (Play Billing) ayrı aşamada yapılır.

## ⚠️ Kural (Google Play)
Uygulama Play Store üzerinden dağıtılıp **dijital içerik/abonelik** satıyorsa,
ödeme **Google Play Billing** zorunludur (Stripe/iyzico kullanılamaz — politika ihlali).
Bu yüzden abonelik **native/Capacitor build** ile birlikte gider (TWA'da Play Billing zor).

---

## 🎯 Önerilen 3 Kademe

### 1) ÜCRETSİZ (Free) — ₺0
- CNC modülü (temel hesaplama)
- Günde **sınırlı teklif** (örn. 5 adet PDF/tekli gün)
- PDF çıktı (küçük filigran ile)
- Reklamlı (reklam açıldığında banner)
- Tek cihaz, yerel kayıt

### 2) PREMIUM — örn. ₺99/ay · ₺799/yıl
**En çok satılacak paket.** Her şey açık + reklamsız:
- ✅ Reklamsız
- ✅ **Sınırsız teklif**
- ✅ Tüm 4 modül (CNC + Lazer + 3D Baskı + İnşaat)
- ✅ Gelişmiş Hesaplama Modu (takım aşınması, vergi, kâr)
- ✅ **Filigransız** PDF teklif (kurumsal görünüm)
- ✅ WhatsApp ile teklif paylaşımı
- ✅ Çoklu para birimi (₺/$/€) + 4 dil
- Tek cihaz

### 3) PRO / İŞLETME — örn. ₺2.499/yıl
Premium'daki her şey + iş/ekip için ileri özellikler:
- ✅ **Çok cihaz + bulut senkron** (teklifler her yerde)
- ✅ **Takım üyeleri** (usta + ofis birlikte çalışır)
- ✅ Gelişmiş **Raporlar** (ciro, kâr, modül analizi, dönemsel)
- ✅ PDF'te **özel logo + firma antetli kağıt**
- ✅ Öncelikli destek
- (İleride: teklif şablonları, malzeme fiyat geçmişi, tedarikçi listeleri)

> Fiyatlar öneridir — senin pazarına göre ayarlanır. Play Console'da ülke bazlı fiyat verilebilir.

---

## 🧩 Play Console Ürün ID'leri (öneri)
```
com.atolyemcepte.premium_monthly
com.atolyemcepte.premium_yearly
com.atolyemcepte.pro_yearly
```
(Play Console → Monetize → Products → Subscriptions altında oluşturulur.)

## 🛠️ Gerçek entegrasyon için gereken kod (ayrı aşama)
1. **Kullanıcı hesabı (giriş)** — kimin abone olduğunu takip için.
2. **Backend (FastAPI+Mongo, bizde var)** — satın alma doğrulama (Google Play Developer API), entitlement kaydı, "restore purchases".
3. **Play Billing (native/Capacitor)** — satın alma akışı, abonelik durumu, yenileme/iptal.
4. **Paywall UI** — paket kartları + "Premium'a Geç" (şu anki demo kartın gerçek hali).
5. **Özellik kilitleme** — free sınırlar (PDF filigran, teklif limiti) + premium/pro kontrolleri.

## 📈 Önerilen sıra
1. Önce **FREE + PREMIUM** (2 kademe) ile çık → daha basit, hızlı.
2. Satış/geri bildirim gelince **PRO** ekle.
3. Reklamı sonradan aç (FREE için banner) — kod hazır.

---

## ✅ KESİNLEŞEN PAKET (kullanıcı onaylı tasarım)

### Ücretsiz
- CNC temel hesaplama, günde 3 teklif, filigranlı PDF, reklamlı, ₺/$/€ + 4 dil, geçmiş kayıt

### Premium (kilitli özelliklerin tamamı)
- Reklamsız, sınırsız teklif, tüm 4 modül, filigransız kurumsal PDF,
  Gelişmiş mod (takım/vergi/kâr), WhatsApp paylaşım

### Dönemler (Google Play base plans)
- Haftalık: ₺39 (tek işi olan usta)
- Aylık: ₺99 (düzenli)
- Yıllık: ₺799 (sürekli, ~%33 indirim)
