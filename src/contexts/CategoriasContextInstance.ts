import { createContext } from "react";
import type { Categoria } from "../models/Categoria";

export interface CategoriasData {
  despesas: Categoria[];
  receitas: Categoria[];
}

interface CategoriasContextType {
  categorias: CategoriasData | null;
  loading: boolean;
  refreshCategorias: () => Promise<void>;
}

export const CategoriasContext = createContext<
  CategoriasContextType | undefined
>(undefined);
