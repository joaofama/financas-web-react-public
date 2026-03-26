import { useState, useEffect } from "react";
import DefaultLayout from "../layouts/DefaultLayout";
import { useDespesasFixas } from "../hooks/useDespesasFixas";
import { useCategoriasMemoria } from "../hooks/useCategoriasMemoria";
import { despesaFixaService } from "../services/despesaFixaService";
import { Plus, X, Lock, CalendarDays } from "lucide-react";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { DynamicIcon } from "../components/DynamicIcon";
import toast from "react-hot-toast";
import type { DespesaFixa } from "../models/DespesaFixa";
import { handleApiError } from "../utils/errorHelper";
import { CategorySelect } from "../components/CategorySelect";
import { NumericFormat } from "react-number-format";

export default function DespesasFixasPage() {
  const [pagina, setPagina] = useState(1);
  const { despesas, totalPages, loading, excluirDespesa, refetch } =
    useDespesasFixas(pagina);
  const { categorias } = useCategoriasMemoria();

  // 🔹 1. CÁLCULO DO TOTAL
  const totalFixas = despesas.reduce((acc, item) => acc + item.valor, 0);

  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<DespesaFixa | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  const [form, setForm] = useState({
    valor: "0,00",
    categoriaUuid: "",
    diaVencimento: 1,
  });

  useEffect(() => {
    if (editando) {
      setForm({
        valor: editando.valor.toLocaleString("pt-BR", {
          minimumFractionDigits: 2,
        }),
        categoriaUuid: editando.categoriaUuid,
        diaVencimento: editando.diaVencimento,
      });
    } else {
      setForm({
        valor: "0,00",
        categoriaUuid: "",
        diaVencimento: 1,
      });
    }
  }, [editando, modalAberto]);

  const handleSalvar = async () => {
    const valorNumerico = Number(
      form.valor.replace(/\./g, "").replace(",", "."),
    );

    if (!valorNumerico || !form.categoriaUuid) {
      toast.error("Preencha Valor e Categoria");
      return;
    }

    if (form.diaVencimento < 1 || form.diaVencimento > 31) {
      toast.error("Dia de vencimento inválido");
      return;
    }

    setSalvando(true);
    try {
      const payload = {
        ...form,
        valor: valorNumerico,
      };

      if (editando) {
        await despesaFixaService.update(editando.uuid, payload);
        toast.success("Despesa fixa atualizada!");
      } else {
        await despesaFixaService.create(payload);
        toast.success("Despesa fixa criada!");
      }
      setModalAberto(false);
      refetch();
    } catch (err) {
      handleApiError(err, "Erro ao salvar despesa");
    } finally {
      setSalvando(false);
    }
  };

  const confirmarExclusao = async () => {
    if (!deleteTarget) return;
    try {
      await excluirDespesa(deleteTarget);
    } catch (err) {
      handleApiError(err, "Erro ao eliminar.");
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
      <div className="p-8 bg-zinc-950 flex flex-col gap-6 h-screen overflow-hidden">
        {/* HEADER */}
        <div className="flex items-center justify-between gap-6 shrink-0">
          <div>
            <h1 className="text-2xl font-black text-white flex items-center gap-2">
              <Lock className="text-indigo-500" /> Despesas Fixas
            </h1>
            <p className="text-zinc-500 text-sm font-medium">
              Gerencie suas contas recorrentes mensais
            </p>
          </div>

          <button
            onClick={() => {
              setEditando(null);
              setModalAberto(true);
            }}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 transition active:scale-95 shadow-lg shadow-indigo-500/20"
          >
            <Plus size={20} /> Nova Despesa Fixa
          </button>
        </div>

        {/* CONTAINER DA TABELA */}
        <div className="bg-[#09090b] rounded-3xl border border-zinc-800 shadow-2xl flex flex-col h-[700px] overflow-hidden">
          <div className="flex-1 overflow-auto scrollbar-hide">
            <table className="w-full text-left table-fixed border-collapse">
              <thead className="sticky top-0 bg-[#09090b] z-10">
                <tr className="border-b border-zinc-800 text-[11px] uppercase tracking-widest text-zinc-500 font-black italic h-[60px]">
                  <th className="px-4 w-[8%] text-center">Dia</th>
                  <th className="px-4 w-[20%] text-center">Categoria</th>
                  <th className="px-4 w-[20%] text-center">Subcategoria</th>
                  <th className="px-8 text-right w-[15%]">Valor</th>
                  <th className="px-8 text-right w-[10%]">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/50">
                {loading ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="h-[200px] text-center animate-pulse text-zinc-600 font-bold italic"
                    >
                      Carregando fixas...
                    </td>
                  </tr>
                ) : despesas.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="h-[200px] text-center text-zinc-500 font-bold italic"
                    >
                      Nenhuma despesa fixa cadastrada.
                    </td>
                  </tr>
                ) : (
                  despesas.map((item) => (
                    <tr
                      key={item.uuid}
                      className="hover:bg-zinc-800/20 transition-colors group h-[60px]"
                    >
                      <td className="px-4 text-center">
                        <div className="inline-flex flex-col items-center justify-center bg-zinc-900 border border-zinc-800 rounded-lg w-10 h-10">
                          <span className="text-xs font-black text-indigo-400">
                            {item.diaVencimento}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 text-sm text-center">
                        <div className="flex items-center justify-center gap-2">
                          <DynamicIcon
                            iconName={item.categoriaPaiIcone}
                            size={16}
                            className="text-indigo-500/70"
                          />
                          <span className="font-bold text-zinc-300">
                            {item.categoriaPaiNome || "---"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 text-sm text-center">
                        <div className="flex items-center justify-center gap-2">
                          <DynamicIcon
                            iconName={item.categoriaIcone}
                            size={14}
                            className="text-zinc-500"
                          />
                          <span className="text-zinc-500">
                            {item.categoriaNome}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 text-right font-black text-rose-500 text-sm">
                        {formatarMoeda(item.valor)}
                      </td>
                      <td className="px-8 text-right">
                        <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => {
                              setEditando(item);
                              setModalAberto(true);
                            }}
                            className="text-zinc-500 hover:text-white transition text-xs font-bold"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => {
                              setDeleteTarget(item.uuid);
                              setConfirmOpen(true);
                            }}
                            className="text-zinc-600 hover:text-rose-500 transition text-xs font-bold"
                          >
                            Excluir
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* 🔹 RODAPÉ ESTILO ORÇAMENTO */}
          <div className="h-[60px] border-t border-zinc-800/50 bg-zinc-900/10 flex justify-between items-center px-6 shrink-0">
            {/* Lado Esquerdo: Total */}
            <div className="text-xl font-bold text-zinc-500">
              Total Mensal:{" "}
              <span className="text-white ml-2 text-xl">
                {formatarMoeda(totalFixas)}
              </span>
            </div>

            {/* Lado Direito: Paginação */}
            <div className="flex gap-4 items-center">
              <button
                onClick={() => setPagina((p) => Math.max(1, p - 1))}
                disabled={pagina === 1}
                className="text-xs font-black uppercase tracking-widest text-zinc-500 hover:text-indigo-400 disabled:opacity-20 transition active:scale-90"
              >
                Anterior
              </button>
              <span className="text-xs font-bold text-zinc-600">
                {pagina} de {totalPages || 1}
              </span>
              <button
                onClick={() => setPagina((p) => Math.min(totalPages, p + 1))}
                disabled={pagina === totalPages || totalPages === 0}
                className="text-xs font-black uppercase tracking-widest text-zinc-500 hover:text-indigo-400 disabled:opacity-20 transition active:scale-90"
              >
                Próximo
              </button>
            </div>
          </div>
        </div>

        {/* MODAL */}
        {modalAberto && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/60 z-50 p-4 backdrop-blur-md">
            <div className="bg-[#121214] border border-zinc-800 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden ring-1 ring-white/5 animate-in zoom-in-95 duration-200">
              <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/20">
                <h2 className="text-xl font-bold text-white tracking-tight">
                  {editando ? "Editar Despesa Fixa" : "Nova Despesa Fixa"}
                </h2>
                <button
                  onClick={() => setModalAberto(false)}
                  className="text-zinc-500 hover:text-white transition"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-8 space-y-6">
                <div className="space-y-3">
                  <label className="text-base font-bold text-zinc-400 uppercase">
                    Categoria
                  </label>
                  <CategorySelect
                    value={form.categoriaUuid}
                    onChange={(uuid) =>
                      setForm({ ...form, categoriaUuid: uuid })
                    }
                    categories={categorias?.despesas || []}
                    tipo="S"
                    placeholder="Selecione a categoria da conta..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-base font-bold text-zinc-400 uppercase">
                      Dia Vencimento
                    </label>
                    <div className="relative w-max">
                      <CalendarDays
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600 pointer-events-none"
                        size={18}
                      />
                      <select
                        value={form.diaVencimento}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            diaVencimento: Number(e.target.value),
                          })
                        }
                        className="w-32 bg-zinc-900 border border-zinc-800 rounded-2xl p-4 pl-12 pr-12 text-base text-white outline-none focus:ring-2 focus:ring-indigo-500 transition shadow-inner appearance-none cursor-pointer text-center"
                      >
                        {Array.from({ length: 31 }, (_, i) => i + 1).map(
                          (dia) => (
                            <option
                              key={dia}
                              value={dia}
                              className="bg-zinc-900 text-zinc-200 text-center"
                            >
                              {dia}
                            </option>
                          ),
                        )}
                      </select>
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none text-[10px]">
                        ▼
                      </span>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-base font-bold text-zinc-400 uppercase">
                      Valor
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 font-bold text-base">
                        R$
                      </span>
                      <NumericFormat
                        value={form.valor}
                        thousandSeparator="."
                        decimalSeparator=","
                        allowNegative={false}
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
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-4 pl-12 text-lg font-black text-rose-400 outline-none focus:ring-2 focus:ring-rose-500/50 transition shadow-inner"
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
                  {salvando ? "Salvando..." : "Salvar Despesa Fixa"}
                </button>
              </div>
            </div>
          </div>
        )}

        <ConfirmDialog
          open={confirmOpen}
          title="Excluir Despesa Fixa?"
          message="Isso não apagará as transações passadas, apenas a recorrência futura."
          onConfirm={confirmarExclusao}
          onCancel={() => setConfirmOpen(false)}
        />
      </div>
    </DefaultLayout>
  );
}
