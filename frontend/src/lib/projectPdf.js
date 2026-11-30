// İnşaat keşif (çok kalemli) teklif PDF'i
// variant "customer": müşteriye giden teklif (kalem fiyatları KDV hariç, maliyet ve kâr gizli)
// variant "internal": iç maliyet raporu (malzeme, işçilik, öngörülmeyen gider ve kâr görünür)
import jsPDF from "jspdf";
import { workshopName, loadWorkshop } from "./brand";
import { LOGO_PNG } from "./brandLogo";
import { formatNumber } from "./cnc";
import { ensureRobotoFont, installRobotoFont } from "./pdfFonts";
import { CONSTRUCTION_SUBMODULES } from "./constructionModules";
import { itemSummary } from "./consProject";
import { getTranslator } from "./i18n";

const LOCALES = { tr: "tr-TR", en: "en-GB", de: "de-DE", ru: "ru-RU" };
// "{n} gün" gibi kalıplardaki {ad} yerlerini doldurur
const fill = (s, vars) => String(s).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ""));

const TR_MAP = { ç: "c", Ç: "C", ğ: "g", Ğ: "G", ı: "i", İ: "I", ö: "o", Ö: "O", ş: "s", Ş: "S", ü: "u", Ü: "U" };

export async function generateProjectPDF({
  customerName,
  projectName,
  project, // calculateConstructionProject sonucu
  items, // kayıtlı kalemler (ölçü özeti için)
  settings,
  variant = "customer",
  watermark = false,
}) {
  const isCustomer = variant !== "internal";
  const { t, px, lang } = getTranslator();
  const loc = LOCALES[lang] || "tr-TR";
  const ws = loadWorkshop() || {};
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  let uni = false;
  try {
    uni = installRobotoFont(doc, await ensureRobotoFont());
  } catch {
    uni = false;
  }
  const FONT = uni ? "Roboto" : "helvetica";
  const tr = (s) => {
    const str = String(s ?? "");
    return uni ? str : str.replace(/[çÇğĞıİöÖşŞüÜ]/g, (ch) => TR_MAP[ch] || ch);
  };
  const c = settings.currency || "₺";
  const money = (v) => `${formatNumber(v, 2)} ${c}`;
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const quoteId = `KESIF-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;

  // ---- Başlık ----
  const header = () => {
    doc.setFillColor(11, 16, 32);
    doc.rect(0, 0, pageW, 32, "F");
    doc.setFillColor(249, 115, 22);
    doc.rect(0, 30, pageW, 2, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont(FONT, "bold");
    doc.setFontSize(19);
    doc.text(tr(isCustomer ? t("ppdf.title", "KEŞİF VE FİYAT TEKLİFİ") : t("ppdf.titleInternal", "KEŞİF · İÇ MALİYET RAPORU")), 15, 18);
    const firm = workshopName();
    if (firm) {
      doc.setFontSize(10);
      doc.setTextColor(253, 186, 116);
      doc.text(tr(firm), 15, 26);
    }
    doc.setFont(FONT, "normal");
    doc.setFontSize(9);
    doc.setTextColor(148, 163, 184);
    doc.text(`${tr(t("ppdf.no", "Teklif No"))}: ${quoteId}`, pageW - 15, 14, { align: "right" });
    doc.text(`${tr(t("quotes.row.date", "Tarih"))}: ${now.toLocaleDateString(loc)}`, pageW - 15, 20, { align: "right" });
  };
  header();
  let y = 42;
  const ensure = (h) => {
    if (y + h > pageH - 30) {
      doc.addPage();
      header();
      y = 42;
    }
  };

  if (customerName || projectName) {
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(15, y, pageW - 30, 18, 2, 2, "F");
    doc.setFontSize(9);
    if (customerName) {
      doc.setFont(FONT, "bold");
      doc.setTextColor(71, 85, 105);
      doc.text(tr(t("quotes.row.customer", "Müşteri")), 20, y + 7);
      doc.setFont(FONT, "normal");
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(11);
      doc.text(tr(customerName), 20, y + 14);
    }
    if (projectName) {
      doc.setFont(FONT, "bold");
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      doc.text(tr(t("ppdf.project", "Proje")), pageW / 2 + 5, y + 7);
      doc.setFont(FONT, "normal");
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(11);
      doc.text(tr(projectName), pageW / 2 + 5, y + 14);
    }
    y += 28;
  }

  const section = (title) => {
    ensure(14);
    doc.setFont(FONT, "bold");
    doc.setFontSize(12);
    doc.setTextColor(30, 41, 59);
    doc.text(tr(title), 15, y);
    doc.setDrawColor(226, 232, 240);
    doc.line(15, y + 1.5, pageW - 15, y + 1.5);
    y += 8;
  };

  // ---- Kalem tablosu ----
  section(isCustomer ? t("ppdf.items", "İŞ KALEMLERİ") : t("ppdf.itemsCost", "İŞ KALEMLERİ · MALİYET"));
  const colNo = 15;
  const colName = 23;
  const nameW = isCustomer ? 112 : 70;
  doc.setFont(FONT, "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text("#", colNo, y);
  doc.text(tr(t("ppdf.item", "Kalem")), colName, y);
  if (isCustomer) {
    doc.text(tr(t("ppdf.amountExVat", "Tutar (KDV hariç)")), pageW - 15, y, { align: "right" });
  } else {
    doc.text(tr(t("quotes.row.material", "Malzeme")), 120, y, { align: "right" });
    doc.text(tr(t("ppdf.labor", "İşçilik")), 145, y, { align: "right" });
    doc.text(tr(t("ppdf.equipLog", "Ekipman+Nakl.")), 170, y, { align: "right" });
    doc.text(tr(t("ppdf.cost", "Maliyet")), pageW - 15, y, { align: "right" });
  }
  y += 2;
  doc.setDrawColor(203, 213, 225);
  doc.line(15, y, pageW - 15, y);
  y += 5;

  project.lines.forEach((l, i) => {
    const it = (items || []).find((x) => x.id === l.id);
    const sub = CONSTRUCTION_SUBMODULES[l.subId];
    const detail = [it ? px(itemSummary(sub, it.values)) : "", l.quantity > 1 ? `× ${l.quantity}` : ""].filter(Boolean).join(" ");
    const title = l.title === l.subLabel ? px(l.title) : l.title;
    const nameLines = doc.splitTextToSize(tr(title), nameW);
    const detLines = detail ? doc.splitTextToSize(tr(`${l.title !== l.subLabel ? `${px(l.subLabel)} · ` : ""}${detail}`), nameW) : [];
    const h = nameLines.length * 4.6 + detLines.length * 4 + 3;
    ensure(h);
    doc.setFont(FONT, "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text(String(i + 1), colNo, y);
    doc.setTextColor(15, 23, 42);
    doc.setFont(FONT, "bold");
    doc.text(nameLines, colName, y);
    doc.setFont(FONT, "bold");
    if (isCustomer) {
      doc.text(money(l.salePrice), pageW - 15, y, { align: "right" });
    } else {
      doc.setFont(FONT, "normal");
      doc.text(formatNumber(l.materialCost, 0), 120, y, { align: "right" });
      doc.text(formatNumber(l.laborCost, 0), 145, y, { align: "right" });
      doc.text(formatNumber(l.equipmentCost + l.logisticsCost, 0), 170, y, { align: "right" });
      doc.setFont(FONT, "bold");
      doc.text(formatNumber(l.cost, 0), pageW - 15, y, { align: "right" });
    }
    let yy = y + nameLines.length * 4.6;
    if (detLines.length) {
      doc.setFont(FONT, "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text(detLines, colName, yy - 0.6);
      yy += detLines.length * 4;
    }
    y = yy + 1;
    doc.setDrawColor(241, 245, 249);
    doc.line(15, y - 2.5, pageW - 15, y - 2.5);
    y += 1.5;
  });

  // ---- Toplamlar ----
  const row = (k, v, bold = false, color) => {
    ensure(7);
    doc.setFont(FONT, bold ? "bold" : "normal");
    doc.setFontSize(bold ? 10.5 : 10);
    doc.setTextColor(...(color || (bold ? [15, 23, 42] : [71, 85, 105])));
    doc.text(tr(k), 15, y);
    doc.setFont(FONT, "bold");
    doc.text(tr(v), pageW - 15, y, { align: "right" });
    y += 6;
  };
  y += 2;
  if (isCustomer) {
    if (project.setupSale > 0) row(t("ppdf.setupSale", "Proje hazırlık ve mobilizasyon"), money(project.setupSale));
    row(t("ppdf.subtotal", "Ara toplam (KDV hariç)"), money(project.subtotalBeforeTax), true);
    if (project.taxRatePct > 0) row(`${t("ppdf.vat", "KDV")} (%${project.taxRatePct})`, money(project.taxAmount));
  } else {
    row(t("ppdf.itemsTotal", "Kalemler toplam maliyeti"), money(project.itemsCost));
    if (project.setupCost > 0) row(t("proj.t.setup", "Proje hazırlık"), money(project.setupCost));
    row(`${t("proj.contingency", "Öngörülmeyen giderler")} (%${project.contingencyPct})`, money(project.contingencyAmount));
    row(t("ppdf.totalCost", "Toplam maliyet"), money(project.productionCost), true);
    row(`${t("proj.t.profit", "Kâr")} (%${project.profitMarginPct})`, `+ ${money(project.profitAmount)}`, false, [234, 88, 12]);
    if (project.taxRatePct > 0) row(`${t("ppdf.vat", "KDV")} (%${project.taxRatePct})`, `+ ${money(project.taxAmount)}`);
  }

  // Genel toplam kutusu
  ensure(30);
  y += 2;
  doc.setFillColor(15, 23, 42);
  doc.roundedRect(15, y, pageW - 30, 22, 3, 3, "F");
  doc.setDrawColor(249, 115, 22);
  doc.setLineWidth(0.8);
  doc.roundedRect(15, y, pageW - 30, 22, 3, 3, "S");
  doc.setLineWidth(0.2);
  doc.setFont(FONT, "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(148, 163, 184);
  doc.text(tr(project.taxRatePct > 0 ? t("ppdf.grandVat", "GENEL TOPLAM (KDV DAHİL)") : t("ppdf.grand", "GENEL TOPLAM")), 22, y + 13);
  doc.setFontSize(20);
  doc.setTextColor(255, 255, 255);
  doc.text(money(project.grandTotal), pageW - 22, y + 14.5, { align: "right" });
  y += 30;

  // ---- Ödeme planı ----
  const payNames = {
    advance: t("ppdf.pay.advance", "Avans (sözleşmede)"),
    progress: t("ppdf.pay.progress", "Ara hakediş (iş ilerledikçe)"),
    final: t("proj.pay.final", "Teslimde"),
  };
  const pays = project.payment.filter((p) => p.pct > 0);
  if (pays.length) {
    section(t("ppdf.payment", "ÖDEME PLANI"));
    pays.forEach((p) => row(`${payNames[p.key]} · %${formatNumber(p.pct, 0)}`, money(p.amount)));
    y += 2;
  }

  // ---- Koşullar ----
  section(t("pdf.conditions", "KOŞULLAR"));
  doc.setFont(FONT, "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  const days = Math.max(1, Number(ws.validityDays) || 15);
  const until = new Date(now.getTime() + days * 86400000).toLocaleDateString(loc);
  const conds = [
    fill(t("pdf.cond.valid", "Bu teklif {until} tarihine kadar ({days} gün) geçerlidir."), { until, days }),
    project.workDays > 0
      ? fill(t("ppdf.cond.duration", "Tahmini iş süresi: yaklaşık {n} iş günü (1 usta + 1 yardımcı ile; ekip büyüdükçe kısalır)."), { n: Math.max(1, Math.ceil(project.workDays)) })
      : null,
    t("ppdf.cond.qty", "Miktarlar keşif ölçülerine göredir; uygulamada ölçü değişirse fark birim fiyat üzerinden hesaplanır."),
    ws.delivery ? `${t("welcome.delivery", "Teslim süresi")}: ${ws.delivery}` : null,
    ws.note || null,
  ].filter(Boolean);
  conds.forEach((ln) => {
    const lines = doc.splitTextToSize(tr(`• ${ln}`), pageW - 30);
    ensure(lines.length * 5 + 1);
    doc.text(lines, 15, y);
    y += lines.length * 5 + 0.5;
  });
  const contact = [workshopName(), ws.phone, ws.email, ws.address].filter(Boolean).join("  ·  ");
  if (contact && isCustomer) {
    ensure(10);
    y += 3;
    doc.setFont(FONT, "bold");
    doc.setTextColor(194, 65, 12);
    doc.text(tr(contact), 15, y, { maxWidth: pageW - 30 });
  }

  // ---- Alt bilgi (her sayfa) ----
  const total = doc.internal.getNumberOfPages();
  for (let pg = 1; pg <= total; pg += 1) {
    doc.setPage(pg);
    const fy = 272;
    doc.setDrawColor(226, 232, 240);
    doc.line(15, fy - 4, pageW - 15, fy - 4);
    try {
      doc.addImage(LOGO_PNG, "PNG", 15, fy - 1, 9, 9);
    } catch {
      /* logo yoksa yazı kalır */
    }
    doc.setFont(FONT, "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(tr("Atölyem"), 26.5, fy + 3.5);
    const w = doc.getTextWidth(tr("Atölyem"));
    doc.setTextColor(47, 107, 255);
    doc.text("Cepte", 26.5 + w, fy + 3.5);
    doc.setFont(FONT, "normal");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(`${pg} / ${total}`, pageW - 15, fy + 3.5, { align: "right" });
    if (watermark) {
      doc.setFont(FONT, "bold");
      doc.setFontSize(46);
      doc.setTextColor(226, 232, 240);
      if (typeof doc.setGState === "function") doc.setGState(new doc.GState({ opacity: 0.14 }));
      doc.text(tr("AtölyemCepte"), pageW / 2, pageH / 2, { align: "center", angle: 38 });
      if (typeof doc.setGState === "function") doc.setGState(new doc.GState({ opacity: 1 }));
    }
  }

  const fileName = isCustomer ? `${quoteId}.pdf` : `${quoteId}-ic-maliyet.pdf`;
  return { id: quoteId, fileName, blob: doc.output("blob") };
}
