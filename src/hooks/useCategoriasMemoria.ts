import { useContext } from "react";
import { CategoriasContext } from "../contexts/CategoriasContextInstance";

export const useCategoriasMemoria = () => {
  const context = useContext(CategoriasContext);
  if (!context) {
    throw new Error(
      "useCategoriasMemoria deve ser usado dentro de um CategoriasProvider"
    );
  }
  return context;
};
