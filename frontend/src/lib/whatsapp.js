import {
  formatNumber,
  TOOL_TYPES,
  TOOL_KEYS,
  FASON_TYPES,
  FASON_KEYS,
} from "./cnc";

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
  const c = settings.currency;
  const qty = Math.max(Number(result.quantity) || 1, 1);
  const isBatch = qty > 1;
  const isLaser = moduleId === "laser" || result.moduleId === "laser";
  const isPrint3D = moduleId === "print3d" || result.moduleId === "print3d";
  const isCons = moduleId === "construction" || result.moduleId === "construction";

  const specLines = isCons
    ? [
        `- Modul: ${material.label}`,
        `- Alt Sektor: ${complexity.label}`,
        `- Adet (Tekrar): ${qty}`,
      ]
    : isLaser
    ? [
        `- Malzeme: ${material.label}`,
        `- Kalinlik: ${result.laserThickness} mm · Olcu: ${result.laserPieceX} x ${result.laserPieceY} mm`,
        `- Kesim Yolu: ${result.laserCutLength} mm @ ${result.laserCuttingSpeed} mm/dk`,
        `- Patlatma: ${result.laserPiercings} adet`,
        `- Agirlik: ${formatNumber(result.weightKg, 3)} kg`,
        `- Kesim Suresi: ${formatNumber(result.machiningTimeMin, 2)} dk`,
        result.machine
          ? `- Tezgah: ${result.machine.name} (${formatNumber(result.hourlyRate, 0)} ${c}/sa)`
          : null,
        `- Adet: ${qty}`,
      ]
    : isPrint3D
      ? [
          `- Malzeme: ${material.label} (${result.print3dTechnology})`,
          `- Net Hacim: ${formatNumber(result.print3dNetVolume, 2)} cm3 · Destek: ${formatNumber(result.print3dSupportVolume, 2)} cm3`,
          `- Toplam Tuketim: ${formatNumber(result.print3dTotalGrams, 2)} g`,
          `- Baski Suresi: ${formatNumber(result.print3dPrintHours, 2)} saat`,
          result.machine
            ? `- Yazici: ${result.machine.name} (${formatNumber(result.hourlyRate, 0)} ${c}/sa)`
            : null,
          `- Adet: ${qty}`,
        ]
      : [
          `- Malzeme: ${material.label}`,
          `- Olcu: ${length} x ${width} x ${height} mm`,
          `- Karmasiklik: ${complexity.label}`,
          `- Agirlik: ${formatNumber(result.weightKg, 3)} kg`,
          `- Isleme Suresi: ${formatNumber(result.machiningTimeMin, 1)} dk`,
          result.machine
            ? `- Tezgah: ${result.machine.name} (${formatNumber(result.hourlyRate, 0)} ${c}/sa)`
            : null,
          `- Adet: ${qty}`,
        ];

  const lines = [
    isLaser
      ? "*ATOLYEMCEPTE - LAZER KESIM TEKLIFI*"
      : isPrint3D
        ? "*ATOLYEMCEPTE - 3D BASKI TEKLIFI*"
        : isCons
          ? "*ATOLYEMCEPTE - INSAAT TEKLIFI*"
          : "*ATOLYEMCEPTE - CNC TEKLIF OZETI*",
    advancedMode ? "(Gelismis Mod - KDV Dahil)" : null,
    "",
    customerName ? `Musteri: ${customerName}` : null,
    projectName ? `Proje: ${projectName}` : null,
    `Tarih: ${new Date().toLocaleDateString("tr-TR")}`,
    "",
    "*Parca Ozellikleri*",
    ...specLines,
    "",
    "*Maliyet Kalemleri (parca basi)*",
    isCons
      ? null
      : `- Malzeme (hurda dahil): ${formatNumber(result.materialCost, 2)} ${c}`,
    isPrint3D
      ? `- Yazici Amortismani: ${formatNumber(result.print3dMachineCost, 2)} ${c}`
      : isCons
        ? null
        : `- Iscilik: ${formatNumber(result.machiningCost, 2)} ${c}`,
  ];

  if (isCons) {
    lines.push("*Ham Malzeme Listesi*");
    (result.constructionMaterials || []).forEach((m) => {
      lines.push(
        `- ${m.label}: ${formatNumber(m.qty, 2)} ${m.unit} × ${formatNumber(m.unitPrice, 2)} = ${formatNumber(m.cost, 2)} ${c}`,
      );
    });
    lines.push("");
    lines.push(`- Hammadde Toplam: ${formatNumber(result.rawMaterialCost, 2)} ${c}`);
    lines.push(`- Fire/Hurda Payi (%${result.scrapPct}): ${formatNumber(result.scrapCost, 2)} ${c}`);
    lines.push(
      `- Isçilik (${result.constructionLaborDetails || "Usta"}): ${formatNumber(result.machiningCost, 2)} ${c}`,
    );
    if (result.equipmentCost > 0) {
      lines.push(`- Ekipman Gideri: ${formatNumber(result.equipmentCost, 2)} ${c}`);
      (result.equipmentBreakdown || []).forEach((e) => {
        lines.push(`   . ${e.label}: ${formatNumber(e.cost, 2)} ${c}`);
      });
    }
    if (result.consLogisticsCost > 0) {
      lines.push(
        `- Nakliye (${result.consLogisticsDetails || ""}): ${formatNumber(result.consLogisticsCost, 2)} ${c}`,
      );
    }
  }

  if (isPrint3D && result.print3dPostOpsCost > 0) {
    lines.push(
      `- Post-Processing (adet): ${formatNumber(result.print3dPostOpsCost, 2)} ${c}`,
    );
    const labels = {
      wireCut: "Tel Erozyon ile Kesme",
      sandblast: "Kumlama",
      stressRelief: "Gerilim Giderme",
    };
    Object.entries(result.print3dPostBreakdown || {}).forEach(([k, v]) => {
      if (v.active && v.cost > 0) {
        lines.push(
          `   . ${labels[k] || k} (${v.count} adet): ${formatNumber(v.cost, 2)} ${c}`,
        );
      }
    });
  }

  if (isLaser && result.laserPiercingCostTotal > 0) {
    lines.push(
      `   . Patlatma (${result.laserPiercings} x ${formatNumber(result.laserPiercingCostPer, 2)} ${c}): ${formatNumber(result.laserPiercingCostTotal, 2)} ${c}`,
    );
  }
  if (isLaser && result.laserBendingActive && result.laserBendingCost > 0) {
    lines.push(
      `   . Abkant Bukum (${result.laserBendCount} vurus): ${formatNumber(result.laserBendingCost, 2)} ${c}`,
    );
  }
  if (isLaser && result.laserWeldingActive && result.laserWeldingCost > 0) {
    lines.push(
      `   . Kaynak (${formatNumber(result.laserWeldMinutes, 0)} dk): ${formatNumber(result.laserWeldingCost, 2)} ${c}`,
    );
  }

  if (result.setupCostTotal > 0) {
    lines.push(
      isBatch
        ? `- Setup/Program: ${formatNumber(result.setupCostTotal, 2)} ${c} / ${qty} = ${formatNumber(result.setupCostPerUnit, 2)} ${c}`
        : `- Setup/Program: ${formatNumber(result.setupCostPerUnit, 2)} ${c}`,
    );
  }

  if (result.fasonCost > 0) {
    lines.push(`- Fason/Ek Islemler: ${formatNumber(result.fasonCost, 2)} ${c}`);
    FASON_KEYS.forEach((k) => {
      const f = result.fasonBreakdown?.[k];
      if (f?.active) {
        lines.push(
          `   . ${FASON_TYPES[k].label}: ${formatNumber(f.cost, 2)} ${c}`,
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
        `- Takim Asinmasi: ${formatNumber(result.toolingCost, 2)} ${c}`,
      );
      activeTools.forEach((k) => {
        lines.push(
          `   . ${TOOL_TYPES[k].label}: ${formatNumber(result.toolingBreakdown[k].perPartCost, 2)} ${c}`,
        );
      });
    }
    if (result.postProcessingCost > 0) {
      lines.push(
        `- Ek Maliyetler: ${formatNumber(result.postProcessingCost, 2)} ${c}`,
      );
      if (result.coatingCost > 0)
        lines.push(
          `   . Kaplama/Boya: ${formatNumber(result.coatingCost, 2)} ${c}`,
        );
      if (result.logisticsCost > 0)
        lines.push(
          `   . Lojistik/Paketleme: ${formatNumber(result.logisticsCost, 2)} ${c}`,
        );
    }
  }

  lines.push(
    "",
    `- ${advancedMode ? "Uretim Maliyeti" : "Toplam Maliyet"}: ${formatNumber(result.productionCost, 2)} ${c}`,
    `- Kar Marji (%${result.profitMarginPct}): ${formatNumber(result.profitAmount, 2)} ${c}`,
  );

  if (advancedMode && result.taxAmount > 0) {
    lines.push(
      `- Vergi / KDV (%${result.taxRatePct}): ${formatNumber(result.taxAmount, 2)} ${c}`,
    );
  }

  lines.push(
    "",
    `*BIRIM FIYAT: ${formatNumber(result.customerPrice, 2)} ${c}*`,
  );

  if (isBatch) {
    lines.push(
      `*TOPLAM SIPARIS (x${qty}): ${formatNumber(result.totalOrderPrice, 2)} ${c}*`,
    );
  }

  const text = lines.filter((l) => l !== null).join("\n");
  return {
    text,
    url: `https://wa.me/?text=${encodeURIComponent(text)}`,
  };
}
