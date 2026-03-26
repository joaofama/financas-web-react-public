import React, { useState, useEffect, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { api } from "../services/api";
import { CategoriasContext } from "./CategoriasContextInstance";
import type { CategoriasData } from "./CategoriasContextInstance";

export const CategoriasProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [categorias, setCategorias] = useState<CategoriasData | null>(null);
  const [loading, setLoading] = useState(false);
  const location = useLocation();

  const fetchCategorias = useCallback(async () => {
    const token = localStorage.getItem("@Financas:token");

    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      // 1. Busca os dados atualizados do C#
      const data = await api<CategoriasData>("/api/categorias/tree-grouped");

      // 2. CORREÇÃO: Espalhar os dados em um novo objeto {...data}
      // Isso garante que a referência de memória mude, forçando o React
      // a atualizar o grid em CategoriasPage instantaneamente.
      setCategorias({ ...data });
    } catch (error) {
      console.error("Erro ao carregar categorias:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Monitora a mudança de rota e a existência do token
  useEffect(() => {
    const token = localStorage.getItem("@Financas:token");
    if (token && !categorias) {
      fetchCategorias();
    }
  }, [location.pathname, fetchCategorias, categorias]);

  return (
    <CategoriasContext.Provider
      value={{
        categorias,
        loading,
        refreshCategorias: fetchCategorias,
      }}
    >
      {children}
    </CategoriasContext.Provider>
  );
};
