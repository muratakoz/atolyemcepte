// Build a WhatsApp share URL with a human-friendly CNC quote summary (TR).
import { formatNumber } from "./cnc";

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
}) {
  const c = settings.currency;
  const lines = [
    "*CNC TEKLIF OZETI*",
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
    "*Fiyatlandirma*",
    `- Malzeme Maliyeti: ${formatNumber(result.materialCost, 2)} ${c}`,
    `- Iscilik: ${formatNumber(result.machiningCost, 2)} ${c}`,
    `- Toplam Maliyet: ${formatNumber(result.totalCost, 2)} ${c}`,
    `- Kar Marji (%${result.profitMarginPct}): ${formatNumber(result.profitAmount, 2)} ${c}`,
    "",
    `*SATIS FIYATI: ${formatNumber(result.salePrice, 2)} ${c}*`,
  ].filter(Boolean);
  const text = lines.join("\n");
  return {
    text,
    url: `https://wa.me/?text=${encodeURIComponent(text)}`,
  };
}
