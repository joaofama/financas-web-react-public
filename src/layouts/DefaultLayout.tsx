import React, { useEffect, useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import {
  LogOut,
  Home,
  List,
  Folder,
  DollarSign,
  Wallet,
  User,
  Loader2,
  FileText,
  Menu, // 🔹 Importado o ícone do Menu
} from "lucide-react";
import { useUsuarios } from "../hooks/useUsuarios";
import { getFullImageUrl } from "../utils/urlHelper";

interface MenuItem {
  name: string;
  path: string;
  icon: React.ReactNode;
}

export default function DefaultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const { perfil, loading } = useUsuarios();

  // 🔹 Estado para controlar a visibilidade da Sidebar
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // --- TRAVA DE SEGURANÇA CONTRA LOOP ---
  useEffect(() => {
    const token = localStorage.getItem("@Financas:token");
    if (!token) {
      navigate("/login", { replace: true });
    }
  }, [navigate]);

  const menuItems: MenuItem[] = [
    { name: "Dashboard", path: "/", icon: <Home size={20} /> },
    { name: "Lançamentos", path: "/lancamentos", icon: <List size={20} /> },
    { name: "Categorias", path: "/categorias", icon: <Folder size={20} /> },
    {
      name: "Despesas Fixas",
      path: "/despesas-fixas",
      icon: <DollarSign size={20} />,
    },
    { name: "Orçamento", path: "/orcamento", icon: <Wallet size={20} /> },
    {
      name: "Relatórios",
      path: "/relatorios",
      icon: <FileText size={20} />,
    },
  ];

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login", { replace: true });
  };

  const getPageTitle = () => {
    const path = location.pathname;
    const item = menuItems.find((i) => i.path === path);
    if (item) return item.name;
    if (path === "/perfil") return "Perfil";
    return "Visão Geral";
  };

  const token = localStorage.getItem("@Financas:token");
  if (!token) return null;

  return (
    <div className="flex min-h-screen bg-[#0c0c0e] text-zinc-100 font-sans overflow-x-hidden">
      {/* SIDEBAR */}
      {/* 🔹 Adicionado transition-transform e lógica para esconder a sidebar (-translate-x-full) */}
      <aside
        className={`w-64 bg-[#09090b] border-r border-zinc-800/40 flex flex-col fixed h-full z-30 transition-transform duration-300 ease-in-out ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-8">
          <div className="flex items-center gap-3 mb-10 group cursor-default">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(79,70,229,0.4)] transition-transform group-hover:rotate-12">
              <span className="font-black text-white text-xl">$</span>
            </div>
            <span className="text-xl font-black tracking-tighter italic text-white">
              FINANÇAS
            </span>
          </div>

          <nav className="space-y-1">
            {menuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                  location.pathname === item.path
                    ? "bg-indigo-600/10 text-indigo-400 ring-1 ring-indigo-500/20"
                    : "text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/40"
                }`}
              >
                {item.icon}
                {item.name}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-zinc-800/50">
          <Link
            to="/perfil"
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold mb-2 transition-all ${
              location.pathname === "/perfil"
                ? "text-indigo-400 bg-indigo-500/5"
                : "text-zinc-500 hover:text-zinc-200"
            }`}
          >
            <div className="w-6 h-6 rounded-full bg-zinc-800 overflow-hidden flex items-center justify-center">
              {perfil?.fotoPerfilUrl ? (
                <img
                  src={getFullImageUrl(perfil.fotoPerfilUrl)}
                  className="w-full h-full object-cover"
                  alt="Perfil"
                />
              ) : (
                <User size={14} />
              )}
            </div>
            Perfil
          </Link>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-rose-500/70 hover:text-rose-400 hover:bg-rose-500/5 transition-all"
          >
            <LogOut size={20} /> Sair
          </button>
        </div>
      </aside>

      {/* ÁREA PRINCIPAL */}
      {/* 🔹 Adicionado transition-all e lógica para remover a margem esquerda (ml-0) quando fechado */}
      <main
        className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ease-in-out ${
          sidebarOpen ? "ml-64" : "ml-0"
        }`}
      >
        {/* HEADER */}
        <header className="h-18 bg-[#0c0c0e]/80 backdrop-blur-xl border-b border-zinc-800/40 flex items-center justify-between px-10 sticky top-0 z-20">
          <div className="flex items-center gap-4">
            {/* 🔹 Botão Hamburger para alternar o menu */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-zinc-400 hover:text-white transition p-1 rounded-lg hover:bg-zinc-800"
              title="Alternar Menu"
            >
              <Menu size={24} />
            </button>

            <h2 className="text-sm font-bold text-zinc-100 uppercase tracking-widest">
              {getPageTitle()}
            </h2>
          </div>

          <div className="flex items-center gap-8">
            <div className="flex items-center gap-4 pl-8 border-l border-zinc-800/50">
              <div className="flex flex-col items-end">
                <span className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">
                  Usuário
                </span>
                <span className="text-sm font-bold text-zinc-200">
                  {perfil?.nome || "Convidado"}
                </span>
              </div>

              <div className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center overflow-hidden ring-2 ring-indigo-500/10">
                {loading ? (
                  <Loader2 size={20} className="animate-spin text-zinc-600" />
                ) : perfil?.fotoPerfilUrl ? (
                  <img
                    src={getFullImageUrl(perfil.fotoPerfilUrl)}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <User size={20} />
                )}
              </div>
            </div>
          </div>
        </header>

        {/* CONTEÚDO */}
        <div className="flex-1 overflow-y-auto">{children}</div>
      </main>
    </div>
  );
}
