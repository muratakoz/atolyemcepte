import jsPDF from "jspdf";
import {
  formatNumber,
  TOOL_TYPES,
  TOOL_KEYS,
  FASON_TYPES,
  FASON_KEYS,
} from "./cnc";
import { ensureRobotoFont, installRobotoFont } from "./pdfFonts";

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
}) {
  const isLaser = moduleId === "laser" || result.moduleId === "laser";
  const isPrint3D = moduleId === "print3d" || result.moduleId === "print3d";
  const isCons = moduleId === "construction" || result.moduleId === "construction";
  const doc = new jsPDF({ unit: "mm", format: "a4" });

  // Unicode font yükle (sessizce fallback'e düşer)
  let robotoActive = false;
  try {
    const fonts = await ensureRobotoFont();
    robotoActive = installRobotoFont(doc, fonts);
  } catch {
    robotoActive = false;
  }
  unicodeFontActive = robotoActive;
  const FONT = robotoActive ? "Roboto" : FONT;

  const pageW = doc.internal.pageSize.getWidth();
  const now = new Date();
  const dateStr = now.toLocaleDateString("tr-TR");
  const timeStr = now.toLocaleTimeString("tr-TR");
  const quoteId = `CNC-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}`;
  const c = settings.currency;
  const qty = Math.max(Number(result.quantity) || 1, 1);
  const isBatch = qty > 1;

  // Header band
  doc.setFillColor(2, 6, 23);
  doc.rect(0, 0, pageW, 32, "F");
  doc.setFillColor(14, 165, 233);
  doc.rect(0, 30, pageW, 2, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont(FONT, "bold");
  doc.setFontSize(20);
  doc.text(
    isLaser
      ? "ATÖLYEMCEPTE · LAZER KESİM TEKLİFİ"
      : isPrint3D
        ? "ATÖLYEMCEPTE · 3D BASKI TEKLİFİ"
        : isCons
          ? "ATÖLYEMCEPTE · İNŞAAT TEKLİFİ"
          : "ATÖLYEMCEPTE · CNC TEKLİF FORMU",
    15,
    18,
  );

  doc.setFontSize(9);
  doc.setFont(FONT, "normal");
  doc.setTextColor(148, 163, 184);
  doc.text(`Teklif No: ${quoteId}`, pageW - 15, 14, { align: "right" });
  doc.text(`Tarih: ${dateStr} ${timeStr}`, pageW - 15, 20, { align: "right" });
  if (advancedMode) {
    doc.setTextColor(249, 115, 22);
    doc.setFont(FONT, "bold");
    doc.text("GELISMIS MOD", pageW - 15, 26, { align: "right" });
  }

  let y = 42;
  if (customerName || projectName) {
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(15, y, pageW - 30, 18, 2, 2, "F");
    doc.setTextColor(71, 85, 105);
    doc.setFont(FONT, "bold");
    doc.setFontSize(9);
    if (customerName) {
      doc.text("MUSTERI", 20, y + 7);
      doc.setFont(FONT, "normal");
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(11);
      doc.text(tr(customerName), 20, y + 14);
    }
    if (projectName) {
      doc.setFont(FONT, "bold");
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      doc.text("PROJE / PARCA", pageW / 2 + 5, y + 7);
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
  doc.text("PARCA OZELLIKLERI", 15, y);
  doc.setDrawColor(226, 232, 240);
  doc.line(15, y + 1.5, pageW - 15, y + 1.5);
  y += 8;
  doc.setFont(FONT, "normal");
  doc.setFontSize(10);
  // For construction, render material breakdown as separate table later
  const specs = isCons
    ? [
        ["Modul", tr(material.label)],
        ["Alt Sektor", tr(complexity.label)],
        ["Adet (Tekrar)", `${qty}`],
      ]
    : isLaser
    ? [
        ["Malzeme", tr(material.label)],
        ["Sac Kalinligi (t)", `${formatNumber(Number(result.laserThickness), 2)} mm`],
        [
          "Parca Olcusu (XxY)",
          `${formatNumber(Number(result.laserPieceX), 2)} x ${formatNumber(Number(result.laserPieceY), 2)} mm`,
        ],
        ["Brut Plaka Hacmi", `${formatNumber(result.volumeCm3, 2)} cm3`],
        ["Brut Agirlik", `${formatNumber(result.weightKg, 3)} kg`],
        ["Kesim Yolu (L)", `${formatNumber(result.laserCutLength, 0)} mm`],
        ["Kesim Hizi", `${formatNumber(result.laserCuttingSpeed, 0)} mm/dk`],
        ["Patlatma (P)", `${result.laserPiercings} adet`],
        ["Kesim Suresi", `${formatNumber(result.machiningTimeMin, 2)} dk`],
        ["Tezgah", tr(result.machine?.name || "-")],
        ["Saatlik Ucret", `${formatNumber(result.hourlyRate, 0)} ${c}/sa`],
        ["Uretim Adedi", `${qty} adet`],
      ]
    : isPrint3D
      ? [
          ["Malzeme", tr(material.label)],
          ["Teknoloji", tr(result.print3dTechnology || "-")],
          ["Net Parca Hacmi", `${formatNumber(result.print3dNetVolume, 2)} cm3`],
          [
            "Destek Hacmi",
            `${formatNumber(result.print3dSupportVolume, 2)} cm3`,
          ],
          ["Toplam Hacim", `${formatNumber(result.volumeCm3, 2)} cm3`],
          ["Toplam Tuketim", `${formatNumber(result.print3dTotalGrams, 2)} g`],
          ["Baski Suresi", `${formatNumber(result.print3dPrintHours, 2)} saat`],
          ["Yazici", tr(result.machine?.name || "-")],
          [
            "Saatlik (Elektrik/Yipranma)",
            `${formatNumber(result.hourlyRate, 0)} ${c}/sa`,
          ],
          ["Uretim Adedi", `${qty} adet`],
        ]
      : [
          ["Malzeme", tr(material.label)],
          ["Karmasiklik", tr(complexity.label)],
          [
            "Olculer (LxWxH)",
            `${formatNumber(Number(length), 2)} x ${formatNumber(Number(width), 2)} x ${formatNumber(Number(height), 2)} mm`,
          ],
          ["Hacim", `${formatNumber(result.volumeCm3, 2)} cm3`],
          ["Agirlik", `${formatNumber(result.weightKg, 3)} kg`],
          ["Isleme Suresi (parca)", `${formatNumber(result.machiningTimeMin, 2)} dk`],
          ["Tezgah", tr(result.machine?.name || "-")],
          ["Saatlik Ucret", `${formatNumber(result.hourlyRate, 0)} ${c}/sa`],
          ["Uretim Adedi", `${qty} adet`],
        ];
  specs.forEach(([k, v]) => {
    doc.setTextColor(100, 116, 139);
    doc.text(k, 15, y);
    doc.setTextColor(15, 23, 42);
    doc.setFont(FONT, "bold");
    doc.text(v, 85, y);
    doc.setFont(FONT, "normal");
    y += 6;
  });

  // Breakdown
  y += 4;
  doc.setFont(FONT, "bold");
  doc.setFontSize(12);
  doc.setTextColor(30, 41, 59);
  doc.text(advancedMode ? "GERCEK MALIYET -> MUSTERI TEKLIFI" : "MALIYET -> SATIS FIYATI", 15, y);
  doc.line(15, y + 1.5, pageW - 15, y + 1.5);
  y += 8;

  const line = (k, v, bold = false) => {
    doc.setFont(FONT, bold ? "bold" : "normal");
    doc.setFontSize(bold ? 10.5 : 10);
    doc.setTextColor(bold ? 15 : 100, bold ? 23 : 116, bold ? 42 : 139);
    doc.text(k, 15, y);
    doc.setTextColor(15, 23, 42);
    doc.setFont(FONT, "bold");
    doc.text(v, pageW - 15, y, { align: "right" });
    doc.setFont(FONT, "normal");
    y += 6;
  };

  if (!isCons) {
    line("Hammadde", `${formatNumber(result.rawMaterialCost, 2)} ${c}`);
    line(`Hurda Payi (%${result.scrapPct})`, `${formatNumber(result.scrapCost, 2)} ${c}`);
  }
  if (isCons) {
    // Construction: list each material row separately
    line("HAM MALZEME LISTESI", "", true);
    const mats = result.constructionMaterials || [];
    mats.forEach((m) => {
      line(
        `  - ${tr(m.label)} (${formatNumber(m.qty, 2)} ${m.unit})`,
        `${formatNumber(m.cost, 2)} ${c}`,
      );
    });
    if (result.rawMaterialCost > 0) {
      line("Hammadde Toplam", `${formatNumber(result.rawMaterialCost, 2)} ${c}`);
    }
    line(
      `Hurda/Fire Payi (%${result.scrapPct})`,
      `${formatNumber(result.scrapCost, 2)} ${c}`,
    );
    line(
      `Isçilik (${tr(result.constructionLaborDetails || "Usta")})`,
      `${formatNumber(result.machiningCost, 2)} ${c}`,
    );
    if (result.equipmentCost > 0) {
      line("Ekipman Gideri", `${formatNumber(result.equipmentCost, 2)} ${c}`);
      (result.equipmentBreakdown || []).forEach((e) => {
        line(`  - ${tr(e.label)}`, `${formatNumber(e.cost, 2)} ${c}`);
      });
    }
    if (result.consLogisticsCost > 0) {
      line(
        `Nakliye (${tr(result.consLogisticsDetails || "")})`,
        `${formatNumber(result.consLogisticsCost, 2)} ${c}`,
      );
    }
  } else {
    line(
      advancedMode
        ? `Iscilik (${formatNumber(result.minuteRate, 2)} ${c}/dk)`
        : isLaser
          ? `Iscilik (kesim ${formatNumber(result.machiningTimeMin, 2)} dk @ ${formatNumber(result.hourlyRate, 0)} ${c}/sa)`
          : isPrint3D
            ? `Yazici Amortismani (${formatNumber(result.print3dPrintHours, 2)} sa @ ${formatNumber(result.hourlyRate, 0)} ${c}/sa)`
            : "Iscilik",
      `${formatNumber(isPrint3D ? result.print3dMachineCost : result.machiningCost, 2)} ${c}`,
    );
  }
  if (isPrint3D && result.print3dPostOpsCost > 0) {
    line(
      "Post-Processing (adet bazli)",
      `${formatNumber(result.print3dPostOpsCost, 2)} ${c}`,
    );
    Object.entries(result.print3dPostBreakdown || {}).forEach(([k, v]) => {
      if (v.active && v.cost > 0) {
        const labels = {
          wireCut: "Tel Erozyon ile Kesme",
          sandblast: "Kumlama",
          stressRelief: "Gerilim Giderme Isil Islemi",
        };
        line(
          `  - ${labels[k] || k} (${v.count} adet x ${formatNumber(v.unitPrice, 2)} ${c})`,
          `${formatNumber(v.cost, 2)} ${c}`,
        );
      }
    });
  }
  if (isLaser && result.laserPiercingCostTotal > 0) {
    line(
      `  - Patlatma (${result.laserPiercings} x ${formatNumber(result.laserPiercingCostPer, 2)} ${c})`,
      `${formatNumber(result.laserPiercingCostTotal, 2)} ${c}`,
    );
  }
  if (isLaser && result.laserBendingActive && result.laserBendingCost > 0) {
    line(
      `  - Abkant Bukum (${result.laserBendCount} vurus x ${formatNumber(result.laserBendCostPer, 2)} ${c})`,
      `${formatNumber(result.laserBendingCost, 2)} ${c}`,
    );
  }
  if (isLaser && result.laserWeldingActive && result.laserWeldingCost > 0) {
    line(
      `  - Kaynak Isciligi (${formatNumber(result.laserWeldMinutes, 0)} dk @ ${formatNumber(result.laserWelderHourly, 0)} ${c}/sa)`,
      `${formatNumber(result.laserWeldingCost, 2)} ${c}`,
    );
  }

  // Setup
  if (result.setupCostTotal > 0) {
    line(
      isBatch
        ? `Setup / Program (${formatNumber(result.setupCostTotal, 2)} ${c} / ${qty})`
        : "Setup / Programlama",
      `${formatNumber(result.setupCostPerUnit, 2)} ${c}`,
    );
  }

  // Fason
  if (result.fasonCost > 0) {
    line("Fason / Ek Islemler", `${formatNumber(result.fasonCost, 2)} ${c}`);
    FASON_KEYS.forEach((k) => {
      const f = result.fasonBreakdown?.[k];
      if (f?.active) {
        line(
          `  - ${tr(FASON_TYPES[k].label)}`,
          `${formatNumber(f.cost, 2)} ${c}`,
        );
      }
    });
  }

  if (advancedMode) {
    if (result.toolingCost > 0) {
      line("Takim Asinmasi", `${formatNumber(result.toolingCost, 2)} ${c}`);
      TOOL_KEYS.forEach((k) => {
        const t = result.toolingBreakdown[k];
        if (t?.active) {
          line(
            `  - ${tr(TOOL_TYPES[k].label)}`,
            `${formatNumber(t.perPartCost, 2)} ${c}`,
          );
        }
      });
    }
    if (result.postProcessingCost > 0) {
      line("Ek Maliyetler", `${formatNumber(result.postProcessingCost, 2)} ${c}`);
      if (result.coatingCost > 0)
        line("  - Kaplama / Boya", `${formatNumber(result.coatingCost, 2)} ${c}`);
      if (result.logisticsCost > 0)
        line("  - Lojistik / Paketleme", `${formatNumber(result.logisticsCost, 2)} ${c}`);
    }
  }

  // Separator
  doc.setDrawColor(203, 213, 225);
  doc.line(15, y - 2, pageW - 15, y - 2);
  y += 2;

  line(
    advancedMode ? "URETIM MALIYETI (parca)" : "TOPLAM MALIYET (parca)",
    `${formatNumber(result.productionCost, 2)} ${c}`,
    true,
  );
  doc.setTextColor(249, 115, 22);
  line(
    `Kar Marji (%${result.profitMarginPct})`,
    `+ ${formatNumber(result.profitAmount, 2)} ${c}`,
  );
  if (advancedMode && result.taxAmount > 0) {
    line(
      `Vergi / KDV (%${result.taxRatePct})`,
      `+ ${formatNumber(result.taxAmount, 2)} ${c}`,
    );
  }

  // Customer price box
  y += 4;
  const boxH = isBatch ? 36 : 26;
  doc.setFillColor(15, 23, 42);
  doc.roundedRect(15, y, pageW - 30, boxH, 3, 3, "F");
  doc.setDrawColor(249, 115, 22);
  doc.setLineWidth(0.8);
  doc.roundedRect(15, y, pageW - 30, boxH, 3, 3, "S");

  doc.setTextColor(148, 163, 184);
  doc.setFontSize(9);
  doc.setFont(FONT, "bold");
  doc.text(
    isBatch
      ? "BIRIM TEKLIF FIYATI"
      : advancedMode
        ? "MUSTERI TEKLIF FIYATI (KDV Dahil)"
        : "SATIS FIYATI (TEKLIF)",
    22,
    y + 10,
  );

  doc.setTextColor(249, 115, 22);
  doc.setFontSize(isBatch ? 16 : 22);
  doc.text(`${formatNumber(result.customerPrice, 2)} ${c}`, pageW - 22, y + (isBatch ? 11 : 17), {
    align: "right",
  });

  if (isBatch) {
    doc.setDrawColor(249, 115, 22);
    doc.setLineWidth(0.3);
    doc.line(22, y + 18, pageW - 22, y + 18);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont(FONT, "bold");
    doc.text(`TOPLAM SIPARIS x ${qty}`, 22, y + 28);

    doc.setTextColor(251, 146, 60);
    doc.setFontSize(20);
    doc.text(
      `${formatNumber(result.totalOrderPrice, 2)} ${c}`,
      pageW - 22,
      y + 30,
      { align: "right" },
    );
  }

  doc.setTextColor(148, 163, 184);
  doc.setFontSize(8);
  doc.setFont(FONT, "normal");
  doc.text(
    "Bu teklif AtolyemCepte CNC Teklif Panosu tarafindan otomatik olarak olusturulmustur. Fiyatlar tahmini olup nihai teklif degildir.",
    pageW / 2,
    285,
    { align: "center", maxWidth: pageW - 30 },
  );

  doc.save(`${quoteId}.pdf`);
  return quoteId;
}
