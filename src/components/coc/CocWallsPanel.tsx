import { ArrowUp, Check, Layers } from 'lucide-react';
import type { CocLanguage, CocWallCountsMap } from '../../types/coc';
import {
  COC_RESOURCE_META,
  type CocWallSummary,
  formatCompactCost,
  formatNumber,
  getPresentCocResourceKeys,
} from '../../utils/cocData';
import { CocResourceIcon } from './CocResourceIcons';

interface CocWallsPanelProps {
  wallSummary: CocWallSummary;
  language: CocLanguage;
  hallShort: string;
  hallLevel: number;
  onUpdateWalls: (nextWalls: CocWallCountsMap) => void;
}

export function CocWallsPanel({
  wallSummary,
  language,
  hallShort,
  hallLevel,
  onUpdateWalls,
}: CocWallsPanelProps) {
  const { wallItem, unlockedTotal, maxLevelForHall, countsByLevel, pct } =
    wallSummary;

  if (!wallItem || unlockedTotal === 0 || maxLevelForHall === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-600">
        {language === 'pt'
          ? `Os muros são desbloqueados a partir do ${hallShort} 2.`
          : `Walls unlock starting at ${hallShort} 2.`}
      </div>
    );
  }

  let minOccupiedLevel = 0;
  for (let lv = 0; lv <= maxLevelForHall; lv++) {
    if ((countsByLevel[lv] ?? 0) > 0) {
      minOccupiedLevel = lv;
      break;
    }
  }

  const levelsRange: number[] = [];
  for (let lv = minOccupiedLevel; lv <= maxLevelForHall; lv++) {
    levelsRange.push(lv);
  }

  const moveWalls = (fromLv: number, toLv: number, amount: number) => {
    const available = countsByLevel[fromLv] ?? 0;
    const delta = Math.min(available, Math.max(0, amount));
    if (delta <= 0 || fromLv === toLv) return;

    const next: CocWallCountsMap = {};
    for (const [k, v] of Object.entries(countsByLevel)) {
      if (v > 0) next[k] = v;
    }
    const nextFrom = (next[String(fromLv)] ?? 0) - delta;
    if (nextFrom > 0) {
      next[String(fromLv)] = nextFrom;
    } else {
      delete next[String(fromLv)];
    }
    next[String(toLv)] = (next[String(toLv)] ?? 0) + delta;
    onUpdateWalls(next);
  };

  const handleMaxAllWalls = () => {
    onUpdateWalls({ [String(maxLevelForHall)]: unlockedTotal });
  };

  const costKeys = getPresentCocResourceKeys(wallSummary.remainingCost);
  const resourceKey = wallItem.village === 'home' ? 'gold' : 'builder_gold';
  const resMeta = COC_RESOURCE_META[resourceKey];

  const pctFormatted =
    pct >= 100
      ? '100%'
      : pct <= 0
        ? '0%'
        : language === 'pt'
          ? `${pct.toFixed(1).replace('.', ',')}%`
          : `${pct.toFixed(1)}%`;

  return (
    <div className="space-y-4">
      {/* Cabeçalho compacto de Muros */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 shrink-0 shadow-2xs">
            <Layers className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-900">
              {language === 'pt' ? wallItem.namePt : wallItem.nameEn}{' '}
              <span className="font-mono tabular-nums text-blue-700">
                ×{unlockedTotal}
              </span>
            </div>
            <div className="text-xs text-slate-600 font-mono tabular-nums">
              {language === 'pt'
                ? `Máximo no ${hallShort} ${hallLevel}: Nv ${maxLevelForHall} · ${pctFormatted} por custo`
                : `Max at ${hallShort} ${hallLevel}: Lv ${maxLevelForHall} · ${pctFormatted} by cost`}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {costKeys.length > 0 && (
            <div className="inline-flex items-center gap-1.5 text-xs font-mono tabular-nums font-bold text-amber-700">
              <CocResourceIcon resource={costKeys[0]} className="w-4 h-4" />
              <span>
                {formatCompactCost(wallSummary.remainingCost[costKeys[0]] ?? 0)}
              </span>
            </div>
          )}

          {wallSummary.remainingUpgrades > 0 && (
            <button
              type="button"
              onClick={handleMaxAllWalls}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs whitespace-nowrap"
            >
              <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
              <span>
                {language === 'pt'
                  ? `Maximizar tudo (Nv ${maxLevelForHall})`
                  : `Max all (Lv ${maxLevelForHall})`}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Tabela de distribuição por nível */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-slate-100/90 text-slate-800 border-b border-slate-200">
              <th className="py-3 px-4 text-center text-xs sm:text-sm font-bold uppercase tracking-wide w-[170px] border-r border-slate-200">
                {language === 'pt' ? 'Nível' : 'Level'}
              </th>
              <th className="py-3 px-4 text-center text-xs sm:text-sm font-bold uppercase tracking-wide w-[260px] border-r border-slate-200">
                {language === 'pt' ? 'Quantidade' : 'Quantity'}
              </th>
              <th className="py-3 px-4 text-center text-xs sm:text-sm font-bold uppercase tracking-wide">
                {language === 'pt' ? 'Próximo Nível' : 'Next Level'}
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            {levelsRange.map((lv) => {
              const qty = countsByLevel[lv] ?? 0;
              const isMax = lv >= maxLevelForHall;
              const nextLvData = !isMax
                ? wallItem.levels.find((l) => l.level === lv + 1)
                : null;
              const unitCost = nextLvData?.cost[resourceKey] ?? 0;
              const batchCost = unitCost * qty;

              return (
                <tr
                  key={lv}
                  className={qty > 0 ? 'bg-white' : 'bg-slate-50/40 text-slate-400'}
                >
                  <td className="py-3 px-4 text-center border-r border-slate-200 font-mono tabular-nums text-sm font-bold text-slate-900">
                    {lv === 0
                      ? language === 'pt'
                        ? 'Não construído'
                        : 'Unbuilt'
                      : `${language === 'pt' ? 'Nv' : 'Lv'} ${lv}`}
                  </td>

                  <td className="py-3 px-4 border-r border-slate-200">
                    <div className="flex items-center justify-center gap-2">
                      <span className="min-w-[56px] text-center font-mono tabular-nums text-sm font-bold text-slate-900">
                        {qty}
                      </span>

                      {!isMax && qty > 0 && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => moveWalls(lv, lv + 1, 1)}
                            title={`Subir 1 muro para Nv ${lv + 1}`}
                            className="min-h-[34px] px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-mono font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <ArrowUp className="w-3 h-3" aria-hidden="true" />
                            <span>+1</span>
                          </button>
                          {qty >= 5 && (
                            <button
                              type="button"
                              onClick={() => moveWalls(lv, lv + 1, Math.min(10, qty))}
                              title={`Subir ${Math.min(10, qty)} muros para Nv ${lv + 1}`}
                              className="min-h-[34px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-mono font-semibold transition-colors cursor-pointer"
                            >
                              +{Math.min(10, qty)}
                            </button>
                          )}
                          {qty > 1 && (
                            <button
                              type="button"
                              onClick={() => moveWalls(lv, lv + 1, qty)}
                              title={`Subir todos os ${qty} muros para Nv ${lv + 1}`}
                              className="min-h-[34px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-semibold transition-colors cursor-pointer"
                            >
                              {language === 'pt' ? 'Todos' : 'All'}
                            </button>
                          )}
                        </div>
                      )}

                      {isMax && qty > 0 && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                          <span>{language === 'pt' ? 'Máx.' : 'Max'}</span>
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-3 px-4 text-center text-xs">
                    {isMax ? (
                      <span className="font-semibold text-emerald-700">
                        {language === 'pt'
                          ? `Nível máximo do ${hallShort} ${hallLevel}`
                          : `Max level for ${hallShort} ${hallLevel}`}
                      </span>
                    ) : (
                      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
                        <span
                          className={`inline-flex items-center gap-1 font-mono tabular-nums font-bold ${resMeta.textClass}`}
                        >
                          <CocResourceIcon
                            resource={resourceKey}
                            className="w-3.5 h-3.5"
                          />
                          <span>
                            {formatCompactCost(unitCost)}{' '}
                            <span className="font-normal text-slate-500">
                              / {language === 'pt' ? 'un.' : 'ea'}
                            </span>
                          </span>
                        </span>
                        {qty > 0 && batchCost > 0 && (
                          <>
                            <span className="text-slate-300" aria-hidden="true">
                              ·
                            </span>
                            <span className="font-mono tabular-nums text-slate-700 font-semibold">
                              {language === 'pt' ? 'Lote:' : 'Batch:'}{' '}
                              {formatCompactCost(batchCost)}
                            </span>
                          </>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
