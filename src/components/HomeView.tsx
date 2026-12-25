import {
  ChevronRight,
  ListChecks,
  Shield,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import type { AppScreen } from '../types/resources';

interface HomeViewProps {
  onAbrirTela: (tela: Exclude<AppScreen, 'home'>) => void;
}

export function HomeView({ onAbrirTela }: HomeViewProps) {
  return (
    <div className="flex-1 flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-wide text-slate-900 leading-tight">
            Ferramentas
          </h1>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <button
            type="button"
            onClick={() => onAbrirTela('jornada')}
            className="group w-full min-h-[140px] sm:min-h-[168px] text-left bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-6 sm:p-7 shadow-xs hover:shadow-md transition-all active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 flex flex-col justify-between gap-5 cursor-pointer"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-amber-700 shrink-0 shadow-2xs">
                <Wallet className="w-6 h-6" aria-hidden="true" />
              </div>
              <ChevronRight
                className="w-5 h-5 text-slate-400 group-hover:text-slate-700 group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <h2 className="font-display text-2xl sm:text-[1.65rem] font-bold tracking-wide text-slate-900 leading-tight">
                Jornada Financeira
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5 leading-relaxed">
                Controle receitas, despesas, cartões, contas fixas, relatórios e salário CLT com saldo mensal exato na nuvem.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onAbrirTela('investimentos')}
            className="group w-full min-h-[140px] sm:min-h-[168px] text-left bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-6 sm:p-7 shadow-xs hover:shadow-md transition-all active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 flex flex-col justify-between gap-5 cursor-pointer"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-emerald-700 shrink-0 shadow-2xs">
                <TrendingUp className="w-6 h-6" aria-hidden="true" />
              </div>
              <ChevronRight
                className="w-5 h-5 text-slate-400 group-hover:text-slate-700 group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <h2 className="font-display text-2xl sm:text-[1.65rem] font-bold tracking-wide text-slate-900 leading-tight">
                Investimentos
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5 leading-relaxed">
                Acompanhe o total da sua carteira entre Ações BR, FIIs, Exterior e Cripto com cotações ao vivo da planilha Google.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onAbrirTela('tracker')}
            className="group w-full min-h-[140px] sm:min-h-[168px] text-left bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-6 sm:p-7 shadow-xs hover:shadow-md transition-all active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 flex flex-col justify-between gap-5 cursor-pointer"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-teal-700 shrink-0 shadow-2xs">
                <ListChecks className="w-6 h-6" aria-hidden="true" />
              </div>
              <ChevronRight
                className="w-5 h-5 text-slate-400 group-hover:text-slate-700 group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <h2 className="font-display text-2xl sm:text-[1.65rem] font-bold tracking-wide text-slate-900 leading-tight">
                Progresso Boom Beach
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5 leading-relaxed">
                Acompanhe melhorias, timers, projeção até o QG máximo, calculadora de recursos e recrutamento da sua base.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onAbrirTela('coc')}
            className="group w-full min-h-[140px] sm:min-h-[168px] text-left bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-6 sm:p-7 shadow-xs hover:shadow-md transition-all active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 flex flex-col justify-between gap-5 cursor-pointer"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-blue-700 shrink-0 shadow-2xs">
                <Shield className="w-6 h-6" aria-hidden="true" />
              </div>
              <ChevronRight
                className="w-5 h-5 text-slate-400 group-hover:text-slate-700 group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <h2 className="font-display text-2xl sm:text-[1.65rem] font-bold tracking-wide text-slate-900 leading-tight">
                Progresso Clash of Clans
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5 leading-relaxed">
                Acompanhe Vila Principal e Base do Construtor até o CV 19, muros, laboratório, heróis, equipamentos e importação oficial do jogo.
              </p>
            </div>
          </button>
        </div>
      </main>
    </div>
  );
}
