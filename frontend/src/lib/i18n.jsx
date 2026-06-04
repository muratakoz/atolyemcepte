// AtölyemCepte — Lightweight i18n (no external dependency)
// 4 dil: tr (default), en, de, ru. Sözlük: yalnızca yüksek görünürlüklü UI string'leri.
// PDF/WhatsApp ve hesap detayları şu an Türkçe kalır (büyük metin hacmi · ayrı sprint).

import React, { createContext, useContext, useEffect, useState, useMemo } from "react";

const STORAGE_KEY = "atolyemcepte_lang_v1";
export const LANGUAGES = [
  { code: "tr", label: "Türkçe", flag: "🇹🇷" },
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "de", label: "Deutsch", flag: "🇩🇪" },
  { code: "ru", label: "Русский", flag: "🇷🇺" },
];

const DICT = {
  tr: {
    "app.subtitle": "Cepteki Atölyen · Çok modüllü maliyet & teklif platformu",
    "header.history": "Geçmiş",
    "header.settings": "Ayarlar",
    "header.advanced": "Gelişmiş Mod",
    "module.cnc": "CNC Talaşlı",
    "module.cnc.sub": "Freze / Torna",
    "module.laser": "Lazer Kesim",
    "module.laser.sub": "Sac / Levha",
    "module.print3d": "3D Baskı",
    "module.print3d.sub": "FDM / SLA / Metal",
    "module.construction": "İnşaat",
    "module.construction.sub": "Kaba · İnce · MEP",
    "module.welding": "Kaynak",
    "module.bending": "Büküm",
    "results.title": "Anlık Hesaplama",
    "results.live": "· CANLI",
    "results.simple": "Basit mod · Anlık teklif",
    "results.advanced": "Gelişmiş mod · Kuruşu kuruşuna maliyet",
    "results.weight": "Ağırlık",
    "results.materialCost": "Malzeme Maliyeti",
    "results.machiningTime": "İşleme Süresi",
    "results.volume": "Hacim",
    "results.netCost": "Gerçek Maliyetiniz / Parça",
    "results.unitPrice": "Birim Fiyat (×1)",
    "results.salePrice": "Satış Fiyatı (Teklif)",
    "results.finalQuote": "Nihai Teklif Tutarı",
    "results.totalOrder": "Toplam Sipariş × ",
    "actions.pdf": "PDF Oluştur",
    "actions.whatsapp": "WhatsApp",
    "actions.save": "Kaydet",
    "profit.title": "Hızlı Kâr Analizi",
    "profit.perUnit": "Net Kâr / Parça",
    "profit.margin": "Kâr Marjı",
    "profit.total": "Toplam Kâr × ",
    "profit.low": "Düşük Kâr · Marj İnce",
    "profit.mid": "Orta Kâr",
    "profit.healthy": "Sağlıklı Kâr",
    "profit.high": "Yüksek Kâr · Premium",
    "footer.copyright": "© AtölyemCepte · Cepteki Atölyen",
    "footer.disclaimer": "Hesaplamalar tahmini olup bilgilendirme amaçlıdır.",
  },
  en: {
    "app.subtitle": "Your Workshop in Your Pocket · Multi-module cost & quote platform",
    "header.history": "History",
    "header.settings": "Settings",
    "header.advanced": "Advanced Mode",
    "module.cnc": "CNC Machining",
    "module.cnc.sub": "Milling / Turning",
    "module.laser": "Laser Cutting",
    "module.laser.sub": "Sheet Metal",
    "module.print3d": "3D Printing",
    "module.print3d.sub": "FDM / SLA / Metal",
    "module.construction": "Construction",
    "module.construction.sub": "Structure · Finish · MEP",
    "module.welding": "Welding",
    "module.bending": "Bending",
    "results.title": "Live Calculation",
    "results.live": "· LIVE",
    "results.simple": "Simple mode · Quick quote",
    "results.advanced": "Advanced · Penny-precise cost",
    "results.weight": "Weight",
    "results.materialCost": "Material Cost",
    "results.machiningTime": "Machining Time",
    "results.volume": "Volume",
    "results.netCost": "Your Real Cost / Part",
    "results.unitPrice": "Unit Price (×1)",
    "results.salePrice": "Sale Price (Quote)",
    "results.finalQuote": "Final Quote Amount",
    "results.totalOrder": "Total Order × ",
    "actions.pdf": "Generate PDF",
    "actions.whatsapp": "WhatsApp",
    "actions.save": "Save",
    "profit.title": "Quick Profit Analysis",
    "profit.perUnit": "Net Profit / Part",
    "profit.margin": "Profit Margin",
    "profit.total": "Total Profit × ",
    "profit.low": "Low Profit · Thin Margin",
    "profit.mid": "Medium Profit",
    "profit.healthy": "Healthy Profit",
    "profit.high": "High Profit · Premium",
    "footer.copyright": "© AtölyemCepte · Your Workshop in Pocket",
    "footer.disclaimer": "Calculations are estimates for informational purposes.",
  },
  de: {
    "app.subtitle": "Deine Werkstatt in der Tasche · Modulare Kalkulationsplattform",
    "header.history": "Verlauf",
    "header.settings": "Einstellungen",
    "header.advanced": "Erweiterter Modus",
    "module.cnc": "CNC-Bearbeitung",
    "module.cnc.sub": "Fräsen / Drehen",
    "module.laser": "Laserschneiden",
    "module.laser.sub": "Blech",
    "module.print3d": "3D-Druck",
    "module.print3d.sub": "FDM / SLA / Metall",
    "module.construction": "Bauwesen",
    "module.construction.sub": "Rohbau · Ausbau · MEP",
    "module.welding": "Schweißen",
    "module.bending": "Biegen",
    "results.title": "Live-Berechnung",
    "results.live": "· LIVE",
    "results.simple": "Einfacher Modus · Schnellangebot",
    "results.advanced": "Erweitert · Cent-genaue Kosten",
    "results.weight": "Gewicht",
    "results.materialCost": "Materialkosten",
    "results.machiningTime": "Bearbeitungszeit",
    "results.volume": "Volumen",
    "results.netCost": "Ihre Echtkosten / Teil",
    "results.unitPrice": "Stückpreis (×1)",
    "results.salePrice": "Verkaufspreis (Angebot)",
    "results.finalQuote": "Endgültiger Angebotsbetrag",
    "results.totalOrder": "Gesamtauftrag × ",
    "actions.pdf": "PDF erstellen",
    "actions.whatsapp": "WhatsApp",
    "actions.save": "Speichern",
    "profit.title": "Schnelle Gewinnanalyse",
    "profit.perUnit": "Nettogewinn / Teil",
    "profit.margin": "Gewinnmarge",
    "profit.total": "Gesamtgewinn × ",
    "profit.low": "Niedriger Gewinn · Dünne Marge",
    "profit.mid": "Mittlerer Gewinn",
    "profit.healthy": "Gesunder Gewinn",
    "profit.high": "Hoher Gewinn · Premium",
    "footer.copyright": "© AtölyemCepte · Werkstatt in der Tasche",
    "footer.disclaimer": "Berechnungen sind Schätzungen zu Informationszwecken.",
  },
  ru: {
    "app.subtitle": "Мастерская в кармане · Многомодульная платформа расчёта и КП",
    "header.history": "История",
    "header.settings": "Настройки",
    "header.advanced": "Расширенный режим",
    "module.cnc": "ЧПУ обработка",
    "module.cnc.sub": "Фрезер / Токарь",
    "module.laser": "Лазерная резка",
    "module.laser.sub": "Листовой металл",
    "module.print3d": "3D-печать",
    "module.print3d.sub": "FDM / SLA / Металл",
    "module.construction": "Строительство",
    "module.construction.sub": "Каркас · Отделка · MEP",
    "module.welding": "Сварка",
    "module.bending": "Гибка",
    "results.title": "Мгновенный расчёт",
    "results.live": "· LIVE",
    "results.simple": "Простой режим · Быстрое КП",
    "results.advanced": "Расширенный · Точная себестоимость",
    "results.weight": "Вес",
    "results.materialCost": "Стоимость материала",
    "results.machiningTime": "Время обработки",
    "results.volume": "Объём",
    "results.netCost": "Ваша себестоимость / шт.",
    "results.unitPrice": "Цена за шт. (×1)",
    "results.salePrice": "Цена продажи (КП)",
    "results.finalQuote": "Итоговая сумма КП",
    "results.totalOrder": "Общий заказ × ",
    "actions.pdf": "Создать PDF",
    "actions.whatsapp": "WhatsApp",
    "actions.save": "Сохранить",
    "profit.title": "Быстрый анализ прибыли",
    "profit.perUnit": "Чистая прибыль / шт.",
    "profit.margin": "Маржа прибыли",
    "profit.total": "Общая прибыль × ",
    "profit.low": "Низкая прибыль · Тонкая маржа",
    "profit.mid": "Средняя прибыль",
    "profit.healthy": "Здоровая прибыль",
    "profit.high": "Высокая прибыль · Премиум",
    "footer.copyright": "© AtölyemCepte · Мастерская в кармане",
    "footer.disclaimer": "Расчёты являются оценочными и предназначены для информации.",
  },
};

const I18nContext = createContext({ lang: "tr", t: (k) => k, setLang: () => {} });

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored && DICT[stored]) return stored;
    } catch {
      /* ignore */
    }
    return "tr";
  });
  const setLang = (code) => {
    if (!DICT[code]) return;
    setLangState(code);
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch {
      /* ignore */
    }
  };
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const value = useMemo(
    () => ({
      lang,
      setLang,
      t: (key, fallback) => DICT[lang]?.[key] ?? DICT.tr[key] ?? fallback ?? key,
    }),
    [lang],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
