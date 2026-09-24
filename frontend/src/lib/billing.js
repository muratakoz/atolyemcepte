// Payment abstraction. Web/preview = MOCKED (drives the demo premium flag).
// Native (Capacitor Android) = Google Play Billing (wired during native build).
import { Capacitor } from "@capacitor/core";
import { PLAN } from "./entitlements";

function isNative() {
  return (
    typeof Capacitor?.isNativePlatform === "function" &&
    Capacitor.isNativePlatform()
  );
}

/**
 * Start a subscription purchase.
 * @returns {Promise<boolean>} true if the user is now Premium.
 *
 * WEB/PREVIEW: resolves true immediately (MOCK) so the freemium UX is testable.
 * NATIVE: TODO wire Google Play Billing here (see ADMOB_SETUP.md / billing guide).
 *   Recommended: a Play Billing plugin or RevenueCat; then verify the purchase
 *   and only return true when Play confirms an active subscription.
 */
export async function purchasePremium() {
  if (!isNative()) {
    // MOCKED web purchase — demo only, no real charge.
    return true;
  }
  // --- NATIVE: replace with real Google Play Billing purchase of PLAN.productId ---
  // Example (pseudo): const res = await Billing.subscribe(PLAN.productId);
  //                   return res?.active === true;
  throw new Error(
    `Play Billing not wired yet for product ${PLAN.productId}. See billing setup guide.`,
  );
}

/** Restore an existing subscription (Play "restore purchases"). */
export async function restorePurchases() {
  if (!isNative()) return false; // nothing to restore on web demo
  // --- NATIVE: query Play Billing purchases and return true if active ---
  return false;
}
