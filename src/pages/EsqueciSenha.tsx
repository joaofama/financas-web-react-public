import { useState } from "react";
import { Link } from "react-router-dom";
import { authService } from "../services/authService";
import { Mail, ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

export default function EsqueciSenhaPage() {
  const [email, setEmail] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [carregando, setCarregando] = useState(false);

  const handleRecuperar = async (e: React.FormEvent) => {
    e.preventDefault();
    setCarregando(true);
    try {
      await authService.recuperarSenha(email);
      setEnviado(true);
      toast.success("E-mail de recuperação enviado!");
    } catch {
      toast.error("E-mail não encontrado na nossa base.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-zinc-950 font-sans p-4">
      <div className="bg-zinc-900 p-8 rounded-3xl border border-zinc-800 w-full max-w-sm shadow-2xl">
        {!enviado ? (
          <>
            <div className="text-center mb-8">
              <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter">
                Recuperar Acesso
              </h2>
              <p className="text-zinc-500 text-sm mt-2">
                Informe seu e-mail para receber o link de redefinição.
              </p>
            </div>

            <form onSubmit={handleRecuperar} className="space-y-6">
              <div className="relative">
                <Mail
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600"
                  size={18}
                />
                <input
                  type="email"
                  required
                  placeholder="seu@email.com"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-4 pl-12 text-white outline-none focus:ring-2 focus:ring-blue-500/50 transition"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={carregando}
                className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-black transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {carregando ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  "ENVIAR INSTRUÇÕES"
                )}
              </button>
            </form>
          </>
        ) : (
          <div className="text-center py-6">
            <CheckCircle2 size={64} className="text-emerald-500 mx-auto mb-4" />
            <h2 className="text-xl font-black text-white mb-2 italic">
              E-MAIL ENVIADO!
            </h2>
            <p className="text-zinc-500 text-sm mb-8 leading-relaxed">
              Verifique sua caixa de entrada. Enviamos um link para{" "}
              <strong>{email}</strong> para redefinir sua senha.
            </p>
            <Link
              to="/login"
              className="inline-block bg-zinc-800 text-white px-8 py-3 rounded-2xl font-black hover:bg-zinc-700 transition-all active:scale-95"
            >
              VOLTAR AO LOGIN
            </Link>
          </div>
        )}

        {!enviado && (
          <div className="mt-8 text-center pt-6 border-t border-zinc-800/50">
            <Link
              to="/login"
              className="text-zinc-500 hover:text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
            >
              <ArrowLeft size={16} /> Voltar para o Login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
