// src/models/Categoria.ts

export interface Categoria {
  uuid: string;
  nome: string;
  tipo: "E" | "S"; // E para Entradas (Receitas), S para Saídas (Despesas)
  icone?: string | null; // 🔹 ADICIONADO: Para armazenar o nome do ícone da Lucide
  categoriaPaiUuid?: string | null;
  itens: Categoria[]; // Lista recursiva de subcategorias
}

/**
 * Representa a estrutura do endpoint /api/categorias/tree-grouped
 */
export interface GroupedTreeResponse {
  receitas: Categoria[];
  despesas: Categoria[];
}

/**
 * Representa a estrutura de respostas paginadas (caso uses o endpoint /tree)
 */
export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}
