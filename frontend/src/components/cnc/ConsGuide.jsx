import React, { useState } from "react";
import { ArrowLeft, BookOpen, Box, Grip, BrickWall, PaintBucket } from "lucide-react";
import { formatNumber } from "../../lib/cnc";
import { useI18n } from "../../lib/i18n";

// İnşaat rehberi: hızlı başvuru tabloları. Sarfiyatlar yaklaşık değerlerdir; üretici bilgisi esastır.

const CONCRETE = [
  ["C16/20", "Grobeton, tesviye ve yapısal olmayan işler"],
  ["C20/25", "Saha betonu, bahçe duvarı. Betonarme binada kullanılmaz"],
  ["C25/30", "Betonarme binalarda en düşük sınıf (TBDY 2018)"],
  ["C30/37", "Yüksek ve büyük yapılar, perde duvarlar"],
  ["C35/45", "Köprü, prefabrik, yüksek dayanım isteyen elemanlar"],
  ["C40/50", "Özel yapılar, öngerilmeli elemanlar"],
];

const REBAR_DIAMETERS = [8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 32];
// Nervürlü inşaat demiri birim ağırlığı: d² × π/4 × 7850 kg/m³ = d² / 162,2 (kg/m)
const rebarKgPerM = (d) => (d * d * Math.PI * 7850) / 4 / 1e6;

const WALL_UNITS = [
  ["Gazbeton blok 60×25 cm", "≈ 6,7 adet/m²"],
  ["Bims blok 39×19 cm", "≈ 12,5 adet/m²"],
  ["Yatay delikli tuğla 19×19 cm yüz", "≈ 25 adet/m²"],
  ["Dolu tuğla 19×9×5 cm (yarım tuğla duvar)", "≈ 80 adet/m²"],
];

const MORTARS = [
  ["Duvar harcı", "1 çimento : 4–5 kum (hacimce)"],
  ["Kaba sıva", "1 çimento : 4 kum"],
  ["İnce sıva", "1 çimento : 3 kum (+ kireç)"],
  ["Şap", "300–350 kg çimento / m³ ya da 1 : 3–4"],
];

const CONSUMPTION = [
  ["İç cephe plastik boya", "1 L ≈ 10–12 m² (tek kat), genelde 2 kat"],
  ["Astar", "1 L ≈ 8–10 m²"],
  ["Seramik yapıştırıcı", "3–6 kg/m² (tarak dişi ve karo ebadına göre)"],
  ["Derz dolgu", "0,3–1 kg/m² (derz genişliğine göre)"],
  ["Hazır şap", "≈ 20 kg/m², her 1 cm kalınlık için"],
  ["Makine alçı sıvası", "≈ 8–10 kg/m², her 1 cm kalınlık için"],
  ["Mantolama yapıştırma harcı", "4–5 kg/m²"],
  ["Mantolama sıva harcı (2 kat)", "4–5 kg/m²"],
  ["Mantolama dübeli", "6–8 adet/m²"],
];

const TABS = [
  { id: "concrete", icon: Box, labelKey: "cguide.tab.concrete", label: "Beton" },
  { id: "rebar", icon: Grip, labelKey: "cguide.tab.rebar", label: "Demir" },
  { id: "wall", icon: BrickWall, labelKey: "cguide.tab.wall", label: "Duvar & harç" },
  { id: "consumption", icon: PaintBucket, labelKey: "cguide.tab.consumption", label: "Sarfiyat" },
];

const Card = ({ title, sub, children, testId }) => (
  <section className="glass-card rounded-2xl p-5 sm:p-6" data-testid={testId}>
    {title && <h3 className="text-base font-bold text-slate-50">{title}</h3>}
    {sub && <p className="mb-4 mt-0.5 text-xs text-slate-500">{sub}</p>}
    {children}
  </section>
);

const Rows = ({ rows, mono = false }) => {
  const { px } = useI18n();
  return (
    <div className="overflow-hidden rounded-xl border border-slate-800">
      {rows.map(([a, b], i) => (
        <div key={a} className={`flex gap-3 px-3 py-2.5 ${i ? "border-t border-slate-800/70" : ""}`}>
          <span className={`w-[42%] shrink-0 text-[13px] font-semibold text-slate-100 ${mono ? "font-mono" : ""}`}>{px(a)}</span>
          <span className="min-w-0 flex-1 text-[12.5px] leading-snug text-slate-400">{px(b)}</span>
        </div>
      ))}
    </div>
  );
};

export default function ConsGuide({ onBack }) {
  const { t } = useI18n();
  const [tab, setTab] = useState("concrete");
  return (
    <div className="space-y-4" data-testid="view-cons-guide">
      <div className="flex items-center gap-3">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/60 text-slate-200"
            aria-label={t("guide.back", "Geri")}
            data-testid="cons-guide-back"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
        )}
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-orange-400" />
          <h2 className="text-xl font-bold text-slate-50">{t("cguide.title", "İnşaat rehberi")}</h2>
        </div>
      </div>

      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist">
        {TABS.map(({ id, icon: Icon, labelKey, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
              tab === id ? "border-orange-500 bg-orange-500/15 text-orange-400" : "border-slate-800 bg-slate-900/60 text-slate-300"
            }`}
            data-testid={`cons-guide-tab-${id}`}
          >
            <Icon className="h-4 w-4" />
            {t(labelKey, label)}
          </button>
        ))}
      </div>

      {tab === "concrete" && (
        <Card
          title={t("cguide.concrete.title", "Beton sınıfları")}
          sub={t("cguide.concrete.sub", "Adındaki ilk sayı silindir, ikinci sayı küp numune basınç dayanımıdır (MPa)")}
          testId="cons-guide-concrete"
        >
          <Rows rows={CONCRETE} mono />
          <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
            {t("cguide.concrete.note", "Hazır beton tesisinde reçete sınıfa, kıvama ve katkıya göre değişir. Statik projedeki sınıf esastır.")}
          </p>
        </Card>
      )}

      {tab === "rebar" && (
        <Card
          title={t("cguide.rebar.title", "İnşaat demiri ağırlıkları")}
          sub={t("cguide.rebar.sub", "Birim ağırlık = çap² × 0,00617 kg/m · standart boy 12 m")}
          testId="cons-guide-rebar"
        >
          <div className="overflow-hidden rounded-xl border border-slate-800">
            <div className="grid grid-cols-[0.7fr_1fr_1fr_1.1fr] bg-slate-900/70 px-3 py-2 text-[11px] font-semibold text-slate-400">
              <span>{t("cguide.rebar.d", "Çap")}</span>
              <span className="text-right">kg/m</span>
              <span className="text-right">{t("cguide.rebar.bar", "12 m boy")}</span>
              <span className="text-right">{t("cguide.rebar.perTon", "1 tonda")}</span>
            </div>
            {REBAR_DIAMETERS.map((d) => {
              const kg = rebarKgPerM(d);
              return (
                <div key={d} className="grid grid-cols-[0.7fr_1fr_1fr_1.1fr] border-t border-slate-800/70 px-3 py-2 font-mono text-[13px] tabular-nums text-slate-200">
                  <span className="font-semibold">Ø{d}</span>
                  <span className="text-right">{formatNumber(kg, 3)}</span>
                  <span className="text-right">{formatNumber(kg * 12, 2)} kg</span>
                  <span className="text-right">{formatNumber(1000 / kg, 0)} m</span>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {tab === "wall" && (
        <div className="space-y-4">
          <Card title={t("cguide.wall.title", "Duvar malzemesi tüketimi")} sub={t("cguide.wall.sub", "Derz payı dahil yaklaşık değerler; ebata göre değişir")} testId="cons-guide-wall">
            <Rows rows={WALL_UNITS} />
          </Card>
          <Card title={t("cguide.mortar.title", "Harç ve sıva oranları")} sub={t("cguide.mortar.sub", "Yaklaşık karışım oranları")} testId="cons-guide-mortar">
            <Rows rows={MORTARS} />
          </Card>
        </div>
      )}

      {tab === "consumption" && (
        <Card title={t("cguide.cons.title", "Malzeme sarfiyatları")} sub={t("cguide.cons.sub", "Yaklaşık değerler; üreticinin teknik föyü esastır")} testId="cons-guide-consumption">
          <Rows rows={CONSUMPTION} />
        </Card>
      )}
    </div>
  );
}
