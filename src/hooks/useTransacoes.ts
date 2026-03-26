import { useState, useEffect, useCallback } from "react";
import {
  transacaoService,
  type TransacaoResumo,
} from "../services/transacaoService";
import { PAGINATION_CONFIG } from "../config/pagination";
import type { Transacao } from "../models/Transacao";
import toast from "react-hot-toast";

export function useTransacoes(
  ano: number,
  mes: number,
  page: number = 1,
  pageSize: number = PAGINATION_CONFIG.TRANSACAO_PAGE_SIZE,
  busca?: string // 🔹 Recebe o termo de busca (opcional)
) {
  const [transacoes, setTransacoes] = useState<Transacao[]>([]);

  const [resumo, setResumo] = useState<TransacaoResumo>({
    saldoInicial: 0,
    receitas: 0,
    despesas: 0,
    saldoFinal: 0,
  });

  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const carregar = useCallback(async () => {
    setLoading(true);
    try {
      // 🔹 Passamos 'busca' e 'pageSize' dinâmicos para o service
      const [resListagem, resResumo] = await Promise.all([
        transacaoService.getMensal(ano, mes, page, pageSize, busca),
        transacaoService.getResumoMensal(ano, mes),
      ]);

      setTransacoes(resListagem.items);
      setTotalItems(resListagem.totalItems);
      setTotalPages(resListagem.totalPages);

      setResumo(resResumo);
    } catch (err) {
      console.error("Erro ao sincronizar dados:", err);
      toast.error("Erro ao carregar dados do mês.");
    } finally {
      setLoading(false);
    }
  }, [ano, mes, page, pageSize, busca]); // 🔹 'busca' e 'pageSize' adicionados nas dependências

  const excluirTransacao = async (uuid: string) => {
    try {
      await transacaoService.delete(uuid);
      toast.success("Lançamento removido!");
      await carregar();
    } catch (err) {
      toast.error("Não foi possível excluir o lançamento.");
      throw err;
    }
  };

  useEffect(() => {
    carregar();
  }, [carregar]);

  return {
    transacoes,
    resumo,
    loading,
    totalItems,
    totalPages,
    currentPage: page,
    refetch: carregar,
    excluirTransacao,
  };
}
