import { useState, useEffect, useCallback, useMemo } from "react";
import DefaultLayout from "../layouts/DefaultLayout";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Copy,
  Filter,
  ChevronLeft,
  ChevronRight,
  PieChart,
  X,
  Save,
  ArrowUpCircle,
  ArrowDownCircle,
  AlertTriangle,
} from "lucide-react";
import toast from "react-hot-toast";

import { orcamentoService } from "../services/orcamentoService";
import { useCategoriasMemoria } from "../hooks/useCategoriasMemoria";
import type { OrcamentoItemSimples } from "../models/Orcamento";
import { CategoryIcon } from "../components/CategoryIcon";
import { formatCurrency } from "../utils/format";
import { handleApiError } from "../utils/errorHelper";
import { CategorySelect } from "../components/CategorySelect";
import { NumericFormat } from "react-number-format";

const ITENS_POR_PAGINA = 8;

export function OrcamentoPage() {
  // --- ESTADOS ---
  const [dataAtual, setDataAtual] = useState(new Date());

  // Lista simples vinda do endpoint GET /api/orcamentos/mensal
  const [lista, setLista] = useState<OrcamentoItemSimples[]>([]);

  const [loading, setLoading] = useState(true);
  const [copiando, setCopiando] = useState(false);
  const [pagina, setPagina] = useState(1);

  // Estados dos Modais
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  // Guarda ID e Nome para exclusão segura
  const [metaParaExcluir, setMetaParaExcluir] = useState<{
    uuid: string;
    nome: string;
  } | null>(null);

  // Estado do Formulário
  const [form, setForm] = useState<{
    uuid?: string; // ID da meta (para edição)
    categoriaUuid: string;
    valor: string;
    tipo: "RECEITA" | "DESPESA";
  }>({
    uuid: "",
    categoriaUuid: "",
    valor: "0,00",
    tipo: "DESPESA",
  });

  // Hook para preencher o Select de Categorias
  const { categorias: treeCategorias } = useCategoriasMemoria();

  // --- CARREGAMENTO DE DADOS ---
  const carregarOrcamento = useCallback(async () => {
    setLoading(true);
    try {
      const mes = dataAtual.getMonth() + 1;
      const ano = dataAtual.getFullYear();

      // Chama endpoint de listagem simples
      const data = await orcamentoService.getList(mes, ano);

      // Garante que é array
      setLista(Array.isArray(data) ? data : []);
    } catch (err) {
      handleApiError(err, "Erro ao carregar a lista");
      setLista([]);
    } finally {
      setLoading(false);
    }
  }, [dataAtual]);

  useEffect(() => {
    carregarOrcamento();
  }, [carregarOrcamento]);
  useEffect(() => {
    setPagina(1);
  }, [dataAtual]);

  // --- LÓGICA DE PAGINAÇÃO E TOTAIS ---
  const { itensVisiveis, totalPaginas, totalRegistros, totalPrevisto } =
    useMemo(() => {
      const total = lista.length;
      const qtdPaginas = Math.ceil(total / ITENS_POR_PAGINA);
      const inicio = (pagina - 1) * ITENS_POR_PAGINA;
      const fim = inicio + ITENS_POR_PAGINA;

      // Calcula o total somando os itens carregados
      const somaTotal = lista.reduce((acc, item) => acc + item.valor, 0);

      return {
        itensVisiveis: lista.slice(inicio, fim),
        totalPaginas: qtdPaginas,
        totalRegistros: total,
        totalPrevisto: somaTotal,
      };
    }, [lista, pagina]);

  // --- NAVEGAÇÃO DE DATA ---
  function mudarMes(direcao: number) {
    const novaData = new Date(dataAtual);
    novaData.setMonth(dataAtual.getMonth() + direcao);
    setDataAtual(novaData);
  }

  const toggleTipo = (novoTipo: "RECEITA" | "DESPESA") => {
    if (form.tipo !== novoTipo) {
      setForm((prev) => ({ ...prev, tipo: novoTipo, categoriaUuid: "" }));
    }
  };

  // --- AÇÕES DO CRUD ---

  const handleAbrirNovo = () => {
    setForm({ uuid: "", categoriaUuid: "", valor: "0,00", tipo: "DESPESA" });
    setIsEditing(false);
    setModalOpen(true);
  };

  const handleAbrirEditar = (item: OrcamentoItemSimples) => {
    setForm({
      uuid: item.uuid, // ID da meta para o PUT
      categoriaUuid: item.categoriaUuid,
      valor: item.valor.toFixed(2).replace(".", ","),
      // Converte E/S para RECEITA/DESPESA
      tipo: item.tipo === "E" ? "RECEITA" : "DESPESA",
    });
    setIsEditing(true);
    setModalOpen(true);
  };

  const handleSolicitarExclusao = (item: OrcamentoItemSimples) => {
    // CORREÇÃO: Usa categoriaNome para exibir na mensagem
    setMetaParaExcluir({ uuid: item.uuid, nome: item.categoriaNome });
    setDeleteModalOpen(true);
  };

  const confirmarExclusao = async () => {
    if (!metaParaExcluir) return;
    try {
      await orcamentoService.excluirMeta(metaParaExcluir.uuid);
      toast.success("Meta removida!");
      carregarOrcamento();
      setDeleteModalOpen(false);
      setMetaParaExcluir(null);
    } catch (err) {
      handleApiError(err, "Erro ao guardar categoria");
    }
  };

  const handleSalvar = async () => {
    if (!form.categoriaUuid || form.valor === "0,00") {
      toast.error("Preencha categoria e valor.");
      return;
    }
    try {
      const valorFloat = parseFloat(
        form.valor.replace(/\./g, "").replace(",", "."),
      );
      const mes = dataAtual.getMonth() + 1;
      const ano = dataAtual.getFullYear();

      // Converte RECEITA/DESPESA para E/S
      const tipoBackend = form.tipo === "RECEITA" ? "E" : "S";

      const payload = {
        categoriaUuid: form.categoriaUuid,
        ano,
        mes,
        tipo: tipoBackend,
        valor: valorFloat,
      };

      if (isEditing && form.uuid) {
        // PUT
        await orcamentoService.atualizarMeta(form.uuid, payload);
        toast.success("Meta atualizada!");
      } else {
        // POST
        await orcamentoService.criarMeta(payload);
        toast.success("Meta criada!");
      }

      setModalOpen(false);
      carregarOrcamento();
    } catch (err) {
      handleApiError(err, "Erro ao guardar orcamento");
    }
  };

  const handleCopiarMesAnterior = async () => {
    setCopiando(true);
    try {
      const mes = dataAtual.getMonth() + 1;
      const ano = dataAtual.getFullYear();
      const dataRef = new Date(ano, mes - 1, 1);
      dataRef.setMonth(dataRef.getMonth() - 1);

      await orcamentoService.copiarMesAnterior({
        mesDestino: mes,
        anoDestino: ano,
        mesOrigem: dataRef.getMonth() + 1,
        anoOrigem: dataRef.getFullYear(),
      });
      toast.success("Copiado com sucesso!");
      carregarOrcamento();
    } catch (err) {
      handleApiError(err, "Erro ao copiar mes anterior");
    } finally {
      setCopiando(false);
    }
  };

  return (
    <DefaultLayout>
      <div className="p-8 bg-zinc-950 flex flex-col gap-6 h-screen overflow-hidden text-zinc-100 font-sans">
        {/* HEADER */}
        <div className="flex items-center justify-between shrink-0">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-black text-white flex items-center gap-2">
              <PieChart className="text-indigo-500" /> Metas de Orçamento
            </h1>
            <p className="text-zinc-500 text-sm font-medium">
              Gestão de metas mensais
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-[#09090b] border border-zinc-800 rounded-xl flex items-center p-1 shadow-sm h-[48px]">
              <button
                onClick={() => mudarMes(-1)}
                className="w-10 h-full flex items-center justify-center hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition"
              >
                <ChevronLeft size={20} />
              </button>
              <span className="text-zinc-200 font-bold w-[140px] text-center capitalize text-sm">
                {dataAtual.toLocaleDateString("pt-BR", {
                  month: "long",
                  year: "numeric",
                })}
              </span>
              <button
                onClick={() => mudarMes(1)}
                className="w-10 h-full flex items-center justify-center hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition"
              >
                <ChevronRight size={20} />
              </button>
            </div>
            <button
              onClick={handleCopiarMesAnterior}
              disabled={copiando}
              className="h-[48px] px-4 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 rounded-xl text-sm font-bold flex items-center gap-2 transition disabled:opacity-50"
            >
              {copiando ? (
                <span className="animate-spin">⏳</span>
              ) : (
                <Copy size={18} />
              )}{" "}
              <span className="hidden md:inline">Copiar Mês</span>
            </button>
            <button
              onClick={handleAbrirNovo}
              className="h-[48px] px-6 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition shadow-lg shadow-indigo-500/20 active:scale-95"
            >
              <Plus size={20} />{" "}
              <span className="hidden md:inline">Nova Meta</span>
            </button>
          </div>
        </div>

        {/* CONTAINER DA GRID */}
        <div className="bg-[#09090b] rounded-3xl border border-zinc-800 shadow-2xl flex flex-col h-[700px] overflow-hidden">
          <div className="flex items-center px-6 h-[60px] border-b border-zinc-800 bg-zinc-900/20 shrink-0">
            <div className="w-[45%] text-xs font-bold text-zinc-500 uppercase tracking-widest">
              Categoria
            </div>
            <div className="w-[15%] text-center text-xs font-bold text-zinc-500 uppercase tracking-widest">
              Tipo
            </div>
            <div className="w-[25%] text-right text-xs font-bold text-zinc-500 uppercase tracking-widest pr-8">
              Valor Previsto
            </div>
            <div className="w-[15%] text-right text-xs font-bold text-zinc-500 uppercase tracking-widest">
              Ações
            </div>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-hide p-2 space-y-1">
            {loading ? (
              <div className="h-full flex flex-col items-center justify-center gap-2 text-zinc-600 animate-pulse">
                <Search size={32} className="opacity-50" />
                <span className="font-bold italic">Carregando...</span>
              </div>
            ) : totalRegistros === 0 ? (
              <div className="h-full flex flex-col items-center justify-center gap-4">
                <div className="p-4 bg-zinc-900 rounded-full border border-zinc-800">
                  <Filter size={32} className="text-zinc-600" />
                </div>
                <div className="text-center">
                  <h3 className="text-zinc-300 font-bold text-lg">Sem metas</h3>
                  <p className="text-zinc-500 text-sm mt-1">
                    Nenhuma meta definida para este mês.
                  </p>
                </div>
              </div>
            ) : (
              itensVisiveis.map((item) => (
                <div
                  key={item.uuid}
                  className="flex items-center px-4 py-3 hover:bg-zinc-900/50 rounded-xl transition group border border-transparent hover:border-zinc-800"
                >
                  {/* Coluna 1: Nome e Ícone */}
                  <div className="w-[45%] flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0">
                      {/* CORREÇÃO: usa categoriaIcone e mapeia Tipo */}
                      <CategoryIcon
                        iconName={item.categoriaIcone}
                        tipo={item.tipo === "E" ? "RECEITA" : "DESPESA"}
                        className="text-zinc-500"
                      />
                    </div>
                    {/* CORREÇÃO: usa categoriaNome */}
                    <span className="text-sm font-bold text-zinc-200">
                      {item.categoriaNome}
                    </span>
                  </div>

                  {/* Coluna 2: Badge de Tipo */}
                  <div className="w-[15%] flex justify-center">
                    <span
                      className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-wider border ${
                        item.tipo === "E"
                          ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                          : "bg-rose-500/10 text-rose-500 border-rose-500/20"
                      }`}
                    >
                      {item.tipo === "E" ? "RECEITA" : "DESPESA"}
                    </span>
                  </div>

                  {/* Coluna 3: Valor */}
                  <div className="w-[25%] text-right pr-8">
                    <span className="text-sm font-black text-white font-mono">
                      {formatCurrency(item.valor)}
                    </span>
                  </div>

                  {/* Coluna 4: Ações */}
                  <div className="w-[15%] flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleAbrirEditar(item)}
                      className="p-2 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-lg transition"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button
                      onClick={() => handleSolicitarExclusao(item)}
                      className="p-2 text-zinc-500 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="h-[60px] border-t border-zinc-800/50 bg-zinc-900/10 flex justify-between items-center px-6 shrink-0">
            <div className="text-xl font-bold text-zinc-500">
              Total Previsto:{" "}
              <span className="text-white ml-2 text-xl">
                {formatCurrency(totalPrevisto)}
              </span>
            </div>

            <div className="flex gap-4 items-center">
              <button
                onClick={() => setPagina((p) => Math.max(1, p - 1))}
                disabled={pagina === 1}
                className="text-xs font-black uppercase tracking-widest text-zinc-500 hover:text-indigo-400 disabled:opacity-20 transition active:scale-90"
              >
                Anterior
              </button>
              <span className="text-xs font-bold text-zinc-600">
                {pagina} de {totalPaginas || 1}
              </span>
              <button
                onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))}
                disabled={pagina === totalPaginas || totalPaginas === 0}
                className="text-xs font-black uppercase tracking-widest text-zinc-500 hover:text-indigo-400 disabled:opacity-20 transition active:scale-90"
              >
                Próximo
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ================= MODAL DE CADASTRO/EDIÇÃO ================= */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-[#121214] border border-zinc-800 w-full max-w-lg rounded-3xl shadow-2xl flex flex-col overflow-hidden">
            <div className="p-6 border-b border-zinc-800 bg-zinc-900/50 flex justify-between items-center">
              <h3 className="text-xl font-bold text-white">
                {isEditing ? "Editar Meta" : "Nova Meta"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-zinc-500 hover:text-white transition"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-8 space-y-6">
              {/* 1. SELETOR DE TIPO (RECEITA / DESPESA) */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest">
                  Tipo de Fluxo
                </label>
                <div className="flex gap-4 p-1 bg-zinc-900 rounded-2xl border border-zinc-800">
                  <button
                    onClick={() => toggleTipo("RECEITA")}
                    className={`flex-1 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                      form.tipo === "RECEITA"
                        ? "bg-emerald-600 text-white shadow-lg shadow-emerald-900/20"
                        : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800"
                    }`}
                  >
                    <ArrowUpCircle size={18} /> Receita
                  </button>
                  <button
                    onClick={() => toggleTipo("DESPESA")}
                    className={`flex-1 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                      form.tipo === "DESPESA"
                        ? "bg-rose-600 text-white shadow-lg shadow-rose-900/20"
                        : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800"
                    }`}
                  >
                    <ArrowDownCircle size={18} /> Despesa
                  </button>
                </div>
              </div>

              {/* 2. SELECT CATEGORIA (HIERARQUIA HÍBRIDA) */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest">
                  Categoria
                </label>

                <CategorySelect
                  value={form.categoriaUuid}
                  onChange={(uuid) => setForm({ ...form, categoriaUuid: uuid })}
                  // Passamos a lista correta baseada no tipo selecionado no formulário
                  categories={
                    form.tipo === "RECEITA"
                      ? treeCategorias?.receitas || []
                      : treeCategorias?.despesas || []
                  }
                  // Converte o tipo para o formato que o componente entende (E/S)
                  tipo={form.tipo === "RECEITA" ? "E" : "S"}
                  placeholder="Escolha a categoria da meta..."
                />
              </div>

              {/* 3. INPUT VALOR */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest">
                  Valor da Meta
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 font-bold text-lg">
                    R$
                  </span>
                  <NumericFormat
                    value={form.valor}
                    thousandSeparator="."
                    decimalSeparator=","
                    allowNegative={false}
                    // Força cursor no final
                    onFocus={(e) => {
                      e.target.setSelectionRange(
                        e.target.value.length,
                        e.target.value.length,
                      );
                    }}
                    onClick={(e) => {
                      e.currentTarget.setSelectionRange(
                        e.currentTarget.value.length,
                        e.currentTarget.value.length,
                      );
                    }}
                    // 🔹 AJUSTE VISUAL: Mudei 'text-3xl' para 'text-lg'
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-4 pl-12 text-lg font-black text-white outline-none focus:ring-2 focus:ring-indigo-500 transition shadow-inner placeholder:text-zinc-700"
                    onValueChange={(values) => {
                      const rawValue = values.formattedValue.replace(/\D/g, "");

                      if (!rawValue) {
                        setForm({ ...form, valor: "0,00" });
                        return;
                      }

                      const numericValue = Number(rawValue) / 100;

                      setForm({
                        ...form,
                        valor: numericValue.toLocaleString("pt-BR", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        }),
                      });
                    }}
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-4">
                <button
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-4 text-base font-bold text-zinc-500 hover:text-white transition bg-zinc-900/50 rounded-2xl hover:bg-zinc-800"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSalvar}
                  className="flex-[2] bg-indigo-600 hover:bg-indigo-500 text-white py-4 rounded-2xl text-base font-black transition active:scale-95 shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2"
                >
                  <Save size={20} /> Salvar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL DE EXCLUSÃO MODERNO ================= */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-[#121214] border border-zinc-800 w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden p-6 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mb-4">
              <AlertTriangle size={32} className="text-rose-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Remover Meta?</h3>
            <p className="text-zinc-500 text-sm mb-6">
              Você está prestes a remover a meta de{" "}
              <strong>{metaParaExcluir?.nome}</strong>.
            </p>

            <div className="flex gap-3 w-full">
              <button
                onClick={() => setDeleteModalOpen(false)}
                className="flex-1 py-3 rounded-xl font-bold text-sm bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white transition"
              >
                Cancelar
              </button>
              <button
                onClick={confirmarExclusao}
                className="flex-1 py-3 rounded-xl font-bold text-sm bg-rose-600 text-white hover:bg-rose-500 shadow-lg shadow-rose-900/20 transition active:scale-95"
              >
                Sim, Remover
              </button>
            </div>
          </div>
        </div>
      )}
    </DefaultLayout>
  );
}
