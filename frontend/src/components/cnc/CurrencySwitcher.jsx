import React from "react";
import { Coins } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

export const CURRENCIES = [
  { code: "₺", label: "₺ TL" },
  { code: "$", label: "$ USD" },
  { code: "€", label: "€ EUR" },
];

export default function CurrencySwitcher({ value, onChange }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        className="h-11 w-[90px] border-slate-800 bg-slate-900/60 px-3 font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-300 hover:border-orange-500/50 hover:bg-orange-500/10"
        data-testid="currency-switcher"
        aria-label="Currency"
      >
        <Coins className="mr-1 h-4 w-4 text-orange-400" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="border-slate-800 bg-slate-950/95 backdrop-blur-xl">
        {CURRENCIES.map((c) => (
          <SelectItem
            key={c.code}
            value={c.code}
            data-testid={`currency-option-${c.code}`}
            className="font-mono text-sm focus:bg-orange-500/10 focus:text-orange-300"
          >
            {c.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
