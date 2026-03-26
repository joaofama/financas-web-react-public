import { api } from "./api";
import type { Usuario } from "../models/Usuario";

// 1. Removemos a foto daqui, já que o login não a devolve mais
interface LoginResponse extends Usuario {
  token: string;
  saldoInicial: number;
}

export interface CadastroRequest {
  nome: string;
  email: string;
  senha: string;
  saldoInicial: number;
}

export const authService = {
  async login(email: string, senha: string): Promise<LoginResponse> {
    const response = await api<LoginResponse>(`/api/auth/login`, {
      method: "POST",
      body: JSON.stringify({ email, senha }),
    });

    if (response && response.token) {
      localStorage.setItem("@Financas:token", response.token);
      localStorage.setItem("@Financas:uuid", response.uuid);
      localStorage.setItem("@Financas:nome", response.nome);

      // 2. Criamos o objeto inicial apenas com o que temos (UUID e Nome)
      const usuarioData: Usuario = {
        uuid: response.uuid,
        nome: response.nome,
      };

      localStorage.setItem("@Financas:usuario", JSON.stringify(usuarioData));
    }

    return response;
  },

  async registrar(dados: CadastroRequest): Promise<void> {
    await api("/api/auth/registrar", {
      method: "POST",
      body: JSON.stringify(dados),
    });
  },

  async recuperarSenha(email: string): Promise<void> {
    await api("/api/auth/recuperar-senha", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },

  logout() {
    localStorage.clear();
    window.location.href = "/login";
  },
};
