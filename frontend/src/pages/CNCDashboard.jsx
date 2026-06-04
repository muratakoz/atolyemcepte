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
import LaserInputs from "../components/cnc/LaserInputs";
import Print3DInputs from "../components/cnc/Print3DInputs";
import ConstructionInputs, {
  buildDefaults as buildConstructionDefaults,
} from "../components/cnc/ConstructionInputs";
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
  LASER_MATERIALS,
  PRINT3D_MATERIALS,
  PRINT3D_POST_KEYS,
} from "../lib/cnc";
import {
  calculateConstructionQuote,
  CONSTRUCTION_SUBMODULES,
  subsByFolder,
} from "../lib/constructionModules";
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

export default function CNCDashboard() {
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

  const quotePayload = () => {
    if (activeModule === "laser") {
      return {
        moduleId: "laser",
        customerName,
        projectName,
        length: laserState.pieceX,
        width: laserState.pieceY,
        height: laserState.thicknessMm,
        material: LASER_MATERIALS[laserState.materialKey],
        complexity: { label: "Lazer Kesim" },
        result,
        settings,
        advancedMode: false,
        selectedTools: {},
        quantity,
        postProcesses,
        laserState,
        secondaryOps,
      };
    }
    if (activeModule === "print3d") {
      const m = PRINT3D_MATERIALS[print3dState.materialKey];
      return {
        moduleId: "print3d",
        customerName,
        projectName,
        length: print3dState.netVolumeCm3,
        width: print3dState.supportVolumeCm3,
        height: print3dState.printTimeHours,
        material: m,
        complexity: { label: m.technology },
        result,
        settings,
        advancedMode: false,
        selectedTools: {},
        quantity,
        postProcesses,
        print3dState,
        print3dPostOps,
      };
    }
    if (activeModule === "construction") {
      const sub = CONSTRUCTION_SUBMODULES[constructionState.subId];
      return {
        moduleId: "construction",
        customerName,
        projectName,
        length: "",
        width: "",
        height: "",
        material: { label: sub.label },
        complexity: { label: sub.sub },
        result,
        settings,
        advancedMode: false,
        selectedTools: {},
        quantity,
        postProcesses,
        constructionState,
      };
    }
    return {
      moduleId: "cnc",
      customerName,
      projectName,
      length,
      width,
      height,
      material: MATERIALS[materialKey],
      complexity: COMPLEXITY[complexityKey],
      result,
      settings,
      advancedMode,
      selectedTools,
      quantity,
      postProcesses,
    };
  };

  const persistSnapshot = () => {
    const baseSnap = {
      moduleId: activeModule,
      customerName,
      projectName,
      quantity: result.quantity,
      postProcesses,
      customerPrice: result.customerPrice,
      totalOrderPrice: result.totalOrderPrice,
      currency: settings.currency,
    };
    let snap;
    if (activeModule === "laser") {
      snap = {
        ...baseSnap,
        laserState,
        secondaryOps,
        materialKey: laserState.materialKey,
        materialLabel: LASER_MATERIALS[laserState.materialKey].label,
        selectedLaserMachineId,
        length: laserState.pieceX,
        width: laserState.pieceY,
        height: laserState.thicknessMm,
      };
    } else if (activeModule === "print3d") {
      snap = {
        ...baseSnap,
        print3dState,
        print3dPostOps,
        materialKey: print3dState.materialKey,
        materialLabel: PRINT3D_MATERIALS[print3dState.materialKey].label,
        selectedPrint3dMachineId,
        length: print3dState.netVolumeCm3,
        width: print3dState.supportVolumeCm3,
        height: print3dState.printTimeHours,
      };
    } else if (activeModule === "construction") {
      const sub = CONSTRUCTION_SUBMODULES[constructionState.subId];
      snap = {
        ...baseSnap,
        constructionState,
        consCrew,
        consEquipment,
        consLogistics,
        materialLabel: sub.label,
      };
    } else {
      snap = {
        ...baseSnap,
        length,
        width,
        height,
        materialKey,
        materialLabel: MATERIALS[materialKey].label,
        complexityKey,
        advancedMode,
        selectedTools,
        coatingCost,
        logisticsCost,
        selectedMachineId,
      };
    }
    return saveQuote(snap);
  };

  const handleGeneratePDF = () => {
    if (!isValid) {
      toast.error("Geçersiz veri", {
        description: "Lütfen geçerli boyutlar ve ayarlar girin.",
      });
      return;
    }
    const id = generateQuotePDF(quotePayload());
    persistSnapshot();
    toast.success("PDF oluşturuldu & geçmişe kaydedildi", {
      description: `Dosya indirildi: ${id}.pdf`,
    });
  };

  const handleShareWhatsApp = () => {
    if (!isValid) {
      toast.error("Geçersiz veri", {
        description: "Paylaşmadan önce geçerli boyutlar girin.",
      });
      return;
    }
    const { url } = buildWhatsAppMessage(quotePayload());
    window.open(url, "_blank", "noopener,noreferrer");
    toast.success("WhatsApp açılıyor", {
      description: "Teklif mesajı hazır; sohbeti seçip gönderebilirsiniz.",
    });
  };

  const handleSaveQuote = () => {
    if (!isValid) {
      toast.error("Geçersiz veri", {
        description: "Kaydetmek için geçerli boyutlar girin.",
      });
      return;
    }
    persistSnapshot();
    toast.success("Teklif geçmişe kaydedildi");
  };

  const handlePickFromHistory = (q) => {
    setCustomerName(q.customerName || "");
    setProjectName(q.projectName || "");
    if (q.moduleId === "laser") {
      setActiveModule("laser");
      if (q.laserState) setLaserState({ ...laserState, ...q.laserState });
      if (q.selectedLaserMachineId)
        setSelectedLaserMachineId(q.selectedLaserMachineId);
      if (q.secondaryOps)
        setSecondaryOps({
          bending: { active: false, count: "", ...(q.secondaryOps.bending || {}) },
          welding: { active: false, minutes: "", ...(q.secondaryOps.welding || {}) },
        });
    } else if (q.moduleId === "print3d") {
      setActiveModule("print3d");
      if (q.print3dState)
        setPrint3dState({ ...print3dState, ...q.print3dState });
      if (q.selectedPrint3dMachineId)
        setSelectedPrint3dMachineId(q.selectedPrint3dMachineId);
      if (q.print3dPostOps)
        setPrint3dPostOps((prev) => {
          const next = { ...prev };
          PRINT3D_POST_KEYS.forEach((k) => {
            next[k] = {
              active: false,
              count: "",
              ...(q.print3dPostOps[k] || {}),
            };
          });
          return next;
        });
    } else if (q.moduleId === "construction") {
      setActiveModule("construction");
      if (q.constructionState)
        setConstructionState({
          ...constructionState,
          ...q.constructionState,
          values: { ...constructionState.values, ...(q.constructionState.values || {}) },
        });
      if (q.consCrew) setConsCrew({ ...consCrew, ...q.consCrew });
      if (q.consEquipment)
        setConsEquipment({
          vinc: { ...consEquipment.vinc, ...(q.consEquipment.vinc || {}) },
          iskele: { ...consEquipment.iskele, ...(q.consEquipment.iskele || {}) },
        });
      if (q.consLogistics)
        setConsLogistics({ ...consLogistics, ...q.consLogistics });
    } else {
      setActiveModule("cnc");
      setLength(String(q.length ?? "100"));
      setWidth(String(q.width ?? "80"));
      setHeight(String(q.height ?? "40"));
      if (q.materialKey && MATERIALS[q.materialKey]) setMaterialKey(q.materialKey);
      if (q.complexityKey && COMPLEXITY[q.complexityKey])
        setComplexityKey(q.complexityKey);
      if (typeof q.advancedMode === "boolean") setAdvancedMode(q.advancedMode);
      if (q.selectedTools)
        setSelectedTools({ ...defaultTools, ...q.selectedTools });
      if (q.coatingCost !== undefined)
        setCoatingCost(String(q.coatingCost ?? ""));
      if (q.logisticsCost !== undefined)
        setLogisticsCost(String(q.logisticsCost ?? ""));
      if (q.selectedMachineId) setSelectedMachineId(q.selectedMachineId);
    }
    if (q.quantity) setQuantity(String(q.quantity));
    if (q.postProcesses)
      setPostProcesses({ ...defaultPostProcesses, ...q.postProcesses });
  };

  return (
    <div className="cnc-bg min-h-screen">
      <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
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
                Cepteki Atölyen · Çok modüllü maliyet & teklif platformu
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Advanced Mode toggle — only for CNC module */}
            {activeModule === "cnc" && (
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
                  Gelişmiş Mod
                </span>
                <Switch
                  id="advanced-mode-toggle"
                  checked={advancedMode}
                  onCheckedChange={setAdvancedMode}
                  className="data-[state=checked]:bg-orange-500"
                  data-testid="advanced-mode-toggle"
                />
              </label>
            )}
            <Button
              onClick={() => setHistoryOpen(true)}
              variant="outline"
              className="h-11 border-slate-800 bg-slate-900/60 font-semibold text-slate-200 hover:border-sky-500/50 hover:bg-sky-500/10 hover:text-sky-400"
              data-testid="history-trigger"
            >
              <History className="mr-2 h-4 w-4" />
              Geçmiş
            </Button>
            <Button
              onClick={() => setAdminOpen(true)}
              variant="outline"
              className="h-11 border-slate-800 bg-slate-900/60 font-semibold text-slate-200 hover:border-orange-500/50 hover:bg-orange-500/10 hover:text-orange-400"
              data-testid="admin-settings-trigger"
            >
              <Settings2 className="mr-2 h-4 w-4" />
              Ayarlar
            </Button>
          </div>
        </header>

        {/* Module Tabs */}
        <div className="mb-6">
          <ModuleTabs value={activeModule} onChange={setActiveModule} />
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
                          Tezgah & Adet
                        </h2>
                        <p className="text-xs text-slate-500">
                          Makine saatlik ücreti ve seri üretim adedi
                        </p>
                      </div>
                    </div>
                    <span className="label-tech hidden sm:inline">
                      <Boxes className="mr-1 inline h-3 w-3" /> 04 · Üretim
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
                      Setup/programlama:{" "}
                      <b>{result.setupCostTotal.toLocaleString("tr-TR")} ₺</b> /
                      {result.quantity} adet ={" "}
                      <b>{result.setupCostPerUnit.toFixed(2)} ₺/parça</b>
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
                  label="Yoğunluk"
                  value={`${MATERIALS[materialKey].density}`}
                  unit="g/cm³"
                />
                <InfoTile
                  label="İşlenebilirlik"
                  value={`×${MATERIALS[materialKey].machinability}`}
                  unit="katsayı"
                />
                <InfoTile
                  label="Karmaşıklık"
                  value={`×${COMPLEXITY[complexityKey].multiplier}`}
                  unit={COMPLEXITY[complexityKey].label}
                />
                <InfoTile
                  label="Tezgah"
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
              advancedMode={activeModule === "cnc" ? advancedMode : false}
              onGeneratePDF={handleGeneratePDF}
              onShareWhatsApp={handleShareWhatsApp}
              onSaveQuote={handleSaveQuote}
              isValid={isValid}
            />
          </div>
        </div>

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-6 text-[11px] text-slate-500">
          <span className="font-mono uppercase tracking-widest">
            © AtölyemCepte · Cepteki Atölyen
          </span>
          <span className="font-mono">
            Hesaplamalar tahmini olup bilgilendirme amaçlıdır.
          </span>
        </footer>
      </div>

      <AdminSettings
        open={adminOpen}
        onOpenChange={setAdminOpen}
        settings={settings}
        onSave={setSettings}
      />
      <QuoteHistory
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        onPick={handlePickFromHistory}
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
