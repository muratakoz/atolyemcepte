import React from "react";
import {
  Weight,
  Coins,
  Timer,
  Activity,
  FileDown,
  Sparkles,
  MessageCircle,
  TrendingUp,
  Wrench,
  Package,
  Receipt,
} from "lucide-react";
import { Button } from "../ui/button";
import {
  formatNumber,
  formatCurrency,
  TOOL_TYPES,
  TOOL_KEYS,
} from "../../lib/cnc";

const Metric = ({ icon: Icon, label, value, unit, testId }) => (
  <div className="data-card rounded-xl p-5" data-testid={testId}>
    <div className="mb-4 flex items-center justify-between">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/10 ring-1 ring-sky-500/30 text-sky-400">
        <Icon className="h-4 w-4" />
      </div>
      <span className="label-tech text-[0.65rem]">{label}</span>
    </div>
    <div className="flex items-baseline gap-2">
      <span
        className="font-mono text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl"
        data-testid={`${testId}-value`}
      >
        {value}
      </span>
      <span className="font-mono text-xs text-slate-500">{unit}</span>
    </div>
  </div>
);

export default function ResultsPanel({
  result,
  settings,
  advancedMode,
  onGeneratePDF,
  onShareWhatsApp,
  isValid,
}) {
  const {
    weightKg,
    materialCost,
    machiningTimeMin,
    machiningCost,
    toolingCost,
    toolingBreakdown,
    postProcessingCost,
    coatingCost,
    logisticsCost,
    productionCost,
    profitAmount,
    profitMarginPct,
    taxRatePct,
    taxAmount,
    customerPrice,
    volumeCm3,
  } = result;
  const currency = settings.currency;

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between px-1">
        <div className="flex items-center gap-3">
          <span className="pulse-dot" />
          <div>
            <h2 className="text-lg font-bold text-slate-50">Anlık Hesaplama</h2>
            <p className="text-xs text-slate-500">
              {advancedMode
                ? "Gelişmiş mod · Kuruşu kuruşuna maliyet"
                : "Basit mod · Anlık teklif"}
            </p>
          </div>
        </div>
        <span className="label-tech hidden sm:inline text-sky-400">· CANLI</span>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Metric
          icon={Weight}
          label="Ağırlık"
          value={formatNumber(weightKg, 3)}
          unit="kg"
          testId="result-weight"
        />
        <Metric
          icon={Coins}
          label="Malzeme Maliyeti"
          value={formatNumber(materialCost, 2)}
          unit={currency}
          testId="result-material-cost"
        />
        <Metric
          icon={Timer}
          label="İşleme Süresi"
          value={formatNumber(machiningTimeMin, 2)}
          unit="dk"
          testId="result-machining-time"
        />
        <Metric
          icon={Activity}
          label="Hacim"
          value={formatNumber(volumeCm3, 2)}
          unit="cm³"
          testId="result-volume"
        />
      </div>

      {/* Line-item breakdown */}
      <div
        className="data-card rounded-xl p-5"
        data-testid="cost-breakdown-card"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-sky-400" />
            <span className="label-tech">
              {advancedMode ? "Gerçek Maliyet → Teklif" : "Maliyet → Satış"}
            </span>
          </div>
          <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-sky-300">
            {advancedMode ? "Detaylı" : "Analiz"}
          </span>
        </div>

        <div className="space-y-2 font-mono text-sm">
          <Row
            label="Hammadde"
            value={formatCurrency(result.rawMaterialCost, currency)}
          />
          <Row
            label={`Hurda Payı (%${result.scrapPct})`}
            value={formatCurrency(result.scrapCost, currency)}
            muted
          />
          <Row
            label={`İşçilik${advancedMode ? ` (${formatNumber(result.minuteRate, 2)} ₺/dk)` : ""}`}
            value={formatCurrency(machiningCost, currency)}
            icon={Timer}
          />

          {advancedMode && (
            <>
              <div className="my-2 border-t border-slate-800/70" />
              <Row
                label="Takım Aşınması"
                value={formatCurrency(toolingCost, currency)}
                icon={Wrench}
                testId="result-tooling-cost"
              />
              {TOOL_KEYS.filter((k) => toolingBreakdown[k]?.active).map(
                (k) => (
                  <Row
                    key={k}
                    label={`· ${TOOL_TYPES[k].label}`}
                    value={formatCurrency(
                      toolingBreakdown[k].perPartCost,
                      currency,
                    )}
                    muted
                    inset
                    testId={`result-tooling-${k}`}
                  />
                ),
              )}
              <Row
                label="Ek İşlemler"
                value={formatCurrency(postProcessingCost, currency)}
                icon={Package}
                testId="result-post-processing-cost"
              />
              {coatingCost > 0 && (
                <Row
                  label="· Kaplama / Boya"
                  value={formatCurrency(coatingCost, currency)}
                  muted
                  inset
                />
              )}
              {logisticsCost > 0 && (
                <Row
                  label="· Lojistik / Paketleme"
                  value={formatCurrency(logisticsCost, currency)}
                  muted
                  inset
                />
              )}
            </>
          )}

          <div className="my-2 border-t border-slate-800" />
          <Row
            label={advancedMode ? "Üretim Maliyeti" : "Toplam Maliyet"}
            value={formatCurrency(productionCost, currency)}
            strong
            testId="result-total-cost"
          />
          <Row
            label={`Kâr Marjı (%${profitMarginPct})`}
            value={formatCurrency(profitAmount, currency)}
            accent="orange"
            testId="result-profit-amount"
          />
          {advancedMode && (
            <Row
              label={`Vergi / KDV (%${taxRatePct})`}
              value={formatCurrency(taxAmount, currency)}
              icon={Receipt}
              accent="orange"
              testId="result-tax-amount"
            />
          )}
        </div>
      </div>

      {/* Customer price headline */}
      <div className="total-card rounded-2xl p-6 sm:p-7" data-testid="total-quote-card">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-orange-400" />
            <span className="label-tech text-orange-400">
              {advancedMode ? "Müşteri Teklif Fiyatı" : "Satış Fiyatı (Teklif)"}
            </span>
          </div>
          <span className="rounded-full border border-orange-500/30 bg-orange-500/5 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-orange-400">
            {advancedMode ? "KDV Dahil" : "Net"}
          </span>
        </div>
        <div
          className="flex items-baseline gap-3 neon-text-orange"
          data-testid="total-quote-display"
        >
          <span className="font-mono text-4xl font-black tracking-tight text-orange-400 sm:text-5xl lg:text-6xl">
            {formatNumber(customerPrice, 2)}
          </span>
          <span className="font-mono text-xl text-orange-400/80">{currency}</span>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3 text-xs">
          <span className="label-tech">Gerçek Maliyetiniz</span>
          <span
            className="font-mono font-semibold text-slate-300"
            data-testid="net-cost-inline"
          >
            {formatCurrency(productionCost, currency)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
        <Button
          onClick={onGeneratePDF}
          disabled={!isValid}
          data-testid="generate-pdf-btn"
          className="group relative h-14 w-full overflow-hidden rounded-xl bg-orange-500 font-bold uppercase tracking-[0.2em] text-slate-950 shadow-[0_0_20px_rgba(249,115,22,0.35)] transition-all hover:-translate-y-0.5 hover:bg-orange-400 hover:shadow-[0_0_28px_rgba(249,115,22,0.55)] disabled:cursor-not-allowed disabled:opacity-40 sm:col-span-3"
        >
          <FileDown className="mr-2 h-5 w-5" />
          PDF Teklif Oluştur
        </Button>
        <Button
          onClick={onShareWhatsApp}
          disabled={!isValid}
          variant="outline"
          data-testid="share-whatsapp-btn"
          className="h-14 w-full rounded-xl border-emerald-500/40 bg-emerald-500/10 font-bold uppercase tracking-widest text-emerald-400 transition-all hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-emerald-500/20 hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-40 sm:col-span-2"
        >
          <MessageCircle className="mr-2 h-5 w-5" />
          WhatsApp
        </Button>
      </div>
    </div>
  );
}

const Row = ({
  label,
  value,
  strong = false,
  muted = false,
  inset = false,
  accent,
  icon: Icon,
  testId,
}) => {
  const valueColor =
    accent === "orange"
      ? "text-orange-300"
      : strong
        ? "text-slate-50"
        : muted
          ? "text-slate-400"
          : "text-slate-200";
  return (
    <div
      className={`flex items-center justify-between ${inset ? "pl-4" : ""}`}
      data-testid={testId}
    >
      <span
        className={`flex items-center gap-1.5 text-xs uppercase tracking-wider ${muted ? "text-slate-500" : "text-slate-400"}`}
      >
        {Icon ? <Icon className="h-3 w-3 opacity-70" /> : null}
        {label}
      </span>
      <span
        className={`font-mono ${strong ? "text-base font-bold" : "font-semibold"} ${valueColor}`}
      >
        {value}
      </span>
    </div>
  );
};
