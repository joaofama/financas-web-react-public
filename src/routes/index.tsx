import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import React from "react";

import LoginPage from "../pages/Login";
import RegistrarPage from "../pages/Registrar";
import TransacoesPage from "../pages/Transacoes";
import CategoriasPage from "../pages/Categorias";
import DespesasFixasPage from "../pages/DespesasFixas";
import PerfilPage from "../pages/Perfil";
import { OrcamentoPage } from "../pages/Orcamentos";
import DashboardPage from "../pages/Dashboard";
import EsqueciSenhaPage from "../pages/EsqueciSenha";
import ReportsPage from "../pages/Relatorios";

// Função para checar o token em tempo real
const isAuthenticated = () => {
  return localStorage.getItem("@Financas:token") !== null;
};

// Protege rotas que exigem login
function PrivateRoute({ children }: { children: React.JSX.Element }) {
  const location = useLocation();

  if (!isAuthenticated()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

// Impede que usuário logado volte para telas de Login/Registro
function PublicRoute({ children }: { children: React.JSX.Element }) {
  if (isAuthenticated()) {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* --- ROTAS PÚBLICAS --- */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        }
      />
      <Route
        path="/registrar"
        element={
          <PublicRoute>
            <RegistrarPage />
          </PublicRoute>
        }
      />
      <Route
        path="/esqueci-senha"
        element={
          <PublicRoute>
            <EsqueciSenhaPage />
          </PublicRoute>
        }
      />

      {/* --- ROTAS PRIVADAS --- */}
      <Route
        path="/"
        element={
          <PrivateRoute>
            <DashboardPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/lancamentos"
        element={
          <PrivateRoute>
            <TransacoesPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/categorias"
        element={
          <PrivateRoute>
            <CategoriasPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/despesas-fixas"
        element={
          <PrivateRoute>
            <DespesasFixasPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/orcamento"
        element={
          <PrivateRoute>
            <OrcamentoPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/relatorios"
        element={
          <PrivateRoute>
            <ReportsPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/perfil"
        element={
          <PrivateRoute>
            <PerfilPage />
          </PrivateRoute>
        }
      />

      {/* Fallback - Redireciona qualquer erro para a Home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
