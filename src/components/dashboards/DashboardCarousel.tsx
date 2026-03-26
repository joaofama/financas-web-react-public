import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import { Play, Pause, ChevronLeft, ChevronRight } from "lucide-react";

interface DashboardCarouselProps {
  children: ReactNode[];
  intervalo?: number;
}

export function DashboardCarousel({
  children,
  intervalo = 12000,
}: DashboardCarouselProps) {
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;

    if (isPlaying) {
      timer = setInterval(() => {
        setIndex((prev) => (prev + 1) % children.length);
      }, intervalo);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPlaying, children.length, intervalo]);

  const next = () => {
    setIndex((prev) => (prev + 1) % children.length);
  };

  const prev = () => {
    setIndex((prev) => (prev === 0 ? children.length - 1 : prev - 1));
  };

  return (
    // h-full garante que ele ocupe o espaço do pai em DashboardPage
    <div className="relative w-full h-full flex flex-col group">
      {/* AREA DO CONTEÚDO */}
      <div className="flex-1 relative overflow-hidden rounded-3xl">
        {children.map((child, i) => (
          <div
            key={i}
            className={`absolute inset-0 transition-all duration-700 ease-in-out ${
              i === index
                ? "opacity-100 translate-x-0 scale-100 z-10"
                : "opacity-0 translate-x-8 scale-95 z-0 pointer-events-none"
            }`}
          >
            {child}
          </div>
        ))}
      </div>

      {/* CONTROLES (BARRA INFERIOR) */}
      <div className="flex justify-center mt-6">
        <div className="flex items-center gap-4 bg-zinc-900/80 backdrop-blur-md border border-zinc-800 p-2 px-4 rounded-2xl shadow-2xl">
          <div className="flex items-center gap-1">
            <button
              onClick={prev}
              className="p-2 hover:bg-zinc-800 rounded-xl text-zinc-400 hover:text-white transition active:scale-90"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`p-2 rounded-xl transition-all active:scale-90 ${
                isPlaying
                  ? "bg-indigo-500/10 text-indigo-400"
                  : "bg-zinc-800 text-zinc-300"
              }`}
            >
              {isPlaying ? (
                <Pause size={20} fill="currentColor" />
              ) : (
                <Play size={20} fill="currentColor" />
              )}
            </button>

            <button
              onClick={next}
              className="p-2 hover:bg-zinc-800 rounded-xl text-zinc-400 hover:text-white transition active:scale-90"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          {/* INDICADORES (DOTS) */}
          <div className="flex gap-2 border-l border-zinc-800 pl-4">
            {children.map((_, i) => (
              <button
                key={i}
                onClick={() => {
                  setIndex(i);
                  setIsPlaying(false); // Pausa ao clicar manualmente
                }}
                className={`h-1.5 transition-all duration-300 rounded-full ${
                  i === index
                    ? "w-6 bg-indigo-500"
                    : "w-2 bg-zinc-700 hover:bg-zinc-500"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
