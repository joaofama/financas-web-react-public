// =========================================================
// 1. DTOs PARA A TELA DE GESTÃO (CRUD / GRID)
// =========================================================

// Interface exata para o JSON que vem de: GET /api/orcamentos/mensal
export interface OrcamentoItemSimples {
  uuid: string; // ID da Meta (Para Delete/Put)
  categoriaUuid: string; // ID da Categoria
  categoriaNome: string; // Nome da Categoria (Corrigido conforme seu JSON)
  categoriaIcone: string; // Ícone da Categoria (Corrigido conforme seu JSON)
  tipo: "E" | "S"; // E = Entrada, S = Saída
  valor: number; // Valor Planejado
}

// Request para criar (POST) ou atualizar (PUT)
export interface CriarOrcamentoRequest {
  categoriaUuid: string;
  ano: number;
  mes: number;
  tipo: string; // Espera 'E' ou 'S'
  valor: number;
}

// Request para copiar mês anterior
export interface CopiarOrcamentoRequest {
  anoOrigem: number;
  mesOrigem: number;
  anoDestino: number;
  mesDestino: number;
}

// =========================================================
// 2. DTOs PARA O DASHBOARD (GRÁFICOS E KPI)
// =========================================================

// Resumo do topo do Dashboard
export interface DashboardResumo {
  receitas: number;
  gastos: number;
  saldo: number;
  percentualComprometido: number;
  totalPrevisto: number;
  comparativoSaldo: number;
}

// Lista detalhada usada APENAS no Dashboard (com realizado/saldo)
export interface DashboardCategoria {
  categoriaUuid: string;
  nome: string;
  icone: string;
  tipo: "RECEITA" | "DESPESA";
  valorPrevisto: number;
  valorGasto: number;
  saldoRestante: number;
  percentual: number;
}

// Resposta completa do endpoint de Dashboard
export interface OrcamentoResponse {
  resumo: DashboardResumo;
  categorias: DashboardCategoria[];
  insights: string[];
}
