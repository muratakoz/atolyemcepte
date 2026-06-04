import React from "react";
import { Minus, Plus, Boxes } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";

export default function QuantityInput({ value, onChange, testId = "quantity-input" }) {
  const n = Math.max(parseInt(value, 10) || 1, 1);
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Boxes className="h-3.5 w-3.5 text-orange-400" />
        <label className="label-tech">Üretim Adedi</label>
      </div>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          className="h-12 w-12 shrink-0 border-slate-800 bg-slate-900/60 p-0 text-slate-200 hover:border-orange-500/50 hover:bg-orange-500/10 hover:text-orange-400"
          onClick={() => onChange(String(Math.max(n - 1, 1)))}
          data-testid="quantity-decrement"
        >
          <Minus className="h-4 w-4" />
        </Button>
        <Input
          type="number"
          min="1"
          step="1"
          value={n}
          onChange={(e) => onChange(e.target.value)}
          className="h-12 flex-1 border-slate-800 bg-slate-950/90 text-center font-mono text-xl font-bold text-slate-50 focus-visible:border-orange-500 focus-visible:ring-orange-500/30"
          data-testid={testId}
        />
        <Button
          type="button"
          variant="outline"
          className="h-12 w-12 shrink-0 border-slate-800 bg-slate-900/60 p-0 text-slate-200 hover:border-orange-500/50 hover:bg-orange-500/10 hover:text-orange-400"
          onClick={() => onChange(String(n + 1))}
          data-testid="quantity-increment"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
