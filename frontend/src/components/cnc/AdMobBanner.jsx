import React, { useEffect, useRef } from "react";
import { Capacitor } from "@capacitor/core";

/**
 * AdMobBanner — REAL AdMob banner, ONLY on the native (Capacitor Android) build.
 *
 * Safety: this component renders NOTHING on web (returns null) and never touches
 * the DOM there, so the web/PWA app is completely unaffected. The AdMob plugin is
 * loaded via a DYNAMIC import inside the native branch, so the web bundle never
 * initialises it.
 *
 * On native, the Google Mobile Ads SDK draws the banner itself (an overlay). We
 * anchor it to the bottom with a margin so it sits ABOVE the app's bottom nav and
 * does not overlap it.
 *
 * IDs come from env (public config, not secrets):
 *   REACT_APP_ADMOB_BANNER_AD_UNIT_ID = ca-app-pub-XXXXXXXX/XXXXXXXX
 * Google's public TEST id is used automatically in non-production / when missing.
 */

// Google's official public TEST banner unit — safe to ship, shows test ads.
const TEST_BANNER = "ca-app-pub-3940256099942544/6300978111";
const IS_PROD = process.env.NODE_ENV === "production";
const LIVE_BANNER = process.env.REACT_APP_ADMOB_BANNER_AD_UNIT_ID;

// Pixel margin from the bottom so the banner clears the app's bottom nav.
// Tune this during native testing (approx bottom-nav height).
const BOTTOM_MARGIN = 60;

export default function AdMobBanner() {
  const started = useRef(false);

  useEffect(() => {
    // Hard guard: do nothing unless running inside the native Android app.
    if (!Capacitor?.isNativePlatform?.() || Capacitor.getPlatform() !== "android") {
      return;
    }
    if (started.current) return;
    started.current = true;
    let cancelled = false;

    (async () => {
      try {
        // Dynamic import → only loaded on native, never in the web bundle path.
        const {
          AdMob,
          BannerAdPosition,
          BannerAdSize,
          AdmobConsentStatus,
        } = await import("@capacitor-community/admob");

        // GDPR/consent (EEA/UK). Safe to call everywhere.
        try {
          const consent = await AdMob.requestConsentInfo();
          if (
            consent?.isConsentFormAvailable &&
            consent?.status === AdmobConsentStatus.REQUIRED
          ) {
            await AdMob.showConsentForm();
          }
        } catch {
          /* consent optional — continue */
        }
        if (cancelled) return;

        await AdMob.initialize({ initializeForTesting: !IS_PROD });

        await AdMob.showBanner({
          adId: IS_PROD && LIVE_BANNER ? LIVE_BANNER : TEST_BANNER,
          adSize: BannerAdSize.ADAPTIVE_BANNER,
          position: BannerAdPosition.BOTTOM_CENTER,
          margin: BOTTOM_MARGIN,
          isTesting: !IS_PROD,
        });
      } catch (err) {
        // Never crash the app because of ads.
        console.warn("[AdMob] banner init failed:", err);
      }
    })();

    return () => {
      cancelled = true;
      import("@capacitor-community/admob")
        .then(({ AdMob }) => AdMob.removeBanner().catch(() => {}))
        .catch(() => {});
    };
  }, []);

  // Native SDK owns the banner surface; nothing rendered in the DOM.
  return null;
}
