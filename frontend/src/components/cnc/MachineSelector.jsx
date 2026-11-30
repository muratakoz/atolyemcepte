import React from "react";
import { Factory } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { formatNumber } from "../../lib/cnc";
import { useI18n } from "../../lib/i18n";

export default function MachineSelector({ machines, value, onChange }) {
  const list = Array.isArray(machines) && machines.length > 0 ? machines : [];
  const { t, px } = useI18n();
  return (
    <div className="space-y-2" data-testid="machine-selector-wrap">
      <div className="flex items-center gap-2">
        <Factory className="h-3.5 w-3.5 text-orange-400" />
        <label className="label-tech">{t("machine.label")}</label>
      </div>
      <Select value={value || list[0]?.id} onValueChange={onChange}>
        <SelectTrigger
          className="h-12 w-full border-slate-800 bg-slate-950/90 text-sm font-semibold text-slate-100 focus:border-orange-500 focus:ring-orange-500/30"
          data-testid="machine-select-trigger"
        >
          <SelectValue placeholder={t("machine.select.placeholder")} />
        </SelectTrigger>
        <SelectContent className="border-slate-800 bg-slate-950/95 backdrop-blur-xl">
          {list.map((m) => (
            <SelectItem
              key={m.id}
              value={m.id}
              data-testid={`machine-option-${m.id}`}
              className="py-2.5 focus:bg-orange-500/10 focus:text-orange-300"
            >
              <div className="flex w-full items-center justify-between gap-4">
                <span className="font-medium">{px(m.name)}</span>
                <span className="font-mono text-[11px] text-orange-300/80">
                  {formatNumber(Number(m.hourlyRate) || 0, 0)} ₺/sa
                </span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
