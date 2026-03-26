import { useState, useEffect } from "react";
import DefaultLayout from "../layouts/DefaultLayout";
import {
  User,
  Lock,
  ShieldCheck,
  Save,
  Camera,
  KeyRound,
  Fingerprint,
  Coins,
  Mail,
  Loader2,
} from "lucide-react";
import { useUsuarios } from "../hooks/useUsuarios";
import { getFullImageUrl } from "../utils/urlHelper";
import toast from "react-hot-toast";

export default function PerfilPage() {
  const {
    perfil,
    loading,
    salvando,
    atualizarDados,
    atualizarFoto,
    atualizarSenha,
  } = useUsuarios();

  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    saldoInicial: "0,00",
  });

  const [passwords, setPasswords] = useState({
    atual: "",
    nova: "",
    confirmar: "",
  });

  useEffect(() => {
    if (perfil) {
      setFormData({
        nome: perfil.nome,
        email: perfil.email,
        saldoInicial: perfil.saldoInicial.toLocaleString("pt-BR", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
      });
    }
  }, [perfil]);

  const handleSaldoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let v = e.target.value.replace(/\D/g, "");
    v = (Number(v) / 100).toFixed(2) + "";
    v = v.replace(".", ",");
    v = v.replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1.");
    setFormData((prev) => ({ ...prev, saldoInicial: v }));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const localUrl = URL.createObjectURL(file);
    setAvatarPreview(localUrl);

    await atualizarFoto(file);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const valorNumerico = Number(
      formData.saldoInicial.replace(/\./g, "").replace(",", ".")
    );

    await atualizarDados({
      nome: formData.nome,
      email: formData.email,
      saldoInicial: valorNumerico,
    });
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.nova !== passwords.confirmar) {
      toast.error("As novas senhas não coincidem!");
      return;
    }

    try {
      await atualizarSenha({
        senhaAtual: passwords.atual,
        novaSenha: passwords.nova,
      });
      setPasswords({ atual: "", nova: "", confirmar: "" });
    } catch {
      // Erro tratado no hook
    }
  };

  if (loading) {
    return (
      <DefaultLayout>
        <div className="h-screen flex items-center justify-center bg-zinc-950">
          <Loader2 className="text-indigo-500 animate-spin" size={40} />
        </div>
      </DefaultLayout>
    );
  }

  return (
    <DefaultLayout>
      <div className="p-8 bg-zinc-950 min-h-screen text-zinc-100 font-sans flex flex-col gap-8 pb-20 overflow-y-auto">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Fingerprint className="text-indigo-500" /> Meu Perfil
          </h1>
          <p className="text-zinc-500 text-sm font-medium">
            Gerencie suas informações, saldo de abertura e segurança
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-[#09090b] border border-zinc-800 rounded-3xl p-8 flex flex-col items-center text-center shadow-2xl sticky top-8">
              <div className="relative group">
                <div className="w-40 h-40 rounded-full bg-zinc-900 border-4 border-zinc-800 flex items-center justify-center overflow-hidden mb-6 ring-4 ring-indigo-500/10 transition group-hover:ring-indigo-500/30">
                  {/* 🔹 LOGICA DA IMAGEM CORRIGIDA PARA TIPAGEM E CAMPO CORRETO */}
                  {avatarPreview || perfil?.fotoPerfilUrl ? (
                    <img
                      src={
                        avatarPreview || getFullImageUrl(perfil?.fotoPerfilUrl)
                      }
                      alt="Avatar"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <User size={80} className="text-zinc-700" />
                  )}

                  {salvando && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <Loader2
                        className="text-indigo-500 animate-spin"
                        size={32}
                      />
                    </div>
                  )}
                </div>

                <label className="absolute bottom-6 right-2 p-3 bg-indigo-600 rounded-full text-white hover:bg-indigo-500 transition shadow-xl active:scale-90 cursor-pointer">
                  <Camera size={20} />
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                </label>
              </div>

              <h2 className="text-xl font-black text-white">{perfil?.nome}</h2>
              <p className="text-zinc-500 text-sm mb-6">{perfil?.email}</p>

              <div className="w-full pt-6 border-t border-zinc-800 flex flex-col gap-4">
                <div className="flex justify-between items-center text-[10px] uppercase tracking-widest text-zinc-600 font-black">
                  <span>ID do Usuário</span>
                  <span className="text-zinc-500">
                    {perfil?.uuid.substring(0, 8)}...
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="uppercase tracking-widest text-zinc-600 font-black text-[10px]">
                    Cadastrado em
                  </span>
                  <span className="font-bold text-zinc-400">
                    {perfil?.dataCadastro
                      ? new Date(perfil.dataCadastro).toLocaleDateString(
                          "pt-BR"
                        )
                      : "---"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-8">
            <form
              onSubmit={handleSaveProfile}
              className="bg-[#09090b] border border-zinc-800 rounded-3xl p-8 shadow-2xl space-y-8"
            >
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <ShieldCheck className="text-indigo-500" size={20} />{" "}
                Informações Gerais
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-xs font-black text-zinc-500 uppercase tracking-widest">
                    Nome Completo
                  </label>
                  <div className="relative">
                    <User
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600"
                      size={18}
                    />
                    <input
                      type="text"
                      value={formData.nome}
                      onChange={(e) =>
                        setFormData({ ...formData, nome: e.target.value })
                      }
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-4 pl-12 text-zinc-100 outline-none focus:ring-2 focus:ring-indigo-500/50 transition"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-black text-zinc-500 uppercase tracking-widest">
                    E-mail
                  </label>
                  <div className="relative">
                    <Mail
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600"
                      size={18}
                    />
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-4 pl-12 text-zinc-100 outline-none focus:ring-2 focus:ring-indigo-500/50 transition"
                    />
                  </div>
                </div>

                <div className="space-y-3 md:col-span-2 bg-indigo-500/5 p-6 rounded-2xl border border-indigo-500/10">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-black text-indigo-400 uppercase tracking-widest italic">
                      Saldo Inicial de Cadastro
                    </label>
                    <Coins size={14} className="text-amber-500" />
                  </div>
                  <div className="relative mt-2">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-500 font-black text-xl">
                      R$
                    </span>
                    <input
                      type="text"
                      value={formData.saldoInicial}
                      onChange={handleSaldoChange}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-6 pl-16 text-3xl font-black text-white outline-none focus:ring-2 focus:ring-indigo-500 transition shadow-inner"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button
                  type="submit"
                  disabled={salvando}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-10 py-4 rounded-2xl font-black text-sm flex items-center gap-2 transition active:scale-95 shadow-lg shadow-indigo-500/20 disabled:opacity-50"
                >
                  <Save size={18} />{" "}
                  {salvando ? "Guardando..." : "Guardar Alterações"}
                </button>
              </div>
            </form>

            <form
              onSubmit={handleSavePassword}
              className="bg-[#09090b] border border-zinc-800 rounded-3xl p-8 shadow-2xl space-y-8"
            >
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Lock className="text-rose-500" size={20} /> Segurança e Senha
              </h3>

              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-xs font-black text-zinc-500 uppercase tracking-widest">
                    Senha Atual
                  </label>
                  <div className="relative">
                    <KeyRound
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600"
                      size={18}
                    />
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={passwords.atual}
                      onChange={(e) =>
                        setPasswords({ ...passwords, atual: e.target.value })
                      }
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-4 pl-12 text-zinc-100 outline-none focus:ring-2 focus:ring-rose-500/30 transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-xs font-black text-zinc-500 uppercase tracking-widest">
                      Nova Senha
                    </label>
                    <input
                      type="password"
                      placeholder="Mínimo 8 caract."
                      value={passwords.nova}
                      onChange={(e) =>
                        setPasswords({ ...passwords, nova: e.target.value })
                      }
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-4 text-zinc-100 outline-none focus:ring-2 focus:ring-indigo-500/50 transition"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-xs font-black text-zinc-500 uppercase tracking-widest">
                      Confirmar Nova Senha
                    </label>
                    <input
                      type="password"
                      placeholder="Repita a senha"
                      value={passwords.confirmar}
                      onChange={(e) =>
                        setPasswords({
                          ...passwords,
                          confirmar: e.target.value,
                        })
                      }
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-4 text-zinc-100 outline-none focus:ring-2 focus:ring-indigo-500/50 transition"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button
                  type="submit"
                  disabled={salvando}
                  className="bg-zinc-800 hover:bg-zinc-700 text-white px-8 py-4 rounded-2xl font-bold text-sm transition active:scale-95 border border-zinc-700"
                >
                  Atualizar Senha
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </DefaultLayout>
  );
}
