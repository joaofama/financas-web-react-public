import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { Toaster } from "react-hot-toast";

// =========================================================
// CORREÇÃO DE URL PARA HASH ROUTER
// =========================================================
// Se o usuário (ou servidor) acessar "/login" diretamente,
// o JS captura isso e transforma em "/#/login" antes de renderizar.
if (window.location.pathname !== "/") {
  const path = window.location.pathname;
  const search = window.location.search;

  // O replace substitui a URL atual sem criar histórico novo (o usuário não precisa voltar 2x)
  window.location.replace("/#" + path + search);
}
// =========================================================

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
    {/* 🔹 componente global que renderiza os toasts */}
    <Toaster position="top-center" />
  </StrictMode>
);
