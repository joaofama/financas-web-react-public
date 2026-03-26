// No topo do arquivo

import { IconPicker } from "../components/IconPicker";
import * as LucideIcons from "lucide-react"; // Necessário para o preview
import { useState } from "react";
import DefaultLayout from "../layouts/DefaultLayout";
import {
  Plus,
  Edit,
  Trash,
  ArrowDownCircle,
  ArrowUpCircle,
} from "lucide-react";
import { categoriaService } from "../services/categoriaService";
import { useCategoriasMemoria } from "../hooks/useCategoriasMemoria";
import type { Categoria } from "../models/Categoria";
import toast from "react-hot-toast";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { handleApiError } from "../utils/errorHelper";
import { DynamicIcon } from "../components/DynamicIcon";

export default function CategoriasPage() {
  // 1. Hook de Memória Global
  const { categorias, loading, refreshCategorias } = useCategoriasMemoria();

  // Dentro da função CategoriasPage, junto aos outros estados:
  const [icone, setIcone] = useState<string | null>("Tag");

  // Estados de controle de exclusão
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  // Separando os dados da memória
  const entradas = categorias?.receitas || [];
  const saidas = categorias?.despesas || [];

  // Estados do Modal
  const [modalAberto, setModalAberto] = useState(false);
  const [tipoModal, setTipoModal] = useState<"categoria" | "subcategoria">(
    "categoria"
  );
  const [editandoCat, setEditandoCat] = useState<Categoria | null>(null);
  const [editandoSub, setEditandoSub] = useState<Categoria | null>(null);
  const [nome, setNome] = useState("");
  const [tipo, setTipo] = useState<"E" | "S">("E");
  const [nomeError, setNomeError] = useState("");

  // --- CONFIGURAÇÃO DA PAGINAÇÃO ---
  const [paginaReceitas, setPaginaReceitas] = useState(1);
  const [paginaDespesas, setPaginaDespesas] = useState(1);
  const porPaginaReceitas = 10; // 🔹 Ajustado de 2 para 6 para melhor visualização
  const porPaginaDespesas = 1; // 🔹 Ajustado de 2 para 6 para melhor visualização

  const receitasPaginadas = entradas.slice(
    (paginaReceitas - 1) * porPaginaReceitas,
    paginaReceitas * porPaginaReceitas
  );
  const despesasPaginadas = saidas.slice(
    (paginaDespesas - 1) * porPaginaDespesas,
    paginaDespesas * porPaginaDespesas
  );

  const totalPaginasReceitas = Math.ceil(entradas.length / porPaginaReceitas);
  const totalPaginasDespesas = Math.ceil(saidas.length / porPaginaDespesas);

  const abrirModal = (
    tipoM: "categoria" | "subcategoria",
    cat?: Categoria,
    sub?: Categoria,
    tipoOverride?: "E" | "S"
  ) => {
    setTipoModal(tipoM);
    setEditandoCat(cat ?? null);
    setEditandoSub(sub ?? null);

    // Ajuste aqui: Carrega o ícone existente ou define "Tag" como padrão
    const item = tipoM === "subcategoria" ? sub : cat;
    setIcone(item?.icone || "Tag");

    setNome(
      tipoM === "subcategoria" ? (sub ? sub.nome : "") : cat ? cat.nome : ""
    );
    setTipo(tipoOverride ?? (cat ? cat.tipo : tipo));
    setNomeError("");
    setModalAberto(true);
  };

  const fecharModal = () => {
    setModalAberto(false);
    setEditandoCat(null);
    setEditandoSub(null);
    setNome("");
    setIcone("Tag"); // Reset do ícone para o padrão
  };

  const salvar = async () => {
    if (!nome.trim()) {
      setNomeError("O nome é obrigatório.");
      return;
    }
    try {
      if (tipoModal === "categoria") {
        if (editandoCat) {
          await categoriaService.update(editandoCat.uuid, {
            nome: nome.trim(),
            icone: icone, // 🔹 Adicionado
          });
          toast.success("Categoria atualizada!");
        } else {
          await categoriaService.create({
            nome: nome.trim(),
            tipo,
            icone: icone, // 🔹 Adicionado
            categoriaPaiUuid: null,
          });
          toast.success("Categoria criada!");
        }
      } else {
        if (editandoSub) {
          await categoriaService.update(editandoSub.uuid, {
            nome: nome.trim(),
            icone: icone, // 🔹 Adicionado
          });
          toast.success("Subcategoria atualizada!");
        } else if (editandoCat) {
          await categoriaService.create({
            nome: nome.trim(),
            tipo: editandoCat.tipo,
            icone: icone, // 🔹 Adicionado
            categoriaPaiUuid: editandoCat.uuid,
          });
          toast.success("Subcategoria criada!");
        }
      }

      await refreshCategorias();
      fecharModal();
    } catch (err) {
      handleApiError(err, "Erro ao guardar categoria");
    }
  };

  const confirmarExclusao = async () => {
    if (!deleteTarget) return;
    try {
      await categoriaService.delete(deleteTarget);

      // 🔹 Atualiza a memória e garante que o grid reflita a mudança
      await refreshCategorias();

      // Se a página atual ficar vazia após excluir, volta uma página
      if (receitasPaginadas.length === 1 && paginaReceitas > 1)
        setPaginaReceitas((p) => p - 1);
      if (despesasPaginadas.length === 1 && paginaDespesas > 1)
        setPaginaDespesas((p) => p - 1);

      toast.success("Eliminado com sucesso!");
    } catch (err) {
      handleApiError(err, "Erro ao eliminar.");
    } finally {
      setConfirmOpen(false);
      setDeleteTarget(null);
    }
  };

  if (loading && !categorias)
    return (
      <DefaultLayout>
        <div className="p-8 text-zinc-400 animate-pulse flex items-center justify-center h-64">
          A sincronizar categorias com o servidor...
        </div>
      </DefaultLayout>
    );

  return (
    <DefaultLayout>
      <div className="p-8 bg-zinc-950 min-h-full text-zinc-100 grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Bloco de Entradas */}
        <div className="bg-zinc-900 ring-1 ring-green-500/20 rounded-2xl p-6 flex flex-col shadow-2xl">
          <div className="flex justify-between items-center mb-6">
            <h2 className="flex items-center gap-3 text-2xl font-bold text-green-400">
              <ArrowDownCircle size={28} /> Entradas
            </h2>
            <button
              onClick={() => abrirModal("categoria", undefined, undefined, "E")}
              className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-xl font-bold transition"
            >
              Nova
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto max-h-[650px] pr-2">
            {receitasPaginadas.map((cat) => (
              <div
                key={cat.uuid}
                className="p-4 bg-zinc-800/50 rounded-xl border border-zinc-700/50"
              >
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-3 font-bold text-zinc-100">
                    <span className="text-green-400">
                      <DynamicIcon iconName={cat.icone} />
                    </span>
                    <span>{cat.nome}</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => abrirModal("subcategoria", cat)}
                      className="text-zinc-500 hover:text-green-400"
                    >
                      <Plus size={18} />
                    </button>
                    <button
                      onClick={() => abrirModal("categoria", cat)}
                      className="text-zinc-500 hover:text-yellow-400"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => {
                        setDeleteTarget(cat.uuid);
                        setConfirmOpen(true);
                      }}
                      className="text-zinc-500 hover:text-red-400"
                    >
                      <Trash size={18} />
                    </button>
                  </div>
                </div>
                <ul className="pl-4 space-y-2 border-l-2 border-zinc-700/50">
                  {cat.itens.map((sub) => (
                    <li
                      key={sub.uuid}
                      className="flex justify-between items-center text-sm text-zinc-400 p-1 rounded hover:bg-zinc-700/30"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-500">
                          <DynamicIcon iconName={sub.icone} />
                        </span>
                        <span>{sub.nome}</span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => abrirModal("subcategoria", cat, sub)}
                          className="hover:text-yellow-400"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => {
                            setDeleteTarget(sub.uuid);
                            setConfirmOpen(true);
                          }}
                          className="hover:text-red-400"
                        >
                          <Trash size={14} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {totalPaginasReceitas > 1 && (
            <div className="flex justify-center items-center gap-4 mt-6 pt-4 border-t border-zinc-800">
              <button
                onClick={() => setPaginaReceitas((p) => Math.max(1, p - 1))}
                disabled={paginaReceitas === 1}
                className="disabled:opacity-20 hover:text-green-400 text-xs"
              >
                ANTERIOR
              </button>
              <span className="text-[10px] font-bold text-zinc-500">
                {paginaReceitas} / {totalPaginasReceitas}
              </span>
              <button
                onClick={() =>
                  setPaginaReceitas((p) =>
                    p < totalPaginasReceitas ? p + 1 : p
                  )
                }
                disabled={paginaReceitas === totalPaginasReceitas}
                className="disabled:opacity-20 hover:text-green-400 text-xs"
              >
                PRÓXIMO
              </button>
            </div>
          )}
        </div>

        {/* Bloco de Saídas */}
        <div className="bg-zinc-900 ring-1 ring-red-500/20 rounded-2xl p-6 flex flex-col shadow-2xl">
          <div className="flex justify-between items-center mb-6">
            <h2 className="flex items-center gap-3 text-2xl font-bold text-red-400">
              <ArrowUpCircle size={28} /> Saídas
            </h2>
            <button
              onClick={() => abrirModal("categoria", undefined, undefined, "S")}
              className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-xl font-bold transition"
            >
              Nova
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto max-h-[650px] pr-2">
            {despesasPaginadas.map((cat) => (
              <div
                key={cat.uuid}
                className="p-4 bg-zinc-800/50 rounded-xl border border-zinc-700/50"
              >
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-3 font-bold text-zinc-100">
                    <span className="text-green-400">
                      <DynamicIcon iconName={cat.icone} />
                    </span>
                    <span>{cat.nome}</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => abrirModal("subcategoria", cat)}
                      className="text-zinc-500 hover:text-red-400"
                    >
                      <Plus size={18} />
                    </button>
                    <button
                      onClick={() => abrirModal("categoria", cat)}
                      className="text-zinc-500 hover:text-yellow-400"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => {
                        setDeleteTarget(cat.uuid);
                        setConfirmOpen(true);
                      }}
                      className="text-zinc-500 hover:text-red-400"
                    >
                      <Trash size={18} />
                    </button>
                  </div>
                </div>
                <ul className="pl-4 space-y-2 border-l-2 border-zinc-700/50">
                  {cat.itens.map((sub) => (
                    <li
                      key={sub.uuid}
                      className="flex justify-between items-center text-sm text-zinc-400 p-1 rounded hover:bg-zinc-700/30"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-500">
                          <DynamicIcon iconName={sub.icone} />
                        </span>
                        <span>{sub.nome}</span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => abrirModal("subcategoria", cat, sub)}
                          className="hover:text-yellow-400"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => {
                            setDeleteTarget(sub.uuid);
                            setConfirmOpen(true);
                          }}
                          className="hover:text-red-400"
                        >
                          <Trash size={14} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {totalPaginasDespesas > 1 && (
            <div className="flex justify-center items-center gap-4 mt-6 pt-4 border-t border-zinc-800">
              <button
                onClick={() => setPaginaDespesas((p) => Math.max(1, p - 1))}
                disabled={paginaDespesas === 1}
                className="disabled:opacity-20 hover:text-red-400 text-xs"
              >
                ANTERIOR
              </button>
              <span className="text-[10px] font-bold text-zinc-500">
                {paginaDespesas} / {totalPaginasDespesas}
              </span>
              <button
                onClick={() =>
                  setPaginaDespesas((p) =>
                    p < totalPaginasDespesas ? p + 1 : p
                  )
                }
                disabled={paginaDespesas === totalPaginasDespesas}
                className="disabled:opacity-20 hover:text-red-400 text-xs"
              >
                PRÓXIMO
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modal e ConfirmDialog mantidos conforme sua versão */}
      {/* --- MODAL DE CADASTRO CORRIGIDO --- */}
      {modalAberto && (
        // Este container abaixo é o que cria o efeito de Modal (Fundo escuro e centralização)
        <div className="fixed inset-0 flex items-center justify-center bg-black/80 backdrop-blur-md z-50 p-4">
          <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl shadow-2xl w-full max-w-md overflow-y-auto max-h-[90vh]">
            <h2 className="text-2xl font-bold mb-6 text-white tracking-tight">
              {tipoModal === "categoria"
                ? editandoCat
                  ? "Editar Categoria"
                  : "Nova Categoria"
                : editandoSub
                ? "Editar Subcategoria"
                : "Nova Subcategoria"}
            </h2>

            <div className="flex flex-col gap-6">
              {/* LINHA 1: NOME DA CATEGORIA */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                  Nome da Categoria
                </label>
                <input
                  autoFocus
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 p-4 rounded-2xl text-white outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                  placeholder="Ex: Alimentação, Lazer..."
                />
                {nomeError && (
                  <p className="text-red-400 text-xs mt-1">{nomeError}</p>
                )}
              </div>

              {/* LINHA 2: SELEÇÃO DE ÍCONE */}
              <div className="flex flex-col gap-4">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                  Ícone da Categoria
                </label>

                {/* Box de Preview */}
                <div className="flex items-center gap-4 p-4 bg-zinc-950/30 rounded-2xl border border-zinc-800">
                  <div className="p-3 bg-zinc-800 rounded-xl text-purple-400">
                    {(() => {
                      // 1. Criamos um mapeamento seguro da biblioteca para evitar o 'any'
                      const icons = LucideIcons as unknown as Record<
                        string,
                        LucideIcons.LucideIcon
                      >;

                      const name = icone || "Tag";

                      // 2. Converte 'shopping-cart' para 'ShoppingCart'
                      const pascalName = name
                        .split("-")
                        .map(
                          (part) =>
                            part.charAt(0).toUpperCase() +
                            part.slice(1).toLowerCase()
                        )
                        .join("");

                      // 3. Busca o componente de forma segura
                      const IconComponent =
                        icons[pascalName] || icons[name] || icons["Tag"];

                      return IconComponent ? (
                        <IconComponent size={28} />
                      ) : (
                        <LucideIcons.Tag size={28} />
                      );
                    })()}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm text-zinc-300 font-medium">
                      Visualização: {icone || "Tag"}
                    </span>
                    <span className="text-[9px] text-zinc-600 uppercase">
                      Aparecerá no Dashboard
                    </span>
                  </div>
                </div>

                {/* O Buscador Completo da Lucide */}
                <IconPicker selectedIcon={icone} onSelect={setIcone} />
              </div>

              {/* BOTÕES DE AÇÃO */}
              <div className="flex justify-end gap-3 pt-4">
                <button
                  onClick={fecharModal}
                  className="px-6 py-3 text-zinc-400 hover:text-white font-bold transition"
                >
                  Cancelar
                </button>
                <button
                  onClick={salvar}
                  className="px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl font-bold transition-all active:scale-95 shadow-lg shadow-purple-900/20"
                >
                  Guardar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Deseja eliminar?"
        message="Esta ação é permanente e removerá todas as subcategorias associadas."
        onConfirm={confirmarExclusao}
        onCancel={() => {
          setConfirmOpen(false);
          setDeleteTarget(null);
        }}
      />
    </DefaultLayout>
  );
}
