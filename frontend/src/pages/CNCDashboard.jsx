import React, { useEffect, useMemo, useState } from "react";
import { Settings2, Sliders, History } from "lucide-react";
import { Button } from "../components/ui/button";
import { Switch } from "../components/ui/switch";
import InputPanel from "../components/cnc/InputPanel";
import { OperationsCard, QualityCard } from "../components/cnc/CncExtras";
import CncGuide from "../components/cnc/CncGuide";
import ConsGuide from "../components/cnc/ConsGuide";
import ConstructionProject from "../components/cnc/ConstructionProject";
import ConsPriceNotice from "../components/cnc/ConsPriceNotice";
import AdvancedInputs from "../components/cnc/AdvancedInputs";
import ResultsPanel from "../components/cnc/ResultsPanel";
import AdminSettings from "../components/cnc/AdminSettings";
import MachineSelector from "../components/cnc/MachineSelector";
import QuantityInput from "../components/cnc/QuantityInput";
import PostProcessing from "../components/cnc/PostProcessing";
import QuoteHistory from "../components/cnc/QuoteHistory";
import ModuleTabs from "../components/cnc/ModuleTabs";
import Paywall from "../components/cnc/Paywall";
import ThemeToggle from "../components/cnc/ThemeToggle";
import { IllustrationCycle, Logo, BrandName } from "../components/cnc/Illustration";
import { MODULE_ILL } from "../lib/brand";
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
import { Factory, Boxes, BookOpen, ChevronRight } from "lucide-react";
import {
  calculateQuote,
  quantityTiers,
  DEFAULT_CNC_EXTRA,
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
import { sharePdf, downloadBlob } from "../lib/share";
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
// Abonelik / Premium ana anahtarı. Kapalıyken herkes tüm özellikleri ücretsiz ve
// sınırsız kullanır (günlük teklif limiti yok, Gelişmiş Mod açık, PDF filigransız,
// WhatsApp paylaşımı açık) ve abonelik ekranları hiç görünmez. Kod silinmedi;
// ileride Play Billing ile abonelik açmak için true yapman yeterli.
const MONETIZATION_ENABLED = false;

export default function CNCDashboard({ theme = "light", onThemeChange = () => {}, onEditWorkshop = () => {} }) {
  const { t, lang } = useI18n();
  const locale = { tr: "tr-TR", en: "en-US", de: "de-DE", ru: "ru-RU" }[lang] || "tr-TR";
  const [customerName, setCustomerName] = useState("");
  const [projectName, setProjectName] = useState("");
  const [length, setLength] = useState("100");
  const [width, setWidth] = useState("80");
  const [height, setHeight] = useState("40");
  const [materialKey, setMaterialKey] = useState("aluminum");
  const [complexityKey, setComplexityKey] = useState("moderate");
  const [cncExtra, setCncExtra] = useState(() => ({ ...DEFAULT_CNC_EXTRA }));
  const [settings, setSettings] = useState(() => loadSettings());
  const [adminOpen, setAdminOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  // Mobile app bottom-nav active view: home | calc | quotes | reports | profile
  const [activeTab, setActiveTab] = useState("home");
  // Freemium: premium hides ads + unlocks premium features. Persisted locally.
  // NOTE: real payment (Stripe / Play Billing) not integrated yet — local flag only.
  const [premiumFlag, setIsPremium] = useState(() => {
    try {
      return localStorage.getItem("atolyemcepte_premium_v1") === "1";
    } catch {
      return false;
    }
  });
  const isPremium = MONETIZATION_ENABLED ? premiumFlag : true;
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
        extra: cncExtra,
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
      cncExtra,
    ],
  );

  // Adete göre fiyat tablosu (CNC)
  const cncTiers = useMemo(
    () =>
      activeModule === "cnc"
        ? quantityTiers({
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
            postProcesses,
            extra: cncExtra,
          })
        : [],
    [
      activeModule,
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
      postProcesses,
      cncExtra,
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
            (cncExtra.shape === "round" || cncExtra.shape === "tube"
              ? Number(cncExtra.diameter) > 0
              : Number(width) > 0 && Number(height) > 0) &&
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
    cncExtra,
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
  // Kayıtlı teklife PDF/WhatsApp için gereken veriyi de ekle (sonradan görüntülenebilsin)
  const persistSnapshot = () => {
    let pdfPayload = null;
    try {
      pdfPayload = JSON.parse(JSON.stringify(quotePayload()));
    } catch {
      pdfPayload = null;
    }
    return saveQuote({ ...buildHistorySnapshot(activeModule, buildCtx()), pdfPayload });
  };

  // PDF'i oluşturup paylaşım menüsünü açar (WhatsApp, e-posta, Drive…); olmazsa indirir
  const sharePdfFromPayload = async (payload) => {
    const r = await generateQuotePDF({ ...payload, watermark: !isPremium, mode: "blob" });
    const firm = (payload && payload.customerName) || "";
    const res = await sharePdf({
      blob: r.blob,
      fileName: r.fileName,
      title: r.fileName,
      text: firm ? `${firm} · Teklif ${r.id}` : `Teklif ${r.id}`,
    });
    if (res === "downloaded") {
      toast.success(t("toast.saved"), { description: `${r.fileName} · ${t("toast.downloads", "İndirilenler klasörüne kaydedildi")}` });
    }
    return r;
  };

  const handleGeneratePDF = async (variant = "customer") => {
    if (!isValid) {
      toast.error(t("toast.invalid"), {
        description: t("toast.invalid.pdf"),
      });
      return;
    }
    if (MONETIZATION_ENABLED && !canCreateQuote(isPremium)) {
      toast.error(t("pw.limitReached"), { description: t("pw.limitDesc") });
      openPaywall();
      return;
    }
    try {
      const payload = quotePayload();
      const r = await generateQuotePDF({
        ...payload,
        watermark: !isPremium,
        mode: "blob",
        variant,
      });
      downloadBlob(r.blob, r.fileName);
      if (variant !== "internal") {
        consumeQuote();
        persistSnapshot();
      }
      toast.success(t("toast.saved"), {
        description: `${r.fileName} · ${t("toast.downloads", "İndirilenler klasörüne kaydedildi")}`,
        action: {
          label: t("proj.share", "Paylaş"),
          onClick: () =>
            sharePdf({ blob: r.blob, fileName: r.fileName, title: r.fileName }).catch(() => {}),
        },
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
    if (MONETIZATION_ENABLED && !canCreateQuote(isPremium)) {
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
        setCncExtra,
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
          className="mb-6 flex flex-wrap items-center justify-between gap-4 pb-2"
          data-testid="dashboard-header"
        >
          <div className="flex items-center gap-4">
            <Logo size={46} />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-50 sm:text-2xl">
                  <BrandName />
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
            <ThemeToggle theme={theme} onChange={onThemeChange} />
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
            onOpenTab={setActiveTab}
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
            onPdf={(q) =>
              sharePdfFromPayload(q.pdfPayload).catch((e) =>
                toast.error("PDF", { description: String(e?.message || e) }),
              )
            }
            onWhatsApp={(q) => {
              const { url } = buildWhatsAppMessage(q.pdfPayload);
              window.open(url, "_blank", "noopener,noreferrer");
            }}
          />
        )}
        {activeTab === "reports" && (
          <ReportsView currency={settings.currency} locale={locale} />
        )}
        {activeTab === "profile" && (
          <ProfileView
            onEditWorkshop={onEditWorkshop}
            settings={settings}
            onChangeCurrency={(v) =>
              setSettings((s) => ({ ...s, currency: v }))
            }
            onOpenAdmin={() => setAdminOpen(true)}
            isPremium={isPremium}
            showSubscription={MONETIZATION_ENABLED}
            onTogglePremium={togglePremium}
            onOpenPaywall={openPaywall}
          />
        )}

        {activeTab === "guide" && <CncGuide onBack={() => setActiveTab("calc")} />}
        {activeTab === "consGuide" && <ConsGuide onBack={() => setActiveTab("calc")} />}

        {/* Calculator view (Hesaplamalar) */}
        <div className={activeTab === "calc" ? "" : "hidden"}>
        {/* Modül başlığı: animasyonlu illüstrasyon + teklif başlığı */}
        <ModuleHero moduleId={activeModule} t={t} />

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
                  extra={cncExtra}
                  setExtra={setCncExtra}
                  result={result}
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
                          {t("cnc.machine.sub", "CNC tezgahı + seri üretim adedi")}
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

                <OperationsCard extra={cncExtra} setExtra={setCncExtra} result={result} settings={settings} onOpenSettings={() => setAdminOpen(true)} />
                <QualityCard
                  extra={cncExtra}
                  setExtra={setCncExtra}
                  result={result}
                  tiers={cncTiers}
                  settings={settings}
                  onOpenSettings={() => setAdminOpen(true)}
                  currency={settings.currency}
                  locale={locale}
                  onPickQuantity={(q) => setQuantity(String(q))}
                />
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
                weightKg={result.partWeightKg ?? result.weightKg}
              />
            )}

            {/* İnşaat: keşif listesi, fiyat güncelliği uyarısı ve rehber */}
            {activeModule === "construction" && (
              <>
                <ConsPriceNotice settings={settings} onOpenSettings={() => setAdminOpen(true)} />
                <ConstructionProject
                  settings={settings}
                  constructionState={constructionState}
                  setConstructionState={setConstructionState}
                  crew={consCrew}
                  setCrew={setConsCrew}
                  equipment={consEquipment}
                  setEquipment={setConsEquipment}
                  logistics={consLogistics}
                  setLogistics={setConsLogistics}
                  quantity={quantity}
                  setQuantity={setQuantity}
                  customerName={customerName}
                  projectName={projectName}
                  isPremium={isPremium}
                />
                <button
                  type="button"
                  onClick={() => setActiveTab("consGuide")}
                  className="glass-card flex w-full items-center gap-4 rounded-2xl p-5 text-left transition-transform active:scale-[0.99]"
                  data-testid="open-cons-guide"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 ring-1 ring-orange-500/30">
                    <BookOpen className="h-5 w-5 text-orange-400" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-bold text-slate-50">{t("cguide.title", "İnşaat rehberi")}</span>
                    <span className="block text-xs text-slate-500">
                      {t("cguide.cta.sub", "Beton sınıfları, demir ağırlıkları, duvar, harç ve boya sarfiyatları")}
                    </span>
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-slate-500" />
                </button>
              </>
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
              <button
                type="button"
                onClick={() => setActiveTab("guide")}
                className="glass-card flex w-full items-center gap-4 rounded-2xl p-5 text-left transition-transform active:scale-[0.99]"
                data-testid="open-guide"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/10 ring-1 ring-sky-500/30">
                  <BookOpen className="h-5 w-5 text-sky-400" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-bold text-slate-50">{t("guide.title", "Atölye rehberi")}</span>
                  <span className="block text-xs text-slate-500">
                    {t("guide.cta.sub", "Devir/ilerleme hesabı, diş tablosu, malzeme ve tolerans bilgileri")}
                  </span>
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 text-slate-500" />
              </button>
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
              onGeneratePDF={() => handleGeneratePDF("customer")}
              onGenerateInternalPDF={() => handleGeneratePDF("internal")}
              onShareWhatsApp={handleShareWhatsApp}
              onSaveQuote={handleSaveQuote}
              isValid={isValid}
            />
          </div>
        </div>
        </div>

        <footer
          className="ac-card relative mx-auto mt-10 max-w-xl overflow-hidden px-5 py-6 text-center"
          data-testid="footer-copyright"
        >
          <div className="ac-hero-glow" style={{ left: "50%", right: "auto", top: -170, transform: "translateX(-50%)" }} />
          <div className="relative">
            <Logo size={36} />
            <p className="ac-sub mt-2 text-[10.5px] font-semibold uppercase tracking-[0.12em]">
              {lang === "tr" ? "Tasarım ve Geliştirme · Design & Development" : "Design & Development"}
            </p>
            <p className="mt-2 text-base font-semibold text-slate-50">
              Murat Aköz <span style={{ color: "#2F6BFF" }}>&amp;</span> Sevde Nur Korkmaz
            </p>
            <p className="ac-sub mt-0.5 text-[11.5px]">Founder · Developer · UI/UX Designer</p>
            <div className="ac-line my-4 border-t" />
            <div className="flex flex-wrap justify-center gap-2">
              <a
                href="/privacy.html"
                className="rounded-full bg-[#2F6BFF]/10 px-3 py-1.5 text-xs font-semibold text-[#2F6BFF]"
                data-testid="footer-privacy"
              >
                {t("footer.privacy")}
              </a>
              <a
                href="/terms.html"
                className="rounded-full bg-[#2F6BFF]/10 px-3 py-1.5 text-xs font-semibold text-[#2F6BFF]"
                data-testid="footer-terms"
              >
                {t("footer.terms")}
              </a>
            </div>
            <p className="ac-sub mt-3 text-[11px] leading-relaxed">
              © {new Date().getFullYear()} AtölyemCepte
              <br />
              {lang === "tr" ? "Tüm hakları saklıdır · All Rights Reserved" : { de: "Alle Rechte vorbehalten", ru: "Все права защищены" }[lang] || "All Rights Reserved"}
            </p>
            <p className="ac-sub mt-1 text-[11px] opacity-80">{t("footer.disclaimer")}</p>
          </div>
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


/* Modül sayfası başlığı: modüle özel animasyonlu çizim + teklif başlığı */
const MODULE_HERO = {
  cnc: { label: "module.cnc", title: "Talaşlı imalat teklifi", text: "Ölçü, malzeme ve tezgâhı gir; satış fiyatın anında hazır.", key: "hero.cnc", color: "#2F6BFF" },
  laser: { label: "module.laser", title: "Lazer kesim teklifi", text: "Sac ölçüsü, kesim yolu ve patlatmadan fiyat çıkar.", key: "hero.laser", color: "#22B8E8" },
  print3d: { label: "module.print3d", title: "3D baskı teklifi", text: "Hacim ve baskı süresinden maliyeti hesapla.", key: "hero.print3d", color: "#5B5BF0" },
  construction: { label: "module.construction", title: "Şantiye keşif teklifi", text: "Malzeme, ekip, ekipman ve nakliyeyi tek teklifte topla.", key: "hero.construction", color: "#2C4C86" },
};

function ModuleHero({ moduleId, t }) {
  const h = MODULE_HERO[moduleId] || MODULE_HERO.cnc;
  return (
    <div
      className="ac-card relative mb-4 h-[230px] overflow-hidden p-5 sm:h-[250px]"
      data-testid="module-hero"
    >
      <div className="ac-hero-glow" />
      <div className="relative z-[1] flex h-full max-w-[50%] flex-col sm:max-w-[56%]">
        <p className="ac-sub text-[13px] font-medium">
          {t(h.label)} · {t(`${h.label}.sub`)}
        </p>
        <h2 className="mt-1 text-[24px] font-semibold leading-tight tracking-tight text-slate-50 sm:text-[28px]">
          {t(`${h.key}.title`, h.title)}
        </h2>
        <p className="ac-sub mt-2 text-[13px] leading-snug">{t(`${h.key}.text`, h.text)}</p>
        <div className="flex-1" />
        <span
          className="w-fit rounded-full px-3 py-1 text-[11px] font-semibold text-white"
          style={{ background: h.color }}
        >
          {t("results.title")} · {t("results.live").replace("·", "").trim()}
        </span>
      </div>
      <div className="pointer-events-none absolute bottom-3 right-2 h-[150px] w-[170px] sm:h-[190px] sm:w-[230px]">
        <IllustrationCycle
          keys={MODULE_ILL[moduleId] || MODULE_ILL.cnc}
          className="h-full w-full"
        />
    </div>
    </div>
  );
}
