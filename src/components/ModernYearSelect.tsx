import { useState } from "react";
import { Calendar, ChevronDown } from "lucide-react";

interface ModernYearSelectProps {
  ano: number;
  setAno: (ano: number) => void;
}

export function ModernYearSelect({ ano, setAno }: ModernYearSelectProps) {
  const [open, setOpen] = useState(false);
  const anos = [2024, 2025, 2026];

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-3 px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-indigo-500 transition-all shadow-lg active:scale-95"
      >
        <Calendar size={18} className="text-zinc-500" />
        <span className="text-lg font-black tracking-tight">{ano}</span>
        <ChevronDown
          size={18}
          className={`transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-32 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl z-50 overflow-hidden">
          <div className="py-1">
            {anos.map((y) => (
              <button
                key={y}
                onClick={() => {
                  setAno(y);
                  setOpen(false);
                }}
                className={`w-full px-4 py-3 text-left font-bold transition-colors ${
                  ano === y
                    ? "bg-indigo-600 text-white"
                    : "text-zinc-500 hover:bg-zinc-800 hover:text-white"
                }`}
              >
                {y}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
