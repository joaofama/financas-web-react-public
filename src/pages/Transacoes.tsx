import { useState, useMemo, useEffect } from "react";
import DefaultLayout from "../layouts/DefaultLayout";
import { useTransacoes } from "../hooks/useTransacoes";
import { useCategoriasMemoria } from "../hooks/useCategoriasMemoria";
import { transacaoService } from "../services/transacaoService";
import { Plus, X, Calendar, ChevronDown, Search } from "lucide-react";
import { ConfirmDialog } from "../components/ConfirmDialog";
import toast from "react-hot-toast";
import type { Transacao } from "../models/Transacao";

// Configuração do Calendário Customizado
import DatePicker, { registerLocale } from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { ptBR } from "date-fns/locale/pt-BR";
import { handleApiError } from "../utils/errorHelper";
import { DynamicIcon } from "../components/DynamicIcon";
import { CategorySelect } from "../components/CategorySelect";
registerLocale("pt-BR", ptBR);

import { NumericFormat } from "react-number-format";

const meses = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

export default function TransacoesPage() {
  const [ano, setAno] = useState(new Date().getFullYear());
  const [mes, setMes] = useState(new Date().getMonth() + 1);
  const [pagina, setPagina] = useState(1);

  // 🔹 NOVOS ESTADOS PARA OS FILTROS
  const [busca, setBusca] = useState("");
  const [pageSize, setPageSize] = useState(7); // Mantendo 8 como padrão para o layout

  // Lógica: a busca só é enviada ao back-end se tiver 3 ou mais caracteres
  const termoBusca = busca.length >= 3 ? busca : "";

  // Hook consumindo os parâmetros atualizados
  const {
    transacoes,
    resumo,
    totalPages,
    loading: loadingTransacoes,
    excluirTransacao,
    refetch,
  } = useTransacoes(ano, mes, pagina, pageSize, termoBusca);

  const { categorias } = useCategoriasMemoria();

  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<Transacao | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  const [form, setForm] = useState({
    descricao: "",
    valor: "0,00",
    tipo: "S" as "E" | "S",
    data: new Date().toISOString().split("T")[0],
    categoriaUuid: "",
  });

  // Resetar a página para 1 sempre que um filtro mudar
  useEffect(() => {
    setPagina(1);
  }, [mes, ano, pageSize, termoBusca]);

  useEffect(() => {
    if (editando) {
      setForm({
        descricao: editando.descricao || "",
        valor: editando.valor.toLocaleString("pt-BR", {
          minimumFractionDigits: 2,
        }),
        tipo: editando.tipo as "E" | "S",
        data: editando.data.split("T")[0],
        categoriaUuid: editando.categoriaUuid,
      });
    } else {
      setForm({
        descricao: "",
        valor: "0,00",
        tipo: "S", // Padrão Despesa
        data: new Date().toISOString().split("T")[0],
        categoriaUuid: "",
      });
    }
  }, [editando, modalAberto]);

  const categoriasAgrupadas = useMemo(() => {
    if (!categorias) return [];
    return form.tipo === "E" ? categorias.receitas : categorias.despesas;
  }, [form.tipo, categorias]);

  const handleSalvar = async () => {
    const valorNumerico = Number(
      form.valor.replace(/\./g, "").replace(",", "."),
    );
    if (!valorNumerico || !form.categoriaUuid) {
      toast.error("Preencha Valor e Categoria");
      return;
    }
    setSalvando(true);
    try {
      const payload = { ...form, valor: valorNumerico };
      if (editando) await transacaoService.update(editando.uuid, payload);
      else await transacaoService.create(payload);
      toast.success("Sucesso!");
      setModalAberto(false);
      refetch();
    } catch (err) {
      handleApiError(err, "Erro ao salvar");
    } finally {
      setSalvando(false);
    }
  };

  const confirmarExclusao = async () => {
    if (!deleteTarget) return;
    try {
      await excluirTransacao(deleteTarget);
      refetch();
    } catch (err) {
      handleApiError(err, "Erro ao excluir.");
    } finally {
      setConfirmOpen(false);
      setDeleteTarget(null);
    }
  };

  const formatarMoeda = (v: number) =>
    new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(v);

  return (
    <DefaultLayout>
      {/* Container Principal */}
      <div className="p-8 bg-zinc-950 flex flex-col gap-6">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <button
            onClick={() => {
              setEditando(null);
              setModalAberto(true);
            }}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 transition active:scale-95 shadow-lg shadow-indigo-500/20"
          >
            <Plus size={20} /> Novo Lançamento
          </button>

          <div className="flex bg-[#09090b] p-2 rounded-full border border-zinc-800 overflow-x-auto max-w-full scrollbar-hide">
            {meses.map((m, i) => (
              <button
                key={m}
                onClick={() => setMes(i + 1)}
                className={`px-5 py-2 rounded-full text-base font-bold transition-all whitespace-nowrap ${
                  mes === i + 1
                    ? "bg-indigo-600 text-white shadow-lg"
                    : "text-zinc-500 hover:text-zinc-200"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <ModernYearSelect ano={ano} setAno={setAno} />
        </div>

        {/* 🔹 ÁREA DE FILTROS (Inserida aqui) */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 px-1">
          {/* Seletor de Registros por Página */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="appearance-none bg-[#09090b] text-zinc-300 font-bold pl-4 pr-10 py-2.5 rounded-xl border border-zinc-800 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 cursor-pointer text-sm transition-all"
              >
                <option value={7}>7</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
              <ChevronDown
                size={16}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
              />
            </div>
            <span className="text-zinc-500 text-base tracking-wide">
              resultados por página
            </span>
          </div>

          {/* Campo de Busca */}
          <div className="relative w-full md:w-80">
            <input
              type="text"
              placeholder="Digite sua busca"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="w-full bg-[#09090b] text-zinc-200 placeholder:text-zinc-600 font-medium px-4 py-2.5 pr-10 rounded-xl border border-zinc-800 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm transition-all"
            />
            <Search
              size={18}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500"
            />
          </div>
        </div>

        {/* CONTAINER DA TABELA */}
        <div className="bg-[#09090b] rounded-3xl border border-zinc-800 shadow-2xl flex flex-col h-[500px] mb-2 overflow-hidden">
          <div className="flex-1 overflow-x-auto overflow-y-auto scrollbar-hide">
            <table className="w-full text-left table-fixed border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 text-[11px] uppercase tracking-widest text-zinc-500 font-black italic h-[60px]">
                  <th className="px-8 w-[15%]">Data</th>
                  <th className="px-8 text-left w-[20%]">Categoria</th>
                  <th className="px-8 text-left w-[20%]">Subcategoria</th>
                  <th className="px-8 w-[15%]">Descrição</th>
                  <th className="px-8 text-right w-[15%]">Valor</th>
                  <th className="px-8 text-right w-[15%]">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/50">
                {loadingTransacoes ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="h-[400px] text-center animate-pulse text-zinc-600 font-bold italic"
                    >
                      Sincronizando...
                    </td>
                  </tr>
                ) : transacoes.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="h-[400px] text-center text-zinc-500 font-bold italic"
                    >
                      {busca.length > 0 && busca.length < 3
                        ? "Digite mais caracteres..."
                        : "Nenhum lançamento encontrado."}
                    </td>
                  </tr>
                ) : (
                  <>
                    {transacoes.map((t) => (
                      <tr
                        key={t.uuid}
                        className="hover:bg-zinc-800/20 transition-colors group h-[50px]"
                      >
                        <td className="px-8 text-sm text-zinc-400 font-mono truncate">
                          {t.data.split("T")[0].split("-").reverse().join("/")}
                        </td>
                        <td className="px-8 text-sm text-left text-zinc-400 truncate">
                          <div className="flex items-center gap-2">
                            <DynamicIcon
                              iconName={t.categoriaPaiIcone}
                              size={16}
                              className="text-indigo-500/70"
                            />
                            <span className="font-bold text-zinc-300 truncate">
                              {t.categoriaPaiNome || "---"}
                            </span>
                          </div>
                        </td>
                        <td className="px-8 text-sm text-left text-zinc-400 truncate">
                          <div className="flex items-center gap-2">
                            <DynamicIcon
                              iconName={t.categoriaIcone}
                              size={14}
                              className="text-zinc-500"
                            />
                            <span className="text-zinc-500 truncate">
                              {t.categoriaNome || "---"}
                            </span>
                          </div>
                        </td>
                        <td className="px-8 text-sm font-bold text-zinc-200 truncate">
                          {t.descricao || "---"}
                        </td>
                        <td
                          className={`px-8 text-sm text-right font-black ${
                            t.tipo === "E"
                              ? "text-emerald-500"
                              : "text-rose-500"
                          }`}
                        >
                          {t.tipo === "E" ? "+ " : "- "}{" "}
                          {formatarMoeda(t.valor)}
                        </td>
                        <td className="px-8 text-right">
                          <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => {
                                setEditando(t);
                                setModalAberto(true);
                              }}
                              className="text-zinc-500 hover:text-white transition text-xs font-bold"
                            >
                              Editar
                            </button>
                            <button
                              onClick={() => {
                                setDeleteTarget(t.uuid);
                                setConfirmOpen(true);
                              }}
                              className="text-zinc-600 hover:text-rose-500 transition text-xs font-bold"
                            >
                              Excluir
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {/* Espaçador dinâmico ajustado para o pageSize atual */}
                    {transacoes.length < pageSize && (
                      <tr
                        style={{
                          height: `${(pageSize - transacoes.length) * 50}px`,
                        }}
                        className="border-none"
                      >
                        <td colSpan={6}></td>
                      </tr>
                    )}
                  </>
                )}
              </tbody>
            </table>
          </div>

          <div className="h-[80px] border-t border-zinc-800/50 bg-zinc-900/10 flex justify-center items-center gap-6">
            <button
              onClick={() => setPagina((p) => Math.max(1, p - 1))}
              disabled={pagina === 1}
              className="text-xs font-black uppercase tracking-widest text-zinc-500 hover:text-indigo-400 disabled:opacity-20 transition active:scale-90"
            >
              Anterior
            </button>
            <div className="flex items-center gap-2">
              <span className="bg-zinc-800 text-indigo-400 px-4 py-1.5 rounded-xl text-xs font-bold ring-1 ring-zinc-700 shadow-inner">
                {pagina} <span className="text-zinc-600 mx-1">de</span>{" "}
                {totalPages || 1}
              </span>
            </div>
            <button
              onClick={() => setPagina((p) => Math.min(totalPages, p + 1))}
              disabled={pagina === totalPages || totalPages === 0}
              className="text-xs font-black uppercase tracking-widest text-zinc-500 hover:text-indigo-400 disabled:opacity-20 transition active:scale-90"
            >
              Próximo
            </button>
          </div>
        </div>

        {/* CARDS RESUMO */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <ResumoCard
            label="Saldo Inicial"
            valor={resumo.saldoInicial}
            color="text-zinc-400"
          />
          <ResumoCard
            label="Receitas"
            valor={resumo.receitas}
            color="text-emerald-500"
            prefix="+ "
          />
          <ResumoCard
            label="Despesas"
            valor={resumo.despesas}
            color="text-rose-500"
            prefix="- "
          />
          <ResumoCard
            label="Saldo Atual"
            valor={resumo.saldoFinal}
            color={resumo.saldoFinal >= 0 ? "text-indigo-400" : "text-rose-400"}
          />
        </div>

        {/* MODAL E DIALOGS */}
        {modalAberto && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/60 z-50 p-4 backdrop-blur-md">
            <div className="bg-[#121214] border border-zinc-800 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden ring-1 ring-white/5">
              <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/20">
                <h2 className="text-xl font-bold text-white tracking-tight">
                  {editando ? "Editar Registro" : "Novo Lançamento"}
                </h2>
                <button
                  onClick={() => setModalAberto(false)}
                  className="text-zinc-500 hover:text-white transition"
                >
                  <X size={24} />
                </button>
              </div>
              <div className="p-8 space-y-8">
                <div className="space-y-3">
                  <label className="text-base font-bold text-zinc-400 uppercase tracking-wider">
                    Tipo de Fluxo
                  </label>
                  <div className="flex p-1.5 bg-zinc-900 rounded-2xl border border-zinc-800">
                    <button
                      onClick={() =>
                        setForm({ ...form, tipo: "E", categoriaUuid: "" })
                      }
                      className={`flex-1 py-3 text-base font-bold rounded-xl transition ${
                        form.tipo === "E"
                          ? "bg-emerald-600 text-white shadow-lg"
                          : "text-zinc-500"
                      }`}
                    >
                      Receita
                    </button>
                    <button
                      onClick={() =>
                        setForm({ ...form, tipo: "S", categoriaUuid: "" })
                      }
                      className={`flex-1 py-3 text-base font-bold rounded-xl transition ${
                        form.tipo === "S"
                          ? "bg-rose-600 text-white shadow-lg"
                          : "text-zinc-500"
                      }`}
                    >
                      Despesa
                    </button>
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-base font-bold text-zinc-400 uppercase">
                    Categoria
                  </label>
                  <CategorySelect
                    value={form.categoriaUuid}
                    onChange={(uuid) =>
                      setForm({ ...form, categoriaUuid: uuid })
                    }
                    categories={categoriasAgrupadas}
                    tipo={form.tipo}
                  />
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-base font-bold text-zinc-400 uppercase">
                      Data
                    </label>
                    <DatePicker
                      selected={
                        form.data
                          ? new Date(form.data + "T12:00:00")
                          : new Date()
                      }
                      onChange={(date: Date | null) => {
                        if (date)
                          setForm({
                            ...form,
                            data: date.toISOString().split("T")[0],
                          });
                      }}
                      locale="pt-BR"
                      dateFormat="dd/MM/yyyy"
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-4 text-base text-white outline-none focus:ring-2 focus:ring-indigo-500 transition shadow-inner"
                      wrapperClassName="w-full"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-base font-bold text-zinc-400 uppercase">
                      Valor
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 font-bold text-lg pointer-events-none">
                        R$
                      </span>

                      <NumericFormat
                        value={form.valor}
                        thousandSeparator="."
                        decimalSeparator=","
                        allowNegative={false}
                        // Força cursor no final ao clicar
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
                        // 🔹 CORREÇÃO DE ESTILO AQUI:
                        // Mudei de 'text-3xl' para 'text-lg' para ficar igual ao campo de Data
                        // Mantive 'pl-12' para dar espaço ao "R$"
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-4 pl-12 text-lg font-black text-indigo-400 outline-none focus:ring-2 focus:ring-indigo-500 transition shadow-inner"
                        onValueChange={(values) => {
                          const rawValue = values.formattedValue.replace(
                            /\D/g,
                            "",
                          );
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
                </div>

                <div className="space-y-3">
                  <label className="text-base font-bold text-zinc-400 uppercase">
                    Descrição Opcional
                  </label>
                  <input
                    type="text"
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-4 text-base text-white outline-none focus:ring-2 focus:ring-indigo-500 transition shadow-inner"
                    placeholder="Ex: Mercado, Freelance..."
                    value={form.descricao}
                    onChange={(e) =>
                      setForm({ ...form, descricao: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="p-8 bg-zinc-900/30 border-t border-zinc-800 flex gap-4">
                <button
                  onClick={() => setModalAberto(false)}
                  className="flex-1 py-4 text-base font-bold text-zinc-500 hover:text-white transition"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSalvar}
                  disabled={salvando}
                  className="flex-[2] bg-indigo-600 hover:bg-indigo-500 text-white py-4 rounded-2xl text-base font-black transition-all active:scale-95 shadow-lg shadow-indigo-500/20"
                >
                  {salvando ? "Processando..." : "Confirmar Lançamento"}
                </button>
              </div>
            </div>
          </div>
        )}

        <ConfirmDialog
          open={confirmOpen}
          title="Excluir Lançamento?"
          message="Esta transação será removida permanentemente do seu histórico."
          onConfirm={confirmarExclusao}
          onCancel={() => setConfirmOpen(false)}
        />
      </div>
    </DefaultLayout>
  );
}

// COMPONENTES AUXILIARES

function ModernYearSelect({
  ano,
  setAno,
}: {
  ano: number;
  setAno: (y: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const currentYear = new Date().getFullYear();
  const anosDisponiveis = Array.from(
    { length: 5 },
    (_, i) => currentYear - 2 + i,
  );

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
        <div className="absolute right-0 mt-2 w-32 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in duration-200">
          <div className="py-1">
            {anosDisponiveis.map((y) => (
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

function ResumoCard({
  label,
  valor,
  color,
  prefix = "",
}: {
  label: string;
  valor: number;
  color: string;
  prefix?: string;
}) {
  const formatar = (v: number) =>
    new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(v);
  return (
    <div className="bg-[#09090b] border border-zinc-800 p-6 rounded-2xl flex flex-col items-center shadow-lg">
      <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-black mb-2">
        {label}
      </span>
      <span className={`text-xl font-black ${color}`}>
        {prefix}
        {formatar(valor || 0)}
      </span>
    </div>
  );
}
