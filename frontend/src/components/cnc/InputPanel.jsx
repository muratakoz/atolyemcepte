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
} from "../../lib/cnc";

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
}) {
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
              <h2 className="text-lg font-bold text-slate-50">Müşteri Bilgileri</h2>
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
              <label htmlFor="customer-name" className="label-tech">
                Müşteri Adı
              </label>
            </div>
            <Input
              id="customer-name"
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
              <label htmlFor="project-name" className="label-tech">
                Proje / Parça
              </label>
            </div>
            <Input
              id="project-name"
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="Örn. Flanş-42"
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
              <h2 className="text-lg font-bold text-slate-50">Boyutlar</h2>
              <p className="text-xs text-slate-500">Parça ölçüleri (mm)</p>
            </div>
          </div>
          <span className="label-tech hidden sm:inline">01 · Geometri</span>
        </header>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <DimField
            id="len"
            label="Uzunluk"
            value={length}
            onChange={setLength}
            icon={Ruler}
            testId="dimension-length-input"
          />
          <DimField
            id="wid"
            label="Genişlik"
            value={width}
            onChange={setWidth}
            icon={Ruler}
            testId="dimension-width-input"
          />
          <DimField
            id="hei"
            label="Yükseklik"
            value={height}
            onChange={setHeight}
            icon={Ruler}
            testId="dimension-height-input"
          />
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
              <h2 className="text-lg font-bold text-slate-50">Malzeme</h2>
              <p className="text-xs text-slate-500">
                İşlenecek ham malzeme tipi
              </p>
            </div>
          </div>
          <span className="label-tech hidden sm:inline">02 · Hammadde</span>
        </header>

        <Select value={materialKey} onValueChange={setMaterialKey}>
          <SelectTrigger
            className="h-14 w-full border-slate-800 bg-slate-950/90 text-base font-semibold text-slate-100 focus:border-sky-500 focus:ring-sky-500/30"
            data-testid="material-select-trigger"
          >
            <SelectValue placeholder="Malzeme seçiniz" />
          </SelectTrigger>
          <SelectContent className="max-h-[420px] border-slate-800 bg-slate-950/95 backdrop-blur-xl">
            {Object.entries(materialsByCategory()).map(([cat, keys]) =>
              keys.length === 0 ? null : (
                <SelectGroup key={cat}>
                  <SelectLabel className="sticky top-0 z-10 bg-slate-950/95 px-2 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-sky-400/80 backdrop-blur-xl">
                    {MATERIAL_CATEGORIES[cat]}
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
                          <span className="font-medium">{m.label}</span>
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
              <h2 className="text-lg font-bold text-slate-50">Karmaşıklık</h2>
              <p className="text-xs text-slate-500">
                İşleme zorluğu ve hassasiyet
              </p>
            </div>
          </div>
          <span className="label-tech hidden sm:inline">03 · Zorluk</span>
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
                <span>{c.label}</span>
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
