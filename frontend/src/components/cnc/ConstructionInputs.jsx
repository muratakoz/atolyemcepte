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
  Users,
  Forklift,
  Truck,
  Trees,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Input } from "../ui/input";
import { Switch } from "../ui/switch";
import QuantityInput from "./QuantityInput";
import {
  CONSTRUCTION_FOLDERS,
  CONSTRUCTION_SUBMODULES,
  subsByFolder,
} from "../../lib/constructionModules";
import { formatNumber } from "../../lib/cnc";
import { useI18n } from "../../lib/i18n";

const FOLDER_KEY_BY_ID = { kaba: "cons.folder.kaba", ince: "cons.folder.ince", mep: "cons.folder.mep" };

const FOLDER_ICONS = {
  kaba: Building2,
  ince: Hammer,
  mep: Drill,
  dis: Trees,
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
  crew,
  setCrew,
  equipment,
  setEquipment,
  logistics,
  setLogistics,
  settings,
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
  const { t, px } = useI18n();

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
                {t("input.customer")}
              </h2>
              <p className="text-xs text-slate-500">
                {t("input.customer.sub")}
              </p>
            </div>
          </div>
          <span className="label-tech hidden sm:inline">00 · {t("tag.quote")}</span>
        </header>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="label-tech">{t("input.customer.name")}</label>
            <Input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder={t("cons.customer.ph", "Şahin Yapı Ltd.")}
              className="h-12 border-slate-800 bg-slate-950/90 font-semibold text-slate-100 placeholder:text-slate-600 focus-visible:border-sky-500 focus-visible:ring-sky-500/30"
              data-testid="customer-name-input"
            />
          </div>
          <div className="space-y-2">
            <label className="label-tech">{t("input.customer.site")}</label>
            <Input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder={t("cons.project.ph", "Bağcılar Konut · A Blok")}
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
              <h2 className="text-lg font-bold text-slate-50">{t("cons.folder")}</h2>
              <p className="text-xs text-slate-500">
                {t("cons.folder.sub")}
              </p>
            </div>
          </div>
          <span className="label-tech hidden sm:inline">01 · {t("tag.folder")}</span>
        </header>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                    {t(FOLDER_KEY_BY_ID[f.id], px(f.label))}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
                    {px(f.sub)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Submodule selector */}
        <div className="mt-5">
          <label className="label-tech mb-2 block">{t("cons.sub")}</label>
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
                      <span className="font-semibold">{px(sm.label)}</span>
                      <span className="font-mono text-[10px] text-slate-500">
                        {px(sm.sub)}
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
              <h2 className="text-lg font-bold text-slate-50">{px(sub.label)}</h2>
              <p className="text-xs text-slate-500">{px(sub.sub)}</p>
            </div>
          </div>
          <span className="label-tech hidden sm:inline">02 · {t("tag.inputs")}</span>
        </header>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {sub.inputs.map((f) => {
            if (f.type === "select") {
              return (
                <div className="space-y-2" key={f.key}>
                  <label className="label-tech">{px(f.label)}</label>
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
                          {px(o.label)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              );
            }
            return (
              <div className="space-y-2" key={f.key}>
                <label className="label-tech">{px(f.label)}</label>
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
                    {px(f.suffix)}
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
                  {t("cons.materials")}
                </h2>
                <p className="text-xs text-slate-500">
                  {t("cons.materials.sub")}
                </p>
              </div>
            </div>
            <span className="label-tech hidden sm:inline">03 · {t("tag.list")}</span>
          </header>
          <div className="divide-y divide-slate-800/60 rounded-lg border border-slate-800 bg-slate-950/40">
            {result.constructionMaterials.map((m) => (
              <div
                key={m.key}
                className="grid grid-cols-12 items-center gap-2 px-3 py-2.5 text-[12px] sm:text-[13px]"
                data-testid={`construction-mat-${m.key}`}
              >
                <span className="col-span-6 truncate text-slate-200">
                  {px(m.label)}
                </span>
                <span className="col-span-2 text-right font-mono text-slate-300">
                  {formatNumber(m.qty, 2)} {px(m.unit)}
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
              {px(result.constructionLaborDetails)}
            </span>
            <b className="text-orange-200">
              + {formatNumber(result.machiningCost, 2)} ₺
            </b>
          </div>
        </section>
      )}

      {/* Ekip İşçilik Motoru */}
      <section
        className={`glass-card rounded-2xl p-6 sm:p-7 ${crew?.active ? "ring-1 ring-orange-500/30" : ""}`}
        data-testid="crew-card"
      >
        <header className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/10 ring-1 ring-orange-500/30">
              <Users className="h-4 w-4 text-orange-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-50">
                {t("cons.crew")}
              </h2>
              <p className="text-xs text-slate-500">
                {t("cons.crew.sub")}
              </p>
            </div>
          </div>
          <Switch
            checked={!!crew?.active}
            onCheckedChange={(v) => setCrew((p) => ({ ...p, active: v }))}
            className="data-[state=checked]:bg-orange-500"
            data-testid="crew-toggle"
          />
        </header>
        {crew?.active && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <CrewField
              label={`${t("cons.crew.usta")} (${settings?.construction?.ustaHourly ?? 250} ₺/sa)`}
              value={crew.ustaCount}
              onChange={(v) => setCrew((p) => ({ ...p, ustaCount: v }))}
              suffix={t("cons.crew.unit.person")}
              testId="crew-usta-count"
              step="1"
            />
            <CrewField
              label={`${t("cons.crew.cirak")} (${settings?.construction?.cirakHourly ?? 120} ₺/sa)`}
              value={crew.cirakCount}
              onChange={(v) => setCrew((p) => ({ ...p, cirakCount: v }))}
              suffix={t("cons.crew.unit.person")}
              testId="crew-cirak-count"
              step="1"
            />
            <CrewField
              label={t("cons.crew.hours")}
              value={crew.hours}
              onChange={(v) => setCrew((p) => ({ ...p, hours: v }))}
              suffix={t("cons.crew.unit.hour")}
              testId="crew-hours"
              step="1"
            />
            <div className="rounded-lg border border-orange-500/30 bg-orange-500/5 px-3 py-2">
              <p className="text-[10px] uppercase tracking-widest text-orange-300/70">
                {t("cons.crew.total")}
              </p>
              <p className="mt-1 font-mono text-base font-bold text-orange-200">
                {(result?.crewCost ?? 0).toLocaleString("tr-TR")} ₺
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Ekipman & Amortisman */}
      <section
        className="glass-card rounded-2xl p-6 sm:p-7"
        data-testid="equipment-card"
      >
        <header className="mb-4 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/10 ring-1 ring-orange-500/30">
            <Forklift className="h-4 w-4 text-orange-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-50">
              {t("cons.equipment")}
            </h2>
            <p className="text-xs text-slate-500">{t("cons.equipment.sub")}</p>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Vinç */}
          <div
            className={`rounded-xl border p-4 ${equipment?.vinc?.active ? "border-orange-500/40 bg-orange-500/5" : "border-slate-800 bg-slate-900/40"}`}
            data-testid="equipment-vinc"
          >
            <label className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-200">
                {t("cons.equipment.vinc")}
              </span>
              <Switch
                checked={!!equipment?.vinc?.active}
                onCheckedChange={(v) =>
                  setEquipment((p) => ({ ...p, vinc: { ...p.vinc, active: v } }))
                }
                className="data-[state=checked]:bg-orange-500"
                data-testid="equipment-vinc-toggle"
              />
            </label>
            {equipment?.vinc?.active && (
              <div className="mt-3 space-y-2">
                <Select
                  value={equipment.vinc.mode || "daily"}
                  onValueChange={(v) =>
                    setEquipment((p) => ({ ...p, vinc: { ...p.vinc, mode: v } }))
                  }
                >
                  <SelectTrigger
                    className="h-9 border-slate-800 bg-slate-950 text-xs"
                    data-testid="equipment-vinc-mode"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-slate-800 bg-slate-950/95">
                    <SelectItem value="daily">
                      {t("cons.equipment.daily")} ({settings?.construction?.vincDailyRate ?? 8500} ₺/{t("cons.equipment.unit.day")})
                    </SelectItem>
                    <SelectItem value="hourly">
                      {t("cons.equipment.hourly")} ({settings?.construction?.vincHourlyRate ?? 1500} ₺/{t("cons.equipment.unit.hour")})
                    </SelectItem>
                  </SelectContent>
                </Select>
                <CrewField
                  label={
                    equipment.vinc.mode === "hourly" ? t("cons.equipment.hours") : t("cons.equipment.days")
                  }
                  value={
                    equipment.vinc.mode === "hourly"
                      ? equipment.vinc.hours
                      : equipment.vinc.days
                  }
                  onChange={(v) =>
                    setEquipment((p) => ({
                      ...p,
                      vinc:
                        p.vinc.mode === "hourly"
                          ? { ...p.vinc, hours: v }
                          : { ...p.vinc, days: v },
                    }))
                  }
                  suffix={equipment.vinc.mode === "hourly" ? t("cons.equipment.unit.hour") : t("cons.equipment.unit.day")}
                  testId="equipment-vinc-amount"
                  step="0.5"
                />
              </div>
            )}
          </div>

          {/* İskele */}
          <div
            className={`rounded-xl border p-4 ${equipment?.iskele?.active ? "border-orange-500/40 bg-orange-500/5" : "border-slate-800 bg-slate-900/40"}`}
            data-testid="equipment-iskele"
          >
            <label className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-200">{t("cons.equipment.iskele")}</span>
              <Switch
                checked={!!equipment?.iskele?.active}
                onCheckedChange={(v) =>
                  setEquipment((p) => ({
                    ...p,
                    iskele: { ...p.iskele, active: v },
                  }))
                }
                className="data-[state=checked]:bg-orange-500"
                data-testid="equipment-iskele-toggle"
              />
            </label>
            {equipment?.iskele?.active && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <CrewField
                  label={`${t("cons.equipment.area")} (${settings?.construction?.iskeleM2PerDay ?? 4.5} ₺/m²·${t("welcome.days", "gün")})`}
                  value={equipment.iskele.m2}
                  onChange={(v) =>
                    setEquipment((p) => ({
                      ...p,
                      iskele: { ...p.iskele, m2: v },
                    }))
                  }
                  suffix="m²"
                  testId="equipment-iskele-m2"
                  step="1"
                />
                <CrewField
                  label={t("cons.equipment.daysShort")}
                  value={equipment.iskele.days}
                  onChange={(v) =>
                    setEquipment((p) => ({
                      ...p,
                      iskele: { ...p.iskele, days: v },
                    }))
                  }
                  suffix={t("cons.equipment.unit.day")}
                  testId="equipment-iskele-days"
                  step="1"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Lojistik & Nakliye */}
      <section
        className={`glass-card rounded-2xl p-6 sm:p-7 ${logistics?.active ? "ring-1 ring-orange-500/30" : ""}`}
        data-testid="logistics-card"
      >
        <header className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/10 ring-1 ring-orange-500/30">
              <Truck className="h-4 w-4 text-orange-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-50">
                {t("cons.logistics")}
              </h2>
              <p className="text-xs text-slate-500">
                {t("cons.logistics.sub")}
              </p>
            </div>
          </div>
          <Switch
            checked={!!logistics?.active}
            onCheckedChange={(v) =>
              setLogistics((p) => ({ ...p, active: v }))
            }
            className="data-[state=checked]:bg-orange-500"
            data-testid="logistics-toggle"
          />
        </header>
        {logistics?.active && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="col-span-2 space-y-2 sm:col-span-2">
              <label className="label-tech">{t("cons.logistics.vehicle")}</label>
              <Select
                value={logistics.vehicle || "small"}
                onValueChange={(v) =>
                  setLogistics((p) => ({ ...p, vehicle: v }))
                }
              >
                <SelectTrigger
                  className="h-10 border-slate-800 bg-slate-950 text-sm"
                  data-testid="logistics-vehicle"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-slate-800 bg-slate-950/95">
                  <SelectItem value="small">
                    {t("cons.logistics.small")} ({settings?.construction?.truckSmall ?? 1500}{" "}
                    {t("cons.persufix.trip")})
                  </SelectItem>
                  <SelectItem value="truck10w">
                    {t("cons.logistics.10w")} (
                    {settings?.construction?.truck10w ?? 4500} {t("cons.persufix.trip")})
                  </SelectItem>
                  <SelectItem value="tir">
                    {t("cons.logistics.tir")} ({settings?.construction?.truckTir ?? 12000} {t("cons.persufix.trip")})
                  </SelectItem>
                  <SelectItem value="custom">{t("cons.logistics.custom")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <CrewField
              label={t("cons.logistics.trips")}
              value={logistics.trips}
              onChange={(v) => setLogistics((p) => ({ ...p, trips: v }))}
              suffix={t("cons.logistics.tripsUnit")}
              testId="logistics-trips"
              step="1"
            />
            {logistics.vehicle === "custom" ? (
              <CrewField
                label={t("cons.logistics.customCost")}
                value={logistics.customCost}
                onChange={(v) =>
                  setLogistics((p) => ({ ...p, customCost: v }))
                }
                suffix="₺"
                testId="logistics-custom-cost"
                step="100"
              />
            ) : (
              <div className="rounded-lg border border-orange-500/30 bg-orange-500/5 px-3 py-2">
                <p className="text-[10px] uppercase tracking-widest text-orange-300/70">
                  {t("cons.logistics.total")}
                </p>
                <p className="mt-1 font-mono text-base font-bold text-orange-200">
                  {(result?.consLogisticsCost ?? 0).toLocaleString("tr-TR")} ₺
                </p>
              </div>
            )}
          </div>
        )}
      </section>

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
              <h2 className="text-lg font-bold text-slate-50">{t("cons.quantity")}</h2>
              <p className="text-xs text-slate-500">
                {t("cons.quantity.sub")}
              </p>
            </div>
          </div>
          <span className="label-tech hidden sm:inline">04 · {t("tag.repeat")}</span>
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

const CrewField = ({ label, value, onChange, suffix, testId, step = "1" }) => (
  <div className="space-y-1">
    <label className="block text-[10px] font-semibold text-slate-400">
      {label}
    </label>
    <div className="relative">
      <Input
        type="number"
        min="0"
        step={step}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 border-slate-800 bg-slate-950 pr-14 text-right font-mono text-sm font-bold text-slate-100 focus-visible:border-orange-500 focus-visible:ring-orange-500/30"
        data-testid={testId}
      />
      <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-500">
        {suffix}
      </span>
    </div>
  </div>
);
