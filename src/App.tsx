// 1. Mude o import de BrowserRouter para HashRouter
import { HashRouter } from "react-router-dom";
import { CategoriasProvider } from "./contexts/CategoriasProvider";
import AppRoutes from "./routes";

function App() {
  return (
    // 2. Troque a tag <BrowserRouter> por <HashRouter>
    <HashRouter>
      <CategoriasProvider>
        <AppRoutes />
      </CategoriasProvider>
    </HashRouter>
  );
}

export default App;
