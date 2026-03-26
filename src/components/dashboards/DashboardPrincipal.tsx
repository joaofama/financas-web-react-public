import { useState, useRef, useEffect } from "react";
// REMOVIDO: DefaultLayout não deve existir aqui dentro
import { useDashboard } from "../../hooks/useDashboard";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import drilldown from "highcharts/modules/drilldown";
import {
  Lock,
  DollarSign,
  Loader2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { DynamicIcon } from "../DynamicIcon";

// --- INTERFACES ---
interface ItemFixa {
  nome: string;
  valor: number;
  icone: string;
  diaVencimento: number; // Adicionado campo diaVencimento
}

interface DashboardData {
  resumo: {
    saldoInicial: number;
    totalReceitas: number;
    totalDespesas: number;
    saldoAtual: number;
  } | null;
  categorias: {
    principal: Highcharts.SeriesColumnOptions["data"];
    detalhes: Highcharts.SeriesOptionsType[];
  } | null;
  comparativo: {
    labels: string[];
    receitas: number[];
    despesas: number[];
  } | null;
  fixas: { total: number; itens: ItemFixa[] } | null;
  loading: boolean;
}
type HighchartsModule = (highcharts: typeof Highcharts) => void;

// --- INICIALIZAÇÃO ---
if (typeof Highcharts === "object") {
  const drilldownModule =
    (drilldown as unknown as { default: HighchartsModule }).default ||
    (drilldown as unknown as HighchartsModule);
  if (typeof drilldownModule === "function") drilldownModule(Highcharts);
}

Highcharts.setOptions({
  lang: { decimalPoint: ",", thousandsSep: ".", drillUpText: "◁ Voltar" },
} as unknown as Highcharts.Options);

export default function DashboardPrincipal() {
  const [ano, setAno] = useState<number>(new Date().getFullYear());
  const [mes, setMes] = useState<number>(new Date().getMonth() + 1);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [view, setView] = useState<"months" | "years">("months");
  const [anoBase, setAnoBase] = useState<number>(new Date().getFullYear());
  const pickerRef = useRef<HTMLDivElement>(null);

  // Pega o dia de hoje para comparação de vencimento
  const diaHoje = new Date().getDate();

  const { resumo, categorias, comparativo, fixas, loading } = useDashboard(
    ano,
    mes,
  ) as DashboardData;

  const mesesAbreviados = [
    "jan",
    "fev",
    "mar",
    "abr",
    "mai",
    "jun",
    "jul",
    "ago",
    "set",
    "out",
    "nov",
    "dez",
  ];
  const anosGrid = Array.from({ length: 12 }, (_, i) => anoBase - 5 + i);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        pickerRef.current &&
        !pickerRef.current.contains(event.target as Node)
      ) {
        setIsPickerOpen(false);
        setView("months");
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (loading)
    return (
      <div className="h-full flex items-center justify-center bg-[#09090b]">
        <Loader2 className="animate-spin text-indigo-500" size={48} />
      </div>
    );

  return (
    // REMOVIDO: <DefaultLayout>
    // ADICIONADO: h-full para preencher o slide do carrossel
    <div className="h-full overflow-hidden bg-[#09090b] flex flex-col p-1 gap-2 max-w-[1600px] mx-auto w-full text-zinc-400">
      {/* HEADER RESUMO */}
      <div className="grid grid-cols-1 md:grid-cols-[repeat(4,1fr)_auto] gap-2 items-stretch shrink-0">
        <CardResumo
          label="Saldo inicial"
          valor={resumo?.saldoInicial || 0}
          color={
            (resumo?.saldoInicial || 0) >= 0
              ? "text-emerald-500"
              : "text-rose-500"
          }
        />
        <CardResumo
          label="Receitas"
          valor={resumo?.totalReceitas || 0}
          color="text-emerald-400"
        />
        <CardResumo
          label="Despesas"
          valor={resumo?.totalDespesas || 0}
          color="text-rose-400"
        />
        <CardResumo
          label="Saldo atual"
          valor={resumo?.saldoAtual || 0}
          color={
            (resumo?.saldoAtual || 0) >= 0
              ? "text-emerald-500"
              : "text-rose-500"
          }
        />

        {/* Date Picker ORIGINAL (Restaurado) */}
        <div className="relative" ref={pickerRef}>
          <button
            onClick={() => setIsPickerOpen(!isPickerOpen)}
            className="flex flex-col justify-center items-center bg-zinc-900 px-6 py-1.5 rounded-2xl border border-zinc-800 hover:bg-zinc-800 transition min-w-[220px] h-full text-center"
          >
            <span className="text-[22px] text-zinc-500 font-black uppercase mb-0.5">
              Período
            </span>
            <div className="flex items-center justify-center gap-3 text-white w-full  transition-colors uppercase">
              <span className="text-white text-2xl font-black group-hover:text-indigo-400 transition-colors uppercase">
                {mesesAbreviados[mes - 1]}/{ano}
              </span>
              <ChevronDown
                size={14}
                className={isPickerOpen ? "rotate-180" : ""}
              />
            </div>
          </button>
          {isPickerOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-800 z-50 p-4 animate-in fade-in zoom-in duration-200">
              <div className="flex items-center justify-between mb-4 border-b border-zinc-800 pb-2 text-zinc-200">
                <button
                  onClick={() =>
                    view === "months"
                      ? setAno(ano - 1)
                      : setAnoBase(anoBase - 12)
                  }
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  onClick={() =>
                    setView(view === "months" ? "years" : "months")
                  }
                  className="font-bold"
                >
                  {view === "months" ? ano : `${anosGrid[0]}-${anosGrid[11]}`}
                </button>
                <button
                  onClick={() =>
                    view === "months"
                      ? setAno(ano + 1)
                      : setAnoBase(anoBase + 12)
                  }
                >
                  <ChevronRight size={18} />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {view === "months"
                  ? mesesAbreviados.map((nome, i) => (
                      <button
                        key={nome}
                        onClick={() => {
                          setMes(i + 1);
                          setIsPickerOpen(false);
                        }}
                        className={`py-2 rounded-xl text-xs font-bold transition ${
                          mes === i + 1
                            ? "bg-indigo-600 text-white"
                            : "text-zinc-500 hover:bg-zinc-800"
                        }`}
                      >
                        {nome}
                      </button>
                    ))
                  : anosGrid.map((v) => (
                      <button
                        key={v}
                        onClick={() => {
                          setAno(v);
                          setAnoBase(v);
                          setView("months");
                        }}
                        className={`py-2 rounded-xl text-xs font-bold transition ${
                          ano === v
                            ? "bg-indigo-600 text-white"
                            : "text-zinc-500 hover:bg-zinc-800"
                        }`}
                      >
                        {v}
                      </button>
                    ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* GRÁFICO CATEGORIAS */}
      <div className="bg-zinc-900 p-4 rounded-3xl border border-zinc-800 shadow-sm flex-1 overflow-hidden min-h-0">
        <HighchartsReact
          highcharts={Highcharts}
          options={{
            chart: {
              type: "column",
              backgroundColor: "transparent",
              height: 330,
              reflow: true,
            },
            title: {
              text: `Despesas por categoria`,
              align: "left",
              style: { fontSize: "16px", fontWeight: "700", color: "#ffffff" },
            },
            xAxis: {
              type: "category",
              labels: { style: { fontSize: "16px", color: "#ffffff" } },
              lineColor: "#27272a",
            },
            yAxis: {
              title: { text: "" },
              labels: { enabled: false },
              gridLineColor: "#18181b",
            },
            plotOptions: {
              column: {
                borderRadius: 8,
                colorByPoint: true,
                dataLabels: {
                  enabled: true,
                  format: "R$ {point.y:,.2f}",
                  style: {
                    fontSize: "16px",
                    color: "#ffffff",
                    textOutline: "none",
                    textDecoration: "none",
                  },
                },
              },
            },
            legend: { enabled: false },
            series: [
              {
                name: "CATEGORIA",
                data: categorias?.principal || [],
                type: "column",
              },
            ],
            drilldown: {
              series: (categorias?.detalhes ||
                []) as Highcharts.SeriesOptionsType[],
              activeAxisLabelStyle: {
                textDecoration: "none",
                color: "#ffffff",
              },
              activeDataLabelStyle: {
                color: "#ffffff",
                textOutline: "none",
                textDecoration: "none",
              },
            },
            credits: { enabled: false },
          }}
        />
      </div>

      {/* SEÇÃO INFERIOR */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-3 flex-1 min-h-0 items-start">
        <div className="bg-zinc-900 p-4 rounded-3xl border border-zinc-800 shadow-sm overflow-hidden h-full">
          <HighchartsReact
            highcharts={Highcharts}
            options={{
              chart: {
                type: "areaspline",
                backgroundColor: "transparent",
                height: 300,
                reflow: true,
              },
              title: {
                text: "Evolução das Finanças",
                align: "left",
                style: { fontSize: "16px", color: "#e4e4e7" },
              },
              plotOptions: {
                areaspline: {
                  dataLabels: {
                    enabled: true,
                    format: "R$ {y:,.2f}",
                    style: {
                      fontSize: "16px",
                      color: "#ffffff",
                      textOutline: "none",
                      fontWeight: "400",
                    },
                  },
                  marker: {
                    enabled: true,
                    radius: 4,
                  },
                },
              },
              xAxis: {
                categories: comparativo?.labels || [],
                labels: {
                  style: {
                    color: "#71717a",
                    fontSize: "16px",
                    fontWeight: "400",
                  },
                },
                lineColor: "#27272a",
              },
              yAxis: {
                title: { text: "" },
                labels: { enabled: false },
                gridLineColor: "#18181b",
              },
              series: [
                {
                  name: "Receita",
                  data: comparativo?.receitas || [],
                  color: "#10b981",
                  type: "areaspline",
                  fillOpacity: 0.1,
                },
                {
                  name: "Despesa",
                  data: comparativo?.despesas || [],
                  color: "#f43f5e",
                  type: "areaspline",
                  fillOpacity: 0.1,
                },
              ],
              credits: { enabled: false },
            }}
          />
        </div>

        {/* DESPESAS FIXAS */}
        <div className="bg-zinc-900 rounded-3xl border border-zinc-800 shadow-sm flex flex-col h-full overflow-hidden">
          <div className="p-3 border-b border-zinc-800">
            <h3 className="font-black text-zinc-500 text-xs uppercase tracking-widest flex items-center gap-2">
              <Lock size={12} className="text-indigo-400" /> Fixas
            </h3>
          </div>
          <div className="px-3 flex-grow overflow-y-auto scrollbar-hide py-2 space-y-1">
            {fixas?.itens.map((item) => {
              // Verifica se o dia do vencimento é hoje
              const isVencimento = item.diaVencimento === diaHoje;

              return (
                <div
                  key={item.nome}
                  className={`flex justify-between items-center p-2 rounded-xl border text-xs transition-colors ${
                    isVencimento
                      ? "bg-red-500/10 border-red-500/30" // Fundo levemente vermelho se vencer hoje
                      : "bg-[#09090b] border-zinc-800"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <DynamicIcon
                      iconName={item.icone}
                      size={14}
                      className={
                        isVencimento
                          ? "text-red-500 animate-pulse" // Ícone vermelho e pulsando
                          : "text-indigo-400 opacity-80"
                      }
                    />
                    <span
                      className={`font-black uppercase truncate max-w-[140px] ${
                        isVencimento
                          ? "text-red-500 font-extrabold" // Texto Vermelho e Negrito
                          : "text-zinc-400"
                      }`}
                    >
                      {item.nome} ({item.diaVencimento})
                    </span>
                  </div>
                  <span
                    className={`font-mono font-black text-sm ${
                      isVencimento ? "text-red-500" : "text-indigo-400"
                    }`}
                  >
                    {item.valor.toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="p-3 bg-zinc-950 border-t border-zinc-800 shrink-0">
            <span className="text-[10px] text-zinc-500 font-black uppercase block">
              Total Fixo
            </span>
            <span className="text-lg font-black text-zinc-100 tracking-tighter">
              R${" "}
              {fixas?.total.toLocaleString("pt-BR", {
                minimumFractionDigits: 2,
              })}
            </span>
          </div>
        </div>
      </div>
    </div>
    // REMOVIDO: </DefaultLayout>
  );
}

function CardResumo({
  label,
  valor,
  color,
}: {
  label: string;
  valor: number;
  color: string;
}) {
  return (
    <div className="flex flex-col p-2 bg-zinc-900 rounded-2xl border border-zinc-800 shadow-sm h-full justify-center items-center hover:border-zinc-700 transition shrink-0">
      <span className="text-[22px] text-zinc-500 font-black uppercase tracking-widest flex items-center gap-1">
        <DollarSign size={12} className="opacity-50" /> {label}
      </span>
      <span
        className={`text-[28px] font-black tracking-tighter leading-none ${color}`}
      >
        {valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
      </span>
    </div>
  );
}
