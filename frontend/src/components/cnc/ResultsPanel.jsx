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
  Save,
  Factory,
  Boxes,
  FlaskConical,
} from "lucide-react";
import { Button } from "../ui/button";
import {
  formatNumber,
  formatCurrency,
  TOOL_TYPES,
  TOOL_KEYS,
  FASON_TYPES,
  FASON_KEYS,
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
  onSaveQuote,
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
    totalOrderPrice,
    volumeCm3,
    fasonCost,
    fasonBreakdown,
    setupCostTotal,
    setupCostPerUnit,
    quantity,
    machine,
  } = result;
  const currency = settings.currency;
  const isBatch = quantity > 1;
  const isCons = result.moduleId === "construction";
  // Construction kategorize toplamlar (UI için)
  const consMaterials = result.materialCost || 0;
  const consLabor = result.machiningCost || 0; // ekip aktifse zaten ekip toplamı
  const consEquipment = result.equipmentCost || 0;
  const consLog = result.consLogisticsCost || 0;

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

      {isCons ? (
        <div
          className="grid grid-cols-1 gap-3"
          data-testid="cons-category-grid"
        >
          <ConsCategory
            emoji="📦"
            label="Toplam Malzeme Maliyeti"
            sub="Demir, çimento, tuğla, fayans, sarfiyatlar vb."
            value={consMaterials}
            currency={currency}
            testId="cons-cat-materials"
            tone="sky"
          />
          <ConsCategory
            emoji="👥"
            label="Toplam Ekip İşçilik Maliyeti"
            sub={
              result.crewActive
                ? "Ekip Motoru · Kalfa + Çırak × saat"
                : result.constructionLaborDetails || "Formül bazlı işçilik"
            }
            value={consLabor}
            currency={currency}
            testId="cons-cat-labor"
            tone="orange"
          />
          <ConsCategory
            emoji="🏗️"
            label="Toplam Ekipman Gideri"
            sub={
              consEquipment > 0
                ? (result.equipmentBreakdown || [])
                    .map((e) => e.key)
                    .join(" + ") || "Vinç / İskele"
                : "Vinç ve iskele eklenmedi"
            }
            value={consEquipment}
            currency={currency}
            testId="cons-cat-equipment"
            tone="orange"
            muted={consEquipment === 0}
          />
          <ConsCategory
            emoji="🚚"
            label="Lojistik & Nakliye Gideri"
            sub={
              consLog > 0
                ? result.consLogisticsDetails || "Sefer × birim"
                : "Nakliye eklenmedi"
            }
            value={consLog}
            currency={currency}
            testId="cons-cat-logistics"
            tone="orange"
            muted={consLog === 0}
          />
        </div>
      ) : (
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
      )}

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
          {machine && (
            <Row
              label={`Tezgah · ${machine.name}`}
              value={`${formatNumber(Number(machine.hourlyRate) || 0, 0)} ₺/sa`}
              icon={Factory}
              muted
              testId="result-machine-row"
            />
          )}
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

          {/* Setup row */}
          {setupCostTotal > 0 && (
            <Row
              label={
                isBatch
                  ? `Setup / Program (${formatCurrency(setupCostTotal, currency)} ÷ ${quantity})`
                  : "Setup / Programlama"
              }
              value={formatCurrency(setupCostPerUnit, currency)}
              icon={Boxes}
              testId="result-setup-cost"
            />
          )}

          {/* İnşaat-only: Ekipman & Nakliye satırları */}
          {isCons && consEquipment > 0 && (
            <>
              <Row
                label="🏗️ Ekipman Gideri"
                value={formatCurrency(consEquipment, currency)}
                testId="result-equipment-cost"
              />
              {(result.equipmentBreakdown || []).map((e) => (
                <Row
                  key={e.key}
                  label={`· ${e.label}`}
                  value={formatCurrency(e.cost, currency)}
                  muted
                  inset
                  testId={`result-equipment-${e.key}`}
                />
              ))}
            </>
          )}
          {isCons && consLog > 0 && (
            <Row
              label={`🚚 Nakliye (${result.consLogisticsDetails})`}
              value={formatCurrency(consLog, currency)}
              testId="result-logistics-cost"
            />
          )}

          {/* Fason rows */}
          {fasonCost > 0 && (
            <>
              <Row
                label="Fason / Ek İşlemler"
                value={formatCurrency(fasonCost, currency)}
                icon={FlaskConical}
                testId="result-fason-cost"
              />
              {FASON_KEYS.filter((k) => fasonBreakdown?.[k]?.active).map((k) => (
                <Row
                  key={k}
                  label={`· ${FASON_TYPES[k].label}`}
                  value={formatCurrency(fasonBreakdown[k].cost, currency)}
                  muted
                  inset
                  testId={`result-fason-${k}`}
                />
              ))}
            </>
          )}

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
                label="Ek Maliyetler"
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
              {isCons
                ? isBatch
                  ? "📈 Birim Nihai Teklif (×1)"
                  : "📈 Nihai Teklif Tutarı"
                : isBatch
                  ? "Birim Fiyat (×1)"
                  : advancedMode
                    ? "Müşteri Teklif Fiyatı"
                    : "Satış Fiyatı (Teklif)"}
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

        {isBatch && (
          <div
            className="mt-4 flex items-center justify-between rounded-lg border border-orange-500/30 bg-orange-500/10 px-4 py-3"
            data-testid="total-order-row"
          >
            <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-orange-300">
              <Boxes className="h-3.5 w-3.5" />
              Toplam Sipariş × {quantity}
            </span>
            <span
              className="font-mono text-2xl font-black text-orange-300"
              data-testid="total-order-price"
            >
              {formatNumber(totalOrderPrice, 2)} {currency}
            </span>
          </div>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3 text-xs">
          <span className="label-tech">Gerçek Maliyetiniz / Parça</span>
          <span
            className="font-mono font-semibold text-slate-300"
            data-testid="net-cost-inline"
          >
            {formatCurrency(productionCost, currency)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-6">
        <Button
          onClick={onGeneratePDF}
          disabled={!isValid}
          data-testid="generate-pdf-btn"
          className="group relative h-14 w-full overflow-hidden rounded-xl bg-orange-500 font-bold uppercase tracking-[0.18em] text-slate-950 shadow-[0_0_20px_rgba(249,115,22,0.35)] transition-all hover:-translate-y-0.5 hover:bg-orange-400 hover:shadow-[0_0_28px_rgba(249,115,22,0.55)] disabled:cursor-not-allowed disabled:opacity-40 sm:col-span-3"
        >
          <FileDown className="mr-2 h-5 w-5" />
          PDF Oluştur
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
        <Button
          onClick={onSaveQuote}
          disabled={!isValid}
          variant="outline"
          data-testid="save-quote-btn"
          title="Teklifi Geçmişe Kaydet"
          className="h-14 w-full rounded-xl border-sky-500/40 bg-sky-500/10 font-bold uppercase tracking-widest text-sky-400 transition-all hover:-translate-y-0.5 hover:border-sky-400 hover:bg-sky-500/20 hover:text-sky-300 disabled:cursor-not-allowed disabled:opacity-40 sm:col-span-1"
        >
          <Save className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}

const ConsCategory = ({
  emoji,
  label,
  sub,
  value,
  currency,
  testId,
  tone = "orange",
  muted = false,
}) => {
  const ring =
    tone === "sky" ? "ring-sky-500/30" : "ring-orange-500/30";
  const valueColor = muted
    ? "text-slate-500"
    : tone === "sky"
      ? "text-sky-300"
      : "text-orange-300";
  return (
    <div
      className={`data-card flex items-center justify-between gap-3 rounded-xl p-4 ring-1 ${ring} ${muted ? "opacity-60" : ""}`}
      data-testid={testId}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="text-2xl leading-none" aria-hidden="true">
          {emoji}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[12px] font-bold uppercase tracking-wider text-slate-200">
            {label}
          </p>
          <p className="mt-0.5 truncate font-mono text-[10px] text-slate-500">
            {sub}
          </p>
        </div>
      </div>
      <span
        className={`shrink-0 font-mono text-lg font-bold ${valueColor}`}
        data-testid={`${testId}-value`}
      >
        {formatNumber(value, 2)} {currency}
      </span>
    </div>
  );
};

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
