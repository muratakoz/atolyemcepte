import React, { useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { History, Trash2, FileText } from "lucide-react";
import { loadQuotes, deleteQuote, clearQuotes } from "../../lib/quoteHistory";
import { formatCurrency } from "../../lib/cnc";
import { toast } from "sonner";

export default function QuoteHistory({ open, onOpenChange, onPick }) {
  // Force re-read on each open + after mutations
  const [tick, setTick] = useState(0);
  const items = useMemo(
    () => (open ? loadQuotes() : []),
    [open, tick],
  );

  const handleDelete = (id) => {
    deleteQuote(id);
    setTick((t) => t + 1);
    toast.info("Teklif silindi");
  };

  const handleClear = () => {
    clearQuotes();
    setTick((t) => t + 1);
    toast.info("Tüm geçmiş temizlendi");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-2xl border-slate-800 bg-slate-950/95 backdrop-blur-xl"
        data-testid="quote-history-dialog"
      >
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-500/10 ring-1 ring-sky-500/30">
              <History className="h-5 w-5 text-sky-400" />
            </div>
            <div className="flex-1">
              <DialogTitle className="text-xl font-bold text-slate-50">
                Geçmiş Teklifler
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                {items.length} kayıt — tarayıcı belleğinde saklı
              </DialogDescription>
            </div>
            {items.length > 0 && (
              <Button
                variant="outline"
                onClick={handleClear}
                className="border-slate-800 bg-slate-900/50 text-xs text-red-400 hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300"
                data-testid="clear-history-btn"
              >
                <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                Tümünü Sil
              </Button>
            )}
          </div>
        </DialogHeader>

        <div className="max-h-[60vh] space-y-2 overflow-y-auto py-2">
          {items.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-800 p-8 text-center">
              <FileText className="mx-auto mb-3 h-10 w-10 text-slate-700" />
              <p className="font-mono text-sm text-slate-500">
                Henüz kayıtlı teklif yok.
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Sağ taraftaki "Teklifi Kaydet" butonuyla teklif ekleyin.
              </p>
            </div>
          ) : (
            items.map((q) => {
              const dt = new Date(q.createdAt);
              const dateStr = `${dt.toLocaleDateString("tr-TR")} ${dt.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}`;
              return (
                <div
                  key={q.id}
                  className="group flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-900/40 p-3 transition-all hover:border-sky-500/40 hover:bg-sky-500/5"
                  data-testid={`history-item-${q.id}`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onPick(q);
                      onOpenChange(false);
                      toast.success("Teklif yüklendi");
                    }}
                    className="flex-1 text-left"
                    data-testid={`history-load-${q.id}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-100">
                          {q.customerName || "Anonim Müşteri"}
                          {q.projectName ? ` · ${q.projectName}` : ""}
                        </p>
                        <p className="mt-0.5 truncate font-mono text-[11px] text-slate-500">
                          {q.materialLabel} · {q.length}×{q.width}×{q.height} mm · ×{q.quantity}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] text-slate-600">
                          {dateStr}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-mono text-base font-bold text-orange-400">
                          {formatCurrency(q.customerPrice, q.currency)}
                        </p>
                        <p className="font-mono text-[10px] text-slate-500">
                          Toplam: {formatCurrency(q.totalOrderPrice, q.currency)}
                        </p>
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(q.id)}
                    className="rounded p-2 text-slate-600 opacity-0 transition-all group-hover:opacity-100 hover:bg-red-500/10 hover:text-red-400"
                    data-testid={`history-delete-${q.id}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
