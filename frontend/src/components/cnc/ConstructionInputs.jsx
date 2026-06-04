import React from "react";
import {
  HardHat,
  FolderOpen,
  Wrench,
  User,
  Briefcase,
  Boxes,
  Building2,
  Hammer,
  Drill,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Input } from "../ui/input";
import QuantityInput from "./QuantityInput";
import {
  CONSTRUCTION_FOLDERS,
  CONSTRUCTION_SUBMODULES,
  subsByFolder,
} from "../../lib/constructionModules";
import { formatNumber } from "../../lib/cnc";

const FOLDER_ICONS = {
  kaba: Building2,
  ince: Hammer,
  mep: Drill,
};

export default function ConstructionInputs({
  customerName,
  setCustomerName,
  projectName,
  setProjectName,
  constructionState,
  setConstructionState,
  quantity,
  setQuantity,
  result,
}) {
  const { folderId, subId, values } = constructionState;
  const folder =
    CONSTRUCTION_FOLDERS.find((f) => f.id === folderId) ||
    CONSTRUCTION_FOLDERS[0];
  const subList = subsByFolder(folder.id);
  const sub =
    CONSTRUCTION_SUBMODULES[subId] ||
    CONSTRUCTION_SUBMODULES[subList[0]];

  // when changing folder, jump to its first submodule + reset values
  const setFolder = (fid) => {
    const firstSub = subsByFolder(fid)[0];
    const def = buildDefaults(firstSub);
    setConstructionState({ folderId: fid, subId: firstSub, values: def });
  };
  const setSub = (sid) => {
    const def = buildDefaults(sid);
    setConstructionState((p) => ({ ...p, subId: sid, values: def }));
  };
  const setValue = (key, value) =>
    setConstructionState((p) => ({
      ...p,
      values: { ...p.values, [key]: value },
    }));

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
            <label className="label-tech">Müşteri Adı</label>
            <Input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Örn. Şahin Yapı Ltd."
              className="h-12 border-slate-800 bg-slate-950/90 font-semibold text-slate-100 placeholder:text-slate-600 focus-visible:border-sky-500 focus-visible:ring-sky-500/30"
              data-testid="customer-name-input"
            />
          </div>
          <div className="space-y-2">
            <label className="label-tech">Proje / Şantiye</label>
            <Input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="Örn. Bağcılar Konut · A Blok"
              className="h-12 border-slate-800 bg-slate-950/90 font-semibold text-slate-100 placeholder:text-slate-600 focus-visible:border-sky-500 focus-visible:ring-sky-500/30"
              data-testid="project-name-input"
            />
          </div>
        </div>
      </section>

      {/* Folder selector (3 ana klasör) */}
      <section
        className="glass-card rounded-2xl p-6 sm:p-7"
        data-testid="construction-folder-card"
      >
        <header className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/10 ring-1 ring-orange-500/30">
              <FolderOpen className="h-4 w-4 text-orange-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-50">Ana Klasör</h2>
              <p className="text-xs text-slate-500">
                Ustanın uzmanlık alanına göre seçin
              </p>
            </div>
          </div>
          <span className="label-tech hidden sm:inline">01 · Klasör</span>
        </header>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {CONSTRUCTION_FOLDERS.map((f) => {
            const Icon = FOLDER_ICONS[f.id] || Boxes;
            const isActive = f.id === folder.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFolder(f.id)}
                data-testid={`construction-folder-${f.id}`}
                data-active={isActive}
                className={`group flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all ${
                  isActive
                    ? "border-orange-500/40 bg-orange-500/10 shadow-[0_0_16px_rgba(249,115,22,0.18)]"
                    : "border-slate-800 bg-slate-900/40 hover:border-slate-700"
                }`}
              >
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-lg ring-1 ${
                    isActive
                      ? "bg-orange-500/15 ring-orange-500/40 text-orange-300"
                      : "bg-slate-900/70 ring-slate-800 text-slate-400"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p
                    className={`text-sm font-bold ${isActive ? "text-orange-200" : "text-slate-200"}`}
                  >
                    {f.label}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
                    {f.sub}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Submodule selector */}
        <div className="mt-5">
          <label className="label-tech mb-2 block">Alt Modül (Sektörel)</label>
          <Select value={subId} onValueChange={setSub}>
            <SelectTrigger
              className="h-12 w-full border-slate-800 bg-slate-950/90 text-sm font-semibold text-slate-100 focus:border-orange-500 focus:ring-orange-500/30"
              data-testid="construction-sub-select"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="border-slate-800 bg-slate-950/95 backdrop-blur-xl">
              {subList.map((k) => {
                const sm = CONSTRUCTION_SUBMODULES[k];
                return (
                  <SelectItem
                    key={k}
                    value={k}
                    data-testid={`construction-sub-option-${k}`}
                    className="py-2.5 focus:bg-orange-500/10 focus:text-orange-300"
                  >
                    <div className="flex w-full items-center justify-between gap-3">
                      <span className="font-semibold">{sm.label}</span>
                      <span className="font-mono text-[10px] text-slate-500">
                        {sm.sub}
                      </span>
                    </div>
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>
      </section>

      {/* Dynamic input form for active submodule */}
      <section
        className="glass-card rounded-2xl p-6 sm:p-7"
        data-testid={`construction-form-${subId}`}
      >
        <header className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/10 ring-1 ring-sky-500/30">
              <Wrench className="h-4 w-4 text-sky-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-50">{sub.label}</h2>
              <p className="text-xs text-slate-500">{sub.sub}</p>
            </div>
          </div>
          <span className="label-tech hidden sm:inline">02 · Girdiler</span>
        </header>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {sub.inputs.map((f) => {
            if (f.type === "select") {
              return (
                <div className="space-y-2" key={f.key}>
                  <label className="label-tech">{f.label}</label>
                  <Select
                    value={values[f.key] ?? f.default}
                    onValueChange={(v) => setValue(f.key, v)}
                  >
                    <SelectTrigger
                      className="h-12 border-slate-800 bg-slate-950/90 text-sm font-semibold text-slate-100 focus:border-sky-500 focus:ring-sky-500/30"
                      data-testid={`construction-input-${f.key}`}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="border-slate-800 bg-slate-950/95">
                      {f.options.map((o) => (
                        <SelectItem
                          key={o.value}
                          value={o.value}
                          data-testid={`construction-${f.key}-option-${o.value}`}
                          className="focus:bg-sky-500/10 focus:text-sky-300"
                        >
                          {o.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              );
            }
            return (
              <div className="space-y-2" key={f.key}>
                <label className="label-tech">{f.label}</label>
                <div className="relative">
                  <Input
                    type="number"
                    min="0"
                    step={f.step || "0.1"}
                    value={values[f.key] ?? f.default ?? ""}
                    onChange={(e) => setValue(f.key, e.target.value)}
                    className="dim-input w-full rounded-lg px-4"
                    data-testid={`construction-input-${f.key}`}
                  />
                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 font-mono text-xs uppercase tracking-widest text-slate-500">
                    {f.suffix}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Material breakdown preview */}
      {result?.constructionMaterials?.length > 0 && (
        <section
          className="glass-card rounded-2xl p-6 sm:p-7"
          data-testid="construction-materials-card"
        >
          <header className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/10 ring-1 ring-orange-500/30">
                <Boxes className="h-4 w-4 text-orange-400" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-50">
                  Ham Malzeme Listesi
                </h2>
                <p className="text-xs text-slate-500">
                  Formüllerden çıkan miktarlar × ayarlardaki birim fiyat
                </p>
              </div>
            </div>
            <span className="label-tech hidden sm:inline">03 · Liste</span>
          </header>
          <div className="divide-y divide-slate-800/60 rounded-lg border border-slate-800 bg-slate-950/40">
            {result.constructionMaterials.map((m) => (
              <div
                key={m.key}
                className="grid grid-cols-12 items-center gap-2 px-3 py-2.5 text-[12px] sm:text-[13px]"
                data-testid={`construction-mat-${m.key}`}
              >
                <span className="col-span-6 truncate text-slate-200">
                  {m.label}
                </span>
                <span className="col-span-2 text-right font-mono text-slate-300">
                  {formatNumber(m.qty, 2)} {m.unit}
                </span>
                <span className="col-span-2 text-right font-mono text-slate-500">
                  × {formatNumber(m.unitPrice, 2)}
                </span>
                <span className="col-span-2 text-right font-mono font-bold text-orange-300">
                  {formatNumber(m.cost, 2)} ₺
                </span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between rounded-lg border border-orange-500/20 bg-orange-500/5 px-3 py-2 font-mono text-[11px]">
            <span className="uppercase tracking-widest text-orange-300/80">
              {result.constructionLaborDetails}
            </span>
            <b className="text-orange-200">
              + {formatNumber(result.machiningCost, 2)} ₺
            </b>
          </div>
        </section>
      )}

      {/* Quantity */}
      <section
        className="glass-card rounded-2xl p-6 sm:p-7"
        data-testid="construction-quantity-card"
      >
        <header className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/10 ring-1 ring-orange-500/30">
              <HardHat className="h-4 w-4 text-orange-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-50">İş Adedi</h2>
              <p className="text-xs text-slate-500">
                Aynı işin tekrarı (örn. 8 daire × banyo)
              </p>
            </div>
          </div>
          <span className="label-tech hidden sm:inline">04 · Tekrar</span>
        </header>
        <div className="grid grid-cols-1 sm:grid-cols-2">
          <QuantityInput value={quantity} onChange={setQuantity} />
        </div>
      </section>
    </div>
  );
}

// helper — initial values for a submodule (from inputs' defaults)
export function buildDefaults(subId) {
  const sub = CONSTRUCTION_SUBMODULES[subId];
  if (!sub) return {};
  const o = {};
  sub.inputs.forEach((f) => {
    o[f.key] = String(f.default ?? (f.type === "select" ? "" : 0));
  });
  return o;
}
