// src/utils/urlHelper.ts

// Obtém o URL do Back-end (ex: http://localhost:5163)
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5163";

/**
 * Transforma um caminho da API num URL válido para o React.
 * Retorna 'undefined' em vez de 'null' para ser compatível com o atributo src da img.
 */
export const getFullImageUrl = (
  path: string | undefined | null
): string | undefined => {
  if (!path) return undefined;

  let finalUrl = path;

  // Se não for um URL completo, adiciona a base do back-end
  if (!path.startsWith("http")) {
    const cleanBase = API_BASE_URL.endsWith("/")
      ? API_BASE_URL.slice(0, -1)
      : API_BASE_URL;
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    finalUrl = `${cleanBase}${cleanPath}`;
  }

  // Limpa barras duplas (exceto após o protocolo http://)
  // Isso corrige o erro de "http://localhost:5163//uploads"
  return finalUrl.replace(/([^:]\/)\/+/g, "$1");
};
