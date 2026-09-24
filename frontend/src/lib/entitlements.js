// Freemium entitlements & feature gating for AtölyemCepte
// Premium source of truth is the `isPremium` flag in CNCDashboard (localStorage).
// On native the flag is set by a verified Google Play Billing purchase.

export const FREE_DAILY_LIMIT = 1;
export const PREMIUM_DAILY_LIMIT = 5;

export const FREE_MODULE = "cnc";
// All 4 modules are FREE now (only Advanced Mode + other perks are Premium).
export const PREMIUM_MODULES = [];

// Single subscription plan. Prices are DISPLAY values; the real charged price is
// whatever you set per-country in Google Play Console for this product id.
export const PLAN = {
  productId: "com.atolyemcepte.premium_monthly",
  period: "month",
  prices: [
    { code: "TRY", symbol: "\u20ba", amount: "149,99" },
    { code: "USD", symbol: "$", amount: "4.99" },
    { code: "EUR", symbol: "\u20ac", amount: "4.99" },
  ],
};

// Pick the price row that matches the app's active currency symbol (fallback TRY).
export function priceForCurrency(symbol) {
  return (
    PLAN.prices.find((p) => p.symbol === symbol) || PLAN.prices[0]
  );
}

const QUOTA_KEY = "atolyemcepte_quota_v1";

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export function getQuotaUsed() {
  try {
    const raw = JSON.parse(localStorage.getItem(QUOTA_KEY) || "{}");
    return raw.date === todayStr() ? raw.count || 0 : 0;
  } catch {
    return 0;
  }
}

export function dailyLimit(isPremium) {
  return isPremium ? PREMIUM_DAILY_LIMIT : FREE_DAILY_LIMIT;
}

export function canCreateQuote(isPremium) {
  return getQuotaUsed() < dailyLimit(isPremium);
}

// Increment today's counter; returns the new used count.
export function consumeQuote() {
  const used = getQuotaUsed() + 1;
  try {
    localStorage.setItem(
      QUOTA_KEY,
      JSON.stringify({ date: todayStr(), count: used }),
    );
  } catch {
    /* ignore */
  }
  return used;
}

export function isModuleLocked(moduleId, isPremium) {
  if (isPremium) return false;
  return PREMIUM_MODULES.includes(moduleId);
}
