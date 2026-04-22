import React from "react";
import { Wrench, Package, Sparkles, Truck } from "lucide-react";
import { Switch } from "../ui/switch";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { TOOL_TYPES, TOOL_KEYS, formatNumber } from "../../lib/cnc";

// Advanced-mode-only input cluster:
//  - Tool library picker (roughing / finishing / drillTap / customForm)
//  - Post-processing (coating + logistics)
export default function AdvancedInputs({
  settings,
  selectedTools,
  setSelectedTools,
  coatingCost,
  setCoatingCost,
  logisticsCost,
  setLogisticsCost,
  machiningTimeMin = 0,
}) {
  const toggleTool = (k) => {
    setSelectedTools((prev) => ({ ...prev, [k]: !prev[k] }));
  };
  const wearModel =
    settings.toolWearModel === "perTime" ? "perTime" : "perPart";

  return (
    <div className="space-y-6">
      {/* Tooling */}
      <section
        className="glass-card rounded-2xl p-6 sm:p-7"
        data-testid="tooling-card"
      >
        <header className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/10 ring-1 ring-orange-500/30">
              <Wrench className="h-4 w-4 text-orange-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-50">Takım & Uç</h2>
              <p className="text-xs text-slate-500">
                Bu iş için kullanılan takımları seçin —{" "}
                <span
                  className={
                    wearModel === "perTime"
                      ? "text-orange-300"
                      : "text-sky-300"
                  }
                  data-testid="wear-model-badge"
                >
                  {wearModel === "perTime"
                    ? "süre bazlı aşınma"
                    : "parça bazlı aşınma"}
                </span>
              </p>
            </div>
          </div>
          <span className="label-tech hidden sm:inline">04 · Tooling</span>
        </header>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {TOOL_KEYS.map((k) => {
            const t = TOOL_TYPES[k];
            const cfg = settings.toolLibrary?.[k] || {
              unitPrice: t.defaultUnitPrice,
              partsPerLife: t.defaultPartsPerLife,
              lifeMinutes: t.defaultLifeMinutes,
            };
            const unitPrice = Number(cfg.unitPrice) || 0;
            const perPart =
              wearModel === "perTime"
                ? unitPrice *
                  (machiningTimeMin /
                    Math.max(Number(cfg.lifeMinutes) || 1, 1))
                : unitPrice / Math.max(Number(cfg.partsPerLife) || 1, 1);
            const active = !!selectedTools[k];
            return (
              <label
                key={k}
                htmlFor={`tool-toggle-${k}`}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg border p-3 transition-all ${
                  active
                    ? "border-orange-500/50 bg-orange-500/5 shadow-[0_0_12px_rgba(249,115,22,0.08)]"
                    : "border-slate-800 bg-slate-900/60 hover:border-slate-700"
                }`}
                data-testid={`tool-card-${k}`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-sm font-semibold ${active ? "text-orange-300" : "text-slate-200"}`}
                    >
                      {t.label}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate font-mono text-[10px] text-slate-500">
                    {t.description}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-slate-400">
                    <span className="text-slate-500">Parça başı:</span>{" "}
                    <span
                      className={active ? "text-orange-300" : "text-slate-300"}
                      data-testid={`tool-per-part-${k}`}
                    >
                      {formatNumber(perPart, 2)} ₺
                    </span>
                  </p>
                </div>
                <Switch
                  id={`tool-toggle-${k}`}
                  checked={active}
                  onCheckedChange={() => toggleTool(k)}
                  data-testid={`tool-toggle-${k}`}
                  className="data-[state=checked]:bg-orange-500"
                />
              </label>
            );
          })}
        </div>
      </section>

      {/* Post-processing */}
      <section
        className="glass-card rounded-2xl p-6 sm:p-7"
        data-testid="post-processing-card"
      >
        <header className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/10 ring-1 ring-sky-500/30">
              <Package className="h-4 w-4 text-sky-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-50">Ek İşlemler</h2>
              <p className="text-xs text-slate-500">
                Kaplama, boya ve lojistik masrafları (opsiyonel, sabit ₺)
              </p>
            </div>
          </div>
          <span className="label-tech hidden sm:inline">05 · Post</span>
        </header>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <MoneyField
            id="coating-cost"
            label="Kaplama / Boya"
            icon={Sparkles}
            value={coatingCost}
            onChange={setCoatingCost}
            testId="coating-cost-input"
          />
          <MoneyField
            id="logistics-cost"
            label="Lojistik / Paketleme"
            icon={Truck}
            value={logisticsCost}
            onChange={setLogisticsCost}
            testId="logistics-cost-input"
          />
        </div>
      </section>
    </div>
  );
}

const MoneyField = ({ id, label, icon: Icon, value, onChange, testId }) => (
  <div className="space-y-2">
    <div className="flex items-center gap-2">
      <Icon className="h-3.5 w-3.5 text-sky-400" />
      <Label htmlFor={id} className="label-tech">
        {label}
      </Label>
    </div>
    <div className="relative">
      <Input
        id={id}
        type="number"
        min="0"
        step="1"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="0"
        className="h-12 border-slate-800 bg-slate-950/90 pr-10 font-mono text-lg font-semibold text-slate-100 placeholder:text-slate-600 focus-visible:border-sky-500 focus-visible:ring-sky-500/30"
        data-testid={testId}
      />
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-500">
        ₺
      </span>
    </div>
  </div>
);
