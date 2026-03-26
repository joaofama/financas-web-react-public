import { useState, useMemo } from "react";
import * as LucideIcons from "lucide-react";
// Adicionado 'type' antes de LucideIcon para satisfazer o verbatimModuleSyntax
import { Search, type LucideIcon } from "lucide-react";

interface IconPickerProps {
  selectedIcon: string | null;
  onSelect: (iconName: string) => void;
}

// Mapeamento seguro para evitar o erro de 'any'
type IconLibrary = Record<string, LucideIcon>;

export function IconPicker({ selectedIcon, onSelect }: IconPickerProps) {
  const [busca, setBusca] = useState("");

  const todosOsIcones = useMemo(() => {
    const icons = LucideIcons as unknown as IconLibrary;
    return Object.keys(icons).filter(
      (key) =>
        /^[A-Z]/.test(key) &&
        key !== "LucideProps" &&
        typeof icons[key] !== "undefined"
    );
  }, []);

  const iconesFiltrados = useMemo(() => {
    const termo = busca.toLowerCase();
    return todosOsIcones
      .filter((name) => name.toLowerCase().includes(termo))
      .slice(0, 60);
  }, [busca, todosOsIcones]);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
          size={16}
        />
        <input
          type="text"
          placeholder="Pesquisar ícone por nome..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="w-full bg-zinc-800 border border-zinc-700 pl-10 pr-4 py-2 rounded-xl text-sm text-white outline-none focus:ring-2 focus:ring-purple-500 transition-all"
        />
      </div>

      <div className="grid grid-cols-6 gap-2 p-2 bg-zinc-950/40 rounded-xl border border-zinc-800 max-h-40 overflow-y-auto scrollbar-hide">
        {iconesFiltrados.map((iconName) => {
          const icons = LucideIcons as unknown as IconLibrary;
          const IconComponent = icons[iconName];

          if (!IconComponent) return null;

          return (
            <button
              key={iconName}
              type="button"
              onClick={() => onSelect(iconName)}
              className={`p-2 rounded-lg flex items-center justify-center transition-all ${
                selectedIcon === iconName
                  ? "bg-purple-600 text-white shadow-lg"
                  : "text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
              }`}
            >
              <IconComponent size={20} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
