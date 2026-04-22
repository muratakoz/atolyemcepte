import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";
import { formatNumber, TOOL_TYPES, TOOL_KEYS } from "./cnc";

const escape = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[c]);

function buildHTML({
  customerName, projectName, length, width, height,
  material, complexity, result, settings, advancedMode, quoteId, dateStr,
}) {
  const c = settings.currency;
  const rows = [];
  rows.push(`<tr><td class="k">Hammadde</td><td class="v">${formatNumber(result.rawMaterialCost, 2)} ${c}</td></tr>`);
  rows.push(`<tr><td class="k">Hurda Payı (%${result.scrapPct})</td><td class="v">${formatNumber(result.scrapCost, 2)} ${c}</td></tr>`);
  rows.push(
    `<tr><td class="k">İşçilik${advancedMode ? ` (${formatNumber(result.minuteRate, 2)} ${c}/dk)` : ""}</td><td class="v">${formatNumber(result.machiningCost, 2)} ${c}</td></tr>`,
  );
  if (advancedMode) {
    if (result.toolingCost > 0) {
      rows.push(`<tr><td class="k">Takım Aşınması</td><td class="v">${formatNumber(result.toolingCost, 2)} ${c}</td></tr>`);
      TOOL_KEYS.forEach((k) => {
        const t = result.toolingBreakdown[k];
        if (t?.active) {
          rows.push(`<tr><td class="k sub">· ${escape(TOOL_TYPES[k].label)}</td><td class="v muted">${formatNumber(t.perPartCost, 2)} ${c}</td></tr>`);
        }
      });
    }
    if (result.postProcessingCost > 0) {
      rows.push(`<tr><td class="k">Ek İşlemler</td><td class="v">${formatNumber(result.postProcessingCost, 2)} ${c}</td></tr>`);
      if (result.coatingCost > 0)
        rows.push(`<tr><td class="k sub">· Kaplama / Boya</td><td class="v muted">${formatNumber(result.coatingCost, 2)} ${c}</td></tr>`);
      if (result.logisticsCost > 0)
        rows.push(`<tr><td class="k sub">· Lojistik / Paketleme</td><td class="v muted">${formatNumber(result.logisticsCost, 2)} ${c}</td></tr>`);
    }
  }
  rows.push(`<tr class="sep"><td colspan="2"></td></tr>`);
  rows.push(`<tr class="bold"><td class="k">${advancedMode ? "Üretim Maliyeti" : "Toplam Maliyet"}</td><td class="v">${formatNumber(result.productionCost, 2)} ${c}</td></tr>`);
  rows.push(`<tr><td class="k accent">Kâr Marjı (%${result.profitMarginPct})</td><td class="v accent">+ ${formatNumber(result.profitAmount, 2)} ${c}</td></tr>`);
  if (advancedMode && result.taxAmount > 0) {
    rows.push(`<tr><td class="k accent">Vergi / KDV (%${result.taxRatePct})</td><td class="v accent">+ ${formatNumber(result.taxAmount, 2)} ${c}</td></tr>`);
  }

  return `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8" /><title>${escape(quoteId)}</title>
<style>
  @page { size: A4; margin: 16mm; }
  * { box-sizing: border-box; }
  body { font-family: -apple-system, "Helvetica Neue", Arial, sans-serif; color: #0f172a; margin: 0; padding: 0; }
  .header { background: #020617; color: #fff; padding: 20px 24px; display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 3px solid #0ea5e9; }
  .header h1 { font-size: 22px; margin: 0; font-weight: 900; letter-spacing: -0.02em; }
  .header .meta { font-size: 10px; color: #94a3b8; text-align: right; }
  .header .mode { color: #f97316; font-weight: 700; font-size: 11px; margin-top: 4px; }
  .cust { background: #f1f5f9; padding: 14px 18px; margin: 16px 0; border-radius: 6px; display: flex; gap: 36px; }
  .cust .label { font-size: 9px; color: #64748b; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; }
  .cust .val { font-size: 14px; color: #0f172a; font-weight: 600; margin-top: 2px; }
  h2 { font-size: 13px; color: #0f172a; text-transform: uppercase; letter-spacing: 0.08em; margin: 18px 0 6px; padding-bottom: 4px; border-bottom: 1px solid #e2e8f0; }
  table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
  td { padding: 4px 0; }
  td.k { color: #475569; }
  td.k.sub { padding-left: 14px; color: #94a3b8; }
  td.v { text-align: right; color: #0f172a; font-weight: 700; }
  td.v.muted { color: #94a3b8; font-weight: 500; }
  td.k.accent, td.v.accent { color: #f97316; font-weight: 700; }
  tr.bold td { font-weight: 800; font-size: 12.5px; padding-top: 6px; }
  tr.sep td { border-top: 1px solid #cbd5e1; padding: 3px 0; }
  .specs td.k { width: 38%; }
  .quote-box { margin-top: 22px; background: #0f172a; border: 2px solid #f97316; border-radius: 8px; padding: 18px 22px; display: flex; justify-content: space-between; align-items: center; }
  .quote-box .title { color: #94a3b8; font-size: 10px; font-weight: 700; letter-spacing: 0.15em; text-transform: uppercase; }
  .quote-box .price { color: #f97316; font-size: 28px; font-weight: 900; letter-spacing: -0.02em; }
  .footer { margin-top: 20px; font-size: 9px; color: #94a3b8; text-align: center; }
</style></head><body>
  <div class="header">
    <div>
      <h1>CNC TEKLİF FORMU</h1>
      <div style="color:#94a3b8;font-size:10px;margin-top:4px;">Endüstriyel hassasiyette anlık fiyatlandırma</div>
    </div>
    <div class="meta">
      <div>Teklif No: <b style="color:#fff;">${escape(quoteId)}</b></div>
      <div>Tarih: ${escape(dateStr)}</div>
      ${advancedMode ? `<div class="mode">GELİŞMİŞ MOD</div>` : ""}
    </div>
  </div>

  ${customerName || projectName ? `
  <div class="cust">
    ${customerName ? `<div><div class="label">Müşteri</div><div class="val">${escape(customerName)}</div></div>` : ""}
    ${projectName ? `<div><div class="label">Proje / Parça</div><div class="val">${escape(projectName)}</div></div>` : ""}
  </div>` : ""}

  <h2>Parça Özellikleri</h2>
  <table class="specs">
    <tr><td class="k">Malzeme</td><td class="v">${escape(material.label)}</td></tr>
    <tr><td class="k">Karmaşıklık</td><td class="v">${escape(complexity.label)}</td></tr>
    <tr><td class="k">Ölçüler (L × W × H)</td><td class="v">${formatNumber(Number(length),2)} × ${formatNumber(Number(width),2)} × ${formatNumber(Number(height),2)} mm</td></tr>
    <tr><td class="k">Hacim</td><td class="v">${formatNumber(result.volumeCm3,2)} cm³</td></tr>
    <tr><td class="k">Ağırlık</td><td class="v">${formatNumber(result.weightKg,3)} kg</td></tr>
    <tr><td class="k">İşleme Süresi</td><td class="v">${formatNumber(result.machiningTimeMin,2)} dk</td></tr>
  </table>

  <h2>${advancedMode ? "Gerçek Maliyet → Müşteri Teklifi" : "Maliyet → Satış Fiyatı"}</h2>
  <table>${rows.join("")}</table>

  <div class="quote-box">
    <div class="title">${advancedMode ? "Müşteri Teklif Fiyatı (KDV Dahil)" : "Satış Fiyatı (Teklif)"}</div>
    <div class="price">${formatNumber(result.customerPrice,2)} ${c}</div>
  </div>

  <div class="footer">Bu teklif CNC Teklif Panosu mobile tarafından otomatik hesaplanmıştır. Fiyatlar tahmini olup nihai teklif değildir.</div>
</body></html>`;
}

export async function generateAndSharePDF(payload) {
  const now = new Date();
  const quoteId = `CNC-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}`;
  const dateStr = `${now.toLocaleDateString("tr-TR")} ${now.toLocaleTimeString("tr-TR")}`;
  const html = buildHTML({ ...payload, quoteId, dateStr });

  const { uri } = await Print.printToFileAsync({ html, base64: false });

  if (Platform.OS === "web") {
    // expo-print on web returns a blob URL; try window.open
    if (typeof window !== "undefined") window.open(uri, "_blank");
    return { uri, quoteId };
  }

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(uri, {
      mimeType: "application/pdf",
      dialogTitle: `${quoteId}.pdf`,
      UTI: "com.adobe.pdf",
    });
  }
  return { uri, quoteId };
}
