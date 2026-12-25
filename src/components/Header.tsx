import { ArrowLeft, RotateCcw } from 'lucide-react';

interface HeaderProps {
  temDadosPreenchidos: boolean;
  onLimparTudo: () => void;
  onVoltar: () => void;
}

export function Header({
  temDadosPreenchidos,
  onLimparTudo,
  onVoltar,
}: HeaderProps) {
  return (
    <header className="sm:sticky sm:top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 sm:py-0 sm:min-h-16 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="flex items-center justify-between gap-2 sm:justify-start sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onVoltar}
            className="min-h-[40px] px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-sm font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-400 active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/50"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Voltar</span>
          </button>

          <button
            type="button"
            onClick={onLimparTudo}
            disabled={!temDadosPreenchidos}
            className="sm:hidden min-h-[40px] px-3 py-1.5 rounded-xl text-sm font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-400 active:scale-[0.98] transition-all disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-white disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/50"
          >
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Limpar tudo</span>
          </button>

          <h1 className="hidden sm:block font-display text-[1.65rem] font-bold tracking-wide text-slate-900 leading-tight truncate">
            Calculadora de Recursos - Boom Beach
          </h1>
        </div>

        <h1 className="sm:hidden font-display text-[1.375rem] font-bold tracking-wide text-slate-900 leading-snug">
          Calculadora de Recursos
        </h1>

        <button
          type="button"
          onClick={onLimparTudo}
          disabled={!temDadosPreenchidos}
          className="hidden sm:inline-flex min-h-[40px] px-4 py-2 rounded-xl text-sm font-medium items-center justify-center gap-2 whitespace-nowrap shrink-0 border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-400 active:scale-[0.98] transition-all disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-white disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/50"
        >
          <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Limpar tudo</span>
        </button>
      </div>
    </header>
  );
}
