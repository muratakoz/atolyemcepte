import { formatNumber, TOOL_TYPES, TOOL_KEYS } from "./cnc";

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
}) {
  const c = settings.currency;
  const lines = [
    "*CNC TEKLIF OZETI*",
    advancedMode ? "(Gelismis Mod - KDV Dahil)" : null,
    "",
    customerName ? `Musteri: ${customerName}` : null,
    projectName ? `Proje: ${projectName}` : null,
    `Tarih: ${new Date().toLocaleDateString("tr-TR")}`,
    "",
    "*Parca Ozellikleri*",
    `- Malzeme: ${material.label}`,
    `- Olcu: ${length} x ${width} x ${height} mm`,
    `- Karmasiklik: ${complexity.label}`,
    `- Agirlik: ${formatNumber(result.weightKg, 3)} kg`,
    `- Isleme Suresi: ${formatNumber(result.machiningTimeMin, 1)} dk`,
    "",
    "*Maliyet Kalemleri*",
    `- Malzeme (hurda dahil): ${formatNumber(result.materialCost, 2)} ${c}`,
    `- Iscilik: ${formatNumber(result.machiningCost, 2)} ${c}`,
  ];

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
        `- Ek Islemler: ${formatNumber(result.postProcessingCost, 2)} ${c}`,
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
    `*${advancedMode ? "MUSTERI TEKLIF FIYATI" : "SATIS FIYATI"}: ${formatNumber(result.customerPrice, 2)} ${c}*`,
  );

  const text = lines.filter((l) => l !== null).join("\n");
  return {
    text,
    url: `https://wa.me/?text=${encodeURIComponent(text)}`,
  };
}
