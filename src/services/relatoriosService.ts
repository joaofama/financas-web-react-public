import { api } from "./api";

export const relatoriosService = {
  getTransacoesPorPeriodo: async (
    inicio: string,
    fim: string
  ): Promise<Blob> => {
    return await api<Blob>(
      `/api/relatorios/transacoes?inicio=${inicio}&fim=${fim}`,
      { method: "GET", headers: { Accept: "application/pdf" } }
    );
  },

  getDespesasPorCategoria: async (
    inicio: string,
    fim: string
  ): Promise<Blob> => {
    return await api<Blob>(
      `/api/relatorios/despesas-categoria?inicio=${inicio}&fim=${fim}`,
      { method: "GET", headers: { Accept: "application/pdf" } }
    );
  },

  getRelatorioAnual: async (ano: string): Promise<Blob> => {
    return await api<Blob>(`/api/relatorios/anual/${ano}`, {
      method: "GET",
      headers: { Accept: "application/pdf" },
    });
  },

  getEvolucaoFinanceira: async (ano: string): Promise<Blob> => {
    return await api<Blob>(`/api/relatorios/evolucao-financeira/${ano}`, {
      method: "GET",
      headers: { Accept: "application/pdf" },
    });
  },

  // Novo endpoint: /api/relatorios/orcamento-anual/{ano}
  getOrcamentoAnual: async (ano: string): Promise<Blob> => {
    return await api<Blob>(`/api/relatorios/orcamento-anual/${ano}`, {
      method: "GET",
      headers: { Accept: "application/pdf" },
    });
  },
};
