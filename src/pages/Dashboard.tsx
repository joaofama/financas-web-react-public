import DefaultLayout from "../layouts/DefaultLayout";
import { DashboardOrcamento } from "../components/dashboards/DashboardOrcamento";
import { DashboardCarousel } from "../components/dashboards/DashboardCarousel";
import DashboardPrincipal from "../components/dashboards/DashboardPrincipal";

export default function DashboardPage() {
  return (
    <DefaultLayout>
      {/* h-screen com p-4 para manter um respiro nas bordas. 
          Removido o cabeçalho fixo para dar 100% de foco aos slides.
      */}
      <div className="h-screen bg-zinc-950 text-white p-4 flex flex-col overflow-hidden">
        {/* O container do Carrossel agora ocupa todo o topo disponível */}
        <div className="flex-1 min-h-0 relative">
          <DashboardCarousel intervalo={15000}>
            {/* Primeiro Slide */}
            <DashboardPrincipal />

            {/* Segundo Slide */}
            <DashboardOrcamento />
          </DashboardCarousel>
        </div>
      </div>
    </DefaultLayout>
  );
}
