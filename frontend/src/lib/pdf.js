import jsPDF from "jspdf";
import { formatNumber } from "./cnc";

// jsPDF core Helvetica font only supports WinAnsi. Map Turkish chars to ASCII.
const TR_MAP = {
  ç: "c", Ç: "C", ğ: "g", Ğ: "G", ı: "i", İ: "I",
  ö: "o", Ö: "O", ş: "s", Ş: "S", ü: "u", Ü: "U",
};
const tr = (s) =>
  String(s ?? "").replace(/[çÇğĞıİöÖşŞüÜ]/g, (c) => TR_MAP[c] || c);

export function generateQuotePDF({
  length,
  width,
  height,
  material,
  complexity,
  result,
  settings,
}) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const now = new Date();
  const dateStr = now.toLocaleDateString("tr-TR");
  const timeStr = now.toLocaleTimeString("tr-TR");
  const quoteId = `CNC-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}`;

  // Header band
  doc.setFillColor(2, 6, 23);
  doc.rect(0, 0, pageW, 32, "F");
  doc.setFillColor(14, 165, 233);
  doc.rect(0, 30, pageW, 2, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("CNC TEKLIF FORMU", 15, 18);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(148, 163, 184);
  doc.text(`Teklif No: ${quoteId}`, pageW - 15, 14, { align: "right" });
  doc.text(`Tarih: ${dateStr} ${timeStr}`, pageW - 15, 20, { align: "right" });

  let y = 45;
  doc.setTextColor(30, 41, 59);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("PARCA OZELLIKLERI", 15, y);
  doc.setDrawColor(226, 232, 240);
  doc.line(15, y + 1.5, pageW - 15, y + 1.5);

  y += 10;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);

  const specs = [
    ["Malzeme", tr(material.label)],
    ["Karmasiklik", tr(complexity.label)],
    ["Uzunluk (L)", `${formatNumber(Number(length), 2)} mm`],
    ["Genislik (W)", `${formatNumber(Number(width), 2)} mm`],
    ["Yukseklik (H)", `${formatNumber(Number(height), 2)} mm`],
    ["Hacim", `${formatNumber(result.volumeCm3, 2)} cm3`],
  ];
  specs.forEach(([k, v]) => {
    doc.setTextColor(100, 116, 139);
    doc.text(k, 15, y);
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.text(v, 80, y);
    doc.setFont("helvetica", "normal");
    y += 7;
  });

  y += 6;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(30, 41, 59);
  doc.text("HESAPLAMA DETAYLARI", 15, y);
  doc.line(15, y + 1.5, pageW - 15, y + 1.5);
  y += 10;

  const rows = [
    ["Tahmini Agirlik", `${formatNumber(result.weightKg, 3)} kg`],
    ["Malzeme Fiyati", `${formatNumber(result.pricePerKg, 2)} ${settings.currency}/kg`],
    ["Malzeme Maliyeti", `${formatNumber(result.materialCost, 2)} ${settings.currency}`],
    ["Isleme Suresi", `${formatNumber(result.machiningTimeMin, 2)} dk`],
    ["Makine Saat Ucreti", `${formatNumber(settings.machineHourlyRate, 2)} ${settings.currency}/saat`],
    ["Isleme Maliyeti", `${formatNumber(result.machiningCost, 2)} ${settings.currency}`],
  ];
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  rows.forEach(([k, v]) => {
    doc.setTextColor(100, 116, 139);
    doc.text(k, 15, y);
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.text(v, 120, y);
    doc.setFont("helvetica", "normal");
    y += 7;
  });

  // Total box
  y += 8;
  doc.setFillColor(15, 23, 42);
  doc.roundedRect(15, y, pageW - 30, 26, 3, 3, "F");
  doc.setDrawColor(249, 115, 22);
  doc.setLineWidth(0.8);
  doc.roundedRect(15, y, pageW - 30, 26, 3, 3, "S");

  doc.setTextColor(148, 163, 184);
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("TOPLAM TEKLIF TUTARI", 22, y + 10);

  doc.setTextColor(249, 115, 22);
  doc.setFontSize(22);
  doc.text(
    `${formatNumber(result.totalQuote, 2)} ${settings.currency}`,
    pageW - 22,
    y + 17,
    { align: "right" },
  );

  // Footer
  doc.setTextColor(148, 163, 184);
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text(
    "Bu teklif otomatik hesaplama yapan CNC Teklif Panosu tarafindan olusturulmustur. Fiyatlar tahmini olup nihai teklif degildir.",
    pageW / 2,
    285,
    { align: "center", maxWidth: pageW - 30 },
  );

  doc.save(`${quoteId}.pdf`);
  return quoteId;
}
