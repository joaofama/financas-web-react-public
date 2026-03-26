import { useState } from "react";
import { Link } from "react-router-dom";
import { authService } from "../services/authService";
import { handleApiError } from "../utils/errorHelper";

export default function PaginaLogin() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCarregando(true);
    setErro("");

    try {
      await authService.login(email, senha);
      window.location.href = "/";
    } catch (err) {
      handleApiError(err, "Erro ao efetuar login");
    } finally {
      setCarregando(false);
    }
  };

  return (
    // ALTERAÇÃO 1: flex-col para empilhar o texto em cima do card e p-4 para espaçamento mobile
    <div className="flex flex-col items-center justify-center min-h-screen bg-zinc-950 font-sans p-4">
      {/* --- NOVO CABEÇALHO (Inspirado na imagem enviada) --- */}
      <div className="text-center max-w-2xl mb-10 space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight">
          Controle Financeiro Pessoal
        </h1>
        <p className="text-zinc-400 text-base md:text-lg leading-relaxed">
          Para onde esta indo meu dinheiro? Para administrar bem suas finanças,
          você precisa saber quanto dinheiro ganha (receitas) e para onde ele
          vai (despesas).
        </p>
      </div>

      {/* --- CARD DE LOGIN --- */}
      <div className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800 w-full max-w-sm shadow-2xl relative">
        {/* Efeito de brilho sutil atrás do card (Opcional, para dar profundidade) */}
        <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl blur opacity-20 -z-10"></div>

        <h2 className="text-3xl font-bold text-center mb-8 text-white tracking-tight">
          Login
        </h2>

        <form onSubmit={handleLogin} className="space-y-5">
          {/* E-MAIL */}
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-white focus:ring-2 focus:ring-blue-500 outline-none transition placeholder:text-zinc-600"
              placeholder="seu@email.com"
              required
            />
          </div>

          {/* SENHA + ESQUECI MINHA SENHA */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-sm font-medium text-zinc-400">
                Senha
              </label>
              <Link
                to="/esqueci-senha"
                className="text-xs font-semibold text-blue-500 hover:text-blue-400 transition"
              >
                Esqueceu a senha?
              </Link>
            </div>
            <input
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-white focus:ring-2 focus:ring-blue-500 outline-none transition placeholder:text-zinc-600"
              placeholder="••••••••"
              required
            />
          </div>

          {erro && (
            <p className="text-red-400 text-sm text-center bg-red-400/10 py-2 rounded-lg font-medium border border-red-400/20">
              {erro}
            </p>
          )}

          <button
            type="submit"
            disabled={carregando}
            className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-all active:scale-[0.98] shadow-lg shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {carregando ? (
              <span className="flex items-center justify-center gap-2">
                Autenticando...
              </span>
            ) : (
              "Entrar"
            )}
          </button>
        </form>

        {/* DIVISOR VISUAL */}
        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-zinc-800"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-zinc-900 px-2 text-zinc-600 font-bold tracking-widest">
              OU
            </span>
          </div>
        </div>

        {/* LINK PARA CADASTRO */}
        <div className="text-center">
          <p className="text-zinc-500 text-sm">
            Não tem uma conta?{" "}
            <Link
              to="/registrar"
              className="text-blue-500 hover:text-blue-400 font-bold transition"
            >
              Crie uma agora
            </Link>
          </p>
        </div>
      </div>

      {/* Rodapé sutil (Opcional) */}
      <footer className="mt-12 text-zinc-600 text-xs">
        &copy; {new Date().getFullYear()} Finanças App. Todos os direitos
        reservados.
      </footer>
    </div>
  );
}
