import React, { useEffect, useMemo, useState } from "react";
import {
  ClipboardList,
  Plus,
  Pencil,
  Trash2,
  FileText,
  FileSpreadsheet,
  Share2,
  CalendarClock,
  ShieldAlert,
  Wallet,
  X,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { Input } from "../ui/input";
import {
  CONSTRUCTION_SUBMODULES,
  calculateConstructionProject,
} from "../../lib/constructionModules";
import { loadProject, saveProject, newItemId, itemSummary } from "../../lib/consProject";
import { generateProjectPDF } from "../../lib/projectPdf";
import { sharePdf, downloadBlob } from "../../lib/share";
import { formatNumber } from "../../lib/cnc";
import { useI18n } from "../../lib/i18n";

const clone = (o) => JSON.parse(JSON.stringify(o ?? null));

// Küçük yüzde kutusu
function PctField({ label, value, onChange, testId }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-semibold text-slate-400">{label}</span>
      <span className="relative block">
        <input
          type="number"
          inputMode="decimal"
          min="0"
          max="100"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="num-sm w-full !pr-7 !text-right"
          data-testid={testId}
        />
        <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[11px] text-slate-500">%</span>
      </span>
    </label>
  );
}

export default function ConstructionProject({
  settings,
  constructionState,
  setConstructionState,
  crew,
  setCrew,
  equipment,
  setEquipment,
  logistics,
  setLogistics,
  quantity,
  setQuantity,
  customerName,
  projectName,
  isPremium,
}) {
  const { t, px } = useI18n();
  const [project, setProject] = useState(() => loadProject(settings));
  const [title, setTitle] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    saveProject(project);
  }, [project]);

  const calc = useMemo(
    () =>
      calculateConstructionProject(project.items, settings, {
        contingencyPct: project.contingencyPct,
        payment: project.payment,
      }),
    [project, settings],
  );
  const c = settings.currency || "₺";
  const money = (v) => `${formatNumber(v, 0)} ${c}`;
  const sub = CONSTRUCTION_SUBMODULES[constructionState.subId];

  const currentItem = () => ({
    subId: constructionState.subId,
    folderId: constructionState.folderId,
    values: clone(constructionState.values),
    crew: clone(crew),
    equipment: clone(equipment),
    logistics: clone(logistics),
    quantity: String(quantity || "1"),
    title: title.trim(),
  });

  const addOrUpdate = () => {
    if (editingId) {
      setProject((p) => ({
        ...p,
        items: p.items.map((it) => (it.id === editingId ? { ...currentItem(), id: editingId } : it)),
      }));
      setEditingId(null);
      setTitle("");
      toast.success(t("proj.updated", "Kalem güncellendi"));
      return;
    }
    setProject((p) => ({ ...p, items: [...p.items, { ...currentItem(), id: newItemId() }] }));
    setTitle("");
    toast.success(t("proj.added", "Keşfe eklendi"), {
      description: `${title.trim() || px(sub?.label || "")}`,
    });
  };

  const editItem = (it) => {
    setConstructionState({ folderId: it.folderId || CONSTRUCTION_SUBMODULES[it.subId]?.folder || "kaba", subId: it.subId, values: clone(it.values) });
    if (it.crew) setCrew(clone(it.crew));
    if (it.equipment) setEquipment(clone(it.equipment));
    if (it.logistics) setLogistics(clone(it.logistics));
    setQuantity(String(it.quantity || "1"));
    setTitle(it.title || "");
    setEditingId(it.id);
    try {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      /* ignore */
    }
  };

  const removeItem = (id) => {
    setProject((p) => ({ ...p, items: p.items.filter((it) => it.id !== id) }));
    if (editingId === id) {
      setEditingId(null);
      setTitle("");
    }
  };

  const clearAll = () => {
    if (!project.items.length) return;
    // Onay penceresi yerine iki adımlı düğme (tarayıcı diyaloğu kullanılmaz)
    setProject((p) => ({ ...p, items: [] }));
    setEditingId(null);
    toast.success(t("proj.cleared", "Keşif listesi temizlendi"));
  };
  const [confirmClear, setConfirmClear] = useState(false);

  const setPay = (k, v) => setProject((p) => ({ ...p, payment: { ...p.payment, [k]: v } }));

  const makePdf = async (variant, share = false) => {
    if (!calc.count) {
      toast.error(t("proj.empty", "Önce keşfe kalem ekleyin"));
      return;
    }
    setBusy(true);
    try {
      const r = await generateProjectPDF({
        customerName,
        projectName,
        project: calc,
        items: project.items,
        settings,
        variant,
        watermark: !isPremium,
      });
      if (share) {
        await sharePdf({ blob: r.blob, fileName: r.fileName, title: r.fileName, text: `${projectName || t("proj.title", "Keşif listesi")} · ${r.id}` });
      } else {
        downloadBlob(r.blob, r.fileName);
        toast.success(t("toast.saved"), { description: r.fileName });
      }
    } catch (e) {
      toast.error("PDF", { description: String(e?.message || e) });
    } finally {
      setBusy(false);
    }
  };

  const payTotal = calc.paymentPctTotal;

  return (
    <section className="glass-card rounded-2xl p-6 sm:p-7" data-testid="cons-project-card">
      <header className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/10 ring-1 ring-orange-500/30">
            <ClipboardList className="h-4 w-4 text-orange-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-50">{t("proj.title", "Keşif listesi")}</h2>
            <p className="text-xs text-slate-500">
              {t("proj.sub", "Birden fazla iş kalemini tek teklifte toplayın")}
            </p>
          </div>
        </div>
        <span className="whitespace-nowrap rounded-full bg-orange-500/15 px-2.5 py-1 font-mono text-xs font-bold text-orange-400" data-testid="proj-count">
          {calc.count} {t("proj.items", "kalem")}
        </span>
      </header>

      {/* Ekle / güncelle */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">
        <label className="mb-1 block text-[11px] font-semibold text-slate-400">
          {t("proj.itemTitle", "Kalem açıklaması (isteğe bağlı)")}
        </label>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={`${t("proj.itemTitle.ph", "ör. Zemin kat döşeme")} · ${px(sub?.label || "")}`}
          className="h-10 border-slate-800 bg-slate-950 text-sm text-slate-100"
          data-testid="proj-item-title"
        />
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            onClick={addOrUpdate}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-bold text-white active:scale-[0.99]"
            data-testid="proj-add"
          >
            {editingId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {editingId ? t("proj.update", "Kalemi güncelle") : t("proj.add", "Bu kalemi keşfe ekle")}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setTitle("");
              }}
              className="rounded-xl border border-slate-800 px-3 text-slate-300"
              aria-label={t("proj.cancelEdit", "Düzenlemeyi bırak")}
              data-testid="proj-cancel-edit"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <p className="mt-2 text-[11px] text-slate-500">
          {editingId
            ? t("proj.editing", "Düzenleme modundasınız: formdaki değişiklikler bu kalemin yerine kaydedilir.")
            : t("proj.addHint", "Formdaki ölçüler, ekip, ekipman ve nakliye ayarlarıyla birlikte eklenir.")}
        </p>
      </div>

      {/* Kalemler */}
      {calc.count > 0 ? (
        <div className="mt-4 divide-y divide-slate-800/70 overflow-hidden rounded-xl border border-slate-800" data-testid="proj-list">
          {calc.lines.map((l, i) => {
            const it = project.items.find((x) => x.id === l.id);
            const s = CONSTRUCTION_SUBMODULES[l.subId];
            return (
              <div
                key={l.id}
                className={`flex items-start gap-3 px-3 py-3 ${editingId === l.id ? "bg-orange-500/10" : "bg-slate-900/30"}`}
                data-testid={`proj-item-${i}`}
              >
                <span className="mt-0.5 w-5 shrink-0 font-mono text-xs text-slate-500">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold leading-snug text-slate-100">{l.title === l.subLabel ? px(l.title) : l.title}</div>
                  <div className="mt-0.5 text-[11px] leading-snug text-slate-500">
                    {l.title !== l.subLabel ? `${px(l.subLabel)} · ` : ""}
                    {px(itemSummary(s, it?.values))}
                    {l.quantity > 1 ? ` · ×${l.quantity}` : ""}
                  </div>
                  <div className="mt-1 font-mono text-[13px] font-bold tabular-nums text-slate-100">{money(l.salePrice)}</div>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => it && editItem(it)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 text-slate-300"
                    aria-label={t("proj.edit", "Düzenle")}
                    data-testid={`proj-edit-${i}`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(l.id)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 text-rose-400"
                    aria-label={t("proj.remove", "Sil")}
                    data-testid={`proj-remove-${i}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-slate-700 px-4 py-5 text-center text-sm text-slate-500" data-testid="proj-empty">
          {t("proj.emptyList", "Henüz kalem yok. Yukarıda bir iş kalemini hesaplayıp \"Bu kalemi keşfe ekle\"ye basın.")}
        </p>
      )}

      {/* Seçenekler */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">
          <div className="mb-2 flex items-center gap-2">
            <ShieldAlert className="h-3.5 w-3.5 text-orange-400" />
            <span className="text-xs font-semibold text-slate-200">{t("proj.contingency", "Öngörülmeyen giderler")}</span>
          </div>
          <PctField
            label={t("proj.contingency.hint", "Toplam maliyete eklenir (genelde %5–10)")}
            value={project.contingencyPct}
            onChange={(v) => setProject((p) => ({ ...p, contingencyPct: v }))}
            testId="proj-contingency"
          />
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">
          <div className="mb-2 flex items-center gap-2">
            <Wallet className="h-3.5 w-3.5 text-orange-400" />
            <span className="text-xs font-semibold text-slate-200">{t("proj.payment", "Ödeme planı")}</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <PctField label={t("proj.pay.advance", "Avans")} value={project.payment.advance} onChange={(v) => setPay("advance", v)} testId="proj-pay-advance" />
            <PctField label={t("proj.pay.progress", "Ara hakediş")} value={project.payment.progress} onChange={(v) => setPay("progress", v)} testId="proj-pay-progress" />
            <PctField label={t("proj.pay.final", "Teslimde")} value={project.payment.final} onChange={(v) => setPay("final", v)} testId="proj-pay-final" />
          </div>
          {Math.abs(payTotal - 100) > 0.01 && (
            <p className="mt-2 text-[11px] font-semibold text-orange-500" data-testid="proj-pay-warning">
              {t("proj.pay.warn", "Ödeme yüzdelerinin toplamı")} %{formatNumber(payTotal, 0)} · {t("proj.pay.warn2", "100 olmalı")}
            </p>
          )}
        </div>
      </div>

      {/* Toplamlar */}
      <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/40 p-4" data-testid="proj-totals">
        {[
          [t("proj.t.items", "Kalemler maliyeti"), calc.itemsCost],
          ...(calc.setupCost > 0 ? [[t("proj.t.setup", "Proje hazırlık"), calc.setupCost]] : []),
          [`${t("proj.contingency", "Öngörülmeyen giderler")} (%${formatNumber(calc.contingencyPct, 0)})`, calc.contingencyAmount],
          [`${t("proj.t.profit", "Kâr")} (%${formatNumber(calc.profitMarginPct, 0)})`, calc.profitAmount],
          ...(calc.taxRatePct > 0 ? [[`KDV (%${formatNumber(calc.taxRatePct, 0)})`, calc.taxAmount]] : []),
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between py-1 text-[13px] text-slate-400">
            <span>{k}</span>
            <span className="font-mono tabular-nums text-slate-200">{money(v)}</span>
          </div>
        ))}
        <div className="mt-2 flex items-baseline justify-between border-t border-slate-800 pt-3">
          <span className="text-sm font-bold text-slate-100">{t("proj.t.grand", "Genel toplam")}</span>
          <span className="font-mono text-xl font-bold tabular-nums text-orange-400" data-testid="proj-grand">
            {money(calc.grandTotal)}
          </span>
        </div>
        {calc.workDays > 0 && (
          <p className="mt-2 flex items-center gap-2 text-[12px] text-slate-400" data-testid="proj-days">
            <CalendarClock className="h-3.5 w-3.5 text-slate-500" />
            {t("proj.days", "Tahmini iş süresi")}: ~{Math.max(1, Math.ceil(calc.workDays))} {t("proj.days.unit", "iş günü")}
            <span className="text-slate-500">({t("proj.days.note", "1 usta + 1 yardımcı")})</span>
          </p>
        )}
      </div>

      {/* PDF */}
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => makePdf("customer")}
          className="flex items-center justify-center gap-2 rounded-xl bg-slate-50 px-4 py-3 text-sm font-bold text-slate-950 disabled:opacity-50"
          data-testid="proj-pdf"
        >
          <FileText className="h-4 w-4" />
          {t("proj.pdf", "Keşif teklifi (PDF)")}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => makePdf("customer", true)}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-200 disabled:opacity-50"
          data-testid="proj-share"
        >
          <Share2 className="h-4 w-4" />
          {t("proj.share", "Paylaş")}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => makePdf("internal")}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-200 disabled:opacity-50"
          data-testid="proj-pdf-internal"
        >
          <FileSpreadsheet className="h-4 w-4" />
          {t("proj.pdfInternal", "İç maliyet raporu")}
        </button>
      </div>
      {calc.count > 0 && (
        <div className="mt-3 text-center">
          {confirmClear ? (
            <span className="inline-flex items-center gap-3 text-[12px]">
              <span className="text-slate-400">{t("proj.clear.sure", "Tüm kalemler silinsin mi?")}</span>
              <button type="button" onClick={() => { clearAll(); setConfirmClear(false); }} className="font-semibold text-rose-400" data-testid="proj-clear-yes">
                {t("proj.clear.yes", "Evet, temizle")}
              </button>
              <button type="button" onClick={() => setConfirmClear(false)} className="font-semibold text-slate-300" data-testid="proj-clear-no">
                {t("proj.clear.no", "Vazgeç")}
              </button>
            </span>
          ) : (
            <button type="button" onClick={() => setConfirmClear(true)} className="text-[12px] font-semibold text-slate-500 underline underline-offset-2" data-testid="proj-clear">
              {t("proj.clear", "Listeyi temizle")}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
