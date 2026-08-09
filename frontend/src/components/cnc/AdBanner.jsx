import React from "react";
import { Megaphone } from "lucide-react";
import { useI18n } from "../../lib/i18n";

/**
 * AdBanner — reserved, layout-safe ad slot.
 *
 * This is a PLACEHOLDER that reserves a fixed-height area for a banner ad so
 * the rest of the UI (content + bottom nav) never overlaps it.
 *
 * Later this will be replaced by the real ad renderer:
 *   • Native app (Capacitor)  → AdMob banner drawn into this slot
 *   • Web / AdSense           → <ins class="adsbygoogle"> inside this slot
 *
 * Height is fixed at 56px (h-14) — close to the standard 320x50 banner.
 */
export default function AdBanner() {
  const { t } = useI18n();
  return (
    <div
      className="mx-auto flex h-14 w-full max-w-lg items-center justify-center gap-2 border-y border-dashed border-white/15 bg-slate-900/80 backdrop-blur-xl lg:rounded-t-2xl lg:border-x"
      data-testid="ad-banner"
      aria-label="advertisement"
    >
      <Megaphone className="h-4 w-4 text-slate-500" />
      <span className="font-mono text-[11px] uppercase tracking-widest text-slate-500">
        {t("m.ad.slot")}
      </span>
      <span className="rounded border border-slate-700 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-widest text-slate-600">
        Ad
      </span>
    </div>
  );
}
