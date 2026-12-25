import { useState } from 'react';
import {
  ArrowUp,
  Calculator,
  Check,
  Coins,
  Info,
  Pencil,
  Shield,
  Users,
  Wrench,
} from 'lucide-react';
import { ResourceIcon } from '../ResourceIcons';
import type {
  ActiveUpgradeTimer,
  SectionAggregateTotals,
  StaticLevelData,
} from '../../types/tracker';
import {
  RESOURCE_META,
  formatBuildTimeSeconds,
  formatCompactCost,
  formatCountdownSeconds,
  formatNumber,
  getPresentResourceKeys,
  getUpgradeProgressPercent,
} from '../../utils/trackerData';
import {
  computeSectionProgressList,
  getNextHqExtraUnlockNames,
  type SectionProgressItem,
} from './overview/hqOverviewHelpers';
import { HqSummaryModal, HqTotalsModal } from './overview/HqOverviewModals';

export { computeSectionProgressList, getNextHqExtraUnlockNames };
export type { SectionProgressItem };

interface HqOverviewPanelProps {
  hqLevel: number;
  hqMaxLevel: number;
  nextHqLevelData: StaticLevelData | null;
  nextHqExtraUnlockNames: string[];
  hqActiveUpgrade: ActiveUpgradeTimer | null;
  nowMs: number;
  maxArmoryForHq: number;
  currentArmoryLevel: number;
  sectionProgress: SectionProgressItem[];
  globalTotals: SectionAggregateTotals;
  onStartHqUpgrade: () => void;
  onCompleteHqUpgrade: (timer: ActiveUpgradeTimer) => void;
  onEditHqUpgradeTimer: (timer: ActiveUpgradeTimer) => void;
  onOpenQuickEdit: () => void;
  onOpenCalculadora: () => void;
  onOpenRecrutamento: () => void;
}

export function HqOverviewPanel({
  hqLevel,
  hqMaxLevel,
  nextHqLevelData,
  nextHqExtraUnlockNames,
  hqActiveUpgrade,
  nowMs,
  maxArmoryForHq,
  currentArmoryLevel,
  sectionProgress,
  globalTotals,
  onStartHqUpgrade,
  onCompleteHqUpgrade,
  onEditHqUpgradeTimer,
  onOpenQuickEdit,
  onOpenCalculadora,
  onOpenRecrutamento,
}: HqOverviewPanelProps) {
  const [infoOpen, setInfoOpen] = useState(false);
  const [totalsOpen, setTotalsOpen] = useState(false);

  const hqActiveRemainingSec = hqActiveUpgrade
    ? Math.max(0, Math.ceil((hqActiveUpgrade.endsAt - nowMs) / 1000))
    : 0;
  const hqActivePct = hqActiveUpgrade
    ? getUpgradeProgressPercent(hqActiveUpgrade, nowMs)
    : 0;

  const nextHqCostKeys = nextHqLevelData
    ? getPresentResourceKeys(nextHqLevelData.build_cost)
    : [];

  const nextHqUnlockSummary: string[] = [];
  if (nextHqLevelData?.unlocks) {
    for (const u of nextHqLevelData.unlocks) {
      nextHqUnlockSummary.push(
        u.quantity > 1 ? `${u.name} ×${u.quantity}` : u.name,
      );
    }
  }
  for (const extraName of nextHqExtraUnlockNames) {
    nextHqUnlockSummary.push(extraName);
  }

  return (
    <section
      aria-label="Visão geral do Quartel-General"
      className="rounded-2xl border border-slate-200/90 bg-slate-50/70 overflow-hidden"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        {/* Coluna 1: Quartel-General atual + Barras de conclusão por categoria */}
        <div className="lg:col-span-5 p-4 sm:p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-800 shrink-0 shadow-2xs">
                <Shield className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-display text-2xl font-bold tracking-wide text-slate-900 leading-none">
                    Quartel-General{' '}
                    <span className="font-mono tabular-nums text-blue-700">
                      {hqLevel}
                    </span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => setInfoOpen(true)}
                    title={`Progresso no QG ${hqLevel} e limites globais`}
                    aria-label={`Ver progresso no QG ${hqLevel} e limites globais`}
                    className="h-8 w-8 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-blue-700 hover:border-blue-300 hover:bg-blue-50 inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  >
                    <Info className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTotalsOpen(true)}
                    title={`Total QG ${hqLevel}: recursos e tempo total`}
                    aria-label={`Ver total do QG ${hqLevel}: recursos e tempo total`}
                    className="h-8 px-2.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-blue-700 hover:border-blue-300 hover:bg-blue-50 inline-flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <Coins className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Total QG {hqLevel}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Progresso por categoria empilhado (visual claro, não clicável) */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-600">
              Progresso
            </div>
            <div className="flex flex-col gap-1.5">
              {sectionProgress.map((sec) => {
                const isLocked = sec.unlockedCount === 0;
                const barColor = isLocked
                  ? 'bg-slate-300'
                  : sec.pct >= 100
                    ? 'bg-emerald-600'
                    : 'bg-blue-600';

                return (
                  <div
                    key={sec.key}
                    title={
                      isLocked
                        ? `${sec.labelPt}: nenhum item desbloqueado no QG ${hqLevel}`
                        : `${sec.labelPt}: ${sec.completedLevels}/${sec.targetLevels} níveis (${sec.pct}%)`
                    }
                    className="w-full flex items-center gap-3 py-0.5"
                  >
                    <span
                      className={`text-xs w-[76px] truncate shrink-0 ${
                        isLocked
                          ? 'text-slate-400'
                          : 'font-medium text-slate-700'
                      }`}
                    >
                      {sec.labelPt}
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-200 ${barColor}`}
                        style={{ width: isLocked ? '0%' : `${sec.pct}%` }}
                      />
                    </div>
                    <span
                      className={`w-9 text-right font-mono tabular-nums text-xs shrink-0 ${
                        isLocked
                          ? 'text-slate-400'
                          : sec.pct >= 100
                            ? 'font-bold text-emerald-700'
                            : 'font-semibold text-slate-800'
                      }`}
                    >
                      {isLocked ? '—' : `${sec.pct}%`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Coluna 2: Próximo QG (custo, duração, timer ao vivo e ações Clash Ninja) */}
        <div className="lg:col-span-4 p-4 sm:p-5 flex flex-col justify-between gap-3.5 bg-white/70">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600">
                Próximo QG
              </span>
              {nextHqLevelData && (
                <span className="font-mono tabular-nums text-xs font-bold text-slate-900">
                  QG {nextHqLevelData.level}
                </span>
              )}
            </div>

            {nextHqLevelData ? (
              <>
                {hqActiveUpgrade ? (
                  <div className="rounded-xl bg-blue-50/80 border border-blue-200/90 p-3 space-y-2">
                    <div className="relative h-5 rounded-lg bg-slate-700 overflow-hidden shadow-2xs">
                      <div
                        className="h-full bg-blue-600 transition-all duration-300"
                        style={{ width: `${hqActivePct}%` }}
                      />
                      <span className="absolute inset-0 flex items-center justify-center font-mono tabular-nums text-[11px] font-bold text-white drop-shadow-2xs">
                        {hqActivePct}%
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 text-xs">
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums font-bold text-blue-700">
                        <ArrowUp
                          className="w-3.5 h-3.5 stroke-[2.75]"
                          aria-hidden="true"
                        />
                        <span>QG {hqActiveUpgrade.targetLevel}</span>
                      </span>
                      <span className="text-slate-600 font-medium">
                        conclui em:
                      </span>
                      <span className="font-mono tabular-nums font-bold text-slate-900">
                        {formatCountdownSeconds(hqActiveRemainingSec)}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-200 bg-white overflow-hidden divide-y divide-slate-200 text-xs">
                    <div className="grid grid-cols-12 items-center">
                      <div className="col-span-4 px-3 py-2 bg-slate-50 font-semibold text-slate-600 border-r border-slate-200">
                        Custo
                      </div>
                      <div className="col-span-8 px-3 py-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                        {nextHqCostKeys.length > 0 ? (
                          nextHqCostKeys.map((rk) => {
                            const meta = RESOURCE_META[rk];
                            const val = nextHqLevelData.build_cost[rk] ?? 0;
                            return (
                              <span
                                key={rk}
                                title={`${meta.labelPt}: ${formatNumber(val)}`}
                                className={`inline-flex items-center gap-1 font-mono tabular-nums font-bold ${meta.textClass}`}
                              >
                                <ResourceIcon
                                  resource={meta.iconKey}
                                  className="w-3.5 h-3.5 shrink-0"
                                />
                                <span>{formatCompactCost(val)}</span>
                              </span>
                            );
                          })
                        ) : (
                          <span className="font-mono text-slate-500">0</span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-12 items-center">
                      <div className="col-span-4 px-3 py-2 bg-slate-50 font-semibold text-slate-600 border-r border-slate-200">
                        Duração
                      </div>
                      <div
                        title={`${formatNumber(nextHqLevelData.build_time)} segundos`}
                        className="col-span-8 px-3 py-2 font-mono tabular-nums font-semibold text-slate-900"
                      >
                        {formatBuildTimeSeconds(nextHqLevelData.build_time)}
                      </div>
                    </div>
                  </div>
                )}

                {nextHqUnlockSummary.length > 0 && (
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    <strong className="font-semibold text-slate-800">
                      Libera:
                    </strong>{' '}
                    {nextHqUnlockSummary.join(' · ')}
                  </p>
                )}
              </>
            ) : (
              <div className="py-5 text-center space-y-1.5">
                <div className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-emerald-50 text-emerald-600">
                  <Check className="w-5 h-5 stroke-[2.5]" aria-hidden="true" />
                </div>
                <p className="text-sm font-semibold text-emerald-700">
                  Totalmente atualizado
                </p>
                <p className="text-xs text-slate-500">
                  Quartel-General no nível máximo (QG {hqMaxLevel}).
                </p>
              </div>
            )}
          </div>

          {nextHqLevelData &&
            (hqActiveUpgrade ? (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onEditHqUpgradeTimer(hqActiveUpgrade)}
                  className="min-h-[40px] px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-[0.98] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer shadow-2xs"
                >
                  <Wrench
                    className="w-3.5 h-3.5 stroke-[2.25] shrink-0"
                    aria-hidden="true"
                  />
                  <span>Ajustar tempo</span>
                </button>
                <button
                  type="button"
                  onClick={() => onCompleteHqUpgrade(hqActiveUpgrade)}
                  className="min-h-[40px] px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer shadow-2xs"
                >
                  <Check
                    className="w-4 h-4 stroke-[2.75] shrink-0"
                    aria-hidden="true"
                  />
                  <span>Concluir agora</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onStartHqUpgrade}
                className="w-full min-h-[40px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer shadow-2xs"
              >
                <ArrowUp
                  className="w-4 h-4 stroke-[2.5] shrink-0"
                  aria-hidden="true"
                />
                <span>Iniciar atualização para QG {nextHqLevelData.level}</span>
              </button>
            ))}
        </div>

        {/* Coluna 3: Atualização e Ferramentas */}
        <div className="lg:col-span-3 p-4 sm:p-5 flex flex-col gap-3">
          <div className="text-xs font-semibold text-slate-600">
            Atualização e Ferramentas
          </div>

          <div className="flex flex-col gap-2 flex-1">
            <button
              type="button"
              onClick={onOpenQuickEdit}
              className="w-full min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 hover:border-slate-400 active:scale-[0.99] transition-all cursor-pointer shadow-2xs"
            >
              <Pencil className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Editar</span>
            </button>

            <div className="border-t border-slate-200/90 my-1" />

            <button
              type="button"
              onClick={onOpenCalculadora}
              className="w-full min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 hover:border-slate-400 active:scale-[0.99] transition-all cursor-pointer shadow-2xs"
            >
              <Calculator
                className="w-3.5 h-3.5 text-amber-700 shrink-0"
                aria-hidden="true"
              />
              <span>Calculadora de Recursos</span>
            </button>

            <button
              type="button"
              onClick={onOpenRecrutamento}
              className="w-full min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 hover:border-slate-400 active:scale-[0.99] transition-all cursor-pointer shadow-2xs"
            >
              <Users
                className="w-3.5 h-3.5 text-sky-700 shrink-0"
                aria-hidden="true"
              />
              <span>Recrutamento</span>
            </button>
          </div>
        </div>
      </div>

      <HqSummaryModal
        open={infoOpen}
        hqLevel={hqLevel}
        maxArmoryForHq={maxArmoryForHq}
        currentArmoryLevel={currentArmoryLevel}
        globalTotals={globalTotals}
        onClose={() => setInfoOpen(false)}
      />

      <HqTotalsModal
        open={totalsOpen}
        hqLevel={hqLevel}
        globalTotals={globalTotals}
        onClose={() => setTotalsOpen(false)}
      />
    </section>
  );
}
