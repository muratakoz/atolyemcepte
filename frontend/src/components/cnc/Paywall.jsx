import React, { useState } from "react";
import { Crown, Check, X, Loader2 } from "lucide-react";
import { useI18n } from "../../lib/i18n";
import { PLAN, priceForCurrency } from "../../lib/entitlements";

/**
 * Paywall — single subscription plan, multi-currency display.
 * Payment happens via Google Play (native) / MOCK (web preview).
 */
export default function Paywall({
  open,
  onClose,
  onSubscribe,
  onRestore,
  currencySymbol = "\u20ba",
}) {
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [restoring, setRestoring] = useState(false);
  if (!open) return null;

  const primary = priceForCurrency(currencySymbol);
  const others = PLAN.prices.filter((p) => p.code !== primary.code);
  const feats = [
    t("pw.feat1"),
    t("pw.feat2"),
    t("pw.feat3"),
    t("pw.feat4"),
    t("pw.feat5"),
  ];

  const handleSubscribe = async () => {
    setLoading(true);
    try {
      await onSubscribe();
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async () => {
    if (!onRestore) return;
    setRestoring(true);
    try {
      await onRestore();
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      data-testid="paywall"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-t-3xl border border-orange-500/30 bg-gradient-to-b from-slate-900 to-slate-950 p-6 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-1 text-slate-500 hover:bg-slate-800 hover:text-slate-200"
          data-testid="paywall-close"
          aria-label="close"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500/20 ring-1 ring-orange-500/40">
            <Crown className="h-6 w-6 text-orange-400" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-50">{t("pw.title")}</h2>
            <p className="text-sm text-slate-400">{t("pw.subtitle")}</p>
          </div>
        </div>

        {/* Price */}
        <div className="mt-5 rounded-2xl bg-slate-800/40 p-4 text-center ring-1 ring-white/10">
          <div className="flex items-end justify-center gap-1">
            <span className="text-4xl font-black text-white">
              {primary.symbol}
              {primary.amount}
            </span>
            <span className="mb-1 text-sm font-semibold text-slate-400">
              {t("pw.perMonth")}
            </span>
          </div>
          <div className="mt-1 font-mono text-[11px] uppercase tracking-widest text-slate-500">
            {others.map((p) => `${p.symbol}${p.amount}`).join("  \u00b7  ")}
          </div>
        </div>

        {/* Features */}
        <ul className="mt-5 space-y-2.5">
          {feats.map((f) => (
            <li key={f} className="flex items-start gap-2.5 text-sm text-slate-200">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20">
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              </span>
              {f}
            </li>
          ))}
        </ul>

        <button
          onClick={handleSubscribe}
          disabled={loading}
          data-testid="paywall-subscribe"
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-4 py-3.5 text-base font-bold text-white shadow-[0_0_24px_rgba(249,115,22,0.4)] transition-transform active:scale-[0.98] disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {t("pw.cta")}
        </button>

        <p className="mt-3 text-center text-[11px] text-slate-500">{t("pw.note")}</p>

        {onRestore && (
          <button
            onClick={handleRestore}
            disabled={restoring}
            data-testid="paywall-restore"
            className="mt-2 flex w-full items-center justify-center gap-1.5 text-center text-xs font-semibold text-slate-400 hover:text-orange-300 disabled:opacity-50"
          >
            {restoring && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {t("pw.restore")}
          </button>
        )}

        <button
          onClick={onClose}
          className="mt-2 w-full text-center text-xs font-semibold text-slate-500 hover:text-slate-300"
        >
          {t("pw.close")}
        </button>
      </div>
    </div>
  );
}
