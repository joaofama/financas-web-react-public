import toast from "react-hot-toast";

interface ApiErrorDetail {
  Field: string;
  Message: string;
}

interface ApiErrorResponse {
  Success: boolean;
  Status: number;
  Message: string;
  Errors?: ApiErrorDetail[];
}

export const handleApiError = (
  err: unknown,
  fallbackMessage: string = "Erro ao processar requisição"
) => {
  // Tipagem segura para acessar o erro customizado
  const apiErr = err as { response?: { data: ApiErrorResponse } };
  const errorData = apiErr.response?.data;

  if (errorData) {
    // REGRA: Se houver itens no array Errors, exibe apenas eles
    if (
      errorData.Errors &&
      Array.isArray(errorData.Errors) &&
      errorData.Errors.length > 0
    ) {
      errorData.Errors.forEach((e: ApiErrorDetail) => {
        if (e.Message) toast.error(e.Message);
      });
      return; // Bloqueia a execução da mensagem genérica
    }

    // Caso o array esteja vazio, exibe a mensagem principal
    if (errorData.Message) {
      toast.error(errorData.Message);
      return;
    }
  }

  // Fallback para erros de rede ou sistema
  if (err instanceof Error) {
    toast.error(err.message);
  } else {
    toast.error(fallbackMessage);
  }
};
