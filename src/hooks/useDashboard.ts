import { useState, useEffect, useCallback } from "react";
// Importação normal para o objeto/serviço (valor)
import { dashboardService } from "../services/dashboardService";

// Importação apenas de tipos (necessária para verbatimModuleSyntax)
import type {
  DashboardResumo,
  DashboardCategorias,
  DashboardComparativo,
  DashboardDespesasFixas,
} from "../services/dashboardService";

import toast from "react-hot-toast";

export function useDashboard(ano: number, mes: number) {
  const [resumo, setResumo] = useState<DashboardResumo | null>(null);
  const [categorias, setCategorias] = useState<DashboardCategorias | null>(
    null
  );
  const [comparativo, setComparativo] = useState<DashboardComparativo | null>(
    null
  );
  const [fixas, setFixas] = useState<DashboardDespesasFixas | null>(null);
  const [loading, setLoading] = useState(true);

  const carregarDados = useCallback(async () => {
    setLoading(true);
    try {
      // Chamadas em paralelo usando o serviço importado
      const [resResumo, resCats, resComp, resFixas] = await Promise.all([
        dashboardService.getResumo(ano, mes),
        dashboardService.getCategorias(ano, mes),
        dashboardService.getComparativoAnual(ano),
        dashboardService.getDespesasFixas(),
      ]);

      setResumo(resResumo);
      setCategorias(resCats);
      setComparativo(resComp);
      setFixas(resFixas);
    } catch (err) {
      console.error(err);
      toast.error("Erro ao carregar dados do dashboard.");
    } finally {
      setLoading(false);
    }
  }, [ano, mes]);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  return {
    resumo,
    categorias,
    comparativo,
    fixas,
    loading,
    refetch: carregarDados,
  };
}
