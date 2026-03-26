import type { OrcamentoResponse } from "../models/Orcamento";
import { api } from "./api";

export interface DashboardResumo {
  saldoInicial: number;
  totalReceitas: number;
  totalDespesas: number;
  saldoAtual: number;
}

export interface CategoriaDetalhe {
  id: string;
  name: string;
  data: { name: string; y: number }[];
}

export interface DashboardCategorias {
  principal: { name: string; y: number; drilldown: string }[];
  detalhes: CategoriaDetalhe[];
}

export interface DashboardComparativo {
  labels: string[];
  receitas: number[];
  despesas: number[];
}

export interface DashboardDespesasFixas {
  itens: { nome: string; valor: number }[];
  total: number;
}

export const dashboardService = {
  getResumo: (ano: number, mes: number) =>
    api<DashboardResumo>(`/api/dashboard/mensal/resumo?ano=${ano}&mes=${mes}`),

  getCategorias: (ano: number, mes: number) =>
    api<DashboardCategorias>(
      `/api/dashboard/mensal/categorias?ano=${ano}&mes=${mes}`
    ),

  getComparativoAnual: (ano: number) =>
    api<DashboardComparativo>(`/api/dashboard/comparativo-anual?ano=${ano}`),

  getDespesasFixas: () =>
    api<DashboardDespesasFixas>(`/api/dashboard/despesas-fixas`),

  // NOVO MÉTODO: Adicione este para o Dashboard de Orçamento
  getOrcamentoMensal: (ano: number, mes: number) =>
    api<OrcamentoResponse>(
      `/api/dashboard/mensal/orcamentos?ano=${ano}&mes=${mes}`
    ),
};
