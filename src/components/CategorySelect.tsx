import { useState, useMemo, useRef, useEffect } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import { DynamicIcon } from "./DynamicIcon";

interface CategoryItem {
  uuid: string;
  nome: string;
  icone?: string | null;
  itens?: CategoryItem[];
}

interface CategorySelectProps {
  value: string;
  onChange: (uuid: string) => void;
  categories: CategoryItem[];
  tipo: "E" | "S";
  placeholder?: string;
  disabled?: boolean;
}

export function CategorySelect({
  value,
  onChange,
  categories,
  tipo,
  placeholder = "Selecione uma opção...",
  disabled = false,
}: CategorySelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSearchTerm("");
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const getIcon = (iconName?: string | null) => iconName || "help-circle";

  const filteredCategories = useMemo(() => {
    if (!searchTerm) return categories;
    const term = searchTerm.toLowerCase();

    return categories
      .map((pai) => {
        const paiMatches = pai.nome.toLowerCase().includes(term);
        const filteredChildren = pai.itens?.filter((sub) =>
          sub.nome.toLowerCase().includes(term)
        );

        if (paiMatches || (filteredChildren && filteredChildren.length > 0)) {
          return { ...pai, itens: filteredChildren };
        }
        return null;
      })
      .filter((item) => item !== null) as CategoryItem[];
  }, [categories, searchTerm]);

  const selectedItem = useMemo(() => {
    if (!value || !categories) return null;
    for (const pai of categories) {
      if (pai.uuid === value) return pai;
      const filho = pai.itens?.find((sub) => sub.uuid === value);
      if (filho) return filho;
    }
    return null;
  }, [value, categories]);

  const handleSelect = (uuid: string) => {
    if (disabled) return;
    onChange(uuid);
    setIsOpen(false);
    setSearchTerm("");
  };

  return (
    <div className="relative w-full" ref={containerRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-4 text-base text-white outline-none focus:ring-2 focus:ring-indigo-500 transition flex items-center justify-between shadow-inner ${
          disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
        }`}
      >
        <div className="flex items-center gap-3">
          {selectedItem ? (
            <>
              <DynamicIcon
                iconName={getIcon(selectedItem.icone)}
                size={20}
                className={
                  tipo === "E" ? "text-emerald-500" : "text-indigo-500"
                }
              />
              <span className="font-medium">{selectedItem.nome}</span>
            </>
          ) : (
            <span className="text-zinc-500">{placeholder}</span>
          )}
        </div>
        <ChevronDown
          size={20}
          className={`text-zinc-500 transition-transform duration-300 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && !disabled && (
        <div className="absolute top-full left-0 w-full mt-2 bg-[#121214] border border-zinc-800 rounded-3xl shadow-2xl z-[100] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
          <div className="p-3 border-b border-zinc-800 bg-zinc-900/50">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
              />
              <input
                ref={inputRef}
                type="text"
                placeholder="Pesquisar categoria..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-2 pl-10 pr-4 text-sm text-white outline-none focus:ring-1 focus:ring-indigo-500 transition"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto p-2 scrollbar-hide">
            {filteredCategories.length === 0 ? (
              <div className="p-4 text-center text-zinc-500 text-sm italic">
                Nenhuma categoria encontrada...
              </div>
            ) : (
              filteredCategories.map((pai) => (
                <div key={pai.uuid} className="mb-1">
                  {/* CATEGORIA PAI */}
                  {tipo === "E" ? (
                    // Se for RECEITA: É um botão clicável
                    <button
                      type="button"
                      onClick={() => handleSelect(pai.uuid)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl transition hover:bg-zinc-800 ${
                        value === pai.uuid
                          ? "bg-emerald-600/20 text-emerald-400"
                          : "text-zinc-300"
                      }`}
                    >
                      <DynamicIcon
                        iconName={getIcon(pai.icone)}
                        size={18}
                        className="text-emerald-500"
                      />
                      <span className="font-bold text-zinc-300 text-base">
                        {pai.nome}
                      </span>
                    </button>
                  ) : (
                    // Se for DESPESA: É apenas um título (Header) não clicável
                    <div className="w-full flex items-center gap-3 p-3 text-zinc-500 bg-zinc-900/30 rounded-t-xl mt-1 border-b border-zinc-800/50">
                      <DynamicIcon
                        iconName={getIcon(pai.icone)}
                        size={16}
                        className="opacity-50"
                      />
                      <span className="font-bold text-zinc-300 text-base">
                        {pai.nome}
                      </span>
                    </div>
                  )}

                  {/* FILHAS: Sempre clicáveis (independente do tipo) */}
                  {pai.itens?.map((sub) => (
                    <button
                      key={sub.uuid}
                      type="button"
                      onClick={() => handleSelect(sub.uuid)}
                      className={`w-full flex items-center gap-3 p-2 pl-10 rounded-xl transition hover:bg-zinc-800 ${
                        value === sub.uuid
                          ? tipo === "E"
                            ? "bg-emerald-600/20 text-emerald-400"
                            : "bg-indigo-600/20 text-indigo-400"
                          : "text-zinc-400"
                      }`}
                    >
                      <DynamicIcon
                        iconName={getIcon(sub.icone)}
                        size={16}
                        className="opacity-70"
                      />
                      <span className="text-sm font-medium">{sub.nome}</span>
                    </button>
                  ))}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
