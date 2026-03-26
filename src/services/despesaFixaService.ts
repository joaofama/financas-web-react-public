import { api } from "./api";
import type { DespesaFixa, DespesaFixaResponse } from "../models/DespesaFixa";

export const despesaFixaService = {
  getAll: async (page = 1, pageSize = 20) => {
    // CORREÇÃO: Adicionado /api antes de /despesas-fixas
    const response = await api<DespesaFixaResponse>(
      `/api/despesas-fixas?page=${page}&pageSize=${pageSize}`
    );
    return response;
  },

  getById: async (uuid: string) => {
    // CORREÇÃO: Adicionado /api
    const response = await api<DespesaFixa>(`/api/despesas-fixas/${uuid}`);
    return response;
  },

  create: async (payload: {
    categoriaUuid: string;
    valor: number;
    diaVencimento: number;
  }) => {
    // CORREÇÃO: Adicionado /api
    const response = await api<DespesaFixa>("/api/despesas-fixas", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    return response;
  },

  update: async (
    uuid: string,
    payload: {
      categoriaUuid: string;
      valor: number;
      diaVencimento: number;
    }
  ) => {
    // CORREÇÃO: Adicionado /api
    const response = await api<DespesaFixa>(`/api/despesas-fixas/${uuid}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    return response;
  },

  delete: async (uuid: string) => {
    // CORREÇÃO: Adicionado /api
    const response = await api<void>(`/api/despesas-fixas/${uuid}`, {
      method: "DELETE",
    });
    return response;
  },
};
