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
import { useI18n } from "../../lib/i18n";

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
  onGenerateInternalPDF,
  onShareWhatsApp,
  onSaveQuote,
  isValid,
}) {
  const { t } = useI18n();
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
            <h2 className="text-lg font-bold text-slate-50">{t("results.title")}</h2>
            <p className="text-xs text-slate-500">
              {advancedMode ? t("results.advanced") : t("results.simple")}
            </p>
          </div>
        </div>
        <span className="label-tech hidden sm:inline text-sky-400">{t("results.live")}</span>
      </header>

      {isCons ? (
        <div
          className="grid grid-cols-1 gap-3"
          data-testid="cons-category-grid"
        >
          <ConsCategory
            emoji="📦"
            label={t("consResult.materials")}
            sub={t("consResult.materials.sub")}
            value={consMaterials}
            currency={currency}
            testId="cons-cat-materials"
            tone="sky"
          />
          <ConsCategory
            emoji="👥"
            label={t("consResult.labor")}
            sub={
              result.crewActive
                ? t("consResult.labor.crew")
                : result.constructionLaborDetails || t("consResult.labor.formula")
            }
            value={consLabor}
            currency={currency}
            testId="cons-cat-labor"
            tone="orange"
          />
          <ConsCategory
            emoji="🏗️"
            label={t("consResult.equipment")}
            sub={
              consEquipment > 0
                ? (result.equipmentBreakdown || [])
                    .map((e) => e.key)
                    .join(" + ") || t("consResult.equipment.combo")
                : t("consResult.equipment.empty")
            }
            value={consEquipment}
            currency={currency}
            testId="cons-cat-equipment"
            tone="orange"
            muted={consEquipment === 0}
          />
          <ConsCategory
            emoji="🚚"
            label={t("consResult.logistics")}
            sub={
              consLog > 0
                ? result.consLogisticsDetails || t("consResult.logistics.combo")
                : t("consResult.logistics.empty")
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
            label={t("results.weight")}
            value={formatNumber(weightKg, 3)}
            unit="kg"
            testId="result-weight"
          />
          <Metric
            icon={Coins}
            label={t("results.materialCost")}
            value={formatNumber(materialCost, 2)}
            unit={currency}
            testId="result-material-cost"
          />
          <Metric
            icon={Timer}
            label={t("results.machiningTime")}
            value={formatNumber(machiningTimeMin, 2)}
            unit="dk"
            testId="result-machining-time"
          />
          <Metric
            icon={Activity}
            label={t("results.volume")}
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
              {advancedMode ? t("row.headline.adv") : t("row.headline")}
            </span>
          </div>
          <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-sky-300">
            {advancedMode ? t("row.headline.badge.adv") : t("row.headline.badge")}
          </span>
        </div>

        <div className="space-y-2 font-mono text-sm">
          {machine && (
            <Row
              label={`${t("row.machine")} · ${machine.name}`}
              value={`${formatNumber(Number(machine.hourlyRate) || 0, 0)} ₺/sa`}
              icon={Factory}
              muted
              testId="result-machine-row"
            />
          )}
          <Row
            label={t("row.rawMaterial")}
            value={formatCurrency(result.rawMaterialCost, currency)}
          />
          <Row
            label={`${t("row.scrap")} (%${result.scrapPct})`}
            value={formatCurrency(result.scrapCost, currency)}
            muted
          />
          <Row
            label={`${t("row.labor")}${advancedMode ? ` (${formatNumber(result.minuteRate, 2)} ${currency}/dk)` : ""}`}
            value={formatCurrency(machiningCost, currency)}
            icon={Timer}
          />

          {/* Setup row */}
          {setupCostTotal > 0 && (
            <Row
              label={
                isBatch
                  ? `${t("row.setup")} (${formatCurrency(setupCostTotal, currency)} ÷ ${quantity})`
                  : t("row.setup")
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
                label={t("row.fason")}
                value={formatCurrency(fasonCost, currency)}
                icon={FlaskConical}
                testId="result-fason-cost"
              />
              {FASON_KEYS.filter((k) => fasonBreakdown?.[k]?.active).map((k) => (
                <Row
                  key={k}
                  label={`· ${t(FASON_TYPES[k].labelKey, FASON_TYPES[k].label)}`}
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
                label={t("row.tooling")}
                value={formatCurrency(toolingCost, currency)}
                icon={Wrench}
                testId="result-tooling-cost"
              />
              {TOOL_KEYS.filter((k) => toolingBreakdown[k]?.active).map(
                (k) => (
                  <Row
                    key={k}
                    label={`· ${t(TOOL_TYPES[k].labelKey, TOOL_TYPES[k].label)}`}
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
                label={t("row.postProc")}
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
            label={advancedMode ? t("row.production") : t("row.totalCost")}
            value={formatCurrency(productionCost, currency)}
            strong
            testId="result-total-cost"
          />
          <Row
            label={`${t("row.profit")} (%${profitMarginPct})`}
            value={formatCurrency(profitAmount, currency)}
            accent="orange"
            testId="result-profit-amount"
          />
          {advancedMode && (
            <Row
              label={`${t("row.tax")} (%${taxRatePct})`}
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
                  ? `📈 ${t("results.unitPrice")}`
                  : `📈 ${t("results.finalQuote")}`
                : isBatch
                  ? t("results.unitPrice")
                  : advancedMode
                    ? t("results.salePrice")
                    : t("results.salePrice")}
            </span>
          </div>
          <span className="rounded-full border border-orange-500/30 bg-orange-500/5 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-orange-400">
            {advancedMode ? t("badge.vat") : t("badge.net")}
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
              {t("results.totalOrder")}
              {quantity}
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
          <span className="label-tech">{t("results.netCost")}</span>
          <span
            className="font-mono font-semibold text-slate-300"
            data-testid="net-cost-inline"
          >
            {formatCurrency(productionCost, currency)}
          </span>
        </div>
      </div>

      {/* 📈 Hızlı Kâr Analizi rozeti */}
      <ProfitBadge
        productionCost={productionCost}
        customerPrice={customerPrice}
        totalOrderPrice={totalOrderPrice}
        quantity={quantity}
        currency={currency}
        t={t}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-6">
        <Button
          onClick={onGeneratePDF}
          disabled={!isValid}
          data-testid="generate-pdf-btn"
          className="group relative h-14 w-full overflow-hidden rounded-xl bg-orange-500 font-bold uppercase tracking-[0.18em] text-slate-950 shadow-[0_0_20px_rgba(249,115,22,0.35)] transition-all hover:-translate-y-0.5 hover:bg-orange-400 hover:shadow-[0_0_28px_rgba(249,115,22,0.55)] disabled:cursor-not-allowed disabled:opacity-40 sm:col-span-3"
        >
          <FileDown className="mr-2 h-5 w-5" />
          {t("actions.pdf")}
        </Button>
        <Button
          onClick={onShareWhatsApp}
          disabled={!isValid}
          variant="outline"
          data-testid="share-whatsapp-btn"
          className="h-14 w-full rounded-xl border-emerald-500/40 bg-emerald-500/10 font-bold uppercase tracking-widest text-emerald-400 transition-all hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-emerald-500/20 hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-40 sm:col-span-2"
        >
          <MessageCircle className="mr-2 h-5 w-5" />
          {t("actions.whatsapp")}
        </Button>
        <Button
          onClick={onSaveQuote}
          disabled={!isValid}
          variant="outline"
          data-testid="save-quote-btn"
          title={t("results.save.title")}
          className="h-14 w-full rounded-xl border-sky-500/40 bg-sky-500/10 font-bold uppercase tracking-widest text-sky-400 transition-all hover:-translate-y-0.5 hover:border-sky-400 hover:bg-sky-500/20 hover:text-sky-300 disabled:cursor-not-allowed disabled:opacity-40 sm:col-span-1"
        >
          <Save className="h-5 w-5" />
        </Button>
      </div>
      {onGenerateInternalPDF && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[11.5px]">
          <span className="opacity-70">
            PDF teklif müşteriye gider: maliyet ve kâr görünmez.
          </span>
          <button
            type="button"
            onClick={onGenerateInternalPDF}
            disabled={!isValid}
            className="font-semibold underline underline-offset-2 disabled:opacity-40"
            data-testid="generate-internal-pdf-btn"
          >
            İç maliyet raporu (PDF)
          </button>
        </div>
      )}
    </div>
  );
}

const ProfitBadge = ({
  productionCost,
  customerPrice,
  totalOrderPrice,
  quantity,
  currency,
  t,
}) => {
  if (!productionCost || customerPrice <= productionCost) return null;
  const profit = customerPrice - productionCost;
  const marginPct = (profit / customerPrice) * 100;
  const markupPct = (profit / productionCost) * 100;
  const totalProfit = profit * (Number(quantity) || 1);
  let tone = "emerald";
  let label = t ? t("profit.healthy") : "Sağlıklı Kâr";
  let emoji = "📈";
  if (marginPct < 15) {
    tone = "rose";
    label = t ? t("profit.low") : "Düşük Kâr · Marj İnce";
    emoji = "⚠️";
  } else if (marginPct < 25) {
    tone = "amber";
    label = t ? t("profit.mid") : "Orta Kâr";
    emoji = "📊";
  } else if (marginPct >= 40) {
    tone = "sky";
    label = t ? t("profit.high") : "Yüksek Kâr · Premium";
    emoji = "🚀";
  }
  const toneCls = {
    rose: "from-rose-500/20 via-rose-500/5 ring-rose-500/40 text-rose-100",
    amber: "from-amber-500/20 via-amber-500/5 ring-amber-500/40 text-amber-100",
    emerald: "from-emerald-500/20 via-emerald-500/5 ring-emerald-500/40 text-emerald-100",
    sky: "from-sky-500/20 via-sky-500/5 ring-sky-500/40 text-sky-100",
  }[tone];
  return (
    <div
      className={`rounded-2xl bg-gradient-to-br ${toneCls} p-5 ring-1`}
      data-testid="profit-badge"
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl leading-none">{emoji}</span>
          <span className="font-mono text-[11px] font-bold uppercase tracking-widest">
            {t ? t("profit.title") : "Hızlı Kâr Analizi"}
          </span>
        </div>
        <span
          className="font-mono text-[10px] uppercase tracking-widest opacity-80"
          data-testid="profit-badge-label"
        >
          {label}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <ProfitCell
          label={t ? t("profit.perUnit") : "Net Kâr / Parça"}
          value={`${formatNumber(profit, 2)} ${currency}`}
          testId="profit-per-unit"
        />
        <ProfitCell
          label={t ? t("profit.margin") : "Kâr Marjı"}
          value={`%${formatNumber(marginPct, 1)}`}
          sub={`Markup %${formatNumber(markupPct, 1)}`}
          testId="profit-margin-pct"
          highlight
        />
        <ProfitCell
          label={`${t ? t("profit.total") : "Toplam Kâr × "}${Number(quantity) || 1}`}
          value={`${formatNumber(totalProfit, 2)} ${currency}`}
          testId="profit-total"
        />
      </div>
    </div>
  );
};

const ProfitCell = ({ label, value, sub, testId, highlight = false }) => (
  <div
    className={`rounded-xl bg-slate-950/40 px-2.5 py-2 ${highlight ? "ring-1 ring-white/20" : ""}`}
    data-testid={testId}
  >
    <p className="text-[10.5px] font-medium opacity-70">
      {label}
    </p>
    <p className={`mt-1 font-mono text-[15px] font-bold leading-tight ${testId === "profit-per-unit" ? "text-accent2-500" : ""}`}>{value}</p>
    {sub && <p className="font-mono text-[9px] opacity-60">{sub}</p>}
  </div>
);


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
      ? "text-accent2-500"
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
