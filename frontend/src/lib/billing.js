// Google Play Billing via Digital Goods API for TWA / PWA in Play Store
// Ref: https://developer.chrome.com/docs/android/trusted-web-activity/receive-payments-play-billing
import { PLAN } from "./entitlements";

const PLAY_BILLING_METHOD = "https://play.google.com/billing";

/**
 * Check if the app is currently running inside an installed Google Play TWA
 * with Google Play Billing enabled.
 */
export async function isPlayBillingAvailable() {
  if (typeof window === "undefined") return false;
  if ("getDigitalGoodsService" in window) {
    try {
      const service = await window.getDigitalGoodsService(PLAY_BILLING_METHOD);
      return !!service;
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * Start a subscription purchase.
 * - When in installed Play Store app: opens the native Google Play bottom sheet!
 * - Outside Google Play (browser / preview) returns false: no free Premium.
 *
 * @returns {Promise<boolean>} true if purchase succeeded & user is now Premium.
 */
export async function purchasePremium() {
  // 1. Try Google Play Billing via Digital Goods API (inside Play Store TWA)
  if (typeof window !== "undefined" && "PaymentRequest" in window) {
    const playAvailable = await isPlayBillingAvailable();
    if (playAvailable) {
      try {
        const paymentMethods = [
          {
            supportedMethods: PLAY_BILLING_METHOD,
            data: { sku: PLAN.productId },
          },
        ];
        const paymentDetails = {
          total: {
            label: "AtölyemCepte Premium",
            amount: { currency: "TRY", value: "149.99" },
          },
        };
        const request = new window.PaymentRequest(paymentMethods, paymentDetails);
        const response = await request.show();
        // Acknowledge the purchase with the digital goods service if available
        if ("getDigitalGoodsService" in window) {
          try {
            const service = await window.getDigitalGoodsService(PLAY_BILLING_METHOD);
            const token = response?.details?.purchaseToken;
            if (service && token && service.acknowledge) {
              await service.acknowledge(token, "repeatable");
            }
          } catch (ackErr) {
            console.warn("[Billing] Acknowledge error:", ackErr);
          }
        }
        await response.complete("success");
        return true;
      } catch (err) {
        if (err?.name === "AbortError") {
          // User closed the Google Play payment dialog without buying
          return false;
        }
        console.warn("[Billing] Google Play payment failed, falling back:", err);
      }
    }
  }

  // 2. Google Play dışında (tarayıcı, önizleme) satın alma yapılamaz.
  // Eskiden burada "true" dönüyordu; bu, herkese ücretsiz Premium açardı.
  return false;
}

/**
 * Restore an existing Google Play subscription (e.g. user re-installed app or switched phones).
 */
export async function restorePurchases() {
  if (typeof window !== "undefined" && "getDigitalGoodsService" in window) {
    try {
      const service = await window.getDigitalGoodsService(PLAY_BILLING_METHOD);
      if (service && service.listPurchases) {
        const purchases = await service.listPurchases();
        const hasActive = purchases?.some(
          (p) => p.itemId === PLAN.productId,
        );
        return !!hasActive;
      }
    } catch (err) {
      console.warn("[Billing] Restore failed:", err);
    }
  }
  return false;
}
