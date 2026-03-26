import { api } from "./api";
import type { Transacao, TransacaoRequest } from "../models/Transacao";

export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface TransacaoResumo {
  saldoInicial: number;
  receitas: number;
  despesas: number;
  saldoFinal: number;
}

export const transacaoService = {
  getMensal: (
    ano: number,
    mes: number,
    page: number = 1,
    pageSize: number = 20,
    busca?: string // 🔹 Novo parâmetro opcional
  ) => {
    // Monta a URL base
    let url = `/api/transacoes/mensal?ano=${ano}&mes=${mes}&page=${page}&pageSize=${pageSize}`;

    // 🔹 Se houver busca, adiciona na Query String
    if (busca && busca.trim().length > 0) {
      url += `&busca=${encodeURIComponent(busca)}`;
    }

    return api<PaginatedResponse<Transacao>>(url);
  },

  getResumoMensal: (ano: number, mes: number) =>
    api<TransacaoResumo>(`/api/transacoes/mensal/resumo?ano=${ano}&mes=${mes}`),

  create: (data: TransacaoRequest) =>
    api<Transacao>("/api/transacoes", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (uuid: string, data: TransacaoRequest) =>
    api<Transacao>(`/api/transacoes/${uuid}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (uuid: string) =>
    api<void>(`/api/transacoes/${uuid}`, { method: "DELETE" }),
};
