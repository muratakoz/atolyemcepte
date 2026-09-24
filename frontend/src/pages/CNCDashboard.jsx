import React, { useEffect, useMemo, useState } from "react";
import { Cpu, Settings2, Sliders, History } from "lucide-react";
import { Button } from "../components/ui/button";
import { Switch } from "../components/ui/switch";
import InputPanel from "../components/cnc/InputPanel";
import AdvancedInputs from "../components/cnc/AdvancedInputs";
import ResultsPanel from "../components/cnc/ResultsPanel";
import AdminSettings from "../components/cnc/AdminSettings";
import MachineSelector from "../components/cnc/MachineSelector";
import QuantityInput from "../components/cnc/QuantityInput";
import PostProcessing from "../components/cnc/PostProcessing";
import QuoteHistory from "../components/cnc/QuoteHistory";
import ModuleTabs from "../components/cnc/ModuleTabs";
import Paywall from "../components/cnc/Paywall";
import {
  canCreateQuote,
  consumeQuote,
  isModuleLocked,
} from "../lib/entitlements";
import { purchasePremium, restorePurchases } from "../lib/billing";
import LaserInputs from "../components/cnc/LaserInputs";
import Print3DInputs from "../components/cnc/Print3DInputs";
import ConstructionInputs, {
  buildDefaults as buildConstructionDefaults,
} from "../components/cnc/ConstructionInputs";
import LanguageSwitcher from "../components/cnc/LanguageSwitcher";
import CurrencySwitcher from "../components/cnc/CurrencySwitcher";
import BottomNav from "../components/cnc/BottomNav";
import {
  HomeView,
  QuotesView,
  ReportsView,
  ProfileView,
} from "../components/cnc/mobileViews";
import { useI18n } from "../lib/i18n";
import { Factory, Boxes } from "lucide-react";
import {
  calculateQuote,
  calculateLaserQuote,
  calculate3DPrintQuote,
  loadSettings,
  saveSettings,
  MATERIALS,
  COMPLEXITY,
  TOOL_KEYS,
  FASON_KEYS,
  FASON_TYPES,
  PRINT3D_POST_KEYS,
} from "../lib/cnc";
import { calculateConstructionQuote } from "../lib/constructionModules";
import {
  buildQuotePayload,
  buildHistorySnapshot,
  restoreFromHistory,
} from "../lib/quotePayloads";
import { generateQuotePDF } from "../lib/pdf";
import { buildWhatsAppMessage } from "../lib/whatsapp";
import { saveQuote } from "../lib/quoteHistory";
import { toast } from "sonner";

const defaultTools = Object.fromEntries(TOOL_KEYS.map((k) => [k, false]));
const defaultPostProcesses = Object.fromEntries(
  FASON_KEYS.map((k) => [
    k,
    {
      active: false,
      mode: FASON_TYPES[k].defaultMode,
      value: FASON_TYPES[k].defaultValue,
    },
  ]),
);
const ACTIVE_MODULE_KEY = "atolyemcepte_active_module_v1";
// Ads master switch. Kapalıyken reklam slotu/çerçevesi hiç görünmez (kod hazır durur,
// sadece gizlenir). Geri açmak için true yap.
const ADS_ENABLED = false;

export default function CNCDashboard() {
  const { t, lang } = useI18n();
  const locale = { tr: "tr-TR", en: "en-US", de: "de-DE", ru: "ru-RU" }[lang] || "tr-TR";
  const [customerName, setCustomerName] = useState("");
  const [projectName, setProjectName] = useState("");
  const [length, setLength] = useState("100");
  const [width, setWidth] = useState("80");
  const [height, setHeight] = useState("40");
  const [materialKey, setMaterialKey] = useState("aluminum");
  const [complexityKey, setComplexityKey] = useState("moderate");
  const [settings, setSettings] = useState(() => loadSettings());
  const [adminOpen, setAdminOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  // Mobile app bottom-nav active view: home | calc | quotes | reports | profile
  const [activeTab, setActiveTab] = useState("home");
  // Freemium: premium hides ads + unlocks premium features. Persisted locally.
  // NOTE: real payment (Stripe / Play Billing) not integrated yet — local flag only.
  const [isPremium, setIsPremium] = useState(() => {
    try {
      return localStorage.getItem("atolyemcepte_premium_v1") === "1";
    } catch {
      return false;
    }
  });
  const setPremiumFlag = (next) => {
    try {
      localStorage.setItem("atolyemcepte_premium_v1", next ? "1" : "0");
    } catch {
      /* noop */
    }
    setIsPremium(next);
  };
  const togglePremium = () => setPremiumFlag(!isPremium);
  const [paywallOpen, setPaywallOpen] = useState(false);
  const openPaywall = () => setPaywallOpen(true);
  const goPremium = async () => {
    try {
      const ok = await purchasePremium();
      if (ok) {
        setPremiumFlag(true);
        setPaywallOpen(false);
        toast.success(t("m.sub.active"));
      }
    } catch (e) {
      toast.error("Billing", { description: String(e?.message || e) });
    }
  };
  const handleRestorePurchases = async () => {
    try {
      const active = await restorePurchases();
      if (active) {
        setPremiumFlag(true);
        setPaywallOpen(false);
        toast.success(t("m.sub.active"));
      } else {
        toast.info(t("pw.restore"), {
          description: t("pw.currentPlan"),
        });
      }
    } catch (e) {
      toast.error("Restore error", { description: String(e?.message || e) });
    }
  };

  // Machine / Quantity / Fason state
  const [selectedMachineId, setSelectedMachineId] = useState(
    () => loadSettings().machines?.[0]?.id || "m1",
  );
  const [quantity, setQuantity] = useState("1");
  const [postProcesses, setPostProcesses] = useState(defaultPostProcesses);

  // MODULE switching (cnc | laser)
  const [activeModule, setActiveModule] = useState(() => {
    try {
      return localStorage.getItem(ACTIVE_MODULE_KEY) || "cnc";
    } catch {
      return "cnc";
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(ACTIVE_MODULE_KEY, activeModule);
    } catch {
      /* ignore */
    }
  }, [activeModule]);

  // Lazer modülü state
  const [selectedLaserMachineId, setSelectedLaserMachineId] = useState(
    () => loadSettings().laserMachines?.[0]?.id || "L1",
  );
  const [laserState, setLaserState] = useState({
    materialKey: "laser_dkp",
    thicknessMm: "3",
    pieceX: "500",
    pieceY: "300",
    cutLengthMm: "2400",
    piercings: "8",
    cuttingSpeedMmPerMin: "4500",
  });
  const [secondaryOps, setSecondaryOps] = useState({
    bending: { active: false, count: "" },
    welding: { active: false, minutes: "" },
  });

  // 3D Baskı modülü state
  const [selectedPrint3dMachineId, setSelectedPrint3dMachineId] = useState(
    () => loadSettings().print3dMachines?.[0]?.id || "P1",
  );
  const [print3dState, setPrint3dState] = useState({
    materialKey: "p3d_plastic",
    netVolumeCm3: "60",
    supportVolumeCm3: "15",
    printTimeHours: "6",
  });
  const [print3dPostOps, setPrint3dPostOps] = useState(
    Object.fromEntries(PRINT3D_POST_KEYS.map((k) => [k, { active: false, count: "" }])),
  );

  // İnşaat modülü state
  const [constructionState, setConstructionState] = useState(() => {
    const subId = "steel";
    return {
      folderId: "kaba",
      subId,
      values: buildConstructionDefaults(subId),
    };
  });
  const [consCrew, setConsCrew] = useState({
    active: false,
    ustaCount: "1",
    cirakCount: "1",
    hours: "8",
  });
  const [consEquipment, setConsEquipment] = useState({
    vinc: { active: false, mode: "daily", days: "1", hours: "0" },
    iskele: { active: false, m2: "120", days: "10" },
  });
  const [consLogistics, setConsLogistics] = useState({
    active: false,
    vehicle: "small",
    trips: "1",
    customCost: "0",
  });

  // Advanced mode state
  const [advancedMode, setAdvancedMode] = useState(false);
  const [selectedTools, setSelectedTools] = useState(defaultTools);
  const [coatingCost, setCoatingCost] = useState("");
  const [logisticsCost, setLogisticsCost] = useState("");

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // If a machine was deleted in settings, reset selection.
  useEffect(() => {
    const ids = (settings.machines || []).map((m) => m.id);
    if (!ids.includes(selectedMachineId) && ids.length > 0) {
      setSelectedMachineId(ids[0]);
    }
  }, [settings.machines, selectedMachineId]);
  useEffect(() => {
    const ids = (settings.laserMachines || []).map((m) => m.id);
    if (!ids.includes(selectedLaserMachineId) && ids.length > 0) {
      setSelectedLaserMachineId(ids[0]);
    }
  }, [settings.laserMachines, selectedLaserMachineId]);
  useEffect(() => {
    const ids = (settings.print3dMachines || []).map((m) => m.id);
    if (!ids.includes(selectedPrint3dMachineId) && ids.length > 0) {
      setSelectedPrint3dMachineId(ids[0]);
    }
  }, [settings.print3dMachines, selectedPrint3dMachineId]);

  const cncResult = useMemo(
    () =>
      calculateQuote({
        length,
        width,
        height,
        materialKey,
        complexityKey,
        settings,
        advancedMode,
        selectedTools,
        coatingCost,
        logisticsCost,
        selectedMachineId,
        quantity,
        postProcesses,
      }),
    [
      length,
      width,
      height,
      materialKey,
      complexityKey,
      settings,
      advancedMode,
      selectedTools,
      coatingCost,
      logisticsCost,
      selectedMachineId,
      quantity,
      postProcesses,
    ],
  );

  const laserResult = useMemo(
    () =>
      calculateLaserQuote({
        ...laserState,
        selectedMachineId: selectedLaserMachineId,
        quantity,
        postProcesses,
        secondaryOps,
        settings,
      }),
    [
      laserState,
      selectedLaserMachineId,
      quantity,
      postProcesses,
      secondaryOps,
      settings,
    ],
  );

  const print3dResult = useMemo(
    () =>
      calculate3DPrintQuote({
        ...print3dState,
        selectedMachineId: selectedPrint3dMachineId,
        postOps: print3dPostOps,
        quantity,
        postProcesses,
        settings,
      }),
    [
      print3dState,
      selectedPrint3dMachineId,
      print3dPostOps,
      quantity,
      postProcesses,
      settings,
    ],
  );

  const constructionResult = useMemo(
    () =>
      calculateConstructionQuote({
        subId: constructionState.subId,
        values: constructionState.values,
        quantity,
        settings,
        crew: consCrew,
        equipment: consEquipment,
        logistics: consLogistics,
      }),
    [
      constructionState,
      quantity,
      settings,
      consCrew,
      consEquipment,
      consLogistics,
    ],
  );

  const result =
    activeModule === "laser"
      ? laserResult
      : activeModule === "print3d"
        ? print3dResult
        : activeModule === "construction"
          ? constructionResult
          : cncResult;

  const isValid =
    activeModule === "laser"
      ? Number(laserState.pieceX) > 0 &&
        Number(laserState.pieceY) > 0 &&
        Number(laserState.thicknessMm) > 0 &&
        result.totalQuote > 0
      : activeModule === "print3d"
        ? Number(print3dState.netVolumeCm3) > 0 &&
          Number(print3dState.printTimeHours) > 0 &&
          result.totalQuote > 0
        : activeModule === "construction"
          ? result.totalQuote > 0
          : Number(length) > 0 &&
            Number(width) > 0 &&
            Number(height) > 0 &&
            result.totalQuote > 0;

  // Common context for payload/snapshot builders
  const buildCtx = () => ({
    customerName,
    projectName,
    result,
    settings,
    quantity,
    postProcesses,
    // CNC
    length,
    width,
    height,
    materialKey,
    complexityKey,
    advancedMode,
    selectedTools,
    coatingCost,
    logisticsCost,
    selectedMachineId,
    // Laser
    laserState,
    secondaryOps,
    selectedLaserMachineId,
    // Print3D
    print3dState,
    print3dPostOps,
    selectedPrint3dMachineId,
    // Construction
    constructionState,
    consCrew,
    consEquipment,
    consLogistics,
  });

  const quotePayload = () => buildQuotePayload(activeModule, buildCtx());
  const persistSnapshot = () =>
    saveQuote(buildHistorySnapshot(activeModule, buildCtx()));

  const handleGeneratePDF = async () => {
    if (!isValid) {
      toast.error(t("toast.invalid"), {
        description: t("toast.invalid.pdf"),
      });
      return;
    }
    if (!canCreateQuote(isPremium)) {
      toast.error(t("pw.limitReached"), { description: t("pw.limitDesc") });
      openPaywall();
      return;
    }
    try {
      const id = await generateQuotePDF({
        ...quotePayload(),
        watermark: !isPremium,
      });
      consumeQuote();
      persistSnapshot();
      toast.success(t("toast.saved"), {
        description: `${id}.pdf`,
      });
    } catch (e) {
      toast.error("PDF error", { description: String(e?.message || e) });
    }
  };

  const handleShareWhatsApp = () => {
    if (!isPremium) {
      toast.error(t("pw.lockedFeature"));
      openPaywall();
      return;
    }
    if (!isValid) {
      toast.error(t("toast.invalid"), {
        description: t("toast.invalid.share"),
      });
      return;
    }
    const { url } = buildWhatsAppMessage(quotePayload());
    window.open(url, "_blank", "noopener,noreferrer");
    toast.success(t("toast.whatsapp"), {
      description: t("toast.whatsapp.desc"),
    });
  };

  const handleSaveQuote = () => {
    if (!isValid) {
      toast.error(t("toast.invalid"), {
        description: t("toast.invalid.save"),
      });
      return;
    }
    if (!canCreateQuote(isPremium)) {
      toast.error(t("pw.limitReached"), { description: t("pw.limitDesc") });
      openPaywall();
      return;
    }
    consumeQuote();
    persistSnapshot();
    toast.success(t("toast.saved"));
  };

  const handlePickFromHistory = (q) =>
    restoreFromHistory(
      q,
      {
        setActiveModule,
        setCustomerName,
        setProjectName,
        setQuantity,
        setPostProcesses,
        setLength,
        setWidth,
        setHeight,
        setMaterialKey,
        setComplexityKey,
        setAdvancedMode,
        setSelectedTools,
        setCoatingCost,
        setLogisticsCost,
        setSelectedMachineId,
        setLaserState,
        setSecondaryOps,
        setSelectedLaserMachineId,
        setPrint3dState,
        setPrint3dPostOps,
        setSelectedPrint3dMachineId,
        setConstructionState,
        setConsCrew,
        setConsEquipment,
        setConsLogistics,
      },
      {
        tools: defaultTools,
        postProcesses: defaultPostProcesses,
        print3dPostKeys: PRINT3D_POST_KEYS,
      },
    );

  const showAds = ADS_ENABLED && !isPremium;

  const openModule = (id) => {
    if (isModuleLocked(id, isPremium)) {
      toast.error(t("pw.lockedModule"));
      openPaywall();
      return;
    }
    setActiveModule(id);
    setActiveTab("calc");
  };

  return (
    <div className="cnc-bg min-h-screen">
      <div className={`mx-auto max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8 lg:px-10 ${showAds ? "pb-44 lg:pb-44" : "pb-28 lg:pb-28"}`}>
        {/* Header */}
        <header
          className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/5 pb-6"
          data-testid="dashboard-header"
        >
          <div className="flex items-center gap-4">
            <div className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/20 to-sky-500/5 ring-1 ring-sky-500/40">
              <Cpu className="h-6 w-6 text-sky-400 neon-text-sky" />
              <span className="absolute -right-1 -top-1 flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-500 opacity-60" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-orange-500" />
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black tracking-tight text-slate-50 sm:text-3xl">
                  AtölyemCepte
                </h1>
                <span className="hidden rounded border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-sky-400 sm:inline">
                  v2.0
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-400 sm:text-sm">
                {t("app.subtitle")}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Advanced Mode toggle — all modules */}
            <label
              htmlFor="advanced-mode-toggle"
              className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 transition-all ${
                advancedMode
                  ? "border-orange-500/50 bg-orange-500/10 shadow-[0_0_12px_rgba(249,115,22,0.15)]"
                  : "border-slate-800 bg-slate-900/60 hover:border-slate-700"
              }`}
              data-testid="advanced-mode-container"
            >
              <Sliders
                className={`h-4 w-4 ${advancedMode ? "text-orange-400" : "text-slate-400"}`}
              />
              <span
                className={`font-mono text-[11px] font-semibold uppercase tracking-widest ${
                  advancedMode ? "text-orange-300" : "text-slate-300"
                }`}
              >
                {t("header.advanced")}
              </span>
              <Switch
                id="advanced-mode-toggle"
                checked={advancedMode}
                onCheckedChange={(v) => {
                  if (v && !isPremium) {
                    toast.error(t("pw.lockedFeature"));
                    openPaywall();
                    return;
                  }
                  setAdvancedMode(v);
                }}
                className="data-[state=checked]:bg-orange-500"
                data-testid="advanced-mode-toggle"
              />
            </label>
            <LanguageSwitcher />
            <CurrencySwitcher
              value={settings.currency}
              onChange={(v) => setSettings((s) => ({ ...s, currency: v }))}
            />
            <Button
              onClick={() => setHistoryOpen(true)}
              variant="outline"
              className="h-11 border-slate-800 bg-slate-900/60 font-semibold text-slate-200 hover:border-sky-500/50 hover:bg-sky-500/10 hover:text-sky-400"
              data-testid="history-trigger"
            >
              <History className="mr-2 h-4 w-4" />
              {t("header.history")}
            </Button>
            <Button
              onClick={() => setAdminOpen(true)}
              variant="outline"
              className="h-11 border-slate-800 bg-slate-900/60 font-semibold text-slate-200 hover:border-orange-500/50 hover:bg-orange-500/10 hover:text-orange-400"
              data-testid="admin-settings-trigger"
            >
              <Settings2 className="mr-2 h-4 w-4" />
              {t("header.settings")}
            </Button>
          </div>
        </header>

        {/* ── Mobile app views (bottom-nav driven) ── */}
        {activeTab === "home" && (
          <HomeView
            currency={settings.currency}
            locale={locale}
            onOpenModule={openModule}
          />
        )}
        {activeTab === "quotes" && (
          <QuotesView
            currency={settings.currency}
            locale={locale}
            onPick={(q) => {
              handlePickFromHistory(q);
              setActiveTab("calc");
            }}
          />
        )}
        {activeTab === "reports" && (
          <ReportsView currency={settings.currency} locale={locale} />
        )}
        {activeTab === "profile" && (
          <ProfileView
            settings={settings}
            onChangeCurrency={(v) =>
              setSettings((s) => ({ ...s, currency: v }))
            }
            onOpenAdmin={() => setAdminOpen(true)}
            isPremium={isPremium}
            onTogglePremium={togglePremium}
            onOpenPaywall={openPaywall}
          />
        )}

        {/* Calculator view (Hesaplamalar) */}
        <div className={activeTab === "calc" ? "" : "hidden"}>
        {/* Module Tabs */}
        <div className="mb-6">
          <ModuleTabs
            value={activeModule}
            isPremium={isPremium}
            onChange={openModule}
          />
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 lg:gap-8">
          <div className="md:col-span-7 lg:col-span-8 space-y-6">
            {activeModule === "cnc" ? (
              <>
                <InputPanel
                  length={length}
                  width={width}
                  height={height}
                  setLength={setLength}
                  setWidth={setWidth}
                  setHeight={setHeight}
                  materialKey={materialKey}
                  setMaterialKey={setMaterialKey}
                  complexityKey={complexityKey}
                  setComplexityKey={setComplexityKey}
                  customerName={customerName}
                  setCustomerName={setCustomerName}
                  projectName={projectName}
                  setProjectName={setProjectName}
                />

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
                        <h2 className="text-lg font-bold text-slate-50">
                          {t("laser.machine")}
                        </h2>
                        <p className="text-xs text-slate-500">
                          {t("laser.machine.sub")}
                        </p>
                      </div>
                    </div>
                    <span className="label-tech hidden sm:inline">
                      <Boxes className="mr-1 inline h-3 w-3" /> 04 · {t("tag.production")}
                    </span>
                  </header>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <MachineSelector
                      machines={settings.machines}
                      value={selectedMachineId}
                      onChange={setSelectedMachineId}
                    />
                    <QuantityInput value={quantity} onChange={setQuantity} />
                  </div>
                  {result.quantity > 1 && (
                    <p
                      className="mt-4 rounded-lg border border-sky-500/20 bg-sky-500/5 px-3 py-2 font-mono text-[11px] text-sky-300/90"
                      data-testid="setup-per-unit-hint"
                    >
                      {t("row.setup")}:{" "}
                      <b>{result.setupCostTotal.toLocaleString(locale)} {settings.currency}</b> / {result.quantity} ={" "}
                      <b>{result.setupCostPerUnit.toFixed(2)} {settings.currency}</b>
                    </p>
                  )}
                </section>
              </>
            ) : activeModule === "laser" ? (
              <LaserInputs
                customerName={customerName}
                setCustomerName={setCustomerName}
                projectName={projectName}
                setProjectName={setProjectName}
                laserState={laserState}
                setLaserState={setLaserState}
                selectedMachineId={selectedLaserMachineId}
                setSelectedMachineId={setSelectedLaserMachineId}
                quantity={quantity}
                setQuantity={setQuantity}
                settings={settings}
                result={result}
                secondaryOps={secondaryOps}
                setSecondaryOps={setSecondaryOps}
              />
            ) : activeModule === "print3d" ? (
              <Print3DInputs
                customerName={customerName}
                setCustomerName={setCustomerName}
                projectName={projectName}
                setProjectName={setProjectName}
                print3dState={print3dState}
                setPrint3dState={setPrint3dState}
                selectedMachineId={selectedPrint3dMachineId}
                setSelectedMachineId={setSelectedPrint3dMachineId}
                quantity={quantity}
                setQuantity={setQuantity}
                postOps={print3dPostOps}
                setPostOps={setPrint3dPostOps}
                settings={settings}
                result={result}
              />
            ) : (
              <ConstructionInputs
                customerName={customerName}
                setCustomerName={setCustomerName}
                projectName={projectName}
                setProjectName={setProjectName}
                constructionState={constructionState}
                setConstructionState={setConstructionState}
                quantity={quantity}
                setQuantity={setQuantity}
                result={result}
                crew={consCrew}
                setCrew={setConsCrew}
                equipment={consEquipment}
                setEquipment={setConsEquipment}
                logistics={consLogistics}
                setLogistics={setConsLogistics}
                settings={settings}
              />
            )}

            {/* Fason / Post-processing — CNC + Lazer + 3D (construction'da gizli) */}
            {activeModule !== "construction" && (
              <PostProcessing
                postProcesses={postProcesses}
                setPostProcesses={setPostProcesses}
                weightKg={result.weightKg}
              />
            )}

            {activeModule === "cnc" && advancedMode && (
              <AdvancedInputs
                settings={settings}
                selectedTools={selectedTools}
                setSelectedTools={setSelectedTools}
                coatingCost={coatingCost}
                setCoatingCost={setCoatingCost}
                logisticsCost={logisticsCost}
                setLogisticsCost={setLogisticsCost}
                machiningTimeMin={result.machiningTimeMin}
              />
            )}

            {activeModule === "cnc" && (
              <div
                className="grid grid-cols-2 gap-3 sm:grid-cols-4"
                data-testid="info-strip"
              >
                <InfoTile
                  label={t("tile.density")}
                  value={`${MATERIALS[materialKey].density}`}
                  unit="g/cm³"
                />
                <InfoTile
                  label={t("tile.machinability")}
                  value={`×${MATERIALS[materialKey].machinability}`}
                  unit="×"
                />
                <InfoTile
                  label={t("input.complexity")}
                  value={`×${COMPLEXITY[complexityKey].multiplier}`}
                  unit={t(COMPLEXITY[complexityKey].labelKey, COMPLEXITY[complexityKey].label)}
                />
                <InfoTile
                  label={t("row.machine")}
                  value={`${result.hourlyRate.toLocaleString("tr-TR")}`}
                  unit="₺/sa"
                />
              </div>
            )}
          </div>

          <div className="md:col-span-5 lg:col-span-4">
            <ResultsPanel
              result={result}
              settings={settings}
              advancedMode={advancedMode}
              onGeneratePDF={handleGeneratePDF}
              onShareWhatsApp={handleShareWhatsApp}
              onSaveQuote={handleSaveQuote}
              isValid={isValid}
            />
          </div>
        </div>
        </div>

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-6 text-[11px] text-slate-500">
          <span
            className="font-mono uppercase tracking-widest"
            data-testid="footer-copyright"
          >
            {t("footer.copyright")}
            <span className="ml-2 normal-case tracking-normal">
              · Founder · Developer · UI/UX Designer MURAT AKÖZ & SEVDE NUR KORKMAZ
            </span>
          </span>
          <span className="font-mono">{t("footer.disclaimer")}</span>
          <span className="flex items-center gap-3">
            <a
              href="/privacy.html"
              className="font-mono uppercase tracking-widest text-slate-400 underline-offset-4 transition-colors hover:text-sky-400 hover:underline"
              data-testid="footer-privacy-link"
            >
              {t("footer.privacy")}
            </a>
            <span className="text-slate-700">·</span>
            <a
              href="/terms.html"
              className="font-mono uppercase tracking-widest text-slate-400 underline-offset-4 transition-colors hover:text-sky-400 hover:underline"
              data-testid="footer-terms-link"
            >
              {t("footer.terms")}
            </a>
          </span>
        </footer>
      </div>

      <AdminSettings
        open={adminOpen}
        onOpenChange={setAdminOpen}
        settings={settings}
        onSave={setSettings}
        isPremium={isPremium}
        onOpenPaywall={openPaywall}
      />
      <QuoteHistory
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        onPick={handlePickFromHistory}
      />

      {/* Mobile app bottom navigation (icons only) + reserved ad slot (currently off) */}
      <BottomNav
        activeTab={activeTab}
        onChange={setActiveTab}
        showAd={showAds}
      />

      <Paywall
        open={paywallOpen}
        onClose={() => setPaywallOpen(false)}
        onSubscribe={goPremium}
        onRestore={handleRestorePurchases}
        currencySymbol={settings.currency}
      />
    </div>
  );
}

const InfoTile = ({ label, value, unit }) => (
  <div className="data-card rounded-lg p-3">
    <div className="label-tech text-[0.6rem]">{label}</div>
    <div className="mt-1 flex items-baseline gap-1.5">
      <span className="font-mono text-lg font-bold text-slate-100">
        {value}
      </span>
      <span className="font-mono text-[10px] text-slate-500">{unit}</span>
    </div>
  </div>
);
