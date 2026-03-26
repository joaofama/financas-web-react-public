// src/services/api.ts

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5163";

/**
 * 🔹 Interface para estender o erro padrão.
 */
interface ApiError extends Error {
  response?: {
    data: unknown;
  };
}

export async function api<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const token = localStorage.getItem("@Financas:token");

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const mergedHeaders = {
    ...headers,
    ...(options?.headers as Record<string, string>),
  };

  // Lógica para permitir upload de arquivos (FormData)
  if (mergedHeaders["Content-Type"] === "undefined") {
    delete mergedHeaders["Content-Type"];
  }

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: mergedHeaders,
  });

  // --- TRATAMENTO DE ERROS ---
  if (!res.ok) {
    const errorBody: unknown = await res.json().catch(() => null);

    if (res.status === 401) {
      localStorage.removeItem("@Financas:token");
      localStorage.removeItem("@Financas:uuid");

      // CORREÇÃO AQUI:
      // 1. Verificamos o 'hash' e não o 'pathname', pois o React roda no hash.
      // 2. Redirecionamos incluindo o '/#'
      if (!window.location.hash.includes("login")) {
        window.location.href = "/#/login";
      }
    }

    const message =
      (errorBody as Record<string, string>)?.Message || `Erro ${res.status}`;

    const error = new Error(message) as ApiError;
    error.response = { data: errorBody };

    throw error;
  }

  // --- TRATAMENTO DE SUCESSO ---

  // 1. Caso seja No Content (204)
  if (res.status === 204) return {} as T;

  // 2. Verificação de Tipo de Conteúdo (Blob vs JSON)
  const contentType = res.headers.get("Content-Type");

  if (contentType && contentType.includes("application/pdf")) {
    // Se for PDF, retorna como Blob para o chamador tratar o download
    const blob = await res.blob();
    return blob as unknown as T;
  }

  // 3. Padrão: Retorna JSON
  return res.json();
}
