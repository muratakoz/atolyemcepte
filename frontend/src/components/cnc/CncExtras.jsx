import React from "react";
import {
  Wrench,
  CircleDot,
  Hexagon,
  Square,
  RectangleHorizontal,
  Triangle,
  RotateCcw,
  Code2,
  Target,
  Sparkles,
  ClipboardCheck,
  Table2,
  Minus,
  Plus,
  Info,
} from "lucide-react";
import { Switch } from "../ui/switch";
import {
  CNC_FEATURES,
  CNC_FEATURE_KEYS,
  TOLERANCES,
  SURFACES,
  QC_OPTIONS,
  QC_KEYS,
  formatNumber,
} from "../../lib/cnc";
import { useI18n } from "../../lib/i18n";

const FEATURE_ICONS = {
  holes: CircleDot,
  taps: Hexagon,
  pockets: Square,
  slots: RectangleHorizontal,
  chamfers: Triangle,
};

const Header = ({ icon: Icon, tone = "sky", title, sub, tag }) => (
  <header className="mb-5 flex items-center justify-between">
    <div className="flex items-center gap-3">
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-lg ${
          tone === "orange" ? "bg-orange-500/10 ring-1 ring-orange-500/30" : "bg-sky-500/10 ring-1 ring-sky-500/30"
        }`}
      >
        <Icon className={`h-4 w-4 ${tone === "orange" ? "text-orange-400" : "text-sky-400"}`} />
      </div>
      <div>
        <h2 className="text-lg font-bold text-slate-50">{title}</h2>
        <p className="text-xs text-slate-500">{sub}</p>
      </div>
    </div>
    {tag && <span className="label-tech hidden sm:inline">{tag}</span>}
  </header>
);

// "Tahmini değer" notu + ayarlara git düğmesi
function EstimateNote({ text, onOpenSettings }) {
  const { t } = useI18n();
  return (
    <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2.5" data-testid="estimate-note">
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
      <p className="min-w-0 flex-1 text-[11.5px] leading-relaxed text-slate-300">
        {text}
        {onOpenSettings && (
          <>
            {" "}
            <button
              type="button"
              onClick={onOpenSettings}
              className="font-semibold text-sky-500 underline underline-offset-2"
              data-testid="estimate-open-settings"
            >
              {t("est.edit", "Ayarlardan değiştir")}
            </button>
          </>
        )}
      </p>
    </div>
  );
}

// Küçük sayaç: − [n] +
function Counter({ value, onChange, min = 0, testId }) {
  const n = Math.max(parseInt(value, 10) || 0, min);
  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => onChange(String(Math.max(n - 1, min)))}
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-950/70 text-slate-300 active:scale-95"
        aria-label="-"
        data-testid={testId ? `${testId}-dec` : undefined}
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        value={value === "" ? "" : n}
        placeholder="0"
        onChange={(e) => onChange(e.target.value)}
        className="num-sm w-12"
        data-testid={testId}
      />
      <button
        type="button"
        onClick={() => onChange(String(n + 1))}
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-950/70 text-slate-300 active:scale-95"
        aria-label="+"
        data-testid={testId ? `${testId}-inc` : undefined}
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function OperationsCard({ extra, setExtra, result, onOpenSettings }) {
  const { t } = useI18n();
  const setFeature = (k, v) =>
    setExtra((p) => ({ ...p, features: { ...(p.features || {}), [k]: v } }));
  return (
    <section className="glass-card rounded-2xl p-6 sm:p-7" data-testid="operations-card">
      <Header
        icon={Wrench}
        title={t("ops.title", "İşlem detayları")}
        sub={t("ops.sub", "Delik, diş, cep ve bağlama sayısıyla daha doğru süre")}
        tag={`05 · ${t("ops.tag", "Operasyon")}`}
      />

      <div className="divide-y divide-slate-800/70 rounded-xl border border-slate-800 bg-slate-900/40">
        {CNC_FEATURE_KEYS.map((k) => {
          const f = CNC_FEATURES[k];
          const Icon = FEATURE_ICONS[k] || CircleDot;
          const fb = result?.featureBreakdown?.[k];
          return (
            <div key={k} className="flex items-center gap-3 px-3 py-2.5" data-testid={`feature-row-${k}`}>
              <Icon className="h-4 w-4 shrink-0 text-sky-400" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-slate-100">{t(f.labelKey, f.label)}</div>
                <div className="truncate text-[11px] text-slate-500">
                  {fb && fb.count > 0
                    ? `≈ ${formatNumber(fb.minutes, 1)} ${t("unit.min", "dk")}`
                    : t(`${f.labelKey}.hint`, "")}
                </div>
              </div>
              <Counter value={extra.features?.[k] ?? ""} onChange={(v) => setFeature(k, v)} testId={`feature-${k}`} />
            </div>
          );
        })}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/40 px-3 py-2.5">
          <RotateCcw className="h-4 w-4 shrink-0 text-orange-400" />
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-slate-100">{t("ops.setups", "Bağlama sayısı")}</div>
            <div className="text-[11px] text-slate-500">{t("ops.setups.hint", "Parça kaç kez ters çevrilip bağlanıyor")}</div>
          </div>
          <Counter value={extra.setups ?? "1"} min={1} onChange={(v) => setExtra((p) => ({ ...p, setups: v }))} testId="setups" />
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/40 px-3 py-2.5">
          <Code2 className="h-4 w-4 shrink-0 text-orange-400" />
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-slate-100">{t("ops.cam", "CAM programlama")}</div>
            <div className="text-[11px] text-slate-500">{t("ops.cam.hint", "Tek seferlik, adete bölünür")}</div>
          </div>
          <div className="relative">
            <input
              type="number"
              inputMode="numeric"
              min="0"
              placeholder="0"
              value={extra.camMinutes ?? ""}
              onChange={(e) => setExtra((p) => ({ ...p, camMinutes: e.target.value }))}
              className="num-sm w-24 !pr-8 !text-right"
              data-testid="cam-minutes"
            />
            <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-500">
              {t("unit.min", "dk")}
            </span>
          </div>
        </div>
      </div>

      {result && (
        <p className="mt-4 rounded-lg border border-sky-500/20 bg-sky-500/5 px-3 py-2 font-mono text-[11px] leading-relaxed text-slate-400" data-testid="ops-summary">
          {t("ops.sum.base", "Talaş kaldırma")} {formatNumber(result.baseMachiningMin, 1)} +{" "}
          {t("ops.sum.features", "işlemler")} {formatNumber(result.featureTimeMin, 1)}
          {result.qualityMult !== 1 && <> × {t("ops.sum.quality", "kalite")} {formatNumber(result.qualityMult, 2)}</>}
          {result.handlingMin > 0 && <> + {t("ops.sum.handling", "bağlama")} {formatNumber(result.handlingMin, 1)}</>}
          {" = "}
          <b className="text-slate-50">
            {formatNumber(result.machiningTimeMin, 1)} {t("unit.min", "dk")}
          </b>
        </p>
      )}
      <EstimateNote
        text={t("est.ops", "İşlem süreleri, bağlama süresi ve CAM saat ücreti tahmini başlangıç değerleridir; kendi atölyenize göre ayarlayın.")}
        onOpenSettings={onOpenSettings}
      />
    </section>
  );
}

export function QualityCard({ extra, setExtra, result, tiers, settings, currency = "₺", locale = "tr-TR", onPickQuantity, onOpenSettings }) {
  const { t } = useI18n();
  const money = (v) =>
    `${Number(v || 0).toLocaleString(locale, { maximumFractionDigits: v >= 100 ? 0 : 2 })} ${currency}`;
  return (
    <section className="glass-card rounded-2xl p-6 sm:p-7" data-testid="quality-card">
      <Header
        icon={Target}
        tone="orange"
        title={t("qual.title", "Tolerans ve kalite")}
        sub={t("qual.sub", "Hassasiyet, yüzey kalitesi, ölçüm ve sertifika")}
        tag={`06 · ${t("qual.tag", "Kalite")}`}
      />

      <div className="mb-2 flex items-center gap-2">
        <Target className="h-3.5 w-3.5 text-orange-400" />
        <span className="label-tech">{t("qual.tolerance", "Tolerans")}</span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" data-testid="tolerance-options">
        {Object.values(TOLERANCES).map((o) => {
          const on = (extra.tolerance || "general") === o.key;
          return (
            <button
              key={o.key}
              type="button"
              onClick={() => setExtra((p) => ({ ...p, tolerance: o.key }))}
              className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                on ? "border-orange-500/60 bg-orange-500/10" : "border-slate-800 bg-slate-900/50"
              }`}
              data-testid={`tolerance-${o.key}`}
            >
              <span className={`block text-sm font-semibold ${on ? "text-orange-300" : "text-slate-100"}`}>
                {t(o.labelKey, o.label)}
              </span>
              <span className="block font-mono text-[11px] text-slate-500">
                {o.note} · ×{Number(settings?.toleranceMult?.[o.key]) || o.multiplier}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mb-2 mt-5 flex items-center gap-2">
        <Sparkles className="h-3.5 w-3.5 text-orange-400" />
        <span className="label-tech">{t("qual.surface", "Yüzey kalitesi")}</span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" data-testid="surface-options">
        {Object.values(SURFACES).map((o) => {
          const on = (extra.surface || "ra32") === o.key;
          return (
            <button
              key={o.key}
              type="button"
              onClick={() => setExtra((p) => ({ ...p, surface: o.key }))}
              className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                on ? "border-orange-500/60 bg-orange-500/10" : "border-slate-800 bg-slate-900/50"
              }`}
              data-testid={`surface-${o.key}`}
            >
              <span className={`block font-mono text-sm font-semibold ${on ? "text-orange-300" : "text-slate-100"}`}>
                {o.label}
              </span>
              <span className="block text-[11px] text-slate-500">
                {t(o.noteKey, o.note)} · ×{Number(settings?.surfaceMult?.[o.key]) || o.multiplier}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mb-2 mt-5 flex items-center gap-2">
        <ClipboardCheck className="h-3.5 w-3.5 text-orange-400" />
        <span className="label-tech">{t("qual.qc", "Kalite kontrol")}</span>
      </div>
      <div className="space-y-2">
        {QC_KEYS.map((k) => {
          const o = QC_OPTIONS[k];
          const on = !!extra.qc?.[k];
          const cost = Number(settings?.qcCosts?.[k] ?? o.defaultCost) || 0;
          return (
            <label
              key={k}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 ${
                on ? "border-orange-500/50 bg-orange-500/5" : "border-slate-800 bg-slate-900/50"
              }`}
              data-testid={`qc-row-${k}`}
            >
              <span className="min-w-0 flex-1">
                <span className={`block text-sm font-semibold ${on ? "text-orange-300" : "text-slate-100"}`}>
                  {t(o.labelKey, o.label)}
                </span>
                <span className="block text-[11px] text-slate-500">
                  {cost ? `${money(cost)} · ` : ""}
                  {t("qual.qc.once", "Sipariş başına bir kez")}
                </span>
              </span>
              <Switch
                checked={on}
                onCheckedChange={(v) => setExtra((p) => ({ ...p, qc: { ...(p.qc || {}), [k]: v } }))}
                className="data-[state=checked]:bg-orange-500"
                data-testid={`qc-toggle-${k}`}
              />
            </label>
          );
        })}
      </div>

      <EstimateNote
        text={t("est.qual", "Tolerans ve yüzey çarpanları ile kalite kontrol ücretleri tahminidir.")}
        onOpenSettings={onOpenSettings}
      />

      {Array.isArray(tiers) && tiers.length > 0 && (
        <>
          <div className="mb-2 mt-6 flex items-center gap-2">
            <Table2 className="h-3.5 w-3.5 text-sky-400" />
            <span className="label-tech">{t("tiers.title", "Adete göre fiyat")}</span>
          </div>
          <div className="overflow-hidden rounded-xl border border-slate-800" data-testid="tiers-table">
            <div className="grid grid-cols-[0.8fr_1.2fr_1.3fr_0.8fr] bg-slate-900/70 px-3 py-2 text-[11px] font-semibold text-slate-400">
              <span>{t("tiers.qty", "Adet")}</span>
              <span className="text-right">{t("tiers.unit", "Birim")}</span>
              <span className="text-right">{t("tiers.total", "Toplam")}</span>
              <span className="text-right">{t("tiers.saving", "Fark")}</span>
            </div>
            {tiers.map((r) => {
              const cur = result && r.quantity === result.quantity;
              return (
                <button
                  key={r.quantity}
                  type="button"
                  onClick={() => onPickQuantity && onPickQuantity(r.quantity)}
                  className={`grid w-full grid-cols-[0.8fr_1.2fr_1.3fr_0.8fr] items-center border-t border-slate-800/70 px-3 py-2.5 text-left font-mono text-[13px] tabular-nums ${
                    cur ? "bg-sky-500/10 text-sky-200" : "text-slate-200"
                  }`}
                  data-testid={`tier-${r.quantity}`}
                >
                  <span className="font-semibold">{r.quantity}</span>
                  <span className="text-right">{money(r.unit)}</span>
                  <span className="text-right">{money(r.total)}</span>
                  <span className={`text-right ${r.savingPct > 0.5 ? "text-emerald-400" : "text-slate-500"}`}>
                    {r.savingPct > 0.5 ? `−%${Math.round(r.savingPct)}` : "—"}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            {t("tiers.hint", "Setup, programlama ve kalite kontrol bedeli adede bölündüğü için birim fiyat düşer. Satıra dokunarak adedi seçebilirsiniz.")}
          </p>
        </>
      )}
    </section>
  );
}
