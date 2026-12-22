import { Crosshair, Hammer, Pencil } from 'lucide-react';
import type {
  ArsenalTargetInput,
  TargetTab,
  UpgradeTargetInput,
} from '../types/resources';
import {
  BASE_RESOURCES,
  formatarNumeroBR,
  parseEntradaNumerica,
  RESOURCE_LABELS,
} from '../utils/calculator';
import { RESOURCE_STYLES, ResourceIcon } from './ResourceIcons';
import { SegmentedTabs, type SegmentedTabOption } from './SegmentedTabs';

const SUMMARY_TAB_OPTIONS: readonly SegmentedTabOption<TargetTab>[] = [
  {
    value: 'construcao',
    label: 'Construção',
    id: 'summary-tab-construcao',
    ariaControls: 'summary-panel-alvo',
    icon: <Hammer className="w-4 h-4" />,
  },
  {
    value: 'arsenal',
    label: 'Arsenal',
    id: 'summary-tab-arsenal',
    ariaControls: 'summary-panel-alvo',
    icon: <Crosshair className="w-4 h-4" />,
  },
];

interface UpgradeTargetSummaryProps {
  abaAtiva: TargetTab;
  onAbaChange: (aba: TargetTab) => void;
  alvo: UpgradeTargetInput;
  arsenal: ArsenalTargetInput;
  onEditarAlvo: () => void;
}

export function UpgradeTargetSummary({
  abaAtiva,
  onAbaChange,
  alvo,
  arsenal,
  onEditarAlvo,
}: UpgradeTargetSummaryProps) {
  const isArsenal = abaAtiva === 'arsenal';
  const nomeConstrucao = alvo.construcao.trim();

  return (
    <section
      aria-labelledby="alvo-heading"
      className="bg-slate-50 border border-slate-200/90 rounded-2xl p-4 sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-amber-700 shrink-0">
            {isArsenal ? (
              <Crosshair className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Hammer className="w-5 h-5" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0">
            <h2
              id="alvo-heading"
              className="font-display text-xl sm:text-2xl font-bold tracking-wide text-slate-900 leading-tight"
            >
              Alvo da evolução
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Alterne o alvo ou toque em editar para alterar os custos
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onEditarAlvo}
          className="w-full sm:w-auto min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 active:scale-[0.98] text-sm font-medium flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
        >
          <Pencil className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Editar alvo</span>
        </button>
      </div>

      <div className="mt-4">
        <SegmentedTabs
          options={SUMMARY_TAB_OPTIONS}
          value={abaAtiva}
          onChange={onAbaChange}
          ariaLabel="Selecionar tipo de alvo da evolução"
          roleMode="tablist"
        />
      </div>

      <div
        id="summary-panel-alvo"
        role="tabpanel"
        aria-labelledby={
          isArsenal ? 'summary-tab-arsenal' : 'summary-tab-construcao'
        }
        className="mt-4 pt-3.5 border-t border-slate-200/90 space-y-2.5"
      >
        {isArsenal ? (
          <>
            <p className="text-sm sm:text-base font-semibold text-slate-900 break-words">
              {arsenal.nivelTropa
                ? `Tropa nível ${arsenal.nivelTropa}`
                : 'Nível da tropa não informado'}
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
              <span className="inline-flex items-center gap-1.5 text-slate-700">
                <ResourceIcon
                  resource="ouro"
                  className={`w-4 h-4 shrink-0 ${RESOURCE_STYLES.ouro.iconColor}`}
                />
                <span>Ouro:</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900">
                  {formatarNumeroBR(parseEntradaNumerica(arsenal.custoOuro))}
                </span>
              </span>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm sm:text-base font-semibold text-slate-900 break-words">
              {nomeConstrucao ? nomeConstrucao : 'Construção não informada'}
              {alvo.nivel && (
                <span className="font-normal text-slate-600">
                  {' '}
                  · Nível {alvo.nivel}
                </span>
              )}
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
              {BASE_RESOURCES.map((recurso) => (
                <span
                  key={recurso}
                  className="inline-flex items-center gap-1.5 text-slate-700"
                >
                  <ResourceIcon
                    resource={recurso}
                    className={`w-4 h-4 shrink-0 ${RESOURCE_STYLES[recurso].iconColor}`}
                  />
                  <span>{RESOURCE_LABELS[recurso]}:</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900">
                    {formatarNumeroBR(parseEntradaNumerica(alvo.custos[recurso]))}
                  </span>
                </span>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
