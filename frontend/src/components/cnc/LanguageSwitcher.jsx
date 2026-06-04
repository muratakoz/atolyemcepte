import React from "react";
import { Globe } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { LANGUAGES, useI18n } from "../../lib/i18n";

export default function LanguageSwitcher() {
  const { lang, setLang } = useI18n();
  return (
    <Select value={lang} onValueChange={setLang}>
      <SelectTrigger
        className="h-11 w-[150px] border-slate-800 bg-slate-900/60 px-3 font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-300 hover:border-sky-500/50 hover:bg-sky-500/10"
        data-testid="lang-switcher"
        aria-label="Language"
      >
        <Globe className="mr-1 h-4 w-4 text-sky-400" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="border-slate-800 bg-slate-950/95 backdrop-blur-xl">
        {LANGUAGES.map((l) => (
          <SelectItem
            key={l.code}
            value={l.code}
            data-testid={`lang-option-${l.code}`}
            className="font-mono text-sm focus:bg-sky-500/10 focus:text-sky-300"
          >
            <span className="mr-2">{l.flag}</span>
            {l.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
