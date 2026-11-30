import {
  formatNumber,
  TOOL_TYPES,
  TOOL_KEYS,
  FASON_TYPES,
  FASON_KEYS,
} from "./cnc";
import { getTranslator } from "./i18n";

const POST_LABEL_KEYS = {
  wireCut: "p3d.post.wireCut",
  sandblast: "p3d.post.sandblast",
  stressRelief: "p3d.post.stressRelief",
};

export function buildWhatsAppMessage({
  customerName,
  projectName,
  length,
  width,
  height,
  material,
  complexity,
  result,
  settings,
  advancedMode = false,
  moduleId = "cnc",
}) {
  const { t, px, lang } = getTranslator();
  const localeMap = { tr: "tr-TR", en: "en-US", de: "de-DE", ru: "ru-RU" };
  const locale = localeMap[lang] || "tr-TR";

  const c = settings.currency;
  const qty = Math.max(Number(result.quantity) || 1, 1);
  const isBatch = qty > 1;
  const isLaser = moduleId === "laser" || result.moduleId === "laser";
  const isPrint3D = moduleId === "print3d" || result.moduleId === "print3d";
  const isCons = moduleId === "construction" || result.moduleId === "construction";

  const matLabel = (material && material.labelKey) ? t(material.labelKey, material.label) : (material?.label || "-");
  const compLabel = (complexity && complexity.labelKey) ? t(complexity.labelKey, complexity.label) : (complexity?.label || "-");

  const specLines = isCons
    ? [
        `- ${t("wa.spec.module")}: ${matLabel}`,
        `- ${t("wa.spec.subSector")}: ${compLabel}`,
        `- ${t("wa.spec.count")}: ${qty}`,
      ]
    : isLaser
    ? [
        `- ${t("wa.spec.material")}: ${matLabel}`,
        `- ${t("wa.spec.thickness")}: ${result.laserThickness} mm · ${t("wa.spec.size")}: ${result.laserPieceX} × ${result.laserPieceY} mm`,
        `- ${t("wa.spec.cutPath")}: ${result.laserCutLength} mm @ ${result.laserCuttingSpeed} mm/dk`,
        `- ${t("wa.spec.piercings")}: ${result.laserPiercings}`,
        `- ${t("wa.spec.weight")}: ${formatNumber(result.weightKg, 3)} kg`,
        `- ${t("wa.spec.cutTime")}: ${formatNumber(result.machiningTimeMin, 2)} dk`,
        result.machine
          ? `- ${t("wa.spec.machine")}: ${px(result.machine.name)} (${formatNumber(result.hourlyRate, 0)} ${c}/${t("unit.hourShort", "sa")})`
          : null,
        `- ${t("wa.spec.qty")}: ${qty}`,
      ]
    : isPrint3D
      ? [
          `- ${t("wa.spec.material")}: ${matLabel} (${result.print3dTechnology})`,
          `- ${t("wa.spec.netVol")}: ${formatNumber(result.print3dNetVolume, 2)} cm³ · ${t("wa.spec.supportVol")}: ${formatNumber(result.print3dSupportVolume, 2)} cm³`,
          `- ${t("wa.spec.totalCons")}: ${formatNumber(result.print3dTotalGrams, 2)} g`,
          `- ${t("wa.spec.printTime")}: ${formatNumber(result.print3dPrintHours, 2)} h`,
          result.machine
            ? `- ${t("wa.spec.printer")}: ${px(result.machine.name)} (${formatNumber(result.hourlyRate, 0)} ${c}/h)`
            : null,
          `- ${t("wa.spec.qty")}: ${qty}`,
        ]
      : [
          `- ${t("wa.spec.material")}: ${matLabel}`,
          `- ${t("wa.spec.dims")}: ${result.dimsLabel || `${length} × ${width} × ${height} mm`}`,
          `- ${t("wa.spec.complexity")}: ${compLabel}`,
          `- ${t("wa.spec.weight")}: ${formatNumber(result.weightKg, 3)} kg`,
          `- ${t("wa.spec.machTime")}: ${formatNumber(result.machiningTimeMin, 1)} dk`,
          result.machine
            ? `- ${t("wa.spec.machine")}: ${px(result.machine.name)} (${formatNumber(result.hourlyRate, 0)} ${c}/${t("unit.hourShort", "sa")})`
            : null,
          `- ${t("wa.spec.qty")}: ${qty}`,
        ];

  const lines = [
    isLaser
      ? t("wa.title.laser")
      : isPrint3D
        ? t("wa.title.print3d")
        : isCons
          ? t("wa.title.cons")
          : t("wa.title.cnc"),
    advancedMode ? t("wa.advancedTag") : null,
    "",
    customerName ? `${t("wa.customer")}: ${customerName}` : null,
    projectName ? `${t("wa.project")}: ${projectName}` : null,
    `${t("wa.date")}: ${new Date().toLocaleDateString(locale)}`,
    "",
    t("wa.partSpecs"),
    ...specLines,
    "",
    t("wa.costItems"),
    isCons
      ? null
      : `- ${t("wa.row.materialIncl")}: ${formatNumber(result.materialCost, 2)} ${c}`,
    isPrint3D
      ? `- ${t("wa.row.printerAmort")}: ${formatNumber(result.print3dMachineCost, 2)} ${c}`
      : isCons
        ? null
        : `- ${t("wa.row.labor")}: ${formatNumber(result.machiningCost, 2)} ${c}`,
  ];

  if (isCons) {
    lines.push(t("wa.rawList"));
    (result.constructionMaterials || []).forEach((m) => {
      lines.push(
        `- ${px(m.label)}: ${formatNumber(m.qty, 2)} ${px(m.unit)} × ${formatNumber(m.unitPrice, 2)} = ${formatNumber(m.cost, 2)} ${c}`,
      );
    });
    lines.push("");
    lines.push(`- ${t("wa.row.rawTotal")}: ${formatNumber(result.rawMaterialCost, 2)} ${c}`);
    lines.push(`- ${t("wa.row.scrapFire")} (%${result.scrapPct}): ${formatNumber(result.scrapCost, 2)} ${c}`);
    lines.push(
      `- ${t("wa.row.labor")} (${px(result.constructionLaborDetails) || t("pdf.master", "Usta")}): ${formatNumber(result.machiningCost, 2)} ${c}`,
    );
    if (result.equipmentCost > 0) {
      lines.push(`- ${t("wa.row.equipment")}: ${formatNumber(result.equipmentCost, 2)} ${c}`);
      (result.equipmentBreakdown || []).forEach((e) => {
        lines.push(`   . ${px(e.label)}: ${formatNumber(e.cost, 2)} ${c}`);
      });
    }
    if (result.consLogisticsCost > 0) {
      lines.push(
        `- ${t("wa.row.transport")} (${px(result.consLogisticsDetails || "")}): ${formatNumber(result.consLogisticsCost, 2)} ${c}`,
      );
    }
  }

  if (isPrint3D && result.print3dPostOpsCost > 0) {
    lines.push(
      `- ${t("wa.row.post")}: ${formatNumber(result.print3dPostOpsCost, 2)} ${c}`,
    );
    Object.entries(result.print3dPostBreakdown || {}).forEach(([k, v]) => {
      if (v.active && v.cost > 0) {
        const label = t(POST_LABEL_KEYS[k] || k, k);
        lines.push(
          `   . ${label} (${v.count}): ${formatNumber(v.cost, 2)} ${c}`,
        );
      }
    });
  }

  if (isLaser && result.laserPiercingCostTotal > 0) {
    lines.push(
      `   . ${t("wa.row.piercing")} (${result.laserPiercings} × ${formatNumber(result.laserPiercingCostPer, 2)} ${c}): ${formatNumber(result.laserPiercingCostTotal, 2)} ${c}`,
    );
  }
  if (isLaser && result.laserBendingActive && result.laserBendingCost > 0) {
    lines.push(
      `   . ${t("wa.row.bending")} (${result.laserBendCount}): ${formatNumber(result.laserBendingCost, 2)} ${c}`,
    );
  }
  if (isLaser && result.laserWeldingActive && result.laserWeldingCost > 0) {
    lines.push(
      `   . ${t("wa.row.welding")} (${formatNumber(result.laserWeldMinutes, 0)} dk): ${formatNumber(result.laserWeldingCost, 2)} ${c}`,
    );
  }

  if (result.setupCostTotal > 0) {
    lines.push(
      isBatch
        ? `- ${t("wa.row.setup")}: ${formatNumber(result.setupCostTotal, 2)} ${c} / ${qty} = ${formatNumber(result.setupCostPerUnit, 2)} ${c}`
        : `- ${t("wa.row.setup")}: ${formatNumber(result.setupCostPerUnit, 2)} ${c}`,
    );
  }

  if (result.fasonCost > 0) {
    lines.push(`- ${t("wa.row.fason")}: ${formatNumber(result.fasonCost, 2)} ${c}`);
    FASON_KEYS.forEach((k) => {
      const f = result.fasonBreakdown?.[k];
      if (f?.active) {
        lines.push(
          `   . ${t(FASON_TYPES[k].labelKey, FASON_TYPES[k].label)}: ${formatNumber(f.cost, 2)} ${c}`,
        );
      }
    });
  }

  if (advancedMode) {
    const activeTools = TOOL_KEYS.filter(
      (k) => result.toolingBreakdown?.[k]?.active,
    );
    if (activeTools.length > 0) {
      lines.push(
        `- ${t("wa.row.tooling")}: ${formatNumber(result.toolingCost, 2)} ${c}`,
      );
      activeTools.forEach((k) => {
        lines.push(
          `   . ${t(TOOL_TYPES[k].labelKey, TOOL_TYPES[k].label)}: ${formatNumber(result.toolingBreakdown[k].perPartCost, 2)} ${c}`,
        );
      });
    }
    if (result.postProcessingCost > 0) {
      lines.push(
        `- ${t("wa.row.extras")}: ${formatNumber(result.postProcessingCost, 2)} ${c}`,
      );
      if (result.coatingCost > 0)
        lines.push(
          `   . ${t("wa.row.coating")}: ${formatNumber(result.coatingCost, 2)} ${c}`,
        );
      if (result.logisticsCost > 0)
        lines.push(
          `   . ${t("wa.row.logisticsPack")}: ${formatNumber(result.logisticsCost, 2)} ${c}`,
        );
    }
  }

  lines.push(
    "",
    `- ${advancedMode ? t("wa.row.productionCost") : t("wa.row.totalCost")}: ${formatNumber(result.productionCost, 2)} ${c}`,
    `- ${t("wa.row.profit")} (%${result.profitMarginPct}): ${formatNumber(result.profitAmount, 2)} ${c}`,
  );

  if (advancedMode && result.taxAmount > 0) {
    lines.push(
      `- ${t("wa.row.vat")} (%${result.taxRatePct}): ${formatNumber(result.taxAmount, 2)} ${c}`,
    );
  }

  lines.push(
    "",
    `*${t("wa.unitPrice")}: ${formatNumber(result.customerPrice, 2)} ${c}*`,
  );

  if (isBatch) {
    lines.push(
      `*${t("wa.totalOrder")} (×${qty}): ${formatNumber(result.totalOrderPrice, 2)} ${c}*`,
    );
  }

  const text = lines.filter((l) => l !== null).join("\n");
  return {
    text,
    url: `https://wa.me/?text=${encodeURIComponent(text)}`,
  };
}
