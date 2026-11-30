import React from "react";
import { AlertTriangle } from "lucide-react";
import { useI18n } from "../../lib/i18n";

// İnşaat birim fiyatları hiç girilmediyse ya da uzun süredir güncellenmediyse uyarır
const STALE_DAYS = 60;

export default function ConsPriceNotice({ settings, onOpenSettings }) {
  const { t } = useI18n();
  const ts = Number(settings?.construction?._pricesUpdatedAt) || 0;
  const days = ts ? Math.floor((Date.now() - ts) / 86400000) : null;
  if (ts && days < STALE_DAYS) return null;
  const text = ts
    ? `${t("cprice.stale", "İnşaat birim fiyatları")} ${days} ${t("cprice.stale2", "gün önce güncellendi. Malzeme fiyatları hızlı değiştiği için kontrol etmeniz önerilir.")}`
    : t("cprice.default", "Varsayılan (tahmini) birim fiyatlar kullanılıyor. Doğru teklif için kendi fiyatlarınızı girin; toplu zam da uygulayabilirsiniz.");
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3" data-testid="cons-price-notice">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
      <p className="min-w-0 flex-1 text-[12.5px] leading-relaxed text-slate-300">
        {text}{" "}
        <button type="button" onClick={onOpenSettings} className="font-semibold text-sky-500 underline underline-offset-2" data-testid="cons-price-open-settings">
          {t("cprice.edit", "Fiyatları düzenle")}
        </button>
      </p>
    </div>
  );
}
