import React from "react";
import {
  Layers3,
  Ruler,
  Zap,
  Flame,
  Gauge,
  User,
  Briefcase,
  Factory,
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
import MachineSelector from "./MachineSelector";
import QuantityInput from "./QuantityInput";
import {
  LASER_MATERIALS,
  LASER_MATERIAL_KEYS,
  formatNumber,
} from "../../lib/cnc";

const DimField = ({ id, label, value, onChange, suffix, testId, hint }) => (
  <div className="space-y-2">
    <div className="flex items-center gap-2">
      <Ruler className="h-3.5 w-3.5 text-sky-400" />
      <label htmlFor={id} className="label-tech">
        {label}
      </label>
    </div>
    <div className="relative">
      <Input
        id={id}
        type="number"
        min="0"
        step="0.1"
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

export default function LaserInputs({
  customerName,
  setCustomerName,
  projectName,
  setProjectName,
  laserState,
  setLaserState,
  selectedMachineId,
  setSelectedMachineId,
  quantity,
  setQuantity,
  settings,
  result,
}) {
  const update = (patch) => setLaserState((p) => ({ ...p, ...patch }));
  const mat = LASER_MATERIALS[laserState.materialKey];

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
              placeholder="Örn. Atlas Metal Ltd."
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
              placeholder="Örn. Pano-A4"
              className="h-12 border-slate-800 bg-slate-950/90 font-semibold text-slate-100 placeholder:text-slate-600 focus-visible:border-sky-500 focus-visible:ring-sky-500/30"
              data-testid="project-name-input"
            />
          </div>
        </div>
      </section>

      {/* Material */}
      <section
        className="glass-card rounded-2xl p-6 sm:p-7"
        data-testid="laser-material-card"
      >
        <header className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/10 ring-1 ring-sky-500/30">
              <Layers3 className="h-4 w-4 text-sky-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-50">Sac / Levha</h2>
              <p className="text-xs text-slate-500">
                Hammadde tipi · Yoğunluk ile brüt ağırlık hesaplanır
              </p>
            </div>
          </div>
          <span className="label-tech hidden sm:inline">01 · Malzeme</span>
        </header>

        <Select
          value={laserState.materialKey}
          onValueChange={(v) => update({ materialKey: v })}
        >
          <SelectTrigger
            className="h-14 w-full border-slate-800 bg-slate-950/90 text-base font-semibold text-slate-100 focus:border-sky-500 focus:ring-sky-500/30"
            data-testid="laser-material-select-trigger"
          >
            <SelectValue placeholder="Malzeme seçiniz" />
          </SelectTrigger>
          <SelectContent className="border-slate-800 bg-slate-950/95 backdrop-blur-xl">
            <SelectGroup>
              <SelectLabel className="sticky top-0 z-10 bg-slate-950/95 px-2 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-sky-400/80">
                Lazer Kesim Malzemeleri
              </SelectLabel>
              {LASER_MATERIAL_KEYS.map((k) => {
                const m = LASER_MATERIALS[k];
                return (
                  <SelectItem
                    key={k}
                    value={k}
                    data-testid={`laser-material-option-${k}`}
                    className="py-3 focus:bg-sky-500/10 focus:text-sky-300"
                  >
                    <div className="flex w-full items-center justify-between gap-4">
                      <span className="font-medium">{m.label}</span>
                      <span className="font-mono text-[11px] text-slate-500">
                        ρ {m.density} g/cm³ · {m.currency}/kg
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
            data-testid="laser-usd-hint"
          >
            USD → TL dönüşümü uygulandı: <b>{result.materialCurrencyHint}</b> ={" "}
            <b>{formatNumber(result.pricePerKg, 2)} ₺/kg</b>
          </p>
        )}
      </section>

      {/* Geometry */}
      <section
        className="glass-card rounded-2xl p-6 sm:p-7"
        data-testid="laser-geometry-card"
      >
        <header className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/10 ring-1 ring-sky-500/30">
              <Ruler className="h-4 w-4 text-sky-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-50">
                Geometri & Kesim
              </h2>
              <p className="text-xs text-slate-500">
                Brüt plaka (X×Y×t) + Toplam kesim yolu (L) + Patlatma (P)
              </p>
            </div>
          </div>
          <span className="label-tech hidden sm:inline">02 · Geometri</span>
        </header>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <DimField
            id="laser-X"
            label="Parça Dış X"
            value={laserState.pieceX}
            onChange={(v) => update({ pieceX: v })}
            suffix="mm"
            testId="laser-X-input"
            hint="En küçük çevreleyici dikdörtgen"
          />
          <DimField
            id="laser-Y"
            label="Parça Dış Y"
            value={laserState.pieceY}
            onChange={(v) => update({ pieceY: v })}
            suffix="mm"
            testId="laser-Y-input"
            hint="Fire dahil"
          />
          <DimField
            id="laser-t"
            label="Sac Kalınlığı (t)"
            value={laserState.thicknessMm}
            onChange={(v) => update({ thicknessMm: v })}
            suffix="mm"
            testId="laser-t-input"
          />
          <DimField
            id="laser-L"
            label="Toplam Kesim Yolu (L)"
            value={laserState.cutLengthMm}
            onChange={(v) => update({ cutLengthMm: v })}
            suffix="mm"
            testId="laser-L-input"
            hint="Lazer kafasının gideceği toplam yol"
          />
          <DimField
            id="laser-P"
            label="Patlatma / Delme (P)"
            value={laserState.piercings}
            onChange={(v) => update({ piercings: v })}
            suffix="adet"
            testId="laser-P-input"
            hint="Her delme = lens sarfı"
          />
          <DimField
            id="laser-speed"
            label="Kesim Hızı"
            value={laserState.cuttingSpeedMmPerMin}
            onChange={(v) => update({ cuttingSpeedMmPerMin: v })}
            suffix="mm/dk"
            testId="laser-speed-input"
            hint="Makineye / kalınlığa göre"
          />
        </div>
      </section>

      {/* Machine + Quantity */}
      <section
        className="glass-card rounded-2xl p-6 sm:p-7"
        data-testid="machine-quantity-card"
      >
        <header className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/10 ring-1 ring-orange-500/30">
              <Factory className="h-4 w-4 text-orange-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-50">Tezgah & Adet</h2>
              <p className="text-xs text-slate-500">
                Lazer tezgahı + seri üretim adedi
              </p>
            </div>
          </div>
          <span className="label-tech hidden sm:inline">03 · Üretim</span>
        </header>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <MachineSelector
            machines={settings.laserMachines}
            value={selectedMachineId}
            onChange={setSelectedMachineId}
          />
          <QuantityInput value={quantity} onChange={setQuantity} />
        </div>
        {result && (
          <div
            className="mt-4 grid grid-cols-2 gap-2 rounded-lg border border-orange-500/20 bg-orange-500/5 p-3 font-mono text-[11px] text-orange-200 sm:grid-cols-4"
            data-testid="laser-quick-stats"
          >
            <Stat
              icon={Zap}
              label="Kesim Süresi"
              value={`${formatNumber(result.machiningTimeMin, 2)} dk`}
            />
            <Stat
              icon={Flame}
              label="Patlatma Maliyeti"
              value={`${formatNumber(result.laserPiercingCostTotal, 2)} ₺`}
            />
            <Stat
              icon={Gauge}
              label="Hız"
              value={`${formatNumber(result.laserCuttingSpeed, 0)} mm/dk`}
            />
            <Stat
              icon={Factory}
              label="Saatlik"
              value={`${formatNumber(result.hourlyRate, 0)} ₺/sa`}
            />
          </div>
        )}
      </section>
    </div>
  );
}

const Stat = ({ icon: Icon, label, value }) => (
  <div className="flex flex-col gap-0.5">
    <span className="flex items-center gap-1 text-[9px] uppercase tracking-widest text-orange-300/70">
      <Icon className="h-2.5 w-2.5" />
      {label}
    </span>
    <span className="font-bold text-orange-200">{value}</span>
  </div>
);
