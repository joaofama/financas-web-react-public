import { useState, useEffect, useCallback } from "react";
import { orcamentoService } from "../services/orcamentoService";
import type { OrcamentoItemSimples } from "../models/Orcamento";
import toast from "react-hot-toast";

export function useOrcamento(mes: number, ano: number) {
  // Ajustado para OrcamentoItemSimples[] pois é o que o getList retorna
  const [dados, setDados] = useState<OrcamentoItemSimples[] | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOrcamento = useCallback(async () => {
    if (!mes || !ano) return;

    setLoading(true);
    try {
      // <--- A CHAVE QUE FALTAVA ESTÁ AQUI
      // CORREÇÃO: O nome no service é getList, não getMensal
      const response = await orcamentoService.getList(mes, ano);
      setDados(response);
    } catch (error) {
      console.error("Erro ao carregar orçamento", error);
      toast.error("Não foi possível carregar os dados do orçamento.");
    } finally {
      setLoading(false);
    }
  }, [mes, ano]);

  useEffect(() => {
    fetchOrcamento();
  }, [fetchOrcamento]);

  return {
    dados,
    loading,
    refetch: fetchOrcamento,
  };
}
