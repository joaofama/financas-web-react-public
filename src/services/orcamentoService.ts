import { api } from "./api";
import type {
  OrcamentoItemSimples,
  CriarOrcamentoRequest,
  CopiarOrcamentoRequest,
} from "../models/Orcamento";

export const orcamentoService = {
  // GET: Listagem conforme seu Hook corrigido acima
  getList: async (mes: number, ano: number) => {
    return await api<OrcamentoItemSimples[]>(
      `/api/orcamentos/mensal?mes=${mes}&ano=${ano}`
    );
  },

  criarMeta: async (payload: CriarOrcamentoRequest) => {
    return await api("/api/orcamentos", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  atualizarMeta: async (uuid: string, payload: CriarOrcamentoRequest) => {
    return await api(`/api/orcamentos/${uuid}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  excluirMeta: async (uuid: string) => {
    return await api(`/api/orcamentos/${uuid}`, {
      method: "DELETE",
    });
  },

  copiarMesAnterior: async (payload: CopiarOrcamentoRequest) => {
    return await api("/api/orcamentos/copiar", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};
