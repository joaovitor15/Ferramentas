import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Crown,
  LayoutGrid,
  Minus,
  Plus,
  Search,
  Shield,
  X,
} from 'lucide-react';
import { SegmentedTabs, type SegmentedTabOption } from './SegmentedTabs';
import {
  LEADER_RARITY_SECTIONS,
  LEADERS_CATALOG,
  MAX_LEADER_COPIES,
} from '../data/leadersCatalog';
import type {
  LeaderCopiesMap,
  LeaderDefinition,
  LeaderRarity,
  RarityFilter,
} from '../types/leaders';
import {
  alterarCopiasLider,
  filtrarLideres,
  ordenarLideresPorProgresso,
  sanitizarCopiasLider,
} from '../utils/leaders';

interface LeadersViewProps {
  copiasPorLider: LeaderCopiesMap;
  onChange: (proximoMapa: LeaderCopiesMap) => void;
  onVoltar: () => void;
}

const RARITY_ICONS: Record<LeaderRarity, React.ReactNode> = {
  normal: <Shield className="w-5 h-5" aria-hidden="true" />,
  elite: <Crown className="w-5 h-5" aria-hidden="true" />,
};

const RARITY_ICON_COLORS: Record<LeaderRarity, string> = {
  normal: 'text-sky-700',
  elite: 'text-amber-800',
};

const RARITY_TAB_OPTIONS: readonly SegmentedTabOption<RarityFilter>[] = [
  {
    value: 'todos',
    label: 'Todos',
    icon: <LayoutGrid className="w-4 h-4" />,
  },
  {
    value: 'normal',
    label: 'Normais',
    icon: <Shield className="w-4 h-4" />,
  },
  {
    value: 'elite',
    label: 'Elite',
    icon: <Crown className="w-4 h-4" />,
  },
];

interface LeaderCardProps {
  lider: LeaderDefinition;
  copias: number;
  onAlterar: (delta: number) => void;
}

function LeaderCard({ lider, copias, onAlterar }: LeaderCardProps) {
  const completo = copias >= MAX_LEADER_COPIES;
  const rotuloCategoria =
    lider.categoria === 'sargento' ? 'SARGENTO' : 'TENENTE';

  return (
    <article className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col justify-between gap-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="text-base sm:text-lg font-semibold text-slate-900 leading-snug break-words">
              {lider.nome}
            </h3>
            <span
              className={`text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-md border whitespace-nowrap ${
                lider.categoria === 'sargento'
                  ? 'bg-sky-50 border-sky-200 text-sky-800'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}
            >
              {rotuloCategoria}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Tropa: <span className="font-medium text-slate-800">{lider.tropa}</span>
          </p>
        </div>

        <span
          className={`font-mono tabular-nums text-sm sm:text-base font-bold whitespace-nowrap shrink-0 px-2.5 py-1 rounded-lg border ${
            completo
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-slate-50 border-slate-200 text-slate-800'
          }`}
          aria-label={`${copias} de ${MAX_LEADER_COPIES} cópias`}
        >
          {copias}/{MAX_LEADER_COPIES}
        </span>
      </div>

      <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-slate-100">
        <div
          className="flex-1 grid grid-cols-5 gap-1.5"
          aria-hidden="true"
        >
          {Array.from({ length: MAX_LEADER_COPIES }, (_, idx) => (
            <span
              key={idx}
              className={`h-2 rounded-full transition-colors ${
                idx < copias
                  ? completo
                    ? 'bg-emerald-600'
                    : 'bg-slate-800'
                  : 'bg-slate-200'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onAlterar(-1)}
            disabled={copias <= 0}
            aria-label={`Remover uma cópia de ${lider.nome}`}
            className="min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[40px] rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 active:scale-[0.96] inline-flex items-center justify-center transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/50"
          >
            <Minus className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onAlterar(1)}
            disabled={completo}
            aria-label={`Adicionar uma cópia de ${lider.nome}`}
            className="min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[40px] rounded-lg bg-slate-900 text-white hover:bg-slate-800 active:scale-[0.96] inline-flex items-center justify-center transition-all disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-slate-900 disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function LeadersView({
  copiasPorLider,
  onChange,
  onVoltar,
}: LeadersViewProps) {
  const [busca, setBusca] = useState('');
  const [filtroRaridade, setFiltroRaridade] =
    useState<RarityFilter>('todos');

  const lideresFiltrados = useMemo(
    () => filtrarLideres(LEADERS_CATALOG, busca, filtroRaridade),
    [busca, filtroRaridade],
  );

  const secoesVisiveis = useMemo(() => {
    return LEADER_RARITY_SECTIONS.map((secao) => {
      const daRaridade = lideresFiltrados.filter(
        (lider) => lider.raridade === secao.raridade,
      );
      return {
        secao,
        itens: ordenarLideresPorProgresso(daRaridade, copiasPorLider),
      };
    }).filter(({ itens }) => itens.length > 0);
  }, [lideresFiltrados, copiasPorLider]);

  const temFiltroAtivo =
    busca.trim().length > 0 || filtroRaridade !== 'todos';

  const handleLimparFiltros = () => {
    setBusca('');
    setFiltroRaridade('todos');
  };

  return (
    <div className="flex-1 flex flex-col">
      <header className="sm:sticky sm:top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-2.5 sm:py-0 sm:min-h-16 flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
          <button
            type="button"
            onClick={onVoltar}
            className="min-h-[40px] px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-sm font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-400 active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/50"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Voltar</span>
          </button>

          <h1 className="font-display text-[1.375rem] sm:text-[1.65rem] font-bold tracking-wide text-slate-900 leading-snug sm:leading-tight sm:truncate">
            Recrutamento de líderes
          </h1>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-5 sm:space-y-6">
        <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-3.5 sm:p-4 space-y-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Buscar líder por nome ou tropa"
              placeholder="Buscar líder por nome ou tropa..."
              value={busca}
              onChange={(event) => setBusca(event.target.value)}
              className="w-full min-h-[44px] pl-10 pr-11 py-2 rounded-xl bg-white border border-slate-300 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 hover:border-slate-400 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-colors"
            />
            {busca && (
              <button
                type="button"
                onClick={() => setBusca('')}
                aria-label="Limpar busca"
                className="min-h-[40px] min-w-[40px] absolute right-1 top-1/2 -translate-y-1/2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 inline-flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex justify-center">
            <SegmentedTabs
              options={RARITY_TAB_OPTIONS}
              value={filtroRaridade}
              onChange={setFiltroRaridade}
              ariaLabel="Filtrar por raridade"
              roleMode="tablist"
            />
          </div>
        </div>

        {secoesVisiveis.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-center space-y-3">
            <p className="text-sm sm:text-base text-slate-700">
              Nenhum líder encontrado para os filtros aplicados.
            </p>
            {temFiltroAtivo && (
              <button
                type="button"
                onClick={handleLimparFiltros}
                className="min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-xl text-sm font-medium border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Limpar filtros
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-5 sm:space-y-6">
            {secoesVisiveis.map(({ secao, itens }) => (
              <section
                key={secao.raridade}
                aria-labelledby={`secao-${secao.raridade}-heading`}
                className="bg-slate-50 border border-slate-200/90 rounded-2xl p-4 sm:p-6 space-y-4"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0 ${RARITY_ICON_COLORS[secao.raridade]}`}
                  >
                    {RARITY_ICONS[secao.raridade]}
                  </div>
                  <h2
                    id={`secao-${secao.raridade}-heading`}
                    className="font-display text-xl sm:text-2xl font-bold tracking-wide text-slate-900 leading-tight"
                  >
                    {secao.titulo}
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
                  {itens.map((lider) => (
                    <LeaderCard
                      key={lider.id}
                      lider={lider}
                      copias={sanitizarCopiasLider(
                        copiasPorLider[lider.id] ?? 0,
                      )}
                      onAlterar={(delta) =>
                        onChange(
                          alterarCopiasLider(
                            copiasPorLider,
                            lider.id,
                            delta,
                          ),
                        )
                      }
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
