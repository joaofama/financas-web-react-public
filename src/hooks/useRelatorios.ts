import { useState } from "react";
import { relatoriosService } from "../services/relatoriosService";
import { useUsuarios } from "./useUsuarios";
import toast from "react-hot-toast";

export function useRelatorios() {
  const [loading, setLoading] = useState(false);
  const { perfil } = useUsuarios();

  const gerarRelatorio = async (tipo: string, inicio: string, fim: string) => {
    setLoading(true);
    try {
      let blob: Blob;
      let prefixoArquivo = "";
      let sufixoData = inicio;

      const userName = perfil?.nome?.replace(/\s/g, "_") || "Usuario";

      switch (tipo) {
        case "anual":
          blob = await relatoriosService.getRelatorioAnual(inicio);
          prefixoArquivo = "Relatorio_Anual_Despesas";
          break;
        case "evolucao_financeira":
          blob = await relatoriosService.getEvolucaoFinanceira(inicio);
          prefixoArquivo = "Relatorio_Evolucao_Financeira";
          break;
        case "orcamento_anual":
          blob = await relatoriosService.getOrcamentoAnual(inicio);
          prefixoArquivo = "Relatorio_Orcamento_Anual";
          break;
        case "transacoes":
          blob = await relatoriosService.getTransacoesPorPeriodo(inicio, fim);
          prefixoArquivo = "Relatorio_Transacoes";
          sufixoData = `${inicio}_a_${fim}`;
          break;
        case "categorias":
          blob = await relatoriosService.getDespesasPorCategoria(inicio, fim);
          prefixoArquivo = "Relatorio_Despesas_Categoria";
          sufixoData = `${inicio}_a_${fim}`;
          break;
        default:
          throw new Error("Tipo inválido");
      }

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `${prefixoArquivo}_${userName}_${sufixoData}.pdf`
      );

      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success("Relatório gerado com sucesso!");
    } catch {
      toast.error("Erro ao gerar relatório.");
    } finally {
      setLoading(false);
    }
  };

  return { gerarRelatorio, loading };
}
