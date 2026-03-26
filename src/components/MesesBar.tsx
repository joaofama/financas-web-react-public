import { meses } from "../utils/meses";

interface MesesBarProps {
  mesSelecionado: string;
  onSelect: (mes: string) => void;
}

export function MesesBar({ mesSelecionado, onSelect }: MesesBarProps) {
  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-zinc-900/60 backdrop-blur-sm ring-1 ring-zinc-700/50 shadow-inner px-2 py-2">
        {meses.map((m) => {
          const ativo = mesSelecionado === m.valor;
          return (
            <button
              key={m.valor}
              onClick={() => onSelect(m.valor)}
              aria-pressed={ativo}
              className={[
                "px-3 py-1.5 rounded-full text-sm transition-all",
                "ring-1 shadow-sm",
                ativo
                  ? "bg-purple-600 text-white ring-purple-400/50 shadow-purple-900/30"
                  : "bg-zinc-800/60 text-zinc-200 hover:bg-zinc-700/80 ring-zinc-700/60",
              ].join(" ")}
            >
              {m.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
