import React, { useState } from "react";
import { Download, Calendar, ChevronDown } from "lucide-react";
import { useRelatorios } from "../../hooks/useRelatorios";
import DefaultLayout from "../../layouts/DefaultLayout";

import DatePicker, { registerLocale } from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { ptBR } from "date-fns/locale/pt-BR";
registerLocale("pt-BR", ptBR);

export default function ReportsPage() {
  const [tipoRelatorio, setTipoRelatorio] = useState("transacoes");
  const [dataInicio, setDataInicio] = useState<Date | null>(null);
  const [dataFim, setDataFim] = useState<Date | null>(null);
  const [anoSelecionado, setAnoSelecionado] = useState<Date | null>(new Date());

  const { gerarRelatorio, loading } = useRelatorios();

  // Define quais relatórios mostram apenas o seletor de Ano
  const isRelatorioAnual = [
    "anual",
    "evolucao_financeira",
    "orcamento_anual",
  ].includes(tipoRelatorio);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isRelatorioAnual) {
      if (!anoSelecionado) return;
      const ano = anoSelecionado.getFullYear().toString();
      await gerarRelatorio(tipoRelatorio, ano, "");
      return;
    }

    if (!dataInicio || !dataFim) return;
    const inicioStr = dataInicio.toISOString().split("T")[0];
    const fimStr = dataFim.toISOString().split("T")[0];

    await gerarRelatorio(tipoRelatorio, inicioStr, fimStr);
  };

  return (
    <DefaultLayout>
      <div className="p-8 md:p-12 max-w-6xl mx-auto">
        <header className="mb-12">
          <h1 className="text-5xl font-black text-white tracking-tighter italic uppercase">
            Relatórios
          </h1>
          <p className="text-zinc-400 text-lg font-bold mt-2 italic">
            Selecione o tipo e o período para exportar seus dados.
          </p>
        </header>

        <div className="bg-[#09090b] border border-zinc-800/50 rounded-3xl shadow-2xl relative">
          <form onSubmit={handleSubmit} className="p-10 space-y-10">
            <div className="space-y-4">
              <label className="text-xs font-black text-zinc-500 uppercase tracking-[0.2em] ml-2">
                Tipo de Relatório
              </label>
              <div className="relative group">
                <select
                  value={tipoRelatorio}
                  onChange={(e) => setTipoRelatorio(e.target.value)}
                  className="w-full bg-[#0c0c0e] border border-zinc-800/60 rounded-2xl py-6 px-6 text-2xl font-black text-zinc-100 uppercase tracking-tighter outline-none appearance-none focus:border-indigo-500/50 transition-all cursor-pointer shadow-inner italic"
                >
                  <option value="transacoes">
                    01 - RELATÓRIO DE TRANSAÇÕES POR PERÍODO
                  </option>
                  <option value="categorias">
                    02 - RELATÓRIO DE DESPESAS POR CATEGORIA
                  </option>
                  <option value="anual">
                    03 - RELATÓRIO ANUAL DE DESPESAS
                  </option>
                  <option value="evolucao_financeira">
                    04 - RELATÓRIO ANUAL DE EVOLUÇÃO FINANCEIRA
                  </option>
                  <option value="orcamento_anual">
                    05 - RELATÓRIO ANUAL DE ORÇAMENTO
                  </option>
                </select>
                <ChevronDown
                  className="absolute right-6 top-1/2 -translate-y-1/2 text-indigo-500 pointer-events-none"
                  size={28}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {isRelatorioAnual ? (
                <div className="space-y-4">
                  <label className="text-xs font-black text-zinc-500 uppercase tracking-[0.2em] ml-2">
                    Ano de Referência
                  </label>
                  <div className="relative group z-20 custom-datepicker">
                    <Calendar
                      className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-600 z-30 pointer-events-none"
                      size={22}
                    />
                    <DatePicker
                      selected={anoSelecionado}
                      onChange={(date) => setAnoSelecionado(date)}
                      showYearPicker
                      dateFormat="yyyy"
                      locale="pt-BR"
                      className="w-full bg-[#0c0c0e] border border-zinc-800/60 rounded-2xl py-5 pl-14 pr-6 text-xl font-bold text-zinc-200 outline-none focus:border-indigo-500/50 transition-all cursor-pointer shadow-inner"
                      wrapperClassName="w-full"
                    />
                  </div>
                </div>
              ) : (
                <>
                  <div className="space-y-4">
                    <label className="text-xs font-black text-zinc-500 uppercase tracking-[0.2em] ml-2">
                      Data Inicial
                    </label>
                    <div className="relative group z-20 custom-datepicker">
                      <Calendar
                        className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-600 z-30 pointer-events-none"
                        size={22}
                      />
                      <DatePicker
                        selected={dataInicio}
                        onChange={(date) => setDataInicio(date)}
                        dateFormat="dd/MM/yyyy"
                        className="w-full bg-[#0c0c0e] border border-zinc-800/60 rounded-2xl py-5 pl-14 pr-6 text-xl font-bold text-zinc-200 outline-none focus:border-indigo-500/50 transition-all cursor-pointer shadow-inner"
                        wrapperClassName="w-full"
                        locale="pt-BR"
                      />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <label className="text-xs font-black text-zinc-500 uppercase tracking-[0.2em] ml-2">
                      Data Final
                    </label>
                    <div className="relative group z-20 custom-datepicker">
                      <Calendar
                        className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-600 z-30 pointer-events-none"
                        size={22}
                      />
                      <DatePicker
                        selected={dataFim}
                        onChange={(date) => setDataFim(date)}
                        dateFormat="dd/MM/yyyy"
                        className="w-full bg-[#0c0c0e] border border-zinc-800/60 rounded-2xl py-5 pl-14 pr-6 text-xl font-bold text-zinc-200 outline-none focus:border-indigo-500/50 transition-all cursor-pointer shadow-inner"
                        wrapperClassName="w-full"
                        locale="pt-BR"
                      />
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="flex justify-end pt-10 border-t border-zinc-800/40">
              <button
                type="submit"
                disabled={loading}
                className="w-full md:w-auto bg-indigo-600 hover:bg-indigo-500 text-white text-lg font-black py-5 px-14 rounded-2xl uppercase tracking-[0.15em] transition-all flex items-center justify-center gap-4 active:scale-95 italic shadow-2xl shadow-indigo-500/20"
              >
                {loading ? (
                  "Processando..."
                ) : (
                  <>
                    <Download size={22} /> Gerar Relatório PDF
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DefaultLayout>
  );
}
