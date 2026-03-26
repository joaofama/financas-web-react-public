import { api } from "./api";

// Interfaces para tipagem baseadas no seu Swagger
export interface AtualizarUsuarioRequest {
  nome: string;
  email: string;
  saldoInicial: number;
}

export interface AtualizarUsuarioSenhaRequest {
  senhaAtual: string;
  novaSenha: string;
}

export interface UsuarioPerfilResponse {
  uuid: string;
  nome: string;
  email: string;
  saldoInicial: number;
  fotoPerfilUrl?: string;
  dataCadastro?: string;
}

export const usuarioService = {
  /**
   * GET /api/usuarios/perfil
   */
  getPerfil: () => {
    return api<UsuarioPerfilResponse>("/api/usuarios/perfil", {
      method: "GET",
    });
  },

  /**
   * PUT /api/usuarios
   */
  atualizarDados: (dados: AtualizarUsuarioRequest) => {
    return api("/api/usuarios", {
      method: "PUT",
      body: JSON.stringify(dados),
    });
  },

  /**
   * PUT /api/usuarios/senha
   */
  atualizarSenha: (senhas: AtualizarUsuarioSenhaRequest) => {
    return api("/api/usuarios/senha", {
      method: "PUT",
      body: JSON.stringify(senhas),
    });
  },

  /**
   * POST /api/usuarios/perfil/foto
   */
  atualizarFoto: (arquivo: File) => {
    const formData = new FormData();
    // 🔹 "Foto" com F maiúsculo para casar com o seu Swagger
    formData.append("Foto", arquivo);

    return api("/api/usuarios/perfil/foto", {
      method: "POST",
      body: formData,
      // 🔹 IMPORTANTE: Sobrescrevemos o Content-Type para undefined
      // para o navegador gerar o boundary automaticamente para o FormData
      headers: {
        "Content-Type": "undefined",
      },
    });
  },
};
