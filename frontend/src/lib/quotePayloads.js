// Module-aware payload + snapshot builders + history restorer.
// Extracted from CNCDashboard.jsx to keep the dashboard component lean.
//
// Pure functions — receive a context object with all module states + setters,
// return / mutate state as needed. No side effects beyond what the caller wires up.

import { MATERIALS, COMPLEXITY, LASER_MATERIALS, PRINT3D_MATERIALS, DEFAULT_CNC_EXTRA } from "./cnc";
import { CONSTRUCTION_SUBMODULES } from "./constructionModules";

/* ============ PDF / WhatsApp payload (single source of truth) ============ */
export function buildQuotePayload(activeModule, ctx) {
  const {
    customerName,
    projectName,
    result,
    settings,
    quantity,
    postProcesses,
  } = ctx;

  if (activeModule === "laser") {
    return {
      moduleId: "laser",
      customerName,
      projectName,
      length: ctx.laserState.pieceX,
      width: ctx.laserState.pieceY,
      height: ctx.laserState.thicknessMm,
      material: LASER_MATERIALS[ctx.laserState.materialKey],
      complexity: { label: "Lazer Kesim" },
      result,
      settings,
      advancedMode: false,
      selectedTools: {},
      quantity,
      postProcesses,
      laserState: ctx.laserState,
      secondaryOps: ctx.secondaryOps,
    };
  }
  if (activeModule === "print3d") {
    const m = PRINT3D_MATERIALS[ctx.print3dState.materialKey];
    return {
      moduleId: "print3d",
      customerName,
      projectName,
      length: ctx.print3dState.netVolumeCm3,
      width: ctx.print3dState.supportVolumeCm3,
      height: ctx.print3dState.printTimeHours,
      material: m,
      complexity: { label: m.technology },
      result,
      settings,
      advancedMode: false,
      selectedTools: {},
      quantity,
      postProcesses,
      print3dState: ctx.print3dState,
      print3dPostOps: ctx.print3dPostOps,
    };
  }
  if (activeModule === "construction") {
    const sub = CONSTRUCTION_SUBMODULES[ctx.constructionState.subId];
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
      constructionState: ctx.constructionState,
    };
  }
  // CNC
  return {
    moduleId: "cnc",
    customerName,
    projectName,
    length: ctx.length,
    width: ctx.width,
    height: ctx.height,
    material: MATERIALS[ctx.materialKey],
    complexity: COMPLEXITY[ctx.complexityKey],
    result,
    settings,
    advancedMode: ctx.advancedMode,
    selectedTools: ctx.selectedTools,
    quantity,
    postProcesses,
    cncExtra: ctx.cncExtra,
  };
}

/* ============ Quote History snapshot (lighter than payload) ============ */
export function buildHistorySnapshot(activeModule, ctx) {
  const {
    customerName,
    projectName,
    result,
    settings,
    postProcesses,
  } = ctx;
  const base = {
    moduleId: activeModule,
    customerName,
    projectName,
    quantity: result.quantity,
    postProcesses,
    customerPrice: result.customerPrice,
    totalOrderPrice: result.totalOrderPrice,
    currency: settings.currency,
  };

  if (activeModule === "laser") {
    return {
      ...base,
      laserState: ctx.laserState,
      secondaryOps: ctx.secondaryOps,
      materialKey: ctx.laserState.materialKey,
      materialLabel: LASER_MATERIALS[ctx.laserState.materialKey].label,
      selectedLaserMachineId: ctx.selectedLaserMachineId,
      length: ctx.laserState.pieceX,
      width: ctx.laserState.pieceY,
      height: ctx.laserState.thicknessMm,
    };
  }
  if (activeModule === "print3d") {
    return {
      ...base,
      print3dState: ctx.print3dState,
      print3dPostOps: ctx.print3dPostOps,
      materialKey: ctx.print3dState.materialKey,
      materialLabel: PRINT3D_MATERIALS[ctx.print3dState.materialKey].label,
      selectedPrint3dMachineId: ctx.selectedPrint3dMachineId,
      length: ctx.print3dState.netVolumeCm3,
      width: ctx.print3dState.supportVolumeCm3,
      height: ctx.print3dState.printTimeHours,
    };
  }
  if (activeModule === "construction") {
    const sub = CONSTRUCTION_SUBMODULES[ctx.constructionState.subId];
    return {
      ...base,
      constructionState: ctx.constructionState,
      consCrew: ctx.consCrew,
      consEquipment: ctx.consEquipment,
      consLogistics: ctx.consLogistics,
      materialLabel: sub.label,
    };
  }
  // CNC
  return {
    ...base,
    length: ctx.length,
    width: ctx.width,
    height: ctx.height,
    materialKey: ctx.materialKey,
    materialLabel: MATERIALS[ctx.materialKey].label,
    complexityKey: ctx.complexityKey,
    advancedMode: ctx.advancedMode,
    selectedTools: ctx.selectedTools,
    coatingCost: ctx.coatingCost,
    logisticsCost: ctx.logisticsCost,
    selectedMachineId: ctx.selectedMachineId,
    cncExtra: ctx.cncExtra,
  };
}

/* ============ Restore form fields from a history entry ============ */
export function restoreFromHistory(q, setters, defaults) {
  const { setActiveModule, setCustomerName, setProjectName, setQuantity, setPostProcesses } = setters;
  setCustomerName(q.customerName || "");
  setProjectName(q.projectName || "");

  if (q.moduleId === "laser") {
    setActiveModule("laser");
    if (q.laserState)
      setters.setLaserState((p) => ({ ...p, ...q.laserState }));
    if (q.selectedLaserMachineId)
      setters.setSelectedLaserMachineId(q.selectedLaserMachineId);
    if (q.secondaryOps)
      setters.setSecondaryOps({
        bending: { active: false, count: "", ...(q.secondaryOps.bending || {}) },
        welding: { active: false, minutes: "", ...(q.secondaryOps.welding || {}) },
      });
  } else if (q.moduleId === "print3d") {
    setActiveModule("print3d");
    if (q.print3dState)
      setters.setPrint3dState((p) => ({ ...p, ...q.print3dState }));
    if (q.selectedPrint3dMachineId)
      setters.setSelectedPrint3dMachineId(q.selectedPrint3dMachineId);
    if (q.print3dPostOps)
      setters.setPrint3dPostOps((prev) => {
        const next = { ...prev };
        defaults.print3dPostKeys.forEach((k) => {
          next[k] = { active: false, count: "", ...(q.print3dPostOps[k] || {}) };
        });
        return next;
      });
  } else if (q.moduleId === "construction") {
    setActiveModule("construction");
    if (q.constructionState)
      setters.setConstructionState((prev) => ({
        ...prev,
        ...q.constructionState,
        values: { ...prev.values, ...(q.constructionState.values || {}) },
      }));
    if (q.consCrew) setters.setConsCrew((p) => ({ ...p, ...q.consCrew }));
    if (q.consEquipment)
      setters.setConsEquipment((p) => ({
        vinc: { ...p.vinc, ...(q.consEquipment.vinc || {}) },
        iskele: { ...p.iskele, ...(q.consEquipment.iskele || {}) },
      }));
    if (q.consLogistics)
      setters.setConsLogistics((p) => ({ ...p, ...q.consLogistics }));
  } else {
    setActiveModule("cnc");
    setters.setLength(String(q.length ?? "100"));
    setters.setWidth(String(q.width ?? "80"));
    setters.setHeight(String(q.height ?? "40"));
    if (q.materialKey && MATERIALS[q.materialKey])
      setters.setMaterialKey(q.materialKey);
    if (q.complexityKey && COMPLEXITY[q.complexityKey])
      setters.setComplexityKey(q.complexityKey);
    if (typeof q.advancedMode === "boolean")
      setters.setAdvancedMode(q.advancedMode);
    if (q.selectedTools)
      setters.setSelectedTools({ ...defaults.tools, ...q.selectedTools });
    if (q.coatingCost !== undefined)
      setters.setCoatingCost(String(q.coatingCost ?? ""));
    if (q.logisticsCost !== undefined)
      setters.setLogisticsCost(String(q.logisticsCost ?? ""));
    if (q.selectedMachineId) setters.setSelectedMachineId(q.selectedMachineId);
    if (setters.setCncExtra)
      setters.setCncExtra({
        ...DEFAULT_CNC_EXTRA,
        ...(q.cncExtra || {}),
        features: { ...DEFAULT_CNC_EXTRA.features, ...((q.cncExtra && q.cncExtra.features) || {}) },
        qc: { ...DEFAULT_CNC_EXTRA.qc, ...((q.cncExtra && q.cncExtra.qc) || {}) },
        turnFeatures: { ...DEFAULT_CNC_EXTRA.turnFeatures, ...((q.cncExtra && q.cncExtra.turnFeatures) || {}) },
      });
  }
  if (q.quantity) setQuantity(String(q.quantity));
  if (q.postProcesses)
    setPostProcesses({ ...defaults.postProcesses, ...q.postProcesses });
}
