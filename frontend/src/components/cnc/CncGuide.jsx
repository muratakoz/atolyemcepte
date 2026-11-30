import React, { useMemo, useState } from "react";
import { ArrowLeft, Gauge, Hexagon, Layers3, Target, BookOpen, Move3d } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { MATERIALS, MATERIAL_KEYS, formatNumber } from "../../lib/cnc";
import {
  CUTTING_DATA,
  TOOL_MATERIALS,
  MILL_TYPES,
  cuttingCalc,
  METRIC_COARSE,
  METRIC_FINE,
  MATERIAL_NOTES,
  ISO2768,
  ISO286,
  FITS,
  ROUGHNESS,
  LATHE_AXES,
  LATHE_CONFIGS,
} from "../../lib/cncGuide";
import { useI18n } from "../../lib/i18n";

const TABS = [
  { id: "speeds", icon: Gauge, labelKey: "guide.tab.speeds", label: "Devir & ilerleme" },
  { id: "threads", icon: Hexagon, labelKey: "guide.tab.threads", label: "Diş tablosu" },
  { id: "materials", icon: Layers3, labelKey: "guide.tab.materials", label: "Malzemeler" },
  { id: "tolerances", icon: Target, labelKey: "guide.tab.tolerances", label: "Toleranslar" },
  { id: "axes", icon: Move3d, labelKey: "guide.tab.axes", label: "Torna eksenleri" },
];

const Card = ({ title, sub, children, testId }) => (
  <section className="glass-card rounded-2xl p-5 sm:p-6" data-testid={testId}>
    {title && <h3 className="text-base font-bold text-slate-50">{title}</h3>}
    {sub && <p className="mb-4 mt-0.5 text-xs text-slate-500">{sub}</p>}
    {children}
  </section>
);

// Basit tablo: ilk satır başlık
const Table = ({ head, rows, cols, testId, mono = true }) => (
  <div className="overflow-x-auto rounded-xl border border-slate-800" data-testid={testId}>
    <div style={{ minWidth: 300 }}>
      <div
        className="grid bg-slate-900/70 px-3 py-2 text-[11px] font-semibold text-slate-400"
        style={{ gridTemplateColumns: cols }}
      >
        {head.map((h, i) => (
          <span key={i} className={i > 0 ? "text-right" : ""}>
            {h}
          </span>
        ))}
      </div>
      {rows.map((r, ri) => (
        <div
          key={ri}
          className={`grid items-center border-t border-slate-800/70 px-3 py-2 text-[13px] text-slate-200 ${mono ? "font-mono tabular-nums" : ""}`}
          style={{ gridTemplateColumns: cols }}
        >
          {r.map((c, i) => (
            <span key={i} className={i > 0 ? "text-right" : "font-semibold"}>
              {c}
            </span>
          ))}
        </div>
      ))}
    </div>
  </div>
);

function SpeedsTab() {
  const { t, px } = useI18n();
  const keys = MATERIAL_KEYS.filter((k) => CUTTING_DATA[k]);
  const [mat, setMat] = useState("aluminum");
  const [op, setOp] = useState("mill");
  const [tool, setTool] = useState("carbide");
  const [dia, setDia] = useState("10");
  const [z, setZ] = useState("3");
  const [millType, setMillTypeRaw] = useState("end");
  const [vcO, setVcO] = useState("");
  const [chipO, setChipO] = useState("");
  const isInsert = op === "mill" && millType === "insert";
  // Parmak/uçlu freze değişince tipik çap ve diş sayısı önerilir
  const setMillType = (mt) => {
    setMillTypeRaw(mt);
    if (mt === "insert") {
      setDia("50");
      setZ("5");
      if (tool === "hss") setTool("carbide");
    } else {
      setDia("10");
      setZ("3");
    }
  };
  // Kesici uçlar HSS olmaz
  const toolOptions = Object.values(TOOL_MATERIALS).filter((tm) => !(isInsert && tm.key === "hss"));
  // Malzeme, işlem veya takım değişince kullanıcının girdiği katalog değerleri sıfırlanır
  React.useEffect(() => {
    setVcO("");
    setChipO("");
  }, [mat, op, tool, millType]);
  const r = useMemo(
    () => cuttingCalc({ materialKey: mat, diameter: dia, flutes: z, op, tool, millType, vcOverride: vcO, chipOverride: chipO }),
    [mat, dia, z, op, tool, millType, vcO, chipO],
  );
  const ok = r && !r.needsCatalog && !r.unsupported;
  const n0 = (v) => formatNumber(Math.round(v), 0);

  return (
    <Card
      title={t("guide.speeds.title", "Devir ve ilerleme hesaplayıcı")}
      sub={t("guide.speeds.sub", "Takım çapı ve malzemeye göre başlangıç değerleri")}
      testId="guide-speeds"
    >
      <div className="segmented mb-3 grid-cols-3">
        <button type="button" data-active={op === "mill"} onClick={() => setOp("mill")} data-testid="guide-op-mill">
          {t("guide.op.mill", "Freze")}
        </button>
        <button type="button" data-active={op === "drill"} onClick={() => setOp("drill")} data-testid="guide-op-drill">
          {t("guide.op.drill", "Matkap")}
        </button>
        <button type="button" data-active={op === "turn"} onClick={() => setOp("turn")} data-testid="guide-op-turn">
          {t("guide.op.turn", "Torna")}
        </button>
      </div>
      {op === "mill" && (
        <div className="segmented mb-3 grid-cols-2" data-testid="guide-mill-type">
          {Object.values(MILL_TYPES).map((mt) => (
            <button key={mt.key} type="button" data-active={millType === mt.key} onClick={() => setMillType(mt.key)} data-testid={`guide-mill-${mt.key}`}>
              {t(mt.labelKey, mt.label)}
            </button>
          ))}
        </div>
      )}
      <div className={`segmented mb-4 ${toolOptions.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
        {toolOptions.map((tm) => (
          <button key={tm.key} type="button" data-active={tool === tm.key} onClick={() => setTool(tm.key)} data-testid={`guide-tool-${tm.key}`}>
            {t(tm.labelKey, tm.label)}
          </button>
        ))}
      </div>

      <label className="label-tech mb-2 block">{t("input.material")}</label>
      <Select value={mat} onValueChange={setMat}>
        <SelectTrigger className="mb-4 h-12 w-full border-slate-800 bg-slate-950/90 font-semibold text-slate-100" data-testid="guide-material">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="max-h-[360px] border-slate-800 bg-slate-950/95">
          {keys.map((k) => (
            <SelectItem key={k} value={k}>
              {t(MATERIALS[k].labelKey, MATERIALS[k].label)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className={`grid gap-3 ${op === "mill" ? "grid-cols-2" : "grid-cols-1"}`}>
        <div>
          <label className="label-tech mb-2 block">
            {op === "turn" ? t("guide.workDia", "İş parçası çapı") : t("guide.dia", "Takım çapı")}
          </label>
          <div className="relative">
            <input type="number" inputMode="decimal" min="0.5" step="0.5" value={dia} onChange={(e) => setDia(e.target.value)} className="dim-input h-12 w-full rounded-lg px-4" data-testid="guide-dia" />
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-500">mm</span>
          </div>
        </div>
        {op === "mill" && (
          <div>
            <label className="label-tech mb-2 block">
              {isInsert ? t("guide.inserts", "Uç sayısı") : t("guide.flutes", "Ağız sayısı")}
            </label>
            <input type="number" inputMode="numeric" min="1" step="1" value={z} onChange={(e) => setZ(e.target.value)} className="dim-input h-12 w-full rounded-lg px-4" data-testid="guide-flutes" />
          </div>
        )}
      </div>

      {r && (
        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/50 p-3" data-testid="guide-overrides">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-200">
              {t("guide.catalog", "Takım kataloğundaki değer")}
            </span>
            {(vcO || chipO) && (
              <button
                type="button"
                onClick={() => {
                  setVcO("");
                  setChipO("");
                }}
                className="text-[11px] font-semibold text-sky-500 underline underline-offset-2"
                data-testid="guide-reset"
              >
                {t("guide.useTable", "Tablo değerine dön")}
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="block">
              <span className="mb-1 block text-[11px] text-slate-500">{px("Vc (m/dk)")}</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                value={vcO}
                placeholder={r.vcTable > 0 ? String(Math.round(r.vcTable)) : t("guide.enter", "girin")}
                onChange={(e) => setVcO(e.target.value)}
                className="num-sm w-full"
                data-testid="guide-vc"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] text-slate-500">
                {px(op === "mill" ? (isInsert ? "fz (mm/uç)" : "fz (mm/diş)") : "f (mm/dev)")}
              </span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="0.005"
                value={chipO}
                placeholder={r.chipTable > 0 ? String(Math.round(r.chipTable * 1000) / 1000) : ""}
                onChange={(e) => setChipO(e.target.value)}
                className="num-sm w-full"
                data-testid="guide-chip"
              />
            </label>
          </div>
          {tool === "other" && (
            <p className="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-2 text-[11.5px] leading-relaxed text-slate-300" data-testid="guide-other-note">
              {t("guide.otherNote", "Sermet, seramik, CBN ve PCD (elmas) takımların kesme hızı malzemeye göre çok değişir. Takımınızın kataloğundaki Vc değerini girin.")}
            </p>
          )}
          {r.unsupported && (
            <p className="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-2 text-[11.5px] leading-relaxed text-slate-300" data-testid="guide-unsupported">
              {t("guide.unsupported", "Bu malzeme genelde kesici uçla işlenmez (ahşap ve MDF parmak frezeyle işlenir). Yine de kullanıyorsanız katalog değerini girin.")}
            </p>
          )}
          <p className={`mt-2 text-[11px] leading-relaxed text-slate-500 ${tool === "other" && !vcO ? "hidden" : ""}`}>
            {vcO || chipO
              ? t("guide.usingCatalog", "Sizin girdiğiniz değerle hesaplanıyor.")
              : t("guide.usingTable", "Boş bırakılırsa genel tablo değeri (gri yazan) kullanılır. Takımınızın kataloğundaki değeri yazarsanız hesap ona göre yapılır.")}
          </p>
        </div>
      )}

      {ok ? (
        <div className="mt-5 grid grid-cols-2 gap-3" data-testid="guide-speeds-result">
          <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-4">
            <div className="text-[11px] font-semibold text-slate-400">{t("guide.rpm", "Devir (n)")}</div>
            <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-50">{n0(r.rpm)}</div>
            <div className="font-mono text-[11px] text-slate-500">{px("dev/dk")}</div>
          </div>
          <div className="rounded-xl border border-orange-500/30 bg-orange-500/10 p-4">
            <div className="text-[11px] font-semibold text-slate-400">{t("guide.feed", "İlerleme (Vf)")}</div>
            <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-50">{n0(r.feed)}</div>
            <div className="font-mono text-[11px] text-slate-500">{px("mm/dk")}</div>
          </div>
          <div className="col-span-2 rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3 font-mono text-[12px] leading-relaxed text-slate-400">
            Vc = {n0(r.vc)} {px("m/dk")}
            {op === "mill" ? <> · fz = {formatNumber(r.fz, 3)} {px(isInsert ? "mm/uç" : "mm/diş")}</> : <> · f = {formatNumber(r.feedPerRev, 3)} {px("mm/dev")}</>}
            <br />n = 1000 × Vc ÷ (π × D)
            {op === "mill" ? <> · Vf = n × z × fz</> : <> · Vf = n × f</>}
          </div>
        </div>
      ) : (
        <p className="mt-4 text-sm text-slate-500" data-testid="guide-speeds-empty">
          {r && (r.needsCatalog || r.unsupported)
            ? t("guide.speeds.needVc", "Hesap için yukarıya Vc değerini girin.")
            : t("guide.speeds.empty", "Takım çapını girin.")}
        </p>
      )}
      <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
        {t("guide.speeds.note", "Yaklaşık başlangıç değerleridir. Takım üreticisinin kataloğunu, makinenin gücünü ve bağlama rijitliğini göz önünde bulundurun; ilk parçada %70 ile başlayıp artırın.")}
      </p>
    </Card>
  );
}

function ThreadsTab() {
  const { t, px } = useI18n();
  const f = (v) => String(v).replace(".", ",");
  return (
    <div className="space-y-4">
      <Card
        title={t("guide.threads.coarse", "Metrik kaba diş")}
        sub={t("guide.threads.coarse.sub", "Kılavuz matkabı ve vida geçiş deliği (orta seri)")}
        testId="guide-threads-coarse"
      >
        <Table
          head={[t("guide.th.size", "Diş"), t("guide.th.pitch", "Hatve"), t("guide.th.drill", "Kılavuz Ø"), t("guide.th.clear", "Geçiş Ø")]}
          cols="1fr 1fr 1.2fr 1.2fr"
          rows={METRIC_COARSE.map(([s, p, d, c]) => [s, f(p), f(d), f(c)])}
        />
      </Card>
      <Card title={t("guide.threads.fine", "Metrik ince diş")} sub={t("guide.threads.fine.sub", "Kılavuz matkabı ≈ diş çapı − hatve")} testId="guide-threads-fine">
        <Table
          head={[t("guide.th.size", "Diş"), t("guide.th.pitch", "Hatve"), t("guide.th.drill", "Kılavuz Ø")]}
          cols="1.4fr 1fr 1.2fr"
          rows={METRIC_FINE.map(([s, p, d]) => [s, f(p), f(d)])}
        />
      </Card>
    </div>
  );
}

function MaterialsTab() {
  const { t, px } = useI18n();
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" data-testid="guide-materials">
      {MATERIAL_KEYS.map((k) => {
        const m = MATERIALS[k];
        const cd = CUTTING_DATA[k];
        return (
          <div key={k} className="glass-card rounded-2xl p-4">
            <div className="flex items-start justify-between gap-3">
              <h4 className="text-sm font-bold text-slate-50">{t(m.labelKey, m.label)}</h4>
              <span className="shrink-0 rounded-md bg-slate-900/70 px-2 py-0.5 font-mono text-[10px] text-slate-400">
                {t(`cat.${m.category}`, m.category)}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-slate-400">
              <span>ρ {m.density} g/cm³</span>
              <span>μ ×{m.machinability}</span>
              {cd && <span>Vc ≈ {cd.vc} {px("m/dk")}</span>}
            </div>
            <p className="mt-2 text-[12.5px] leading-relaxed text-slate-300">{t(`guide.note.${k}`, MATERIAL_NOTES[k])}</p>
          </div>
        );
      })}
    </div>
  );
}

function TolerancesTab() {
  const { t, px } = useI18n();
  return (
    <div className="space-y-4">
      <Card title={t("guide.tol.iso2768", "ISO 2768 genel toleranslar")} sub={t("guide.tol.iso2768.sub", "Resimde tolerans yazmayan ölçüler için (± mm)")} testId="guide-iso2768">
        <Table
          head={[t("guide.tol.range", "Ölçü (mm)"), "f", "m", "c", "v"]}
          cols="1.6fr 1fr 1fr 1fr 1fr"
          rows={ISO2768}
        />
        <p className="mt-2 text-[11px] text-slate-500">{t("guide.tol.iso2768.note", "f: ince · m: orta (en yaygın) · c: kaba · v: çok kaba")}</p>
      </Card>
      <Card title={t("guide.tol.iso286", "Delik H7 / Mil h6")} sub={t("guide.tol.iso286.sub", "ISO 286 sapmaları (µm)")} testId="guide-iso286">
        <Table head={[t("guide.tol.range", "Ölçü (mm)"), "H7", "h6"]} cols="1.6fr 1fr 1fr" rows={ISO286.map(([r, h, s]) => [r, `${h} / 0`, `0 / ${s}`])} />
      </Card>
      <Card title={t("guide.tol.fits", "Yaygın geçmeler")} testId="guide-fits">
        <div className="space-y-2">
          {FITS.map(([f, name, use]) => (
            <div key={f} className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/50 px-3 py-2.5">
              <span className="w-20 shrink-0 font-mono text-sm font-bold text-sky-300">{f}</span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-slate-100">{px(name)}</span>
                <span className="block text-[11.5px] text-slate-500">{px(use)}</span>
              </span>
            </div>
          ))}
        </div>
      </Card>
      <Card title={t("guide.tol.ra", "Yüzey pürüzlülüğü")} testId="guide-roughness">
        <Table head={[t("guide.tol.ra.value", "Değer"), t("guide.tol.ra.use", "Nerede")]} cols="0.8fr 2fr" rows={ROUGHNESS.map(([a, b]) => [a, px(b)])} mono={false} />
      </Card>
    </div>
  );
}


// Torna eksenleri: şematik çizim + açıklama + tezgâh tipleri
const AX = { X: "#2F6BFF", Z: "#F97316", C: "#10B981", Y: "#E11D48" };
function LatheDiagram() {
  const { t, px } = useI18n();
  return (
    <svg viewBox="0 0 340 210" className="h-auto w-full" role="img" aria-label={t("guide.axes.diagram", "Torna eksenleri şeması")}>
      <defs>
        {Object.entries(AX).map(([k, c]) => (
          <marker key={k} id={`ah-${k}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" fill={c} />
          </marker>
        ))}
      </defs>
      {/* fener mili ekseni */}
      <line x1="20" y1="120" x2="330" y2="120" stroke="currentColor" strokeOpacity=".25" strokeDasharray="6 5" />
      {/* ayna */}
      <rect x="30" y="72" width="34" height="96" rx="6" fill="currentColor" fillOpacity=".14" stroke="currentColor" strokeOpacity=".45" />
      <rect x="62" y="92" width="14" height="10" rx="2" fill="currentColor" fillOpacity=".35" />
      <rect x="62" y="138" width="14" height="10" rx="2" fill="currentColor" fillOpacity=".35" />
      <text x="47" y="186" textAnchor="middle" fontSize="10" fill="currentColor" fillOpacity=".6">{t("guide.axes.chuck", "Ayna")}</text>
      {/* iş parçası */}
      <rect x="76" y="102" width="170" height="36" rx="3" fill="currentColor" fillOpacity=".08" stroke="currentColor" strokeOpacity=".55" />
      <ellipse cx="246" cy="120" rx="6" ry="18" fill="currentColor" fillOpacity=".12" stroke="currentColor" strokeOpacity=".55" />
      <text x="160" y="124" textAnchor="middle" fontSize="10" fill="currentColor" fillOpacity=".55">{t("guide.axes.work", "İş parçası")}</text>
      {/* punta */}
      <path d="M262 120 L282 110 L282 130 Z" fill="currentColor" fillOpacity=".35" />
      <rect x="282" y="100" width="34" height="40" rx="6" fill="currentColor" fillOpacity=".14" stroke="currentColor" strokeOpacity=".45" />
      <text x="299" y="160" textAnchor="middle" fontSize="10" fill="currentColor" fillOpacity=".6">{t("guide.axes.tail", "Punta")}</text>
      {/* takım */}
      <path d="M196 100 L208 84 L184 84 Z" fill="#334155" />
      <rect x="186" y="54" width="20" height="30" rx="2" fill="currentColor" fillOpacity=".3" />
      <text x="180" y="70" textAnchor="end" fontSize="10" fill="currentColor" fillOpacity=".6">{t("guide.axes.tool", "Takım")}</text>
      {/* Z ekseni */}
      <line x1="100" y1="34" x2="168" y2="34" stroke={AX.Z} strokeWidth="2.5" markerEnd="url(#ah-Z)" />
      <text x="100" y="26" fontSize="11" fontWeight="700" fill={AX.Z}>+Z →</text>
      {/* X ekseni */}
      <line x1="236" y1="96" x2="236" y2="44" stroke={AX.X} strokeWidth="2.5" markerEnd="url(#ah-X)" />
      <text x="242" y="48" fontSize="11" fontWeight="700" fill={AX.X}>+X</text>
      {/* Y ekseni (X ve Z'ye dik, perspektif) */}
      <line x1="262" y1="66" x2="296" y2="40" stroke={AX.Y} strokeWidth="2.5" markerEnd="url(#ah-Y)" />
      <text x="300" y="40" fontSize="11" fontWeight="700" fill={AX.Y}>Y</text>
      {/* C ekseni (Z etrafında dönüş) */}
      <path d="M92 84 A 22 40 0 0 1 92 156" fill="none" stroke={AX.C} strokeWidth="2.5" markerEnd="url(#ah-C)" />
      <text x="98" y="168" fontSize="11" fontWeight="700" fill={AX.C}>C</text>
    </svg>
  );
}

function AxesTab() {
  const { t, px } = useI18n();
  return (
    <div className="space-y-4">
      <Card title={t("guide.axes.title", "CNC torna eksenleri")} sub={t("guide.axes.sub", "ISO 841'e göre eksen yönleri")} testId="guide-axes">
        <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-2 text-slate-300">
          <LatheDiagram />
        </div>
        <div className="mt-3 space-y-2">
          {LATHE_AXES.map(([ax, txt]) => (
            <div key={ax} className="flex gap-3 rounded-xl border border-slate-800 bg-slate-900/50 px-3 py-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-sm font-bold text-white" style={{ background: AX[ax] }}>
                {ax}
              </span>
              <span className="text-[12.5px] leading-relaxed text-slate-300">{t(`guide.axes.${ax}`, px(txt))}</span>
            </div>
          ))}
        </div>
      </Card>
      <Card title={t("guide.axes.configs", "Tezgâh tipine göre yapılabilenler")} testId="guide-axes-configs">
        <div className="space-y-2">
          {LATHE_CONFIGS.map(([name, axes, can]) => (
            <div key={name} className="rounded-xl border border-slate-800 bg-slate-900/50 px-3 py-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-bold text-slate-100">{px(name)}</span>
                <span className="font-mono text-[11.5px] font-semibold text-sky-400">{axes}</span>
              </div>
              <p className="mt-0.5 text-[12px] leading-relaxed text-slate-500">{px(can)}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
          {t("guide.axes.note", "Y ekseni her makinede tam düşey değildir; eğik kızaklı tornalarda X ve Z'ye dik yönde hareket eder. \"4 eksen\" bazı üreticilerde çift taretli (X1 Z1 X2 Z2) tezgâh anlamında kullanılır.")}
        </p>
      </Card>
    </div>
  );
}

export default function CncGuide({ onBack }) {
  const { t, px } = useI18n();
  const [tab, setTab] = useState("speeds");
  return (
    <div className="space-y-4" data-testid="view-guide">
      <div className="flex items-center gap-3">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/60 text-slate-200"
            aria-label={t("guide.back", "Geri")}
            data-testid="guide-back"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
        )}
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-sky-400" />
          <h2 className="text-xl font-bold text-slate-50">{t("guide.title", "Atölye rehberi")}</h2>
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
              tab === id ? "border-sky-500 bg-sky-500/15 text-sky-300" : "border-slate-800 bg-slate-900/60 text-slate-300"
            }`}
            data-testid={`guide-tab-${id}`}
          >
            <Icon className="h-4 w-4" />
            {t(labelKey, label)}
          </button>
        ))}
      </div>

      {tab === "speeds" && <SpeedsTab />}
      {tab === "threads" && <ThreadsTab />}
      {tab === "materials" && <MaterialsTab />}
      {tab === "tolerances" && <TolerancesTab />}
      {tab === "axes" && <AxesTab />}
    </div>
  );
}
