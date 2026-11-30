import React, { useState } from "react";
import { FlaskConical, Layers, ShieldCheck, Wand2, Shield, Flame, Paintbrush, Wind, Droplet, Disc } from "lucide-react";
import { Switch } from "../ui/switch";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { FASON_TYPES, FASON_KEYS, FASON_MODES, formatNumber } from "../../lib/cnc";
import { useI18n } from "../../lib/i18n";

const ICONS = {
  heatTreatment: FlaskConical,
  anodize: Layers,
  galvanize: ShieldCheck,
  grinding: Wand2,
  hardChrome: Shield,
  nickel: Disc,
  nitriding: Flame,
  blackOxide: Droplet,
  powderCoat: Paintbrush,
  sandblast: Wind,
};

export default function PostProcessing({ postProcesses, setPostProcesses, weightKg }) {
  const update = (k, patch) =>
    setPostProcesses((prev) => ({
      ...prev,
      [k]: { ...(prev[k] || {}), ...patch },
    }));
  const { t } = useI18n();
  const [showAll, setShowAll] = useState(false);
  const BASE = 4;
  const visibleKeys = showAll
    ? FASON_KEYS
    : FASON_KEYS.filter((k, i) => i < BASE || postProcesses?.[k]?.active);
  const hiddenCount = FASON_KEYS.length - visibleKeys.length;

  return (
    <section
      className="glass-card rounded-2xl p-6 sm:p-7"
      data-testid="fason-card"
    >
      <header className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/10 ring-1 ring-orange-500/30">
            <FlaskConical className="h-4 w-4 text-orange-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-50">{t("row.fason", "Ek İşlemler (Fason)")}</h2>
            <p className="text-xs text-slate-500">
              {t("admin.fasonDefaults.hint", "Isıl işlem, kaplama, taşlama")}
            </p>
          </div>
        </div>
        <span className="label-tech hidden sm:inline">06 · {t("row.fason", "Fason")}</span>
      </header>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {visibleKeys.map((k) => {
          const ft = FASON_TYPES[k];
          const cfg = postProcesses?.[k] || {};
          const active = !!cfg.active;
          const mode = cfg.mode || ft.defaultMode;
          const value = cfg.value ?? ft.defaultValue;
          const Icon = ICONS[k] || FlaskConical;
          const calcPreview =
            mode === "perKg"
              ? `${formatNumber(Number(value) * Number(weightKg || 0), 2)} ₺`
              : `${formatNumber(Number(value) || 0, 2)} ₺`;
          return (
            <div
              key={k}
              className={`rounded-lg border p-3 transition-all ${
                active
                  ? "border-orange-500/50 bg-orange-500/5"
                  : "border-slate-800 bg-slate-900/60"
              }`}
              data-testid={`fason-card-${k}`}
            >
              <div className="mb-3 flex items-center gap-3">
                <Icon
                  className={`h-4 w-4 ${active ? "text-orange-300" : "text-slate-400"}`}
                />
                <span
                  className={`flex-1 text-sm font-semibold ${active ? "text-orange-300" : "text-slate-200"}`}
                >
                  {t(ft.labelKey, ft.label)}
                </span>
                <Switch
                  checked={active}
                  onCheckedChange={(v) => update(k, { active: v })}
                  className="data-[state=checked]:bg-orange-500"
                  data-testid={`fason-toggle-${k}`}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Select
                  value={mode}
                  onValueChange={(v) => update(k, { mode: v })}
                  disabled={!active}
                >
                  <SelectTrigger
                    className="h-9 border-slate-800 bg-slate-950 text-xs font-semibold text-slate-200"
                    data-testid={`fason-mode-${k}`}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-slate-800 bg-slate-950/95">
                    {Object.entries(FASON_MODES).map(([m, lbl]) => (
                      <SelectItem key={m} value={m} className="text-xs">
                        {t(`fason.mode.${m}`, lbl)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="relative">
                  <Input
                    type="number"
                    min="0"
                    step="1"
                    value={value}
                    onChange={(e) => update(k, { value: e.target.value })}
                    disabled={!active}
                    className="h-9 border-slate-800 bg-slate-950 pr-12 text-right font-mono text-sm font-semibold text-slate-100 focus-visible:ring-orange-500/40 disabled:opacity-50"
                    data-testid={`fason-value-${k}`}
                  />
                  <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[9px] text-slate-500">
                    {mode === "perKg" ? "₺/kg" : "₺"}
                  </span>
                </div>
              </div>
              {active && (
                <p className="mt-2 font-mono text-[11px] text-orange-300/80">
                  {t("post.perPart", "Parça başı")}: <span className="font-bold">{calcPreview}</span>
                </p>
              )}
            </div>
          );
        })}
      </div>
      {(hiddenCount > 0 || showAll) && (
        <button
          type="button"
          onClick={() => setShowAll((v) => !v)}
          className="mt-3 w-full rounded-lg border border-dashed border-slate-700 py-2.5 text-sm font-semibold text-slate-300"
          data-testid="fason-show-all"
        >
          {showAll
            ? t("fason.showLess", "Daha az göster")
            : `${t("fason.showMore", "Diğer işlemler")} (+${hiddenCount})`}
        </button>
      )}
    </section>
  );
}
