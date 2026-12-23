import { Calculator, ChevronRight, ListChecks, Users } from 'lucide-react';
import type { AppScreen } from '../types/resources';

interface HomeViewProps {
  onAbrirTela: (tela: Exclude<AppScreen, 'home'>) => void;
}

export function HomeView({ onAbrirTela }: HomeViewProps) {
  return (
    <div className="flex-1 flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-6">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-wide text-slate-900 leading-tight">
            Ferramentas
          </h1>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <button
            type="button"
            onClick={() => onAbrirTela('tracker')}
            className="group w-full min-h-[140px] sm:min-h-[168px] text-left bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-6 sm:p-7 shadow-xs hover:shadow-md transition-all active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 flex flex-col justify-between gap-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-emerald-700 shrink-0 shadow-2xs">
                <ListChecks className="w-6 h-6" aria-hidden="true" />
              </div>
              <ChevronRight
                className="w-5 h-5 text-slate-400 group-hover:text-slate-700 group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <h2 className="font-display text-2xl sm:text-[1.65rem] font-bold tracking-wide text-slate-900 leading-tight">
                Tracker de Progresso
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5 leading-relaxed">
                Acompanhe níveis, requisitos e planeje upgrades com base em static_data.json.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onAbrirTela('calculadora')}
            className="group w-full min-h-[140px] sm:min-h-[168px] text-left bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-6 sm:p-7 shadow-xs hover:shadow-md transition-all active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 flex flex-col justify-between gap-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-amber-700 shrink-0 shadow-2xs">
                <Calculator className="w-6 h-6" aria-hidden="true" />
              </div>
              <ChevronRight
                className="w-5 h-5 text-slate-400 group-hover:text-slate-700 group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <h2 className="font-display text-2xl sm:text-[1.65rem] font-bold tracking-wide text-slate-900 leading-tight">
                Calculadora de Recursos
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5 leading-relaxed">
                Calcule os recursos para suas evoluções.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onAbrirTela('recrutamento')}
            className="group w-full min-h-[140px] sm:min-h-[168px] text-left bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-6 sm:p-7 shadow-xs hover:shadow-md transition-all active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 flex flex-col justify-between gap-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-sky-700 shrink-0 shadow-2xs">
                <Users className="w-6 h-6" aria-hidden="true" />
              </div>
              <ChevronRight
                className="w-5 h-5 text-slate-400 group-hover:text-slate-700 group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <h2 className="font-display text-2xl sm:text-[1.65rem] font-bold tracking-wide text-slate-900 leading-tight">
                Recrutamento
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5 leading-relaxed">
                Acompanhe seus recrutamentos de Sargentos e Tenentes.
              </p>
            </div>
          </button>
        </div>
      </main>
    </div>
  );
}
