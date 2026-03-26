import { useState, useEffect, useCallback } from "react";
// 🔹 CORREÇÃO: Usamos o prefixo 'type' para as interfaces
import {
  usuarioService,
  type UsuarioPerfilResponse,
  type AtualizarUsuarioRequest,
  type AtualizarUsuarioSenhaRequest,
} from "../services/usuarioService";
import toast from "react-hot-toast";
import { handleApiError } from "../utils/errorHelper";

export function useUsuarios() {
  const [perfil, setPerfil] = useState<UsuarioPerfilResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);

  // 1. Carregar perfil (GET)
  const carregarPerfil = useCallback(async () => {
    setLoading(true);
    try {
      const data = await usuarioService.getPerfil();
      setPerfil(data);
    } catch (err) {
      handleApiError(err, "Erro ao carregar perfil");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregarPerfil();
  }, [carregarPerfil]);

  // 2. Atualizar Dados e Saldo (PUT)
  const atualizarDados = async (dados: AtualizarUsuarioRequest) => {
    setSalvando(true);
    try {
      await usuarioService.atualizarDados(dados);
      toast.success("Dados atualizados com sucesso!");
      await carregarPerfil(); // Sincroniza o estado local
    } catch (err) {
      handleApiError(err, "Erro ao atualizar dados");
    } finally {
      setSalvando(false);
    }
  };

  // 3. Atualizar Senha (PUT)
  const atualizarSenha = async (senhas: AtualizarUsuarioSenhaRequest) => {
    setSalvando(true);
    try {
      await usuarioService.atualizarSenha(senhas);
      toast.success("Senha alterada com sucesso!");
    } catch (err) {
      handleApiError(err, "Senha atual incorreta ou inválida");
      throw err;
    } finally {
      setSalvando(false);
    }
  };

  // 4. Upload de Foto (POST)
  const atualizarFoto = async (arquivo: File) => {
    setSalvando(true);
    try {
      await usuarioService.atualizarFoto(arquivo);
      toast.success("Foto de perfil atualizada!");
      await carregarPerfil();
    } catch (err) {
      handleApiError(err, "Erro ao enviar foto");
    } finally {
      setSalvando(false);
    }
  };

  return {
    perfil,
    loading,
    salvando,
    atualizarDados,
    atualizarSenha,
    atualizarFoto,
    refetch: carregarPerfil,
  };
}
