import { api } from "./api";
import type { Categoria } from "../models/Categoria";

// Definimos o formato exato que o seu endpoint /tree-grouped retorna
interface CategoriasTreeResponse {
  receitas: Categoria[];
  despesas: Categoria[];
}

interface CriarCategoriaRequest {
  nome: string;
  tipo: "E" | "S";
  icone?: string | null; // 🔹 ADICIONADO
  categoriaPaiUuid?: string | null;
}

interface AtualizarCategoriaRequest {
  nome: string;
  icone?: string | null; // 🔹 ADICIONADO
}

export const categoriaService = {
  /**
   * Obtém a árvore de categorias agrupada
   */
  getTreeGrouped: () =>
    api<CategoriasTreeResponse>("/api/categorias/tree-grouped"),

  /**
   * Cria uma nova categoria ou subcategoria
   */
  create: (data: CriarCategoriaRequest) =>
    api<Categoria>("/api/categorias", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  /**
   * Atualiza uma categoria existente
   */
  update: (uuid: string, data: AtualizarCategoriaRequest) =>
    api<void>(`/api/categorias/${uuid}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  /**
   * Remove uma categoria
   */
  delete: (uuid: string) =>
    api<void>(`/api/categorias/${uuid}`, {
      method: "DELETE",
    }),

  getById: (uuid: string) => api<Categoria>(`/api/categorias/${uuid}`),
};
