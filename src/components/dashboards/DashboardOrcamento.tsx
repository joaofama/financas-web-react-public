import { useState, useEffect, useMemo, useRef } from "react";
import {
  ChevronDown,
  Loader2,
  Lightbulb,
  TrendingUp,
  Check,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { CategoryIcon } from "../../components/CategoryIcon";
import { formatCurrency } from "../../utils/format";
import { dashboardService } from "../../services/dashboardService";

// --- INTERFACES ---
interface DashboardCategoria {
  categoriaUuid: string;
  nome: string;
  icone: string | null;
  tipo: "E" | "S";
  valorPrevisto: number;
  valorGasto: number;
  saldoRestante: number;
  percentualConsumido: number;
  status: string;
}

interface OrcamentoResponse {
  resumo: {
    receitasReal: number;
    receitasPrevisto: number;
    receitasRestante: number;
    receitasPercentual: number;
    gastosReal: number;
    gastosPrevisto: number;
    gastosRestante: number;
    gastosPercentual: number;
    saldoReal: number;
    saldoPrevisto: number;
    saldoRestante: number;
    saldoPercentual: number;
    percentualComprometido: number;
    mensagemComprometimento: string;
  };
  categorias: DashboardCategoria[];
  insights: string[];
}

interface CardKPIProps {
  title: string;
  percentual: number;
  restante: number;
  real: number;
  previsto: number;
  colorBar: string;
  isExpense?: boolean;
  isSaldo?: boolean;
}

export function DashboardOrcamento() {
  // --- ESTADOS DO FILTRO ---
  const [ano, setAno] = useState<number>(new Date().getFullYear());
  const [mes, setMes] = useState<number>(new Date().getMonth() + 1);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [view, setView] = useState<"months" | "years">("months");
  const [anoBase, setAnoBase] = useState<number>(new Date().getFullYear());
  const pickerRef = useRef<HTMLDivElement>(null);

  const [dados, setDados] = useState<OrcamentoResponse | null>(null);
  const [loading, setLoading] = useState(true);

  // --- AUXILIARES DO FILTRO ---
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

  const mesesCompletos = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
  ];

  const anosGrid = Array.from({ length: 12 }, (_, i) => anoBase - 5 + i);

  // --- FECHAR AO CLICAR FORA ---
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

  const { receitas, despesas } = useMemo(() => {
    if (!dados || !Array.isArray(dados.categorias))
      return { receitas: [], despesas: [] };
    return {
      receitas: dados.categorias.filter((c) => c.tipo === "E"),
      despesas: dados.categorias.filter((c) => c.tipo === "S"),
    };
  }, [dados]);

  // --- CARREGAMENTO DE DADOS ---
  useEffect(() => {
    const carregar = async () => {
      setLoading(true);
      try {
        const response = await dashboardService.getOrcamentoMensal(ano, mes);
        setDados(response as unknown as OrcamentoResponse);
      } catch (error) {
        console.error("Erro ao carregar dashboard:", error);
      } finally {
        setLoading(false);
      }
    };
    carregar();
  }, [ano, mes]);

  if (loading && !dados)
    return (
      <div className="h-full flex items-center justify-center bg-[#18181b]">
        <Loader2 className="animate-spin text-indigo-500" size={48} />
      </div>
    );

  if (!dados) return null;

  return (
    <div className="flex flex-col gap-8 h-full overflow-y-auto scrollbar-hide p-6 bg-[#18181b] text-zinc-300 font-sans">
      {/* --- GRID SUPERIOR --- */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 shrink-0 items-stretch">
        {/* COLUNA ESQUERDA (GRÁFICOS) - Altura padrão */}
        <div className="xl:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
          <CardKPIProto
            title="RECEITAS"
            percentual={dados.resumo.receitasPercentual}
            restante={dados.resumo.receitasRestante}
            real={dados.resumo.receitasReal}
            previsto={dados.resumo.receitasPrevisto}
            colorBar="bg-emerald-500"
          />
          <CardKPIProto
            title="GASTOS"
            percentual={dados.resumo.gastosPercentual}
            restante={dados.resumo.gastosRestante}
            real={dados.resumo.gastosReal}
            previsto={dados.resumo.gastosPrevisto}
            colorBar="bg-rose-500"
            isExpense
          />
        </div>

        {/* COLUNA DIREITA (FILTRO + SALDO COMPACTADOS) */}
        {/* AJUSTE: gap-6 mudou para gap-3 para economizar espaço vertical */}
        <div className="xl:col-span-1 flex flex-col gap-3 h-full">
          {/* 1. FILTRO DE DATA (Compactado) */}
          <div className="relative z-50 shrink-0" ref={pickerRef}>
            <button
              onClick={() => setIsPickerOpen(!isPickerOpen)}
              // AJUSTE: Padding reduzido (px-4 py-3)
              className="w-full bg-[#27272a] px-4 py-3 rounded-2xl border border-white/5 shadow-lg flex items-center justify-center hover:bg-[#323238] transition group"
            >
              <div className="flex items-center gap-2">
                {/* AJUSTE: text-lg */}
                <span className="text-white text-2xl font-black group-hover:text-indigo-400 transition-colors uppercase">
                  {mesesCompletos[mes - 1]}/{ano}
                </span>
                <ChevronDown
                  size={18}
                  className={`text-zinc-500 transition-transform duration-300 ${
                    isPickerOpen ? "rotate-180" : ""
                  }`}
                />
              </div>
            </button>

            {/* Dropdown do Calendário (Mantido igual) */}
            {isPickerOpen && (
              <div className="absolute right-0 mt-2 w-full min-w-[300px] bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-800 p-4 animate-in fade-in zoom-in duration-200">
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
                    className="font-bold hover:text-white"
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

          {/* 2. CARD SALDO (Preenche o resto do espaço) */}
          <div className="flex-grow min-h-0">
            <CardKPIProto
              title="SALDO"
              percentual={dados.resumo.saldoPercentual}
              restante={dados.resumo.saldoRestante}
              real={dados.resumo.saldoReal}
              previsto={dados.resumo.saldoPrevisto}
              colorBar="bg-blue-500"
              isSaldo
            />
          </div>
        </div>
      </div>

      {/* --- RESTANTE DO DASHBOARD (Comprometimento, Listas) --- */}
      <div className="bg-[#27272a] p-5 rounded-2xl border border-white/5 shrink-0 shadow-lg">
        <div className="flex items-center gap-3 mb-3">
          {dados.resumo.percentualComprometido > 100 ? (
            <div className="w-6 h-6 rounded-full bg-rose-500/20 flex items-center justify-center text-rose-500">
              <AlertTriangle size={16} />
            </div>
          ) : (
            <div className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-500">
              <TrendingUp size={16} />
            </div>
          )}

          <span className="text-base font-bold text-zinc-100">
            {dados.resumo.percentualComprometido.toFixed(0)}% comprometido –{" "}
            <span className="text-zinc-400 font-normal text-sm">
              {dados.resumo.mensagemComprometimento}
            </span>
          </span>
        </div>
        <div className="h-4 bg-zinc-950 rounded-full overflow-hidden border border-white/5">
          <div
            className={`h-full transition-all duration-1000 ${
              dados.resumo.percentualComprometido > 100
                ? "bg-rose-500 shadow-[0_0_15px_#f43f5e]"
                : "bg-emerald-500 shadow-[0_0_15px_#10b981]"
            }`}
            style={{
              width: `${Math.min(dados.resumo.percentualComprometido, 100)}%`,
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-1 lg:sticky lg:top-4">
          <div className="bg-gradient-to-b from-[#27272a] to-[#202024] p-5 rounded-2xl border border-amber-900/30 shadow-xl">
            <div className="flex items-center gap-3 mb-5 border-b border-white/5 pb-3">
              <Lightbulb
                className="text-amber-400 fill-amber-400/20"
                size={20}
              />
              <h3 className="font-bold text-zinc-100 uppercase text-sm tracking-wider">
                Dicas do Período
              </h3>
            </div>
            <div className="flex flex-col gap-3">
              {dados.insights.map((ins, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 bg-zinc-950/50 p-3 rounded-xl border border-white/5"
                >
                  <div className="mt-0.5 bg-emerald-500/10 p-1 rounded-full shrink-0">
                    <Check size={14} className="text-emerald-500" />
                  </div>
                  <p className="text-sm text-zinc-400 leading-snug font-medium">
                    {ins}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 flex flex-col gap-10">
          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-widest pl-2 border-l-4 border-emerald-500/50">
              Entradas Planejadas
            </h3>
            <div className="flex flex-col gap-4">
              {receitas.map((cat) => (
                <ItemCategoriaRobusto key={cat.categoriaUuid} cat={cat} />
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-bold text-rose-400 uppercase tracking-widest pl-2 border-l-4 border-rose-500/50">
              Saídas Planejadas
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {despesas.map((cat) => (
                <ItemCategoriaRobusto key={cat.categoriaUuid} cat={cat} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- COMPONENTES AUXILIARES ---

function CardKPIProto({
  title,
  percentual,
  restante,
  real,
  previsto,
  colorBar,
  isExpense,
  isSaldo,
}: CardKPIProps) {
  const positionVisual = Math.max(0, Math.min(100, percentual));

  // AJUSTE: Padding condicional. Se for Saldo, usa p-4 para economizar espaço. Se não, p-6.
  const paddingClass = isSaldo ? "p-4" : "p-6";

  return (
    <div
      className={`bg-[#27272a] ${paddingClass} rounded-2xl border border-white/5 shadow-lg relative flex flex-col h-full min-h-[150px]`}
    >
      {!isSaldo && (
        <div className="flex justify-between items-start mb-6">
          <span
            className={`text-2xl font-black uppercase tracking-tight ${
              isExpense ? "text-rose-500" : "text-emerald-500"
            }`}
          >
            {title}
          </span>
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider mb-0.5">
              META
            </span>
            <span className="text-xl font-bold text-white leading-none">
              {formatCurrency(previsto)}
            </span>
          </div>
        </div>
      )}

      {isSaldo ? (
        // --- LAYOUT SALDO COMPACTADO ---
        // AJUSTE: gap-1 para juntar os elementos
        <div className="flex flex-col justify-center h-full gap-1">
          <div className="flex flex-col items-center">
            {/* AJUSTE: text-[10px] */}
            <span className="text-xl font-bold text-zinc-500 uppercase tracking-widest mb-0.5">
              Saldo Previsto
            </span>
            {/* AJUSTE: text-lg */}
            <span className="text-xl font-bold text-zinc-300 leading-none opacity-90">
              {formatCurrency(previsto)}
            </span>
          </div>

          {/* AJUSTE: Divisor removido para economizar espaço */}

          <div className="flex flex-col items-center mt-2">
            {/* AJUSTE: text-[10px] */}
            <span className="text-xl font-bold text-zinc-500 uppercase tracking-widest mb-0.5">
              Saldo Atual
            </span>
            {/* AJUSTE: text-2xl */}
            <span
              className={`text-xl font-black leading-none tracking-tight ${
                real >= 0 ? "text-emerald-500" : "text-rose-500"
              }`}
            >
              {formatCurrency(real)}
            </span>
          </div>
        </div>
      ) : (
        /* LAYOUT PADRÃO (RECEITAS/GASTOS) - Fontes grandes mantidas */
        <>
          <div className="relative w-full h-4 mt-2 mb-5">
            <div className="absolute top-0 left-0 w-full h-full bg-zinc-900 rounded-full shadow-inner" />
            <div
              className={`absolute top-0 left-0 h-full rounded-full transition-all duration-1000 ${colorBar}`}
              style={{ width: `${positionVisual}%` }}
            />
            <div
              className="absolute bottom-full mb-2 flex flex-col items-center z-20"
              style={{
                left: `${positionVisual}%`,
                transform: "translateX(-50%)",
              }}
            >
              <div className="bg-zinc-800 text-white px-2 py-0.5 rounded text-xs font-black border border-zinc-700">
                {percentual.toFixed(0)}%
              </div>
              <div className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[5px] border-t-zinc-800" />
            </div>
          </div>
          <div className="flex justify-between items-end mt-auto">
            <div>
              {restante > 0 && (
                <div className="flex flex-col items-start">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider mb-1">
                    RESTANTE
                  </span>
                  <span className="text-2xl font-bold text-amber-500 leading-none tracking-tight">
                    {formatCurrency(restante)}
                  </span>
                </div>
              )}
            </div>
            <div>
              <div className="flex flex-col items-end">
                <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider mb-1">
                  REALIZADO
                </span>
                <div className="bg-[#1f1f22] px-4 py-2 rounded-lg border border-zinc-700 shadow-lg">
                  <span className="text-xl font-bold text-white block leading-none">
                    {formatCurrency(real)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function ItemCategoriaRobusto({ cat }: { cat: DashboardCategoria }) {
  const isReceita = cat.tipo === "E";
  const isNegative = cat.saldoRestante < 0;
  const valorDiferenca = Math.abs(cat.saldoRestante);
  const textoVariacao = isReceita
    ? cat.saldoRestante > 0
      ? "A receber"
      : "Recebido"
    : isNegative
    ? `+${formatCurrency(valorDiferenca)}`
    : `${formatCurrency(valorDiferenca)} a menos`;

  return (
    <div className="bg-white py-4 px-5 rounded-2xl flex items-center justify-between shadow-sm border border-zinc-100 hover:scale-[1.01] transition-transform cursor-pointer group">
      <div className="flex items-center gap-5">
        <div
          className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
            isReceita
              ? "bg-emerald-50 text-emerald-600"
              : "bg-orange-50 text-orange-600"
          } transition-colors`}
        >
          <CategoryIcon
            iconName={cat.icone}
            tipo={isReceita ? "RECEITA" : "DESPESA"}
            className="w-6 h-6"
          />
        </div>
        <div className="flex flex-col">
          <h3 className="font-black text-zinc-800 text-lg leading-tight tracking-tight">
            {cat.nome}
          </h3>
          <p className="text-sm text-zinc-500 font-semibold mt-0.5">
            Meta: {formatCurrency(cat.valorPrevisto)}
          </p>
        </div>
      </div>
      <div className="text-right flex flex-col justify-center gap-1">
        <span
          className={`text-sm font-black uppercase block ${
            isNegative && !isReceita ? "text-rose-500" : "text-emerald-600"
          }`}
        >
          {textoVariacao}
        </span>
        <div className="flex justify-end">
          {cat.status === "Dentro" ? (
            <span className="flex items-center gap-1 text-[10px] font-bold text-zinc-400 bg-zinc-100 px-2.5 py-1 rounded-full">
              No plano <Check size={12} className="text-emerald-500" />
            </span>
          ) : (
            <span className="flex items-center gap-1 text-[10px] font-bold text-rose-500 bg-rose-50 px-2.5 py-1 rounded-full">
              Atenção
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
