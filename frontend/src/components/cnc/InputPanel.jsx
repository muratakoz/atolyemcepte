import React from "react";
import {
  Ruler,
  Layers3,
  Gauge,
  Circle,
  Hexagon,
  Cog,
  User,
  Briefcase,
  Box,
  Cylinder,
  CircleDot,
  Scissors,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Input } from "../ui/input";
import {
  MATERIALS,
  MATERIAL_CATEGORIES,
  materialsByCategory,
  COMPLEXITY,
  PART_SHAPES,
  formatNumber,
} from "../../lib/cnc";
import { Switch } from "../ui/switch";
import { useI18n } from "../../lib/i18n";

const DimField = ({ id, label, value, onChange, icon: Icon, testId }) => (
  <div className="space-y-2">
    <div className="flex items-center gap-2">
      <Icon className="h-3.5 w-3.5 text-sky-400" />
      <label htmlFor={id} className="label-tech">
        {label}
      </label>
    </div>
    <div className="relative">
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min="0"
        step="0.1"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="dim-input w-full rounded-lg px-4"
        data-testid={testId}
      />
      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 font-mono text-xs uppercase tracking-widest text-slate-500">
        mm
      </span>
    </div>
  </div>
);

const shapeIcon = { block: Box, round: Cylinder, tube: CircleDot };

const complexityIcon = {
  simple: Circle,
  moderate: Hexagon,
  complex: Cog,
};

export default function InputPanel({
  length,
  width,
  height,
  setLength,
  setWidth,
  setHeight,
  materialKey,
  setMaterialKey,
  complexityKey,
  setComplexityKey,
  customerName,
  setCustomerName,
  projectName,
  setProjectName,
  extra,
  setExtra,
  result,
}) {
  const { t } = useI18n();
  const shape = extra?.shape || "block";
  const setEx = (patch) => setExtra && setExtra((p) => ({ ...p, ...patch }));
  const allowance = String(extra?.allowanceMm ?? "0");
  return (
    <div className="space-y-6">
      {/* Customer / Project */}
      <section
        className="glass-card rounded-2xl p-6 sm:p-7"
        data-testid="customer-card"
      >
        <header className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/10 ring-1 ring-sky-500/30">
              <User className="h-4 w-4 text-sky-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-50">{t("input.customer")}</h2>
              <p className="text-xs text-slate-500">
                {t("input.customer.sub")}
              </p>
            </div>
          </div>
          <span className="label-tech hidden sm:inline">00 · {t("tag.quote")}</span>
        </header>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <User className="h-3.5 w-3.5 text-sky-400" />
              <label htmlFor="customer-name" className="label-tech">
                {t("input.customer.name")}
              </label>
            </div>
            <Input
              id="customer-name"
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder={t("ph.customer", "Örn. Atlas Metal Ltd.")}
              className="h-12 border-slate-800 bg-slate-950/90 font-semibold text-slate-100 placeholder:text-slate-600 focus-visible:border-sky-500 focus-visible:ring-sky-500/30"
              data-testid="customer-name-input"
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Briefcase className="h-3.5 w-3.5 text-sky-400" />
              <label htmlFor="project-name" className="label-tech">
                {t("input.customer.project")}
              </label>
            </div>
            <Input
              id="project-name"
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder={t("ph.part", "Örn. Flanş-42")}
              className="h-12 border-slate-800 bg-slate-950/90 font-semibold text-slate-100 placeholder:text-slate-600 focus-visible:border-sky-500 focus-visible:ring-sky-500/30"
              data-testid="project-name-input"
            />
          </div>
        </div>
      </section>

      {/* Dimensions */}
      <section
        className="glass-card rounded-2xl p-6 sm:p-7"
        data-testid="dimensions-card"
      >
        <header className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/10 ring-1 ring-sky-500/30">
              <Ruler className="h-4 w-4 text-sky-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-50">{t("input.dim")}</h2>
              <p className="text-xs text-slate-500">{t("input.dim.sub")}</p>
            </div>
          </div>
          <span className="label-tech hidden sm:inline">01 · {t("tag.geometry")}</span>
        </header>

        {/* Parça şekli */}
        <div className="segmented mb-5 grid-cols-3" data-testid="shape-segmented">
          {Object.values(PART_SHAPES).map((sh) => {
            const Icon = shapeIcon[sh.key];
            return (
              <button
                key={sh.key}
                type="button"
                data-active={shape === sh.key}
                onClick={() => setEx({ shape: sh.key })}
                data-testid={`shape-${sh.key}-btn`}
              >
                <Icon className="h-4 w-4" />
                <span>{t(sh.labelKey, sh.label)}</span>
              </button>
            );
          })}
        </div>

        {shape === "block" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <DimField id="len" label={t("input.dim.length")} value={length} onChange={setLength} icon={Ruler} testId="dimension-length-input" />
            <DimField id="wid" label={t("input.dim.width")} value={width} onChange={setWidth} icon={Ruler} testId="dimension-width-input" />
            <DimField id="hei" label={t("input.dim.height")} value={height} onChange={setHeight} icon={Ruler} testId="dimension-height-input" />
          </div>
        ) : (
          <div className={`grid grid-cols-1 gap-4 ${shape === "tube" ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
            <DimField id="dia" label={t("shape.outerDia", "Dış çap (Ø)")} value={extra?.diameter ?? ""} onChange={(v) => setEx({ diameter: v })} icon={CircleDot} testId="dimension-diameter-input" />
            {shape === "tube" && (
              <DimField id="idia" label={t("shape.innerDia", "İç çap (Ø)")} value={extra?.innerDiameter ?? ""} onChange={(v) => setEx({ innerDiameter: v })} icon={CircleDot} testId="dimension-inner-diameter-input" />
            )}
            <DimField id="len" label={t("shape.length", "Boy")} value={length} onChange={setLength} icon={Ruler} testId="dimension-length-input" />
          </div>
        )}

        {/* Talaş payı */}
        <div className="mt-5 rounded-xl border border-slate-800 bg-slate-900/50 p-4" data-testid="allowance-box">
          <div className="mb-3 flex items-center gap-2">
            <Scissors className="h-3.5 w-3.5 text-sky-400" />
            <span className="label-tech">{t("allow.title", "Talaş payı (her yüzeyden)")}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {["0", "1", "2", "3", "5"].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setEx({ allowanceMm: v })}
                className={`h-9 min-w-[52px] rounded-lg border px-3 font-mono text-sm font-semibold transition-colors ${
                  Number(allowance) === Number(v)
                    ? "border-sky-500 bg-sky-500/15 text-sky-300"
                    : "border-slate-800 bg-slate-950/70 text-slate-300"
                }`}
                data-testid={`allowance-${v}`}
              >
                {v} mm
              </button>
            ))}
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="0.5"
              value={allowance}
              onChange={(e) => setEx({ allowanceMm: e.target.value })}
              className="num-sm w-20"
              aria-label={t("allow.title", "Talaş payı (her yüzeyden)")}
              data-testid="allowance-input"
            />
          </div>
          {result && (
            <p className="mt-3 text-xs leading-relaxed text-slate-400" data-testid="stock-summary">
              {t("allow.stock", "Ham malzeme")}: <b className="text-slate-200">{result.stockLabel}</b>
              {" · "}
              {formatNumber(result.weightKg, 3)} kg
              {Number(allowance) > 0 && (
                <>
                  {" · "}
                  {t("allow.net", "Net parça")} {formatNumber(result.partWeightKg, 3)} kg
                </>
              )}
            </p>
          )}
          {result?.isTurn && !result.barInfo?.partsPerBar && (result.chuckMm > 0 || result.cutoffMm > 0) && (
            <p className="mt-1 text-[11px] text-slate-400" data-testid="turn-stock-note">
              {t("allow.turnNote", "Ham boya ayna tutma payı ve kesme kalemi genişliği eklendi")}: +{formatNumber(result.chuckMm, 0)} + {formatNumber(result.cutoffMm, 0)} mm
            </p>
          )}

          {/* Piyasa çapına yuvarlama (yuvarlak mil) */}
          {shape === "round" && result && (
            <label className="mt-3 flex cursor-pointer items-center gap-3 rounded-lg border border-slate-800 bg-slate-950/40 px-3 py-2.5" data-testid="std-bar-row">
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-semibold text-slate-100">{t("bar.std", "Piyasa çapına yuvarla")}</span>
                <span className="block text-[11px] text-slate-500">
                  {extra?.roundToStandard !== false && result.stockD !== result.calcStockD
                    ? `${t("bar.calc", "Hesaplanan")} Ø${formatNumber(result.calcStockD, 1)} → ${t("bar.market", "piyasada")} Ø${formatNumber(result.stockD, 0)}`
                    : t("bar.std.hint", "Satın alınabilen en yakın üst çubuk çapı kullanılır")}
                </span>
              </span>
              <Switch
                checked={extra?.roundToStandard !== false}
                onCheckedChange={(v) => setEx({ roundToStandard: v })}
                className="data-[state=checked]:bg-sky-500"
                data-testid="std-bar-toggle"
              />
            </label>
          )}

          {/* Tornada ham malzeme şekli: kütük / çubuktan */}
          {result?.isTurn && shape === "round" && (
            <div className="mt-3" data-testid="bar-feed-box">
              <div className="segmented grid-cols-2">
                <button type="button" data-active={!extra?.barFeed} onClick={() => setEx({ barFeed: false })} data-testid="stock-billet">
                  {t("bar.billet", "Kesilmiş kütük")}
                </button>
                <button type="button" data-active={!!extra?.barFeed} onClick={() => setEx({ barFeed: true })} data-testid="stock-bar">
                  {t("bar.feed", "Çubuktan seri")}
                </button>
              </div>
              {extra?.barFeed && (
                <div className="mt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[12px] text-slate-400">{t("bar.length", "Çubuk boyu")}</span>
                    {["3000", "6000"].map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setEx({ barLengthMm: v })}
                        className={`h-8 rounded-lg border px-3 font-mono text-[13px] font-semibold ${
                          String(extra?.barLengthMm || "3000") === v
                            ? "border-sky-500 bg-sky-500/15 text-sky-400"
                            : "border-slate-800 bg-slate-950/70 text-slate-300"
                        }`}
                        data-testid={`bar-len-${v}`}
                      >
                        {Number(v) / 1000} m
                      </button>
                    ))}
                    <input
                      type="number"
                      inputMode="numeric"
                      min="100"
                      step="100"
                      value={extra?.barLengthMm ?? "3000"}
                      onChange={(e) => setEx({ barLengthMm: e.target.value })}
                      className="num-sm w-24"
                      aria-label={t("bar.length", "Çubuk boyu")}
                      data-testid="bar-len-input"
                    />
                    <span className="text-[11px] text-slate-500">mm</span>
                  </div>
                  {result.barInfo?.tooLong ? (
                    <p className="mt-2 text-[12px] font-semibold text-orange-500" data-testid="bar-too-long">
                      {t("bar.tooLong", "Parça bu çubuk boyuna sığmıyor; kütük olarak hesaplandı.")}
                    </p>
                  ) : result.barInfo?.partsPerBar ? (
                    <p className="mt-2 text-[12px] leading-relaxed text-slate-300" data-testid="bar-info">
                      {t("bar.perBar", "Bir çubuktan")} <b>{result.barInfo.partsPerBar}</b> {t("bar.parts", "parça çıkar")} ·{" "}
                      {result.quantity} {t("bar.forQty", "adet için")} <b>{result.barInfo.barsNeeded}</b> {t("bar.bars", "çubuk")} ·{" "}
                      {t("bar.remnant", "çubuk sonu artığı")} {formatNumber(result.barInfo.remnantMm, 0)} mm
                      <span className="mt-0.5 block text-[11px] text-slate-500">
                        {t("bar.note", "Parça başı: boy + alın payı + kesme kalemi. Ayna payı çubuk başına bir kez düşülür; artık parçalara paylaştırılır.")}
                      </span>
                    </p>
                  ) : null}
                </div>
              )}
            </div>
          )}
          <p className="mt-1 text-[11px] text-slate-500">
            {t("allow.hint", "Malzeme bedeli ham ölçü üzerinden hesaplanır. Genelde 2–3 mm yeterlidir.")}
          </p>
        </div>
      </section>

      {/* Material */}
      <section
        className="glass-card rounded-2xl p-6 sm:p-7"
        data-testid="material-card"
      >
        <header className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/10 ring-1 ring-sky-500/30">
              <Layers3 className="h-4 w-4 text-sky-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-50">{t("input.material")}</h2>
              <p className="text-xs text-slate-500">
                {t("input.material.sub")}
              </p>
            </div>
          </div>
          <span className="label-tech hidden sm:inline">02 · {t("tag.material")}</span>
        </header>

        <Select value={materialKey} onValueChange={setMaterialKey}>
          <SelectTrigger
            className="h-14 w-full border-slate-800 bg-slate-950/90 text-base font-semibold text-slate-100 focus:border-sky-500 focus:ring-sky-500/30"
            data-testid="material-select-trigger"
          >
            <SelectValue placeholder={t("laser.material.select", "Malzeme seçiniz")} />
          </SelectTrigger>
          <SelectContent className="max-h-[420px] border-slate-800 bg-slate-950/95 backdrop-blur-xl">
            {Object.entries(materialsByCategory()).map(([cat, keys]) =>
              keys.length === 0 ? null : (
                <SelectGroup key={cat}>
                  <SelectLabel className="sticky top-0 z-10 bg-slate-950/95 px-2 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-sky-400/80 backdrop-blur-xl">
                    {t(`cat.${cat}`, MATERIAL_CATEGORIES[cat])}
                  </SelectLabel>
                  {keys.map((k) => {
                    const m = MATERIALS[k];
                    return (
                      <SelectItem
                        key={k}
                        value={k}
                        data-testid={`material-option-${k}`}
                        className="py-3 focus:bg-sky-500/10 focus:text-sky-300"
                      >
                        <div className="flex w-full items-center justify-between gap-4">
                          <span className="font-medium">{t(m.labelKey, m.label)}</span>
                          <span className="font-mono text-[11px] text-slate-500">
                            ρ {m.density} · μ {m.machinability}
                          </span>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectGroup>
              ),
            )}
          </SelectContent>
        </Select>
      </section>

      {/* Complexity */}
      <section
        className="glass-card rounded-2xl p-6 sm:p-7"
        data-testid="complexity-card"
      >
        <header className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/10 ring-1 ring-orange-500/30">
              <Gauge className="h-4 w-4 text-orange-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-50">{t("input.complexity")}</h2>
              <p className="text-xs text-slate-500">
                {t("input.complexity.sub")}
              </p>
            </div>
          </div>
          <span className="label-tech hidden sm:inline">03 · {t("input.complexity")}</span>
        </header>

        <div className="segmented grid-cols-3">
          {Object.values(COMPLEXITY).map((c) => {
            const Icon = complexityIcon[c.key];
            return (
              <button
                key={c.key}
                type="button"
                data-active={complexityKey === c.key}
                onClick={() => setComplexityKey(c.key)}
                data-testid={`complexity-${c.key}-btn`}
              >
                <Icon className="h-4 w-4" />
                <span>{t(`input.complexity.${c.key}`, c.label)}</span>
                <span className="ml-1 font-mono text-[10px] opacity-60">
                  ×{c.multiplier}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
