import React from "react";
import {
  Weight,
  Coins,
  Timer,
  Activity,
  FileDown,
  Sparkles,
} from "lucide-react";
import { Button } from "../ui/button";
import { formatNumber, formatCurrency } from "../../lib/cnc";

const Metric = ({ icon: Icon, label, value, unit, accent = "sky", testId }) => {
  const colorClasses =
    accent === "orange"
      ? "text-orange-400 bg-orange-500/10 ring-orange-500/30"
      : "text-sky-400 bg-sky-500/10 ring-sky-500/30";
  return (
    <div
      className="data-card rounded-xl p-5"
      data-testid={testId}
    >
      <div className="mb-4 flex items-center justify-between">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-lg ring-1 ${colorClasses}`}
        >
          <Icon className="h-4 w-4" />
        </div>
        <span className="label-tech text-[0.65rem]">{label}</span>
      </div>
      <div className="flex items-baseline gap-2">
        <span
          className="font-mono text-3xl font-bold tracking-tight text-slate-50 value-animate sm:text-4xl"
          data-testid={`${testId}-value`}
        >
          {value}
        </span>
        <span className="font-mono text-xs text-slate-500">{unit}</span>
      </div>
    </div>
  );
};

export default function ResultsPanel({
  result,
  settings,
  onGeneratePDF,
  isValid,
}) {
  const { weightKg, materialCost, machiningTimeMin, totalQuote } = result;

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between px-1">
        <div className="flex items-center gap-3">
          <span className="pulse-dot" />
          <div>
            <h2 className="text-lg font-bold text-slate-50">Anlık Hesaplama</h2>
            <p className="text-xs text-slate-500">
              Değerler değiştikçe otomatik güncellenir
            </p>
          </div>
        </div>
        <span className="label-tech hidden sm:inline text-sky-400">
          · CANLI
        </span>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Metric
          icon={Weight}
          label="Ağırlık"
          value={formatNumber(weightKg, 3)}
          unit="kg"
          accent="sky"
          testId="result-weight"
        />
        <Metric
          icon={Coins}
          label="Malzeme Maliyeti"
          value={formatNumber(materialCost, 2)}
          unit={settings.currency}
          accent="sky"
          testId="result-material-cost"
        />
        <Metric
          icon={Timer}
          label="İşleme Süresi"
          value={formatNumber(machiningTimeMin, 2)}
          unit="dk"
          accent="sky"
          testId="result-machining-time"
        />
        <Metric
          icon={Activity}
          label="Hacim"
          value={formatNumber(result.volumeCm3, 2)}
          unit="cm³"
          accent="sky"
          testId="result-volume"
        />
      </div>

      {/* Total card */}
      <div
        className="total-card rounded-2xl p-6 sm:p-7"
        data-testid="total-quote-card"
      >
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-orange-400" />
            <span className="label-tech text-orange-400">
              Toplam Teklif Tutarı
            </span>
          </div>
          <span className="rounded-full border border-orange-500/30 bg-orange-500/5 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-orange-400">
            Net
          </span>
        </div>
        <div
          className="flex items-baseline gap-3 neon-text-orange"
          data-testid="total-quote-display"
        >
          <span className="font-mono text-4xl font-black tracking-tight text-orange-400 sm:text-5xl lg:text-6xl">
            {formatNumber(totalQuote, 2)}
          </span>
          <span className="font-mono text-xl text-orange-400/80">
            {settings.currency}
          </span>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/5 pt-4 text-xs">
          <div className="flex flex-col">
            <span className="label-tech">Malzeme</span>
            <span className="mt-1 font-mono font-semibold text-slate-300">
              {formatCurrency(materialCost, settings.currency)}
            </span>
          </div>
          <div className="flex flex-col text-right sm:text-left">
            <span className="label-tech">İşçilik</span>
            <span className="mt-1 font-mono font-semibold text-slate-300">
              {formatCurrency(result.machiningCost, settings.currency)}
            </span>
          </div>
        </div>
      </div>

      <Button
        onClick={onGeneratePDF}
        disabled={!isValid}
        data-testid="generate-pdf-btn"
        className="group relative h-14 w-full overflow-hidden rounded-xl bg-orange-500 font-bold uppercase tracking-[0.2em] text-slate-950 shadow-[0_0_20px_rgba(249,115,22,0.35)] transition-all hover:-translate-y-0.5 hover:bg-orange-400 hover:shadow-[0_0_28px_rgba(249,115,22,0.55)] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <FileDown className="mr-2 h-5 w-5" />
        PDF Teklif Oluştur
      </Button>
    </div>
  );
}
