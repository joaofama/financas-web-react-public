import { useState, useEffect, useCallback } from "react";
import { despesaFixaService } from "../services/despesaFixaService";
import type { DespesaFixa } from "../models/DespesaFixa";
import toast from "react-hot-toast";

export function useDespesasFixas(page = 1) {
  const [despesas, setDespesas] = useState<DespesaFixa[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(1); // Adicionei estado para totalPages direto do back
  const pageSize = 10;

  const fetchDespesas = useCallback(async () => {
    setLoading(true);
    try {
      const response = await despesaFixaService.getAll(page, pageSize);

      // CORREÇÃO: Lendo 'items' e 'totalItems' conforme seu JSON
      setDespesas(response.items || []);
      setTotalRecords(response.totalItems || 0);
      setTotalPages(response.totalPages || 1); // Seu back já manda calculado
    } catch (error) {
      console.error("Erro ao buscar despesas fixas", error);
      toast.error("Erro ao carregar despesas fixas.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchDespesas();
  }, [fetchDespesas]);

  const excluirDespesa = async (uuid: string) => {
    try {
      await despesaFixaService.delete(uuid);
      toast.success("Despesa fixa removida!");
      fetchDespesas();
    } catch (error) {
      console.error(error);
      toast.error("Erro ao excluir despesa.");
      throw error;
    }
  };

  return {
    despesas,
    loading,
    totalRecords,
    totalPages, // Retornando o estado atualizado
    excluirDespesa,
    refetch: fetchDespesas,
  };
}
