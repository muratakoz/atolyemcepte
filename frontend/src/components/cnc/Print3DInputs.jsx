import React from "react";
import {
  Box,
  Layers3,
  Timer,
  User,
  Briefcase,
  Factory,
  Sparkles,
  Scissors,
  Wind,
  Flame,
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
import { Switch } from "../ui/switch";
import MachineSelector from "./MachineSelector";
import QuantityInput from "./QuantityInput";
import {
  PRINT3D_MATERIALS,
  PRINT3D_MATERIAL_KEYS,
  PRINT3D_POST_OPS,
  PRINT3D_POST_KEYS,
  formatNumber,
} from "../../lib/cnc";

const POST_ICONS = {
  wireCut: Scissors,
  sandblast: Wind,
  stressRelief: Flame,
};

const NumField = ({ id, label, value, onChange, suffix, testId, hint, step = "0.1" }) => (
  <div className="space-y-2">
    <label htmlFor={id} className="label-tech">
      {label}
    </label>
    <div className="relative">
      <Input
        id={id}
        type="number"
        min="0"
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="dim-input w-full rounded-lg px-4"
        data-testid={testId}
      />
      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 font-mono text-xs uppercase tracking-widest text-slate-500">
        {suffix}
      </span>
    </div>
    {hint && <p className="font-mono text-[10px] text-slate-500">{hint}</p>}
  </div>
);

export default function Print3DInputs({
  customerName,
  setCustomerName,
  projectName,
  setProjectName,
  print3dState,
  setPrint3dState,
  selectedMachineId,
  setSelectedMachineId,
  quantity,
  setQuantity,
  postOps,
  setPostOps,
  settings,
  result,
}) {
  const update = (patch) => setPrint3dState((p) => ({ ...p, ...patch }));
  const updateOp = (key, patch) =>
    setPostOps((p) => ({ ...p, [key]: { ...p[key], ...patch } }));
  const mat = PRINT3D_MATERIALS[print3dState.materialKey];

  return (
    <div className="space-y-6">
      {/* Customer */}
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
              <h2 className="text-lg font-bold text-slate-50">
                Müşteri Bilgileri
              </h2>
              <p className="text-xs text-slate-500">
                PDF ve WhatsApp teklifinde görünür (opsiyonel)
              </p>
            </div>
          </div>
          <span className="label-tech hidden sm:inline">00 · Teklif</span>
        </header>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <User className="h-3.5 w-3.5 text-sky-400" />
              <label className="label-tech">Müşteri Adı</label>
            </div>
            <Input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Örn. Beta Prototip Ltd."
              className="h-12 border-slate-800 bg-slate-950/90 font-semibold text-slate-100 placeholder:text-slate-600 focus-visible:border-sky-500 focus-visible:ring-sky-500/30"
              data-testid="customer-name-input"
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Briefcase className="h-3.5 w-3.5 text-sky-400" />
              <label className="label-tech">Proje / Parça</label>
            </div>
            <Input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="Örn. Drone Gövdesi V3"
              className="h-12 border-slate-800 bg-slate-950/90 font-semibold text-slate-100 placeholder:text-slate-600 focus-visible:border-sky-500 focus-visible:ring-sky-500/30"
              data-testid="project-name-input"
            />
          </div>
        </div>
      </section>

      {/* Material + Technology */}
      <section
        className="glass-card rounded-2xl p-6 sm:p-7"
        data-testid="print3d-material-card"
      >
        <header className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/10 ring-1 ring-sky-500/30">
              <Layers3 className="h-4 w-4 text-sky-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-50">
                Baskı Teknolojisi & Malzeme
              </h2>
              <p className="text-xs text-slate-500">
                FDM · SLA · Metal Toz · 5 birim (TL/USD/EUR kg/L/g)
              </p>
            </div>
          </div>
          <span className="label-tech hidden sm:inline">01 · Malzeme</span>
        </header>

        <Select
          value={print3dState.materialKey}
          onValueChange={(v) => update({ materialKey: v })}
        >
          <SelectTrigger
            className="h-14 w-full border-slate-800 bg-slate-950/90 text-base font-semibold text-slate-100 focus:border-sky-500 focus:ring-sky-500/30"
            data-testid="print3d-material-select-trigger"
          >
            <SelectValue placeholder="Malzeme seçiniz" />
          </SelectTrigger>
          <SelectContent className="border-slate-800 bg-slate-950/95 backdrop-blur-xl">
            <SelectGroup>
              <SelectLabel className="sticky top-0 z-10 bg-slate-950/95 px-2 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-sky-400/80">
                3D Baskı Malzemeleri
              </SelectLabel>
              {PRINT3D_MATERIAL_KEYS.map((k) => {
                const m = PRINT3D_MATERIALS[k];
                return (
                  <SelectItem
                    key={k}
                    value={k}
                    data-testid={`print3d-material-option-${k}`}
                    className="py-3 focus:bg-sky-500/10 focus:text-sky-300"
                  >
                    <div className="flex w-full items-center justify-between gap-4">
                      <span className="font-medium">{m.label}</span>
                      <span className="font-mono text-[10px] text-slate-500">
                        {m.technology} · ρ {m.density} · {m.priceUnit}
                      </span>
                    </div>
                  </SelectItem>
                );
              })}
            </SelectGroup>
          </SelectContent>
        </Select>

        {result?.materialCurrencyHint && (
          <p
            className="mt-3 rounded-lg border border-sky-500/20 bg-sky-500/5 px-3 py-2 font-mono text-[11px] text-sky-300/90"
            data-testid="print3d-currency-hint"
          >
            Döviz Çevrimi: <b>{result.materialCurrencyHint}</b>
          </p>
        )}
      </section>

      {/* Volumes + Print Time */}
      <section
        className="glass-card rounded-2xl p-6 sm:p-7"
        data-testid="print3d-geometry-card"
      >
        <header className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/10 ring-1 ring-sky-500/30">
              <Box className="h-4 w-4 text-sky-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-50">
                Hacim & Baskı Süresi
              </h2>
              <p className="text-xs text-slate-500">
                Net hacim + destek hacmi (cm³) + toplam baskı süresi (saat)
              </p>
            </div>
          </div>
          <span className="label-tech hidden sm:inline">02 · Geometri</span>
        </header>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <NumField
            id="p3d-net"
            label="Net Parça Hacmi"
            value={print3dState.netVolumeCm3}
            onChange={(v) => update({ netVolumeCm3: v })}
            suffix="cm³"
            testId="print3d-net-volume-input"
            hint="Slicer çıktısı — net parça"
          />
          <NumField
            id="p3d-sup"
            label="Destek Hacmi"
            value={print3dState.supportVolumeCm3}
            onChange={(v) => update({ supportVolumeCm3: v })}
            suffix="cm³"
            testId="print3d-support-volume-input"
            hint="Fire — destekler/raft"
          />
          <NumField
            id="p3d-hours"
            label="Toplam Baskı Süresi"
            value={print3dState.printTimeHours}
            onChange={(v) => update({ printTimeHours: v })}
            suffix="saat"
            testId="print3d-print-hours-input"
            hint="Slicer tahmini"
          />
        </div>

        {result && (
          <div
            className="mt-4 grid grid-cols-2 gap-2 rounded-lg border border-sky-500/20 bg-sky-500/5 p-3 font-mono text-[11px] text-sky-200 sm:grid-cols-4"
            data-testid="print3d-quick-stats"
          >
            <Stat
              icon={Box}
              label="Toplam Hacim"
              value={`${formatNumber(result.volumeCm3, 2)} cm³`}
            />
            <Stat
              icon={Sparkles}
              label="Toplam Tüketim"
              value={`${formatNumber(result.print3dTotalGrams, 2)} g`}
            />
            <Stat
              icon={Timer}
              label="Baskı Süresi"
              value={`${formatNumber(result.print3dPrintHours, 2)} sa`}
            />
            <Stat
              icon={Factory}
              label="Makine Maliyeti"
              value={`${formatNumber(result.print3dMachineCost, 2)} ₺`}
            />
          </div>
        )}
      </section>

      {/* Machine + Quantity */}
      <section
        className="glass-card rounded-2xl p-6 sm:p-7"
        data-testid="print3d-machine-quantity-card"
      >
        <header className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/10 ring-1 ring-orange-500/30">
              <Factory className="h-4 w-4 text-orange-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-50">
                Yazıcı & Adet
              </h2>
              <p className="text-xs text-slate-500">
                Saatlik elektrik/yıpranma + üretim adedi
              </p>
            </div>
          </div>
          <span className="label-tech hidden sm:inline">03 · Üretim</span>
        </header>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <MachineSelector
            machines={settings.print3dMachines}
            value={selectedMachineId}
            onChange={setSelectedMachineId}
          />
          <QuantityInput value={quantity} onChange={setQuantity} />
        </div>
      </section>

      {/* Post-Processing (adet bazlı sabit fiyat) */}
      <section
        className="glass-card rounded-2xl p-6 sm:p-7"
        data-testid="print3d-postops-card"
      >
        <header className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/10 ring-1 ring-orange-500/30">
              <Sparkles className="h-4 w-4 text-orange-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-50">
                Post-Processing
              </h2>
              <p className="text-xs text-slate-500">
                Adet bazlı sabit fiyat eklentileri
              </p>
            </div>
          </div>
          <span className="label-tech hidden sm:inline">04 · Bitirme</span>
        </header>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {PRINT3D_POST_KEYS.map((k) => {
            const def = PRINT3D_POST_OPS[k];
            const unitPrice =
              settings.print3dPostPrices?.[k] ?? def.defaultPrice;
            const active = !!postOps?.[k]?.active;
            const count = postOps?.[k]?.count ?? "";
            const cost = result?.print3dPostBreakdown?.[k]?.cost || 0;
            const Icon = POST_ICONS[k] || Sparkles;
            return (
              <div
                key={k}
                className={`rounded-xl border p-4 transition-all ${
                  active
                    ? "border-orange-500/40 bg-orange-500/5 shadow-[0_0_16px_rgba(249,115,22,0.12)]"
                    : "border-slate-800 bg-slate-900/40 hover:border-slate-700"
                }`}
                data-testid={`print3d-postop-${k}`}
              >
                <label className="flex cursor-pointer items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg ring-1 ${
                        active
                          ? "bg-orange-500/15 ring-orange-500/40 text-orange-300"
                          : "bg-slate-900/70 ring-slate-800 text-slate-400"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-bold ${
                          active ? "text-orange-200" : "text-slate-200"
                        }`}
                      >
                        {def.label}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] uppercase tracking-widest text-slate-500">
                        {formatNumber(Number(unitPrice), 2)} ₺ / parça
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={active}
                    onCheckedChange={(v) => updateOp(k, { active: v })}
                    className="data-[state=checked]:bg-orange-500"
                    data-testid={`print3d-postop-${k}-toggle`}
                  />
                </label>
                {active && (
                  <div className="mt-3 space-y-2">
                    <label className="label-tech text-[10px]">Adet</label>
                    <Input
                      type="number"
                      min="0"
                      step="1"
                      value={count}
                      onChange={(e) =>
                        updateOp(k, { count: e.target.value })
                      }
                      placeholder="1"
                      className="h-10 border-slate-800 bg-slate-950 text-right font-mono text-base font-bold text-slate-100 focus-visible:border-orange-500 focus-visible:ring-orange-500/30"
                      data-testid={`print3d-postop-${k}-count`}
                    />
                    <div className="flex items-center justify-between rounded-md bg-slate-950/60 px-2.5 py-1.5 font-mono text-[11px]">
                      <span className="uppercase tracking-widest text-slate-500">
                        Maliyet
                      </span>
                      <b className="text-orange-300">
                        + {formatNumber(cost, 2)} ₺
                      </b>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {result?.print3dPostOpsCost > 0 && (
          <div
            className="mt-4 flex items-center justify-between rounded-lg border border-orange-500/20 bg-orange-500/5 px-3 py-2 font-mono text-[11px] text-orange-300"
            data-testid="print3d-postops-total"
          >
            <span className="uppercase tracking-widest">
              Post-Processing Toplamı (parça başı)
            </span>
            <b className="text-orange-200">
              + {formatNumber(result.print3dPostOpsCost, 2)} ₺
            </b>
          </div>
        )}
      </section>
    </div>
  );
}

const Stat = ({ icon: Icon, label, value }) => (
  <div className="flex flex-col gap-0.5">
    <span className="flex items-center gap-1 text-[9px] uppercase tracking-widest text-sky-300/70">
      <Icon className="h-2.5 w-2.5" />
      {label}
    </span>
    <span className="font-bold text-sky-200">{value}</span>
  </div>
);
