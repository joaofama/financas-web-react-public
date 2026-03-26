import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authService } from "../services/authService";
import { handleApiError } from "../utils/errorHelper";
import { User, Mail, UserPlus, ArrowLeft, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

export default function RegistrarPage() {
  const navigate = useNavigate();
  const [carregando, setCarregando] = useState(false);
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    senha: "",
    confirmarSenha: "",
  });

  const handleCadastro = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.senha !== formData.confirmarSenha) {
      return toast.error("As senhas não coincidem!");
    }

    setCarregando(true);
    try {
      await authService.registrar({
        nome: formData.nome,
        email: formData.email,
        senha: formData.senha,
        saldoInicial: 0, // 🔹 Enviando 0 por padrão como você planejou
      });

      toast.success("Conta criada com sucesso! Faça login.");
      navigate("/login");
    } catch (err) {
      handleApiError(err, "Erro ao criar conta");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-zinc-950 font-sans p-4">
      <div className="bg-zinc-900 p-8 rounded-3xl border border-zinc-800/50 w-full max-w-md shadow-2xl">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-black text-white tracking-tight uppercase italic">
            Criar Conta
          </h2>
          <p className="text-zinc-500 text-sm mt-2">
            Cadastre-se rapidamente para começar.
          </p>
        </div>

        <form onSubmit={handleCadastro} className="space-y-4">
          {/* NOME */}
          <div className="space-y-1">
            <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">
              Nome Completo
            </label>
            <div className="relative">
              <User
                className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600"
                size={18}
              />
              <input
                type="text"
                required
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-3.5 pl-12 text-white outline-none focus:ring-2 focus:ring-blue-500/50 transition"
                value={formData.nome}
                onChange={(e) =>
                  setFormData({ ...formData, nome: e.target.value })
                }
              />
            </div>
          </div>

          {/* EMAIL */}
          <div className="space-y-1">
            <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">
              E-mail
            </label>
            <div className="relative">
              <Mail
                className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600"
                size={18}
              />
              <input
                type="email"
                required
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-3.5 pl-12 text-white outline-none focus:ring-2 focus:ring-blue-500/50 transition"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
              />
            </div>
          </div>

          {/* SENHAS */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">
                Senha
              </label>
              <input
                type="password"
                required
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-3.5 text-white outline-none focus:ring-2 focus:ring-blue-500/50 transition"
                value={formData.senha}
                onChange={(e) =>
                  setFormData({ ...formData, senha: e.target.value })
                }
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">
                Confirmar
              </label>
              <input
                type="password"
                required
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-3.5 text-white outline-none focus:ring-2 focus:ring-blue-500/50 transition"
                value={formData.confirmarSenha}
                onChange={(e) =>
                  setFormData({ ...formData, confirmarSenha: e.target.value })
                }
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={carregando}
            className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-black transition-all active:scale-95 disabled:opacity-50 mt-4 flex items-center justify-center gap-2"
          >
            {carregando ? (
              <Loader2 className="animate-spin" />
            ) : (
              <>
                <UserPlus size={18} /> FINALIZAR CADASTRO
              </>
            )}
          </button>
        </form>

        <div className="mt-8 text-center border-t border-zinc-800/50 pt-6">
          <Link
            to="/login"
            className="text-zinc-500 hover:text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
          >
            <ArrowLeft size={16} /> Já tenho uma conta
          </Link>
        </div>
      </div>
    </div>
  );
}
