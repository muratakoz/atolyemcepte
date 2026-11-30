import { workshopName, loadWorkshop } from "./brand";
import { LOGO_PNG } from "./brandLogo";
import jsPDF from "jspdf";
import {
  formatNumber,
  TOOL_TYPES,
  TOOL_KEYS,
  FASON_TYPES,
  FASON_KEYS,
} from "./cnc";
import { ensureRobotoFont, installRobotoFont } from "./pdfFonts";
import { getTranslator } from "./i18n";

const TR_MAP = {
  ç: "c", Ç: "C", ğ: "g", Ğ: "G", ı: "i", İ: "I",
  ö: "o", Ö: "O", ş: "s", Ş: "S", ü: "u", Ü: "U",
};
// Unicode-active doc.setFont("Roboto") aktifken transliterasyona gerek yok.
let unicodeFontActive = false;
const tr = (s) => {
  const str = String(s ?? "");
  if (unicodeFontActive) return str;
  return str.replace(/[çÇğĞıİöÖşŞüÜ]/g, (c) => TR_MAP[c] || c);
};

const POST_LABEL_KEYS = {
  wireCut: "p3d.post.wireCut",
  sandblast: "p3d.post.sandblast",
  stressRelief: "p3d.post.stressRelief",
};

export async function generateQuotePDF({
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
  watermark = false,
  mode = "save", // "save": indir · "blob": dosyayı döndür (paylaşım için)
  // "customer": müşteriye giden teklif (iç maliyet ve kâr GİZLİ)
  // "internal": iç maliyet raporu (tüm döküm görünür, sadece atölye için)
  variant = "customer",
}) {
  const isCustomer = variant !== "internal";
  const ws = loadWorkshop() || {};
  const { t, px, lang } = getTranslator();
  const fill = (str, vars) => String(str).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ""));
  const isLaser = moduleId === "laser" || result.moduleId === "laser";
  const isPrint3D = moduleId === "print3d" || result.moduleId === "print3d";
  const isCons = moduleId === "construction" || result.moduleId === "construction";
  const doc = new jsPDF({ unit: "mm", format: "a4" });

  let robotoActive = false;
  try {
    const fonts = await ensureRobotoFont();
    robotoActive = installRobotoFont(doc, fonts);
  } catch {
    robotoActive = false;
  }
  unicodeFontActive = robotoActive;
  const FONT = robotoActive ? "Roboto" : "helvetica";

  const localeMap = { tr: "tr-TR", en: "en-US", de: "de-DE", ru: "ru-RU" };
  const locale = localeMap[lang] || "tr-TR";

  const pageW = doc.internal.pageSize.getWidth();
  const now = new Date();
  const dateStr = now.toLocaleDateString(locale);
  const timeStr = now.toLocaleTimeString(locale);
  const quoteId = `${(moduleId || "CNC").toUpperCase()}-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}`;
  const c = settings.currency;
  const qty = Math.max(Number(result.quantity) || 1, 1);
  const isBatch = qty > 1;

  // Header band
  doc.setFillColor(11, 16, 32);
  doc.rect(0, 0, pageW, 32, "F");
  doc.setFillColor(47, 107, 255);
  doc.rect(0, 30, pageW, 2, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont(FONT, "bold");
  doc.setFontSize(20);
  const titleRaw = isLaser
    ? t("pdf.title.laser")
    : isPrint3D
      ? t("pdf.title.print3d")
      : isCons
        ? t("pdf.title.cons")
        : t("pdf.title.cnc");
  const titleText = isCustomer && workshopName()
    ? titleRaw.replace(/^ATÖLYEMCEPTE\s*·\s*/i, "")
    : titleRaw;
  doc.text(
    tr(isCustomer ? titleText : `${titleText} · ${t("pdf.internal", "İÇ MALİYET RAPORU")}`),
    15,
    18,
  );

  // Atölye / firma adı (karşılama ekranında girildiyse)
  const firm = workshopName();
  if (firm) {
    doc.setFontSize(10);
    doc.setFont(FONT, "bold");
    doc.setTextColor(147, 180, 255);
    doc.text(tr(firm), 15, 26);
  }

  doc.setFontSize(9);
  doc.setFont(FONT, "normal");
  doc.setTextColor(148, 163, 184);
  doc.text(`${tr(t("pdf.quoteNo"))}: ${quoteId}`, pageW - 15, 14, { align: "right" });
  doc.text(`${tr(t("pdf.date"))}: ${dateStr} ${timeStr}`, pageW - 15, 20, { align: "right" });
  if (advancedMode) {
    if (!isCustomer) {
      doc.setTextColor(147, 180, 255);
      doc.setFont(FONT, "bold");
      doc.text(tr(t("pdf.advanced")), pageW - 15, 26, { align: "right" });
    }
  }

  let y = 42;
  if (customerName || projectName) {
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(15, y, pageW - 30, 18, 2, 2, "F");
    doc.setTextColor(71, 85, 105);
    doc.setFont(FONT, "bold");
    doc.setFontSize(9);
    if (customerName) {
      doc.text(tr(t("pdf.customer")), 20, y + 7);
      doc.setFont(FONT, "normal");
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(11);
      doc.text(tr(customerName), 20, y + 14);
    }
    if (projectName) {
      doc.setFont(FONT, "bold");
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      doc.text(tr(t("pdf.project")), pageW / 2 + 5, y + 7);
      doc.setFont(FONT, "normal");
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(11);
      doc.text(tr(projectName), pageW / 2 + 5, y + 14);
    }
    y += 24;
  }

  // Specs
  doc.setTextColor(30, 41, 59);
  doc.setFont(FONT, "bold");
  doc.setFontSize(12);
  doc.text(tr(t("pdf.partSpecs")), 15, y);
  doc.setDrawColor(226, 232, 240);
  doc.line(15, y + 1.5, pageW - 15, y + 1.5);
  y += 8;
  doc.setFont(FONT, "normal");
  doc.setFontSize(10);

  const matLabel = (material && material.labelKey) ? t(material.labelKey, material.label) : (material?.label || "-");
  const compLabel = (complexity && complexity.labelKey) ? t(complexity.labelKey, complexity.label) : (complexity?.label || "-");

  const specs = isCons
    ? [
        [t("pdf.spec.module"), tr(matLabel)],
        [t("pdf.spec.subSector"), tr(compLabel)],
        [t("pdf.spec.count"), `${qty}`],
      ]
    : isLaser
    ? [
        [t("pdf.spec.material"), tr(matLabel)],
        [t("pdf.spec.thickness"), `${formatNumber(Number(result.laserThickness), 2)} mm`],
        [
          t("pdf.spec.pieceSize"),
          `${formatNumber(Number(result.laserPieceX), 2)} x ${formatNumber(Number(result.laserPieceY), 2)} mm`,
        ],
        [t("pdf.spec.grossVolume"), `${formatNumber(result.volumeCm3, 2)} cm³`],
        [t("pdf.spec.grossWeight"), `${formatNumber(result.weightKg, 3)} kg`],
        [t("pdf.spec.cutPath"), `${formatNumber(result.laserCutLength, 0)} mm`],
        [t("pdf.spec.cutSpeed"), `${formatNumber(result.laserCuttingSpeed, 0)} mm/dk`],
        [t("pdf.spec.piercings"), `${result.laserPiercings} ${tr(t("laser.piercings.unit"))}`],
        [t("pdf.spec.cutTime"), `${formatNumber(result.machiningTimeMin, 2)} dk`],
        [t("pdf.spec.machine"), tr(px(result.machine?.name || "-"))],
        [t("pdf.spec.hourly"), `${formatNumber(result.hourlyRate, 0)} ${c}/sa`],
        [t("pdf.spec.qty"), `${qty}`],
      ]
    : isPrint3D
      ? [
          [t("pdf.spec.material"), tr(matLabel)],
          [t("pdf.spec.tech"), tr(result.print3dTechnology || "-")],
          [t("pdf.spec.netVol"), `${formatNumber(result.print3dNetVolume, 2)} cm³`],
          [t("pdf.spec.supportVol"), `${formatNumber(result.print3dSupportVolume, 2)} cm³`],
          [t("pdf.spec.totalVol"), `${formatNumber(result.volumeCm3, 2)} cm³`],
          [t("pdf.spec.totalCons"), `${formatNumber(result.print3dTotalGrams, 2)} g`],
          [t("pdf.spec.printTime"), `${formatNumber(result.print3dPrintHours, 2)} h`],
          [t("pdf.spec.printer"), tr(px(result.machine?.name || "-"))],
          [t("pdf.spec.amortHourly"), `${formatNumber(result.hourlyRate, 0)} ${c}/h`],
          [t("pdf.spec.qty"), `${qty}`],
        ]
      : [
          [t("pdf.spec.material"), tr(matLabel)],
          [t("pdf.spec.complexity"), tr(compLabel)],
          [
            t("pdf.spec.dims"),
            result.dimsLabel
              ? result.dimsLabel.replace(/×/g, "x")
              : `${formatNumber(Number(length), 2)} x ${formatNumber(Number(width), 2)} x ${formatNumber(Number(height), 2)} mm`,
          ],
          ...(result.allowanceMm > 0
            ? [[t("pdf.spec.stock", "Ham malzeme"), `${result.stockLabel.replace(/×/g, "x")} (+${formatNumber(result.allowanceMm, 1)} mm)`]]
            : []),
          ...(result.barInfo && result.barInfo.partsPerBar
            ? [[
                t("pdf.spec.bar", "Çubuk"),
                `${formatNumber(result.barInfo.barLen / 1000, 1)} m: ${result.barInfo.partsPerBar} ${tr(t("pdf.spec.bar.per", "parça/çubuk"))}, ${result.barInfo.barsNeeded} ${tr(t("bar.bars", "çubuk"))}`,
              ]]
            : []),
          [t("pdf.spec.volume"), `${formatNumber(result.volumeCm3, 2)} cm³`],
          [t("pdf.spec.weight"), `${formatNumber(result.weightKg, 3)} kg`],
          ...(result.tolerance && result.tolerance.key !== "general"
            ? [[t("pdf.spec.tolerance", "Tolerans"), `${tr(t(result.tolerance.labelKey, result.tolerance.label))} (${result.tolerance.note})`]]
            : []),
          ...(result.surface && result.surface.key !== "ra32"
            ? [[t("pdf.spec.surface", "Yüzey kalitesi"), result.surface.label]]
            : []),
          ...(result.featureBreakdown && result.featureTimeMin > 0
            ? [[
                t("pdf.spec.ops", "İşlemler"),
                Object.entries(result.featureBreakdown)
                  .filter(([, v]) => v.count > 0)
                  .map(([k, v]) => `${v.count} ${tr(t(result.isTurn ? `turn.${k}` : `feat.${k}`, k)).toLowerCase()}`)
                  .join(", "),
              ]]
            : []),
          ...(result.setups > 1 ? [[t("pdf.spec.setups", "Bağlama sayısı"), `${result.setups}`]] : []),
          ...(result.milling
            ? [[t("pdf.spec.removal", "Talaş miktarı"), `%${formatNumber(result.removalPct, 0)}`]]
            : []),
          ...(result.isTurn
            ? [[t("pdf.spec.process", "İşleme"), `${tr(t("proc.turn", "CNC Torna"))} · ${tr(t(`lathe.${result.latheType}`, result.latheType))}`]]
            : []),
          ...(result.qcBreakdown && Object.values(result.qcBreakdown).some((v) => v.active)
            ? [[
                t("pdf.spec.qc", "Kalite kontrol"),
                Object.entries(result.qcBreakdown)
                  .filter(([, v]) => v.active)
                  .map(([k]) => tr(t(`qc.${k}`, k)))
                  .join(", "),
              ]]
            : []),
          [t("pdf.spec.machTime"), `${formatNumber(result.machiningTimeMin, 2)} dk`],
          [t("pdf.spec.machine"), tr(px(result.machine?.name || "-"))],
          [t("pdf.spec.hourly"), `${formatNumber(result.hourlyRate, 0)} ${c}/sa`],
          [t("pdf.spec.qty"), `${qty}`],
        ];
  // Müşteri teklifinde atölyenin saatlik ücreti gösterilmez
  const hiddenForCustomer = [t("pdf.spec.hourly"), t("pdf.spec.amortHourly")];
  const shownSpecs = isCustomer
    ? specs.filter(([k]) => !hiddenForCustomer.includes(k))
    : specs;
  shownSpecs.forEach(([k, v]) => {
    doc.setTextColor(100, 116, 139);
    doc.text(tr(k), 15, y);
    doc.setTextColor(15, 23, 42);
    doc.setFont(FONT, "bold");
    doc.text(tr(v), 85, y);
    doc.setFont(FONT, "normal");
    y += 6;
  });

  if (!isCustomer) {
  // Breakdown
  y += 4;
  doc.setFont(FONT, "bold");
  doc.setFontSize(12);
  doc.setTextColor(30, 41, 59);
  doc.text(tr(advancedMode ? t("pdf.headline.adv") : t("pdf.headline")), 15, y);
  doc.line(15, y + 1.5, pageW - 15, y + 1.5);
  y += 8;

  const line = (k, v, bold = false) => {
    doc.setFont(FONT, bold ? "bold" : "normal");
    doc.setFontSize(bold ? 10.5 : 10);
    doc.setTextColor(bold ? 15 : 100, bold ? 23 : 116, bold ? 42 : 139);
    doc.text(tr(k), 15, y);
    doc.setTextColor(15, 23, 42);
    doc.setFont(FONT, "bold");
    doc.text(tr(v), pageW - 15, y, { align: "right" });
    doc.setFont(FONT, "normal");
    y += 6;
  };

  if (!isCons) {
    line(t("pdf.row.raw"), `${formatNumber(result.rawMaterialCost, 2)} ${c}`);
    line(`${t("pdf.row.scrap")} (%${result.scrapPct})`, `${formatNumber(result.scrapCost, 2)} ${c}`);
  }
  if (isCons) {
    line(t("pdf.row.rawList"), "", true);
    const mats = result.constructionMaterials || [];
    mats.forEach((m) => {
      line(
        `  - ${tr(px(m.label))} (${formatNumber(m.qty, 2)} ${px(m.unit)})`,
        `${formatNumber(m.cost, 2)} ${c}`,
      );
    });
    if (result.rawMaterialCost > 0) {
      line(t("pdf.row.rawTotal"), `${formatNumber(result.rawMaterialCost, 2)} ${c}`);
    }
    line(
      `${t("pdf.row.scrapFire")} (%${result.scrapPct})`,
      `${formatNumber(result.scrapCost, 2)} ${c}`,
    );
    line(
      `${t("pdf.row.labor")} (${tr(px(result.constructionLaborDetails) || t("pdf.master", "Usta"))})`,
      `${formatNumber(result.machiningCost, 2)} ${c}`,
    );
    if (result.equipmentCost > 0) {
      line(t("pdf.row.equipment"), `${formatNumber(result.equipmentCost, 2)} ${c}`);
      (result.equipmentBreakdown || []).forEach((e) => {
        line(`  - ${tr(px(e.label))}`, `${formatNumber(e.cost, 2)} ${c}`);
      });
    }
    if (result.consLogisticsCost > 0) {
      line(
        `${t("pdf.row.transport")} (${tr(px(result.consLogisticsDetails || ""))})`,
        `${formatNumber(result.consLogisticsCost, 2)} ${c}`,
      );
    }
  } else {
    line(
      advancedMode
        ? `${t("pdf.row.labor")} (${formatNumber(result.minuteRate, 2)} ${c}/dk)`
        : isLaser
          ? `${t("pdf.row.laborMachining")} ${formatNumber(result.machiningTimeMin, 2)} dk @ ${formatNumber(result.hourlyRate, 0)} ${c}/sa)`
          : isPrint3D
            ? `${t("pdf.row.printerAmort")} (${formatNumber(result.print3dPrintHours, 2)} h @ ${formatNumber(result.hourlyRate, 0)} ${c}/h)`
            : t("pdf.row.labor"),
      `${formatNumber(isPrint3D ? result.print3dMachineCost : result.machiningCost, 2)} ${c}`,
    );
  }
  if (isPrint3D && result.print3dPostOpsCost > 0) {
    line(
      t("pdf.row.post"),
      `${formatNumber(result.print3dPostOpsCost, 2)} ${c}`,
    );
    Object.entries(result.print3dPostBreakdown || {}).forEach(([k, v]) => {
      if (v.active && v.cost > 0) {
        const label = t(POST_LABEL_KEYS[k] || k, k);
        line(
          `  - ${label} (${v.count} × ${formatNumber(v.unitPrice, 2)} ${c})`,
          `${formatNumber(v.cost, 2)} ${c}`,
        );
      }
    });
  }
  if (isLaser && result.laserPiercingCostTotal > 0) {
    line(
      `  - ${t("pdf.row.piercing")} (${result.laserPiercings} × ${formatNumber(result.laserPiercingCostPer, 2)} ${c})`,
      `${formatNumber(result.laserPiercingCostTotal, 2)} ${c}`,
    );
  }
  if (isLaser && result.laserBendingActive && result.laserBendingCost > 0) {
    line(
      `  - ${t("pdf.row.bending")} (${result.laserBendCount} × ${formatNumber(result.laserBendCostPer, 2)} ${c})`,
      `${formatNumber(result.laserBendingCost, 2)} ${c}`,
    );
  }
  if (isLaser && result.laserWeldingActive && result.laserWeldingCost > 0) {
    line(
      `  - ${t("pdf.row.welding")} (${formatNumber(result.laserWeldMinutes, 0)} dk @ ${formatNumber(result.laserWelderHourly, 0)} ${c}/sa)`,
      `${formatNumber(result.laserWeldingCost, 2)} ${c}`,
    );
  }

  if (result.setupCostTotal > 0) {
    line(
      isBatch
        ? `${t("pdf.row.setup")} (${formatNumber(result.setupCostTotal, 2)} ${c} / ${qty})`
        : t("pdf.row.setup.simple"),
      `${formatNumber(result.setupCostPerUnit, 2)} ${c}`,
    );
  }

  if (result.fasonCost > 0) {
    line(t("pdf.row.fason"), `${formatNumber(result.fasonCost, 2)} ${c}`);
    FASON_KEYS.forEach((k) => {
      const f = result.fasonBreakdown?.[k];
      if (f?.active) {
        line(
          `  - ${tr(t(FASON_TYPES[k].labelKey, FASON_TYPES[k].label))}`,
          `${formatNumber(f.cost, 2)} ${c}`,
        );
      }
    });
  }

  if (advancedMode) {
    if (result.toolingCost > 0) {
      line(t("pdf.row.tooling"), `${formatNumber(result.toolingCost, 2)} ${c}`);
      TOOL_KEYS.forEach((k) => {
        const tt = result.toolingBreakdown[k];
        if (tt?.active) {
          line(
            `  - ${tr(t(TOOL_TYPES[k].labelKey, TOOL_TYPES[k].label))}`,
            `${formatNumber(tt.perPartCost, 2)} ${c}`,
          );
        }
      });
    }
    if (result.postProcessingCost > 0) {
      line(t("pdf.row.extras"), `${formatNumber(result.postProcessingCost, 2)} ${c}`);
      if (result.coatingCost > 0)
        line(`  - ${t("pdf.row.coating")}`, `${formatNumber(result.coatingCost, 2)} ${c}`);
      if (result.logisticsCost > 0)
        line(`  - ${t("pdf.row.logisticsPack")}`, `${formatNumber(result.logisticsCost, 2)} ${c}`);
    }
  }

  doc.setDrawColor(203, 213, 225);
  doc.line(15, y - 2, pageW - 15, y - 2);
  y += 2;

  line(
    advancedMode ? t("pdf.row.productionTotal") : t("pdf.row.totalCost"),
    `${formatNumber(result.productionCost, 2)} ${c}`,
    true,
  );
  doc.setTextColor(249, 115, 22);
  line(
    `${t("pdf.row.profit")} (%${result.profitMarginPct})`,
    `+ ${formatNumber(result.profitAmount, 2)} ${c}`,
  );
  if (advancedMode && result.taxAmount > 0) {
    line(
      `${t("pdf.row.vat")} (%${result.taxRatePct})`,
      `+ ${formatNumber(result.taxAmount, 2)} ${c}`,
    );
  }

  } else {
    // Müşteri teklifi: sadece fiyat özeti (maliyet ve kâr gizli)
    y += 4;
    doc.setFont(FONT, "bold");
    doc.setFontSize(12);
    doc.setTextColor(30, 41, 59);
    doc.text(tr(t("pdf.summary", "TEKLİF ÖZETİ")), 15, y);
    doc.setDrawColor(226, 232, 240);
    doc.line(15, y + 1.5, pageW - 15, y + 1.5);
    y += 8;
    const sumLine = (k, v, bold = false) => {
      doc.setFont(FONT, bold ? "bold" : "normal");
      doc.setFontSize(bold ? 10.5 : 10);
      doc.setTextColor(bold ? 15 : 100, bold ? 23 : 116, bold ? 42 : 139);
      doc.text(tr(k), 15, y);
      doc.setTextColor(15, 23, 42);
      doc.setFont(FONT, "bold");
      doc.text(tr(v), pageW - 15, y, { align: "right" });
      y += 6;
    };
    sumLine(t("quotes.row.unit", "Birim fiyat"), `${formatNumber(result.customerPrice, 2)} ${c}`);
    sumLine(t("quotes.row.qty", "Adet"), `${qty}`);
    if (advancedMode && Number(result.taxRatePct) > 0) {
      sumLine(`${t("ppdf.vat", "KDV")} (%${result.taxRatePct})`, t("pdf.included", "Dahil"));
    }
    sumLine(t("quotes.row.total", "Toplam"), `${formatNumber(result.totalOrderPrice || result.customerPrice * qty, 2)} ${c}`, true);
  }
  y += 4;
  const boxH = isBatch ? 36 : 26;
  doc.setFillColor(15, 23, 42);
  doc.roundedRect(15, y, pageW - 30, boxH, 3, 3, "F");
  doc.setDrawColor(47, 107, 255);
  doc.setLineWidth(0.8);
  doc.roundedRect(15, y, pageW - 30, boxH, 3, 3, "S");

  doc.setTextColor(148, 163, 184);
  doc.setFontSize(9);
  doc.setFont(FONT, "bold");
  doc.text(
    tr(
      isBatch
        ? t("pdf.box.unitQuote")
        : advancedMode
          ? t("pdf.box.advCustomer")
          : t("pdf.box.sale"),
    ),
    22,
    y + 10,
  );

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(isBatch ? 16 : 22);
  doc.text(`${formatNumber(result.customerPrice, 2)} ${c}`, pageW - 22, y + (isBatch ? 11 : 17), {
    align: "right",
  });

  if (isBatch) {
    doc.setDrawColor(47, 107, 255);
    doc.setLineWidth(0.3);
    doc.line(22, y + 18, pageW - 22, y + 18);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont(FONT, "bold");
    doc.text(`${tr(t("pdf.box.totalOrder"))} × ${qty}`, 22, y + 28);

    doc.setTextColor(147, 180, 255);
    doc.setFontSize(20);
    doc.text(
      `${formatNumber(result.totalOrderPrice, 2)} ${c}`,
      pageW - 22,
      y + 30,
      { align: "right" },
    );
  }

  // Teklif koşulları ve atölye iletişim bilgileri (müşteri teklifinde)
  if (isCustomer) {
    let cy = y + boxH + 12;
    const days = Math.max(1, Number(ws.validityDays) || 15);
    const until = new Date(now.getTime() + days * 86400000).toLocaleDateString(locale);
    doc.setFont(FONT, "bold");
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    doc.text(tr(t("pdf.conditions", "KOŞULLAR")), 15, cy);
    doc.setDrawColor(226, 232, 240);
    doc.line(15, cy + 1.5, pageW - 15, cy + 1.5);
    cy += 7;
    doc.setFont(FONT, "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    const conds = [
      fill(t("pdf.cond.valid", "Bu teklif {until} tarihine kadar ({days} gün) geçerlidir."), { until, days }),
      advancedMode && Number(result.taxRatePct) > 0
        ? fill(t("pdf.cond.vatIn", "Fiyatlara KDV (%{pct}) dahildir."), { pct: result.taxRatePct })
        : t("pdf.cond.vatEx", "Fiyatlara KDV dahil değildir."),
    ];
    if (ws.delivery) conds.push(`${t("welcome.delivery", "Teslim süresi")}: ${ws.delivery}`);
    if (ws.note) conds.push(ws.note);
    conds.forEach((line) => {
      doc.text(tr(`• ${line}`), 15, cy, { maxWidth: pageW - 30 });
      cy += 5.5;
    });
    const contact = [workshopName(), ws.phone, ws.email, ws.address].filter(Boolean).join("  ·  ");
    if (contact) {
      cy += 4;
      doc.setFont(FONT, "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(28, 63, 214);
      doc.text(tr(contact), 15, cy, { maxWidth: pageW - 30 });
    }
  }

  // Alt bilgi: AtölyemCepte logosu, adı ve sloganı
  const fy = 272;
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.2);
  doc.line(15, fy - 4, pageW - 15, fy - 4);
  try {
    doc.addImage(LOGO_PNG, "PNG", 15, fy - 1, 9, 9);
  } catch {
    /* logo eklenemezse sadece yazı kalır */
  }
  doc.setFont(FONT, "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text(tr("Atölyem"), 26.5, fy + 3.5);
  const wAt = doc.getTextWidth(tr("Atölyem"));
  doc.setTextColor(47, 107, 255);
  doc.text("Cepte", 26.5 + wAt, fy + 3.5);
  doc.setFont(FONT, "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(tr(t("pdf.slogan", "Cepteki Atölyen · Maliyet ve Teklif")), 26.5, fy + 7.5);
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text(tr(t("pdf.footer")), pageW - 15, fy + 3.5, {
    align: "right",
    maxWidth: 105,
  });

  // Free-tier diagonal watermark across every page
  if (watermark) {
    const pageH = doc.internal.pageSize.getHeight();
    const total = doc.internal.getNumberOfPages();
    for (let p = 1; p <= total; p += 1) {
      doc.setPage(p);
      doc.setFont(FONT, "bold");
      doc.setFontSize(46);
      doc.setTextColor(226, 232, 240);
      if (typeof doc.setGState === "function") {
        doc.setGState(new doc.GState({ opacity: 0.14 }));
      }
      doc.text(tr("AtölyemCepte"), pageW / 2, pageH / 2, {
        align: "center",
        angle: 38,
      });
      doc.setFontSize(11);
      doc.text(tr(t("pw.watermark")), pageW / 2, pageH / 2 + 16, {
        align: "center",
        angle: 38,
      });
      if (typeof doc.setGState === "function") {
        doc.setGState(new doc.GState({ opacity: 1 }));
      }
    }
    doc.setTextColor(148, 163, 184);
  }

  const fileName = isCustomer ? `${quoteId}.pdf` : `${quoteId}-ic-maliyet.pdf`;
  if (mode === "blob") {
    return { id: quoteId, fileName, blob: doc.output("blob") };
  }
  doc.save(fileName);
  return quoteId;
}
