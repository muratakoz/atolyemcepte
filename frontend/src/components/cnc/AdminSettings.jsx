import React, { useState, useEffect } from "react";
import { CONSTRUCTION_DEFAULT_PRICES, CONS_WASTE_DEFAULTS, CONSTRUCTION_SUBMODULES } from "../../lib/constructionModules";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Separator } from "../ui/separator";
import {
  Save,
  RotateCcw,
  Wrench,
  Coins,
  Lock,
  Gauge,
  TrendingUp,
  Timer,
  Receipt,
  Factory,
  Plus,
  Trash2,
  FlaskConical,
  Boxes,
  Target,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import {
  MATERIALS,
  MATERIAL_CATEGORIES,
  materialsByCategory,
  TOOL_TYPES,
  TOOL_KEYS,
  TOOL_WEAR_MODELS,
  DEFAULT_SETTINGS,
  FASON_TYPES,
  FASON_KEYS,
  FASON_MODES,
  CNC_FEATURES,
  CNC_FEATURE_KEYS,
  QC_OPTIONS,
  QC_KEYS,
  TOLERANCES,
  TOLERANCE_KEYS,
  SURFACES,
  SURFACE_KEYS,
  TURN_FEATURES,
  TURN_FEATURE_KEYS,
  LATHE_TYPES,
  LATHE_KEYS,
  REMOVAL_LEVELS,
  REMOVAL_KEYS,
} from "../../lib/cnc";
import { useI18n } from "../../lib/i18n";
import { toast } from "sonner";

export default function AdminSettings({
  open,
  onOpenChange,
  settings,
  onSave,
  isPremium = false,
  onOpenPaywall = () => {},
}) {
  const [local, setLocal] = useState(settings);
  const { t, px } = useI18n();

  // FREE tier anti-cheat model:
  //  - draftMaterial: in-memory pick during THIS editing session (undoable via reset
  //    BEFORE saving). Never persisted.
  //  - committedMaterial: persisted ONLY when the user presses "KAYDET". Once saved it
  //    is permanent and can NOT be reset — so a free user can ever only permanently
  //    customize ONE material. Premium = all unlocked.
  const PERM_MATERIAL_KEY = "atolyemcepte_free_material_perm_v1";
  const [committedMaterial, setCommittedMaterial] = useState(() => {
    try {
      return localStorage.getItem(PERM_MATERIAL_KEY) || "";
    } catch {
      return "";
    }
  });
  const [draftMaterial, setDraftMaterial] = useState("");

  // The key that currently defines the single editable material (committed wins).
  const freeLockKey = committedMaterial || draftMaterial;

  useEffect(() => {
    if (open) setLocal(settings);
  }, [open, settings]);

  const updatePrice = (key, value) => {
    const next = Number(value) || 0;
    // Compare against the COMMITTED settings price, with a tolerance so the
    // browser's auto-rounding (step=0.01, e.g. 180 -> 179.99 on click) does NOT
    // count as a real edit. Only a meaningful change drafts the free slot.
    const baseline = Number(settings?.prices?.[key]) || 0;
    const changed = Math.abs(next - baseline) > 0.05;
    if (!isPremium && !committedMaterial && !draftMaterial && changed) {
      setDraftMaterial(key); // NOT saved yet — undoable until KAYDET.
    }
    setLocal((s) => ({
      ...s,
      prices: { ...s.prices, [key]: Number(value) || 0 },
    }));
  };

  // Only usable BEFORE saving (draft). Once committed, the choice is permanent.
  const resetFreeMaterial = () => {
    setDraftMaterial("");
  };

  const updateTool = (key, field, value) =>
    setLocal((s) => ({
      ...s,
      toolLibrary: {
        ...s.toolLibrary,
        [key]: {
          ...s.toolLibrary[key],
          [field]: Number(value) || 0,
        },
      },
    }));

  const handleSave = () => {
    // Commit the free-tier material choice permanently on Save (no undo after this).
    if (!isPremium && !committedMaterial && draftMaterial) {
      try {
        localStorage.setItem(PERM_MATERIAL_KEY, draftMaterial);
      } catch {
        /* ignore */
      }
      setCommittedMaterial(draftMaterial);
      setDraftMaterial("");
    }
    onSave(local);
    toast.success(t("admin.toast.saved"), {
      description: t("admin.toast.savedDesc"),
    });
    onOpenChange(false);
  };

  const handleReset = () => {
    setLocal({ ...DEFAULT_SETTINGS });
    toast.info(t("admin.toast.reset"), {
      description: t("admin.toast.resetDesc"),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-3xl border-slate-800 bg-slate-950/95 backdrop-blur-xl"
        data-testid="admin-settings-dialog"
      >
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500/10 ring-1 ring-orange-500/30">
              <Wrench className="h-5 w-5 text-orange-400" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-slate-50">
                {t("admin.title")}
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                {t("admin.subtitle")}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="max-h-[68vh] space-y-6 overflow-y-auto px-1 py-3">
          {/* Material prices */}
          <section>
            <div className="mb-3 flex items-center gap-2">
              <Coins className="h-4 w-4 text-sky-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                {t("admin.section.material")}
              </h3>
              {!isPremium && !committedMaterial && draftMaterial && (
                <button
                  type="button"
                  onClick={resetFreeMaterial}
                  data-testid="reset-free-material"
                  className="ml-auto rounded-md border border-slate-700 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-slate-400 transition-colors hover:border-orange-500/50 hover:text-orange-300"
                  title={t("admin.material.reset", "Serbest malzemeyi sıfırla")}
                >
                  {t("admin.material.reset", "Sıfırla")}
                </button>
              )}
              <span className={`${!isPremium && !committedMaterial && draftMaterial ? "" : "ml-auto"} label-tech text-[0.6rem]`}>₺ / kg</span>
            </div>
            <div className="space-y-4">
              {Object.entries(materialsByCategory()).map(([cat, keys]) =>
                keys.length === 0 ? null : (
                  <div key={cat}>
                    <div className="mb-2 flex items-center gap-2">
                      <span className="h-px flex-1 bg-slate-800" />
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-sky-400/80">
                        {t(`cat.${cat}`, MATERIAL_CATEGORIES[cat])}
                      </span>
                      <span className="h-px flex-1 bg-slate-800" />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {keys.map((k) => {
                        const m = MATERIALS[k];
                        const locked =
                          !isPremium && freeLockKey && k !== freeLockKey;
                        return (
                          <div
                            key={k}
                            onClick={locked ? onOpenPaywall : undefined}
                            className={`flex items-center gap-3 rounded-lg border p-3 ${
                              locked
                                ? "cursor-pointer border-slate-800/60 bg-slate-900/30 opacity-60"
                                : "border-slate-800 bg-slate-900/60"
                            }`}
                          >
                            <div className="flex-1 min-w-0">
                              <Label
                                htmlFor={`price-${k}`}
                                className="text-xs font-semibold text-slate-200"
                              >
                                {t(m.labelKey, m.label)}
                              </Label>
                              <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                                ρ {m.density} · μ {m.machinability}
                              </p>
                            </div>
                            <div className="relative w-28 shrink-0">
                              <Input
                                id={`price-${k}`}
                                type="number"
                                min="0"
                                step="0.01"
                                disabled={locked}
                                value={local.prices[k]}
                                onChange={(e) => updatePrice(k, e.target.value)}
                                className="h-10 border-slate-800 bg-slate-950 pr-10 text-right font-mono font-semibold text-slate-100 focus-visible:ring-sky-500/40 disabled:cursor-pointer"
                                data-testid={`price-input-${k}`}
                              />
                              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-500">
                                {locked ? (
                                  <Lock className="h-3 w-3 text-orange-400" />
                                ) : (
                                  "₺"
                                )}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ),
              )}
            </div>
          </section>

          <Separator className="bg-slate-800" />

          {/* Machine */}
          <section>
            <div className="mb-3 flex items-center gap-2">
              <Gauge className="h-4 w-4 text-orange-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                {t("admin.section.machine")}
              </h3>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <NumberField
                id="hourly-rate"
                label={t("admin.hourly")}
                hint={t("admin.hourly.hint")}
                suffix="₺/sa"
                value={local.machineHourlyRate}
                onChange={(v) =>
                  setLocal((s) => ({ ...s, machineHourlyRate: v }))
                }
                testId="hourly-rate-input"
              />
              <NumberField
                id="minute-rate"
                label={t("admin.minute")}
                hint={t("admin.minute.hint")}
                suffix={px("₺/dk")}
                value={local.machineMinuteRate}
                onChange={(v) =>
                  setLocal((s) => ({ ...s, machineMinuteRate: v }))
                }
                icon={Timer}
                testId="minute-rate-input"
              />
              <NumberField
                id="base-speed"
                label={t("admin.baseSpeed")}
                hint={t("admin.baseSpeed.hint")}
                suffix="×"
                step="0.1"
                min="0.1"
                value={local.baseSpeed}
                onChange={(v) =>
                  setLocal((s) => ({ ...s, baseSpeed: v || 0.1 }))
                }
                testId="base-speed-input"
              />
            </div>
          </section>

          <Separator className="bg-slate-800" />

          {/* Commercial */}
          <section>
            <div className="mb-3 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-orange-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                {t("admin.section.commercial")}
              </h3>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <NumberField
                id="profit-margin"
                label={t("admin.profit")}
                hint={t("admin.profit.hint")}
                suffix="%"
                value={local.profitMarginPct}
                onChange={(v) =>
                  setLocal((s) => ({ ...s, profitMarginPct: v }))
                }
                testId="profit-margin-input"
                accent="orange"
              />
              <NumberField
                id="scrap-pct"
                label={t("admin.scrap")}
                hint={t("admin.scrap.hint")}
                suffix="%"
                value={local.scrapPct}
                onChange={(v) => setLocal((s) => ({ ...s, scrapPct: v }))}
                testId="scrap-pct-input"
              />
              <NumberField
                id="tax-rate"
                label={t("admin.tax")}
                hint={t("admin.tax.hint")}
                suffix="%"
                icon={Receipt}
                value={local.taxRatePct}
                onChange={(v) => setLocal((s) => ({ ...s, taxRatePct: v }))}
                testId="tax-rate-input"
              />
            </div>
          </section>

          <Separator className="bg-slate-800" />

          {/* Machine Park */}
          <section data-testid="machine-park-section">
            <div className="mb-3 flex items-center gap-2">
              <Factory className="h-4 w-4 text-orange-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                {t("admin.section.machinePark")}
              </h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setLocal((s) => ({
                    ...s,
                    machines: [
                      ...(s.machines || []),
                      {
                        id: `m_${Date.now().toString(36)}`,
                        name: "Yeni Tezgah",
                        hourlyRate: 600,
                      },
                    ],
                  }))
                }
                className="ml-auto h-8 border-slate-800 bg-slate-900 text-xs text-orange-300 hover:border-orange-500/40 hover:bg-orange-500/10"
                data-testid="add-machine-btn"
              >
                <Plus className="mr-1 h-3.5 w-3.5" />
                {t("admin.addMachine")}
              </Button>
            </div>
            <div className="space-y-2">
              {(local.machines || []).map((m, idx) => (
                <div
                  key={m.id}
                  className="grid grid-cols-12 items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/60 p-2.5"
                  data-testid={`machine-row-${m.id}`}
                >
                  <Input
                    value={m.name}
                    onChange={(e) =>
                      setLocal((s) => {
                        const next = [...(s.machines || [])];
                        next[idx] = { ...next[idx], name: e.target.value };
                        return { ...s, machines: next };
                      })
                    }
                    className="col-span-7 h-9 border-slate-800 bg-slate-950 text-sm font-semibold text-slate-100 focus-visible:ring-orange-500/40"
                    data-testid={`machine-name-${m.id}`}
                  />
                  <div className="relative col-span-4">
                    <Input
                      type="number"
                      min="0"
                      step="1"
                      value={m.hourlyRate}
                      onChange={(e) =>
                        setLocal((s) => {
                          const next = [...(s.machines || [])];
                          next[idx] = {
                            ...next[idx],
                            hourlyRate: Number(e.target.value) || 0,
                          };
                          return { ...s, machines: next };
                        })
                      }
                      className="h-9 border-slate-800 bg-slate-950 pr-12 text-right font-mono text-sm font-semibold text-slate-100 focus-visible:ring-orange-500/40"
                      data-testid={`machine-rate-${m.id}`}
                    />
                    <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-500">
                      ₺/sa
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setLocal((s) => ({
                        ...s,
                        machines: (s.machines || []).filter(
                          (x) => x.id !== m.id,
                        ),
                      }))
                    }
                    disabled={(local.machines || []).length <= 1}
                    className="col-span-1 flex h-9 items-center justify-center rounded text-slate-500 transition-all hover:bg-red-500/10 hover:text-red-400 disabled:opacity-30"
                    data-testid={`machine-delete-${m.id}`}
                    title="Sil"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          <Separator className="bg-slate-800" />

          {/* Setup Cost + Fason defaults — PREMIUM */}
          <section data-testid="batch-fason-section" className="relative">
            {!isPremium && (
              <PremiumLock onOpen={onOpenPaywall} label={t("m.sub.premium")} />
            )}
            <div className="mb-3 flex items-center gap-2">
              <Boxes className="h-4 w-4 text-orange-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                {t("admin.section.setupFason")}
              </h3>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <NumberField
                id="setup-cost"
                label={t("admin.setupCost")}
                hint={t("admin.setupCost.hint")}
                suffix="₺"
                icon={Boxes}
                value={local.setupCost}
                onChange={(v) => setLocal((s) => ({ ...s, setupCost: v }))}
                testId="setup-cost-input"
                accent="orange"
              />
              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
                <div className="flex items-center gap-2">
                  <FlaskConical className="h-3.5 w-3.5 text-sky-400" />
                  <Label className="text-xs font-semibold text-slate-200">
                    {t("admin.fasonDefaults")}
                  </Label>
                </div>
                <p className="mt-0.5 mb-3 font-mono text-[10px] text-slate-500">
                  {t("admin.fasonDefaults.hint")}
                </p>
                <div className="space-y-2">
                  {FASON_KEYS.map((k) => {
                    const ft = FASON_TYPES[k];
                    const cfg = local.fasonDefaults?.[k] || {
                      mode: ft.defaultMode,
                      value: ft.defaultValue,
                    };
                    return (
                      <div
                        key={k}
                        className="grid grid-cols-12 items-center gap-2"
                        data-testid={`fason-default-row-${k}`}
                      >
                        <span className="col-span-5 truncate text-[11px] font-semibold text-slate-300">
                          {t(ft.labelKey, ft.label)}
                        </span>
                        <div className="col-span-4">
                          <Select
                            value={cfg.mode}
                            onValueChange={(v) =>
                              setLocal((s) => ({
                                ...s,
                                fasonDefaults: {
                                  ...s.fasonDefaults,
                                  [k]: { ...cfg, mode: v },
                                },
                              }))
                            }
                          >
                            <SelectTrigger
                              className="h-8 border-slate-800 bg-slate-950 text-[10px] font-semibold text-slate-200"
                              data-testid={`fason-default-mode-${k}`}
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="border-slate-800 bg-slate-950/95">
                              {Object.entries(FASON_MODES).map(([m, lbl]) => (
                                <SelectItem
                                  key={m}
                                  value={m}
                                  className="text-[11px]"
                                >
                                  {t(`fason.mode.${m}`, lbl)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <Input
                          type="number"
                          min="0"
                          step="1"
                          value={cfg.value}
                          onChange={(e) =>
                            setLocal((s) => ({
                              ...s,
                              fasonDefaults: {
                                ...s.fasonDefaults,
                                [k]: {
                                  ...cfg,
                                  value: Number(e.target.value) || 0,
                                },
                              },
                            }))
                          }
                          className="col-span-3 h-8 border-slate-800 bg-slate-950 text-right font-mono text-xs font-semibold text-slate-100 focus-visible:ring-sky-500/40"
                          data-testid={`fason-default-value-${k}`}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          <Separator className="bg-slate-800" />

          {/* CNC işlem değerleri — tahmini başlangıç değerleri, kullanıcı kendi atölyesine göre değiştirir */}
          <section data-testid="cnc-ops-settings-section" id="cnc-ops-settings">
            <div className="mb-1 flex items-center gap-2">
              <Target className="h-4 w-4 text-orange-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                {t("admin.section.cncOps", "CNC işlem süreleri ve ücretleri")}
              </h3>
            </div>
            <p className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs leading-relaxed text-slate-200">
              {t(
                "admin.cncOps.note",
                "Bu değerler tahmini başlangıç değerleridir. Kendi atölyenizin süre ve fiyatlarını girin; teklifler bu değerlerle hesaplanır.",
              )}
            </p>

            <MiniGroup title={t("admin.cncOps.features", "İşlem başı süre (alüminyumda)")} suffix={t("unit.min", "dk")}>
              {CNC_FEATURE_KEYS.map((k) => (
                <MiniField
                  key={k}
                  label={t(CNC_FEATURES[k].labelKey, CNC_FEATURES[k].label)}
                  step="0.1"
                  suffix={t("unit.min", "dk")}
                  value={local.featureMinutes?.[k] ?? CNC_FEATURES[k].defaultMin}
                  onChange={(v) =>
                    setLocal((s) => ({ ...s, featureMinutes: { ...(s.featureMinutes || {}), [k]: v } }))
                  }
                  testId={`feat-min-${k}`}
                />
              ))}
            </MiniGroup>

            <MiniGroup title={t("admin.cncOps.setup", "Programlama ve bağlama")}>
              <MiniField
                label={t("admin.cncOps.camRate", "CAM programlama")}
                suffix="₺/sa"
                value={local.camHourlyRate ?? DEFAULT_SETTINGS.camHourlyRate}
                onChange={(v) => setLocal((s) => ({ ...s, camHourlyRate: v }))}
                testId="cam-rate"
              />
              <MiniField
                label={t("admin.cncOps.fixture", "Ek bağlama hazırlığı (tek sefer)")}
                suffix={t("unit.min", "dk")}
                value={local.fixtureMinPerSetup ?? DEFAULT_SETTINGS.fixtureMinPerSetup}
                onChange={(v) => setLocal((s) => ({ ...s, fixtureMinPerSetup: v }))}
                testId="fixture-min"
              />
              <MiniField
                label={t("admin.cncOps.handling", "Ek bağlama (parça başı)")}
                step="0.5"
                suffix={t("unit.min", "dk")}
                value={local.handlingMinPerSetup ?? DEFAULT_SETTINGS.handlingMinPerSetup}
                onChange={(v) => setLocal((s) => ({ ...s, handlingMinPerSetup: v }))}
                testId="handling-min"
              />
            </MiniGroup>

            <MiniGroup title={t("admin.mill.title", "Freze: talaş kaldırma")}>
              {REMOVAL_KEYS.map((k) => (
                <MiniField
                  key={k}
                  label={`${t("rem.title.short", "Talaş miktarı")}: ${t(REMOVAL_LEVELS[k].labelKey, REMOVAL_LEVELS[k].label)}`}
                  suffix="%"
                  value={local.removalPct?.[k] ?? REMOVAL_LEVELS[k].pct}
                  onChange={(v) => setLocal((s) => ({ ...s, removalPct: { ...(s.removalPct || {}), [k]: v } }))}
                  testId={`removal-pct-${k}`}
                />
              ))}
              <MiniField
                label={t("admin.mill.toolD", "Kaba işleme takım çapı")}
                suffix="mm"
                value={local.millToolD ?? DEFAULT_SETTINGS.millToolD}
                onChange={(v) => setLocal((s) => ({ ...s, millToolD: v }))}
                testId="mill-tool-d"
              />
              <MiniField
                label={t("admin.turn.eff", "Gerçek kesme oranı (0–1)")}
                step="0.05"
                value={local.millEfficiency ?? DEFAULT_SETTINGS.millEfficiency}
                onChange={(v) => setLocal((s) => ({ ...s, millEfficiency: v }))}
                testId="mill-eff"
              />
            </MiniGroup>

            <MiniGroup title={t("admin.turn.stock", "Torna: ham malzeme ve kesme")}>
              {[
                ["chuckMm", t("admin.turn.chuck", "Ayna tutma payı"), "mm", "1"],
                ["cutoffMm", t("admin.turn.cutoff", "Kesme kalemi genişliği"), "mm", "0.5"],
                ["turnRoughAp", t("admin.turn.ap", "Kaba paso derinliği"), "mm", "0.1"],
                ["turnRoughF", t("admin.turn.fR", "Kaba ilerleme"), px("mm/dev"), "0.01"],
                ["turnFinishF", t("admin.turn.fF", "Finiş ilerleme"), px("mm/dev"), "0.01"],
                ["turnEfficiency", t("admin.turn.eff", "Gerçek kesme oranı (0–1)"), "", "0.05"],
                ["maxRpm", t("admin.turn.maxRpm", "Tezgâhın en yüksek devri"), px("dev/dk"), "100"],
                ["partOffMin", t("admin.turn.partOff", "Kesme süresi (alüminyumda)"), t("unit.min", "dk"), "0.1"],
              ].map(([k, label, suf, step]) => (
                <MiniField
                  key={k}
                  label={label}
                  step={step}
                  suffix={suf}
                  value={local[k] ?? DEFAULT_SETTINGS[k]}
                  onChange={(v) => setLocal((s) => ({ ...s, [k]: v }))}
                  testId={`turn-${k}`}
                />
              ))}
            </MiniGroup>

            <MiniGroup title={t("admin.turn.features", "Torna: işlem başı süre (alüminyumda)")}>
              {TURN_FEATURE_KEYS.map((k) => (
                <MiniField
                  key={k}
                  label={t(TURN_FEATURES[k].labelKey, TURN_FEATURES[k].label)}
                  step="0.1"
                  suffix={t("unit.min", "dk")}
                  value={local.turnFeatureMinutes?.[k] ?? TURN_FEATURES[k].defaultMin}
                  onChange={(v) =>
                    setLocal((s) => ({ ...s, turnFeatureMinutes: { ...(s.turnFeatureMinutes || {}), [k]: v } }))
                  }
                  testId={`turn-min-${k}`}
                />
              ))}
            </MiniGroup>

            <MiniGroup title={t("admin.turn.rate", "Torna tezgâh tipi: saat ücreti çarpanı")}>
              {LATHE_KEYS.map((k) => (
                <MiniField
                  key={k}
                  label={t(LATHE_TYPES[k].labelKey, LATHE_TYPES[k].label)}
                  step="0.05"
                  min="0.5"
                  suffix="×"
                  value={local.latheRateMult?.[k] ?? LATHE_TYPES[k].rateMult}
                  onChange={(v) =>
                    setLocal((s) => ({ ...s, latheRateMult: { ...(s.latheRateMult || {}), [k]: v } }))
                  }
                  testId={`lathe-mult-${k}`}
                />
              ))}
            </MiniGroup>

            <MiniGroup title={t("admin.cncOps.qc", "Kalite kontrol ücretleri")}>
              {QC_KEYS.map((k) => (
                <MiniField
                  key={k}
                  label={t(QC_OPTIONS[k].labelKey, QC_OPTIONS[k].label)}
                  suffix="₺"
                  value={local.qcCosts?.[k] ?? QC_OPTIONS[k].defaultCost}
                  onChange={(v) => setLocal((s) => ({ ...s, qcCosts: { ...(s.qcCosts || {}), [k]: v } }))}
                  testId={`qc-cost-${k}`}
                />
              ))}
            </MiniGroup>

            <MiniGroup title={t("admin.cncOps.tol", "Tolerans süre çarpanı")}>
              {TOLERANCE_KEYS.map((k) => (
                <MiniField
                  key={k}
                  label={`${t(TOLERANCES[k].labelKey, TOLERANCES[k].label)} (${TOLERANCES[k].note})`}
                  step="0.05"
                  min="1"
                  suffix="×"
                  value={local.toleranceMult?.[k] ?? TOLERANCES[k].multiplier}
                  onChange={(v) => setLocal((s) => ({ ...s, toleranceMult: { ...(s.toleranceMult || {}), [k]: v } }))}
                  testId={`tol-mult-${k}`}
                />
              ))}
            </MiniGroup>

            <MiniGroup title={t("admin.cncOps.surf", "Yüzey kalitesi süre çarpanı")}>
              {SURFACE_KEYS.map((k) => (
                <MiniField
                  key={k}
                  label={`${SURFACES[k].label} · ${t(SURFACES[k].noteKey, SURFACES[k].note)}`}
                  step="0.05"
                  min="1"
                  suffix="×"
                  value={local.surfaceMult?.[k] ?? SURFACES[k].multiplier}
                  onChange={(v) => setLocal((s) => ({ ...s, surfaceMult: { ...(s.surfaceMult || {}), [k]: v } }))}
                  testId={`surf-mult-${k}`}
                />
              ))}
            </MiniGroup>
          </section>

          <Separator className="bg-slate-800" />

          {/* Laser module settings */}
          <section data-testid="laser-settings-section">
            <div className="mb-3 flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-sky-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                {t("admin.section.laser")}
              </h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setLocal((s) => ({
                    ...s,
                    laserMachines: [
                      ...(s.laserMachines || []),
                      {
                        id: `L_${Date.now().toString(36)}`,
                        name: "Yeni Lazer",
                        hourlyRate: 900,
                        defaultSpeed: 4500,
                      },
                    ],
                  }))
                }
                className="ml-auto h-8 border-slate-800 bg-slate-900 text-xs text-sky-300 hover:border-sky-500/40 hover:bg-sky-500/10"
                data-testid="add-laser-machine-btn"
              >
                <Plus className="mr-1 h-3.5 w-3.5" />
                {t("admin.addLaser")}
              </Button>
            </div>

            <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <NumberField
                id="laser-piercing-cost"
                label={t("admin.laser.piercing")}
                hint={t("admin.laser.piercing.hint")}
                suffix="₺/delme"
                value={local.laserPiercingCost}
                onChange={(v) =>
                  setLocal((s) => ({ ...s, laserPiercingCost: v }))
                }
                testId="laser-piercing-cost-input"
              />
              <NumberField
                id="laser-default-speed"
                label={t("admin.laser.defaultSpeed")}
                hint={t("admin.laser.defaultSpeed.hint")}
                suffix={px("mm/dk")}
                value={local.laserDefaultSpeed}
                onChange={(v) =>
                  setLocal((s) => ({ ...s, laserDefaultSpeed: v }))
                }
                testId="laser-default-speed-input"
              />
              <NumberField
                id="usd-rate"
                label={t("admin.usdRate")}
                hint={t("admin.usdRate.hint")}
                suffix="₺"
                step="0.1"
                value={local.usdRate}
                onChange={(v) => setLocal((s) => ({ ...s, usdRate: v }))}
                testId="usd-rate-input"
              />
              <NumberField
                id="laser-bending-cost"
                label={t("admin.laser.bend")}
                hint={t("admin.laser.bend.hint")}
                suffix="₺/vuruş"
                value={local.laserBendingCostPerHit}
                onChange={(v) =>
                  setLocal((s) => ({ ...s, laserBendingCostPerHit: v }))
                }
                testId="laser-bending-cost-input"
                accent="orange"
              />
              <NumberField
                id="laser-welder-hourly"
                label={t("admin.laser.welder")}
                hint={t("admin.laser.welder.hint")}
                suffix="₺/sa"
                value={local.laserWelderHourlyRate}
                onChange={(v) =>
                  setLocal((s) => ({ ...s, laserWelderHourlyRate: v }))
                }
                testId="laser-welder-hourly-input"
                accent="orange"
              />
            </div>

            <p className="mb-2 font-mono text-[10px] text-slate-500">
              {t("admin.laser.machineList")}
            </p>
            <div className="space-y-2">
              {(local.laserMachines || []).map((m, idx) => (
                <div
                  key={m.id}
                  className="grid grid-cols-12 items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/60 p-2.5"
                  data-testid={`laser-machine-row-${m.id}`}
                >
                  <Input
                    value={m.name}
                    onChange={(e) =>
                      setLocal((s) => {
                        const next = [...(s.laserMachines || [])];
                        next[idx] = { ...next[idx], name: e.target.value };
                        return { ...s, laserMachines: next };
                      })
                    }
                    className="col-span-5 h-9 border-slate-800 bg-slate-950 text-sm font-semibold text-slate-100 focus-visible:ring-sky-500/40"
                    data-testid={`laser-machine-name-${m.id}`}
                  />
                  <div className="relative col-span-3">
                    <Input
                      type="number"
                      min="0"
                      step="1"
                      value={m.hourlyRate}
                      onChange={(e) =>
                        setLocal((s) => {
                          const next = [...(s.laserMachines || [])];
                          next[idx] = {
                            ...next[idx],
                            hourlyRate: Number(e.target.value) || 0,
                          };
                          return { ...s, laserMachines: next };
                        })
                      }
                      className="h-9 border-slate-800 bg-slate-950 pr-12 text-right font-mono text-sm font-semibold text-slate-100 focus-visible:ring-sky-500/40"
                      data-testid={`laser-machine-rate-${m.id}`}
                    />
                    <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-500">
                      ₺/sa
                    </span>
                  </div>
                  <div className="relative col-span-3">
                    <Input
                      type="number"
                      min="0"
                      step="100"
                      value={m.defaultSpeed || 0}
                      onChange={(e) =>
                        setLocal((s) => {
                          const next = [...(s.laserMachines || [])];
                          next[idx] = {
                            ...next[idx],
                            defaultSpeed: Number(e.target.value) || 0,
                          };
                          return { ...s, laserMachines: next };
                        })
                      }
                      className="h-9 border-slate-800 bg-slate-950 pr-14 text-right font-mono text-sm font-semibold text-slate-100 focus-visible:ring-sky-500/40"
                      data-testid={`laser-machine-speed-${m.id}`}
                    />
                    <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-500">
                      mm/dk
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setLocal((s) => ({
                        ...s,
                        laserMachines: (s.laserMachines || []).filter(
                          (x) => x.id !== m.id,
                        ),
                      }))
                    }
                    disabled={(local.laserMachines || []).length <= 1}
                    className="col-span-1 flex h-9 items-center justify-center rounded text-slate-500 transition-all hover:bg-red-500/10 hover:text-red-400 disabled:opacity-30"
                    data-testid={`laser-machine-delete-${m.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          <Separator className="bg-slate-800" />

          {/* 3D Print module settings */}
          <section data-testid="print3d-settings-section">
            <div className="mb-3 flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-sky-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                {t("admin.section.print3d")}
              </h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setLocal((s) => ({
                    ...s,
                    print3dMachines: [
                      ...(s.print3dMachines || []),
                      {
                        id: `P_${Date.now().toString(36)}`,
                        name: "Yeni Yazıcı",
                        hourlyRate: 35,
                      },
                    ],
                  }))
                }
                className="ml-auto h-8 border-slate-800 bg-slate-900 text-xs text-sky-300 hover:border-sky-500/40 hover:bg-sky-500/10"
                data-testid="add-print3d-machine-btn"
              >
                <Plus className="mr-1 h-3.5 w-3.5" />
                {t("admin.addPrint3d")}
              </Button>
            </div>

            <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <NumberField
                id="eur-rate"
                label={t("admin.eurRate")}
                hint={t("admin.eurRate.hint")}
                suffix="₺"
                step="0.1"
                value={local.eurRate}
                onChange={(v) => setLocal((s) => ({ ...s, eurRate: v }))}
                testId="eur-rate-input"
              />
              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
                <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-slate-500">
                  {t("admin.print3d.postPrices")}
                </p>
                <div className="space-y-2">
                  {[
                    { k: "wireCut", lbl: t("p3d.post.wireCut") },
                    { k: "sandblast", lbl: t("p3d.post.sandblast") },
                    { k: "stressRelief", lbl: t("p3d.post.stressRelief") },
                  ].map(({ k, lbl }) => (
                    <div
                      key={k}
                      className="grid grid-cols-12 items-center gap-2"
                      data-testid={`print3d-postprice-row-${k}`}
                    >
                      <span className="col-span-8 truncate text-[11px] font-semibold text-slate-300">
                        {lbl}
                      </span>
                      <div className="relative col-span-4">
                        <Input
                          type="number"
                          min="0"
                          step="1"
                          value={local.print3dPostPrices?.[k] ?? 0}
                          onChange={(e) =>
                            setLocal((s) => ({
                              ...s,
                              print3dPostPrices: {
                                ...s.print3dPostPrices,
                                [k]: Number(e.target.value) || 0,
                              },
                            }))
                          }
                          className="h-8 border-slate-800 bg-slate-950 pr-8 text-right font-mono text-xs font-semibold text-slate-100 focus-visible:ring-sky-500/40"
                          data-testid={`print3d-postprice-${k}`}
                        />
                        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-500">
                          ₺
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <p className="mb-2 font-mono text-[10px] text-slate-500">
              {t("admin.print3d.machineList")}
            </p>
            <div className="space-y-2">
              {(local.print3dMachines || []).map((m, idx) => (
                <div
                  key={m.id}
                  className="grid grid-cols-12 items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/60 p-2.5"
                  data-testid={`print3d-machine-row-${m.id}`}
                >
                  <Input
                    value={m.name}
                    onChange={(e) =>
                      setLocal((s) => {
                        const next = [...(s.print3dMachines || [])];
                        next[idx] = { ...next[idx], name: e.target.value };
                        return { ...s, print3dMachines: next };
                      })
                    }
                    className="col-span-7 h-9 border-slate-800 bg-slate-950 text-sm font-semibold text-slate-100 focus-visible:ring-sky-500/40"
                    data-testid={`print3d-machine-name-${m.id}`}
                  />
                  <div className="relative col-span-4">
                    <Input
                      type="number"
                      min="0"
                      step="1"
                      value={m.hourlyRate}
                      onChange={(e) =>
                        setLocal((s) => {
                          const next = [...(s.print3dMachines || [])];
                          next[idx] = {
                            ...next[idx],
                            hourlyRate: Number(e.target.value) || 0,
                          };
                          return { ...s, print3dMachines: next };
                        })
                      }
                      className="h-9 border-slate-800 bg-slate-950 pr-12 text-right font-mono text-sm font-semibold text-slate-100 focus-visible:ring-sky-500/40"
                      data-testid={`print3d-machine-rate-${m.id}`}
                    />
                    <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-500">
                      ₺/sa
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setLocal((s) => ({
                        ...s,
                        print3dMachines: (s.print3dMachines || []).filter(
                          (x) => x.id !== m.id,
                        ),
                      }))
                    }
                    disabled={(local.print3dMachines || []).length <= 1}
                    className="col-span-1 flex h-9 items-center justify-center rounded text-slate-500 transition-all hover:bg-red-500/10 hover:text-red-400 disabled:opacity-30"
                    data-testid={`print3d-machine-delete-${m.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          <Separator className="bg-slate-800" />

          {/* Construction module settings — flat list, grouped by section */}
          <section data-testid="construction-settings-section">
            <div className="mb-3 flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-orange-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                {t("admin.section.construction")}
              </h3>
            </div>
            <p className="mb-3 font-mono text-[10px] text-slate-500">
              {t("admin.cons.hint")}
            </p>
            <ConstructionPrices local={local} setLocal={setLocal} t={t} />
          </section>

          <Separator className="bg-slate-800" />

          {/* Tool library — PREMIUM */}
          <section className="relative" data-testid="tools-section">
            {!isPremium && (
              <PremiumLock onOpen={onOpenPaywall} label={t("m.sub.premium")} />
            )}
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Wrench className="h-4 w-4 text-sky-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                {t("admin.section.tools")}
              </h3>
              <div
                className="ml-auto flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 p-0.5"
                data-testid="wear-model-switcher"
              >
                {Object.values(TOOL_WEAR_MODELS).map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() =>
                      setLocal((s) => ({ ...s, toolWearModel: m.key }))
                    }
                    data-active={local.toolWearModel === m.key}
                    data-testid={`wear-model-${m.key}`}
                    className={`rounded-md px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] transition-all ${
                      local.toolWearModel === m.key
                        ? "bg-orange-500/15 text-orange-300 ring-1 ring-orange-500/40"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {t(m.labelKey, m.label)}
                  </button>
                ))}
              </div>
            </div>
            <p className="mb-3 font-mono text-[10px] text-slate-500">
              {local.toolWearModel === "perTime"
                ? t("admin.tool.perTime")
                : t("admin.tool.perPart")}
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {TOOL_KEYS.map((k) => {
                const tt = TOOL_TYPES[k];
                const cfg = local.toolLibrary?.[k] || {};
                const unitPrice = Number(cfg.unitPrice) || 0;
                const preview =
                  local.toolWearModel === "perTime"
                    ? `${(unitPrice / Math.max(Number(cfg.lifeMinutes) || 1, 1)).toFixed(2)} ₺/dk`
                    : `${(unitPrice / Math.max(Number(cfg.partsPerLife) || 1, 1)).toFixed(2)} ₺/parça`;
                return (
                  <div
                    key={k}
                    className="rounded-lg border border-slate-800 bg-slate-900/60 p-3"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <Label className="text-xs font-semibold text-slate-200">
                        {t(tt.labelKey, tt.label)}
                      </Label>
                      <span
                        className="font-mono text-[10px] text-orange-300"
                        data-testid={`tool-preview-${k}`}
                      >
                        {preview}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="relative">
                        <Input
                          type="number"
                          min="0"
                          step="1"
                          value={cfg.unitPrice ?? ""}
                          onChange={(e) =>
                            updateTool(k, "unitPrice", e.target.value)
                          }
                          className="h-10 border-slate-800 bg-slate-950 pr-7 font-mono text-sm font-semibold text-slate-100 focus-visible:ring-sky-500/40"
                          data-testid={`tool-unit-price-${k}`}
                        />
                        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[9px] text-slate-500">
                          ₺
                        </span>
                      </div>
                      <div className="relative">
                        <Input
                          type="number"
                          min="1"
                          step="1"
                          value={cfg.partsPerLife ?? ""}
                          onChange={(e) =>
                            updateTool(k, "partsPerLife", e.target.value)
                          }
                          className="h-10 border-slate-800 bg-slate-950 pr-9 font-mono text-sm font-semibold text-slate-100 focus-visible:ring-sky-500/40"
                          data-testid={`tool-life-${k}`}
                        />
                        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[9px] text-slate-500">
                          adet
                        </span>
                      </div>
                      <div className="relative">
                        <Input
                          type="number"
                          min="1"
                          step="1"
                          value={cfg.lifeMinutes ?? ""}
                          onChange={(e) =>
                            updateTool(k, "lifeMinutes", e.target.value)
                          }
                          className="h-10 border-slate-800 bg-slate-950 pr-7 font-mono text-sm font-semibold text-slate-100 focus-visible:ring-sky-500/40"
                          data-testid={`tool-life-minutes-${k}`}
                        />
                        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[9px] text-slate-500">
                          dk
                        </span>
                      </div>
                    </div>
                    <div className="mt-1.5 grid grid-cols-3 gap-2 font-mono text-[9px] uppercase tracking-widest text-slate-500">
                      <span>{t("admin.tool.unit")}</span>
                      <span>{t("admin.tool.partsLife")}</span>
                      <span>{t("admin.tool.timeLife")}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <DialogFooter className="gap-2 sm:gap-3">
          <Button
            variant="outline"
            onClick={handleReset}
            className="border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-slate-100"
            data-testid="reset-defaults-btn"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            {t("admin.reset")}
          </Button>
          <Button
            onClick={handleSave}
            className="bg-orange-500 font-bold uppercase tracking-wider text-slate-950 shadow-[0_0_15px_rgba(249,115,22,0.4)] hover:bg-orange-400"
            data-testid="save-settings-btn"
          >
            <Save className="mr-2 h-4 w-4" />
            {t("admin.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const PremiumLock = ({ onOpen, label }) => (
  <button
    type="button"
    onClick={onOpen}
    data-testid="section-premium-lock"
    className="absolute inset-0 z-20 flex items-center justify-center rounded-xl bg-slate-950/55 backdrop-blur-[1px]"
  >
    <span className="flex items-center gap-2 rounded-full bg-slate-900/90 px-4 py-2 text-xs font-bold text-orange-300 shadow-lg ring-1 ring-orange-500/40">
      <Lock className="h-4 w-4" /> {label}
    </span>
  </button>
);

const NumberField = ({
  id,
  label,
  hint,
  suffix,
  value,
  onChange,
  testId,
  step = "1",
  min = "0",
  icon: Icon,
  accent = "sky",
}) => {
  const bg =
    accent === "orange"
      ? "border-orange-500/20 bg-orange-500/5"
      : "border-slate-800 bg-slate-900/60";
  const text =
    accent === "orange" ? "text-orange-300" : "text-slate-100";
  return (
    <div className={`rounded-lg border ${bg} p-4`}>
      <div className="flex items-center gap-2">
        {Icon ? <Icon className="h-3.5 w-3.5 text-sky-400" /> : null}
        <Label htmlFor={id} className="text-xs font-semibold text-slate-200">
          {label}
        </Label>
      </div>
      <p className="mt-0.5 mb-3 font-mono text-[10px] text-slate-500">{hint}</p>
      <div className="relative">
        <Input
          id={id}
          type="number"
          min={min}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value) || 0)}
          className={`h-11 border-slate-800 bg-slate-950 pr-14 font-mono text-lg font-bold ${text} focus-visible:ring-sky-500/40`}
          data-testid={testId}
        />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-500">
          {suffix}
        </span>
      </div>
    </div>
  );
};

// ===== Küçük sayı alanları (CNC işlem değerleri) =====
const MiniGroup = ({ title, children }) => (
  <div className="mb-4">
    <div className="mb-2 text-xs font-semibold text-slate-300">{title}</div>
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{children}</div>
  </div>
);

const MiniField = ({ label, value, onChange, suffix, step = "1", min = "0", testId }) => (
  <label className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2">
    <span className="min-w-0 flex-1 text-[12.5px] leading-snug text-slate-200">{label}</span>
    <span className="relative shrink-0">
      <Input
        type="number"
        min={min}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
        className="h-9 w-[124px] border-slate-800 bg-slate-950 pr-10 text-right font-mono text-sm font-bold text-slate-100"
        data-testid={testId}
      />
      <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-500">
        {suffix}
      </span>
    </span>
  </label>
);

// ===== Construction module prices grid =====
const CONS_PRICE_GROUPS = [
  {
    titleKey: "consGroup.steel",
    items: [
      { key: "steelPerKg", label: "Çelik KG Fiyatı", suffix: "₺/kg" },
      { key: "steelLaborPerM", label: "Kesim/Kaynak İşçilik", suffix: "₺/m" },
    ],
  },
  {
    titleKey: "consGroup.concrete",
    items: [
      { key: "concretePerM3", label: "Beton (C25/30)", suffix: "₺/m³" },
      { key: "rebarPerTon", label: "İnşaat Demiri", suffix: "₺/ton" },
      { key: "formworkPerM2", label: "Kalıp Alanı", suffix: "₺/m²" },
      { key: "concreteLaborPerM3", label: "Döküm İşçiliği", suffix: "₺/m³" },
    ],
  },
  {
    titleKey: "consGroup.masonry",
    items: [
      { key: "tuglaPiece", label: "Tuğla", suffix: "₺/adet" },
      { key: "ytongPiece", label: "Ytong/Gazbeton", suffix: "₺/adet" },
      { key: "masonryLaborPerM2", label: "Duvar Ustası", suffix: "₺/m²" },
    ],
  },
  {
    titleKey: "consGroup.roof",
    items: [
      { key: "kiremitPiece", label: "Kiremit", suffix: "₺/adet" },
      { key: "membranRolu", label: "Membran Rulo (9 m²)", suffix: "₺/rulo" },
      { key: "mantolamaPerM2", label: "Strafor Mantolama", suffix: "₺/m²" },
      { key: "roofLaborPerM2", label: "Çatı Ustası", suffix: "₺/m²" },
    ],
  },
  {
    titleKey: "consGroup.alcipan",
    items: [
      { key: "alcipanFXPerM2", label: "FX Beyaz", suffix: "₺/m²" },
      { key: "alcipanWRPerM2", label: "WR Yeşil", suffix: "₺/m²" },
      { key: "alcipanGKFPerM2", label: "GKF Kırmızı", suffix: "₺/m²" },
      { key: "knaufProfilePerM", label: "Knauf Profil", suffix: "₺/m" },
      { key: "knaufScrewEach", label: "Vida", suffix: "₺/ad", step: "0.05" },
      { key: "alcipanLaborPerM2", label: "Alçıpan Ustası", suffix: "₺/m²" },
    ],
  },
  {
    titleKey: "consGroup.flooring",
    items: [
      { key: "kalekimTorba25kg", label: "Kalekim (25 kg)", suffix: "₺/torba" },
      { key: "flooringLaborPerM2", label: "Zemin Ustası", suffix: "₺/m²" },
    ],
  },
  {
    titleKey: "consGroup.paint",
    items: [
      { key: "paintBucket15L", label: "Boya Kova (15 L)", suffix: "₺/kova" },
      { key: "sivaTorba", label: "Sıva Çimentosu", suffix: "₺/torba" },
      { key: "paintLaborPerM2", label: "Boya/Sıva Ustası", suffix: "₺/m²" },
    ],
  },
  {
    titleKey: "consGroup.door",
    items: [
      { key: "pvcPerM", label: "PVC Profil", suffix: "₺/m" },
      { key: "glassPerM2", label: "Cam", suffix: "₺/m²" },
      { key: "doorPriceIc", label: "İç Oda Kapısı", suffix: "₺/adet" },
      { key: "doorPriceSteel", label: "Çelik Kapı", suffix: "₺/adet" },
      { key: "doorMontajLabor", label: "Doğrama Montaj İşçilik", suffix: "₺/ad" },
    ],
  },
  {
    titleKey: "consGroup.electric",
    items: [
      { key: "spiralBoruPerM", label: "Spiral Boru", suffix: "₺/m" },
      { key: "kablo15PerM", label: "1.5 mm Kablo", suffix: "₺/m" },
      { key: "kablo25PerM", label: "2.5 mm Kablo", suffix: "₺/m" },
      { key: "prizEach", label: "Priz", suffix: "₺/adet" },
      { key: "anahtarEach", label: "Anahtar", suffix: "₺/adet" },
      { key: "elektrikLaborPerM2", label: "Elektrikçi", suffix: "₺/m²" },
    ],
  },
  {
    titleKey: "consGroup.plumbing",
    items: [
      { key: "pprPerM", label: "PPRC Temiz Su", suffix: "₺/m" },
      { key: "pvcSuPerM", label: "PVC Pis Su", suffix: "₺/m" },
      { key: "dirsekVanaPaket", label: "Dirsek/Vana Paketi", suffix: "₺/paket" },
      { key: "bataryaEach", label: "Batarya/Musluk", suffix: "₺/adet" },
      { key: "sihhiLaborPerBanyo", label: "Tesisatçı", suffix: "₺/banyo" },
    ],
  },
  {
    titleKey: "consGroup.hvac",
    items: [
      { key: "kombiPerKcal", label: "Kombi Birim", suffix: "₺/kcal·h", step: "0.05" },
      { key: "petekPerM", label: "Petek", suffix: "₺/m" },
      { key: "ybrBoruPerM", label: "OBR Boru", suffix: "₺/m" },
      { key: "isitmaLaborPerM2", label: "Isıtma Ustası", suffix: "₺/m²" },
    ],
  },
  {
    titleKey: "consGroup.crew",
    items: [
      { key: "ustaHourly", label: "Usta / Kalfa Saatlik", suffix: "₺/sa" },
      { key: "cirakHourly", label: "Çırak / Düz İşçi Saatlik", suffix: "₺/sa" },
    ],
  },
  {
    titleKey: "consGroup.equipment",
    items: [
      { key: "vincDailyRate", label: "Mobil Vinç (Günlük)", suffix: "₺/gün" },
      { key: "vincHourlyRate", label: "Mobil Vinç (Saatlik)", suffix: "₺/sa" },
      { key: "iskeleM2PerDay", label: "İskele", suffix: "₺/m²·gün", step: "0.5" },
    ],
  },
  {
    titleKey: "consGroup.logistics",
    items: [
      { key: "truckSmall", label: "Küçük Kamyonet", suffix: "₺/sefer" },
      { key: "truck10w", label: "10 Teker Kamyon", suffix: "₺/sefer" },
      { key: "truckTir", label: "Tır", suffix: "₺/sefer" },
    ],
  },
  {
    titleKey: "consGroup.excavation",
    title: "Kazı & Hafriyat",
    items: [
      { key: "kepceHourly", label: "Ekskavatör (operatörlü)", suffix: "₺/sa" },
      { key: "hafriyatTripCost", label: "Hafriyat Kamyonu (15 m³)", suffix: "₺/sefer" },
      { key: "dokumPerM3", label: "Döküm Sahası", suffix: "₺/m³" },
      { key: "dolguPerM3", label: "Stabilize Dolgu", suffix: "₺/m³" },
    ],
  },
  {
    titleKey: "consGroup.demolition",
    title: "Yıkım & Söküm",
    items: [
      { key: "yikimDuvarPerM2", label: "Duvar Kırma", suffix: "₺/m²" },
      { key: "sokumFayansPerM2", label: "Fayans Söküm", suffix: "₺/m²" },
      { key: "sokumParkePerM2", label: "Parke Söküm", suffix: "₺/m²" },
      { key: "molozPerM3", label: "Moloz Atımı", suffix: "₺/m³" },
    ],
  },
  {
    titleKey: "consGroup.screed",
    title: "Şap & Fayans",
    items: [
      { key: "cimentoTorba50", label: "Çimento (50 kg)", suffix: "₺/torba" },
      { key: "kumPerM3", label: "Kum", suffix: "₺/m³" },
      { key: "hazirSapTorba25", label: "Hazır Şap (25 kg)", suffix: "₺/torba" },
      { key: "sapLaborPerM2", label: "Şap Ustası", suffix: "₺/m²" },
      { key: "derzPerKg", label: "Derz Dolgu", suffix: "₺/kg" },
      { key: "fayansLaborPerM2", label: "Fayans Ustası", suffix: "₺/m²" },
    ],
  },
  {
    titleKey: "consGroup.facade",
    title: "Mantolama",
    items: [
      { key: "epsPerM2Cm", label: "EPS", suffix: "₺/m²·cm", step: "0.5" },
      { key: "xpsPerM2Cm", label: "XPS", suffix: "₺/m²·cm", step: "0.5" },
      { key: "tasyunuPerM2Cm", label: "Taşyünü", suffix: "₺/m²·cm", step: "0.5" },
      { key: "mantoYapistirmaTorba", label: "Yapıştırma Harcı", suffix: "₺/torba" },
      { key: "mantoSivaTorba", label: "Sıva Harcı", suffix: "₺/torba" },
      { key: "dubelEach", label: "Dübel", suffix: "₺/adet", step: "0.5" },
      { key: "filePerM2", label: "Sıva Filesi", suffix: "₺/m²" },
      { key: "mantoLaborPerM2", label: "Mantolama Ustası", suffix: "₺/m²" },
    ],
  },
  {
    titleKey: "consGroup.landscape",
    title: "Kilit Taşı & Bordür",
    items: [
      { key: "kilitTasPerM2", label: "Kilit Parke Taşı", suffix: "₺/m²" },
      { key: "bordurPerM", label: "Bordür", suffix: "₺/m" },
      { key: "stabilizePerM3", label: "Stabilize Alt Temel", suffix: "₺/m³" },
      { key: "peyzajLaborPerM2", label: "Döşeme İşçiliği", suffix: "₺/m²" },
      { key: "bordurLaborPerM", label: "Bordür İşçiliği", suffix: "₺/m" },
    ],
  },
];

function ConstructionPrices({ local, setLocal, t }) {
  const { px } = useI18n();
  const cons = local.construction || {};
  const [bulkPct, setBulkPct] = React.useState("");
  const [bulkDone, setBulkDone] = React.useState(false);
  // Fiyat değişince güncelleme tarihi kaydedilir (eski fiyat uyarısı için)
  const setVal = (k, v) =>
    setLocal((s) => ({
      ...s,
      construction: { ...(s.construction || {}), [k]: Number(v) || 0, _pricesUpdatedAt: Date.now() },
    }));
  const priceKeys = CONS_PRICE_GROUPS.flatMap((g) => g.items.map((f) => f.key));
  const applyBulk = () => {
    const pct = Number(bulkPct);
    if (!Number.isFinite(pct) || pct === 0) return;
    setLocal((s) => {
      const cur = { ...CONSTRUCTION_DEFAULT_PRICES, ...(s.construction || {}) };
      const next = { ...cur };
      priceKeys.forEach((k) => {
        const v = Number(cur[k]) || 0;
        next[k] = Math.round(v * (1 + pct / 100) * 100) / 100;
      });
      next._pricesUpdatedAt = Date.now();
      return { ...s, construction: next };
    });
    setBulkDone(true);
    setTimeout(() => setBulkDone(false), 2500);
  };
  const waste = { ...CONS_WASTE_DEFAULTS, ...(cons.wastePct || {}) };
  const setWaste = (k, v) =>
    setLocal((s) => ({
      ...s,
      construction: {
        ...(s.construction || {}),
        wastePct: { ...((s.construction && s.construction.wastePct) || {}), [k]: Number(v) || 0 },
      },
    }));
  const setProjDefault = (k, v) =>
    setLocal((s) => ({ ...s, construction: { ...(s.construction || {}), [k]: v } }));
  const updatedAt = Number(cons._pricesUpdatedAt) || 0;
  return (
    <div className="space-y-4">
      {/* Toplu fiyat güncelleme */}
      <div className="rounded-lg border border-orange-500/30 bg-orange-500/5 p-3" data-testid="cons-bulk-update">
        <h4 className="mb-1 text-xs font-bold text-slate-100">{t("cons.bulk.title", "Toplu fiyat güncelleme")}</h4>
        <p className="mb-2 text-[11px] text-slate-400">
          {t("cons.bulk.hint", "Tüm inşaat birim fiyatlarına aynı oranda zam (ya da eksi değerle indirim) uygular.")}{" "}
          {updatedAt
            ? `${t("cons.bulk.last", "Son güncelleme")}: ${new Date(updatedAt).toLocaleDateString("tr-TR")}`
            : t("cons.bulk.never", "Fiyatlar henüz güncellenmedi (varsayılan değerler).")}
        </p>
        <div className="flex items-center gap-2">
          <div className="relative w-28">
            <Input
              type="number"
              step="1"
              value={bulkPct}
              onChange={(e) => setBulkPct(e.target.value)}
              placeholder="8"
              className="h-9 border-slate-800 bg-slate-950 pr-7 text-right font-mono text-sm font-bold text-slate-100"
              data-testid="cons-bulk-pct"
            />
            <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-500">%</span>
          </div>
          <button
            type="button"
            onClick={applyBulk}
            className="h-9 rounded-lg bg-orange-500 px-4 text-xs font-bold text-white"
            data-testid="cons-bulk-apply"
          >
            {bulkDone ? t("cons.bulk.done", "Uygulandı ✓") : t("cons.bulk.apply", "Tüm fiyatlara uygula")}
          </button>
        </div>
        <p className="mt-1.5 text-[10.5px] text-slate-500">{t("cons.bulk.save", "Kalıcı olması için en altta Kaydet'e basın.")}</p>
      </div>

      {/* Keşif varsayılanları */}
      <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3" data-testid="cons-project-defaults">
        <h4 className="mb-2 font-mono text-[10px] uppercase tracking-widest text-orange-300/80">
          {t("cons.projDefaults", "Keşif varsayılanları")}
        </h4>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            ["contingencyPct", t("proj.contingency", "Öngörülmeyen giderler"), cons.contingencyPct ?? 5],
          ].map(([k, label, v]) => (
            <div key={k} className="space-y-1">
              <label className="block text-[10px] font-semibold text-slate-400">{label}</label>
              <Input type="number" min="0" value={v} onChange={(e) => setProjDefault(k, Number(e.target.value) || 0)} className="h-9 border-slate-800 bg-slate-950 text-right font-mono text-xs font-bold text-slate-100" data-testid={`cons-def-${k}`} />
            </div>
          ))}
          {[
            ["advance", t("proj.pay.advance", "Avans")],
            ["progress", t("proj.pay.progress", "Ara hakediş")],
            ["final", t("proj.pay.final", "Teslimde")],
          ].map(([k, label]) => (
            <div key={k} className="space-y-1">
              <label className="block text-[10px] font-semibold text-slate-400">{label} %</label>
              <Input
                type="number"
                min="0"
                value={(cons.payment && cons.payment[k]) ?? { advance: 30, progress: 40, final: 30 }[k]}
                onChange={(e) =>
                  setLocal((s) => ({
                    ...s,
                    construction: {
                      ...(s.construction || {}),
                      payment: { advance: 30, progress: 40, final: 30, ...((s.construction && s.construction.payment) || {}), [k]: Number(e.target.value) || 0 },
                    },
                  }))
                }
                className="h-9 border-slate-800 bg-slate-950 text-right font-mono text-xs font-bold text-slate-100"
                data-testid={`cons-def-pay-${k}`}
              />
            </div>
          ))}
        </div>
        <p className="mt-1.5 text-[10.5px] text-slate-500">{t("cons.projDefaults.hint", "Yeni keşif listelerinde başlangıç değeri olarak kullanılır.")}</p>
      </div>

      {/* Kalem bazında fire */}
      <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3" data-testid="cons-waste">
        <h4 className="mb-1 font-mono text-[10px] uppercase tracking-widest text-orange-300/80">
          {t("cons.waste", "Kalem bazında fire oranı")}
        </h4>
        <p className="mb-2 text-[10.5px] text-slate-500">
          {t("cons.waste.hint", "Çelik, duvar ve zemin kaplamada fire hesabın içinde olduğu için 0'dır.")}
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {Object.keys(CONS_WASTE_DEFAULTS).map((k) => (
            <div key={k} className="space-y-1">
              <label className="block truncate text-[10px] font-semibold text-slate-400">{px(CONSTRUCTION_SUBMODULES[k]?.label || k)}</label>
              <div className="relative">
                <Input type="number" min="0" step="1" value={waste[k] ?? 0} onChange={(e) => setWaste(k, e.target.value)} className="h-9 border-slate-800 bg-slate-950 pr-7 text-right font-mono text-xs font-bold text-slate-100" data-testid={`cons-waste-${k}`} />
                <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[9px] text-slate-500">%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {CONS_PRICE_GROUPS.map((g) => (
        <div
          key={g.titleKey}
          className="rounded-lg border border-slate-800 bg-slate-900/60 p-3"
          data-testid={`cons-group-${g.titleKey}`}
        >
          <h4 className="mb-2 font-mono text-[10px] uppercase tracking-widest text-orange-300/80">
            {t(g.titleKey, px(g.title))}
          </h4>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {g.items.map((f) => (
              <div key={f.key} className="space-y-1">
                <label className="block text-[10px] font-semibold text-slate-400">
                  {px(f.label)}
                </label>
                <div className="relative">
                  <Input
                    type="number"
                    min="0"
                    step={f.step || "1"}
                    value={cons[f.key] ?? 0}
                    onChange={(e) => setVal(f.key, e.target.value)}
                    className="h-9 border-slate-800 bg-slate-950 pr-14 text-right font-mono text-xs font-bold text-slate-100 focus-visible:ring-orange-500/40"
                    data-testid={`cons-${f.key}`}
                  />
                  <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[9px] text-slate-500">
                    {px(f.suffix)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

