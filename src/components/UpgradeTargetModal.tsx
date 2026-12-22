import { useEffect, type ChangeEvent, type KeyboardEvent } from 'react';
import { Crosshair, Hammer, X } from 'lucide-react';
import type {
  ArsenalTargetInput,
  ConstructionResourceKey,
  TargetTab,
  UpgradeTargetInput,
} from '../types/resources';
import {
  BASE_RESOURCES,
  RESOURCE_LABELS,
  sanitizarEntradaNumerica,
} from '../utils/calculator';
import { NumericResourceField } from './NumericResourceField';
import { SegmentedTabs, type SegmentedTabOption } from './SegmentedTabs';

const MODAL_TAB_OPTIONS: readonly SegmentedTabOption<TargetTab>[] = [
  {
    value: 'construcao',
    label: 'Construção',
    id: 'tab-construcao',
    ariaControls: 'panel-construcao',
    icon: <Hammer className="w-4 h-4" />,
  },
  {
    value: 'arsenal',
    label: 'Arsenal',
    id: 'tab-arsenal',
    ariaControls: 'panel-arsenal',
    icon: <Crosshair className="w-4 h-4" />,
  },
];

interface UpgradeTargetModalProps {
  open: boolean;
  onClose: () => void;
  abaAtiva: TargetTab;
  onAbaChange: (aba: TargetTab) => void;
  alvo: UpgradeTargetInput;
  arsenal: ArsenalTargetInput;
  onConstrucaoChange: (valor: string) => void;
  onNivelChange: (valor: string) => void;
  onCustoConstrucaoChange: (recurso: ConstructionResourceKey, valor: string) => void;
  onNivelTropaChange: (valor: string) => void;
  onArsenalCustoOuroChange: (valor: string) => void;
}

const BLOCKED_LEVEL_KEYS = new Set(['-', '+', 'e', 'E', ',', '.']);

export function UpgradeTargetModal({
  open,
  onClose,
  abaAtiva,
  onAbaChange,
  alvo,
  arsenal,
  onConstrucaoChange,
  onNivelChange,
  onCustoConstrucaoChange,
  onNivelTropaChange,
  onArsenalCustoOuroChange,
}: UpgradeTargetModalProps) {
  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const handleNivelKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (BLOCKED_LEVEL_KEYS.has(event.key)) {
      event.preventDefault();
    }
  };

  const handleNivelConstrucaoChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.value.includes('-')) {
      return;
    }
    onNivelChange(sanitizarEntradaNumerica(event.target.value, 4));
  };

  const handleNivelTropaInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.value.includes('-')) {
      return;
    }
    onNivelTropaChange(sanitizarEntradaNumerica(event.target.value, 4));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/40 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="alvo-modal-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full sm:max-w-xl bg-white border border-slate-200 rounded-t-3xl sm:rounded-2xl shadow-xl max-h-[90dvh] flex flex-col overflow-hidden"
      >
        <div className="px-5 pt-4 pb-3 sm:px-6 sm:pt-5 sm:pb-4 border-b border-slate-200 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2
              id="alvo-modal-title"
              className="font-display text-2xl font-bold tracking-wide text-slate-900 leading-tight"
            >
              Editar alvo da evolução
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Alterações são aplicadas e salvas automaticamente.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de edição"
            className="min-w-[44px] min-h-[44px] -mr-2 -mt-1 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-4 sm:px-6 sm:py-5 overflow-y-auto overflow-x-hidden flex-1">
          <div className="mb-5">
            <SegmentedTabs
              options={MODAL_TAB_OPTIONS}
              value={abaAtiva}
              onChange={onAbaChange}
              ariaLabel="Tipo de alvo da evolução"
              roleMode="tablist"
            />
          </div>

          {abaAtiva === 'construcao' ? (
            <div
              id="panel-construcao"
              role="tabpanel"
              aria-labelledby="tab-construcao"
            >
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 sm:gap-4">
                <div className="sm:col-span-8 space-y-1.5">
                  <label
                    htmlFor="alvo-construcao"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Construção
                  </label>
                  <div className="flex items-center h-12 rounded-xl bg-white border border-slate-300 transition-colors focus-within:border-amber-600 focus-within:ring-2 focus-within:ring-amber-500/20">
                    <input
                      id="alvo-construcao"
                      type="text"
                      value={alvo.construcao}
                      maxLength={80}
                      onChange={(event) => onConstrucaoChange(event.target.value)}
                      placeholder="Ex: Quartel-General"
                      className="w-full min-w-0 h-full bg-transparent px-3.5 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none"
                    />
                    {alvo.construcao !== '' && (
                      <button
                        type="button"
                        onClick={() => onConstrucaoChange('')}
                        aria-label="Limpar nome da construção"
                        className="min-w-[44px] h-full flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="sm:col-span-4 space-y-1.5">
                  <label
                    htmlFor="alvo-nivel"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Nível
                  </label>
                  <div className="flex items-center h-12 rounded-xl bg-white border border-slate-300 transition-colors focus-within:border-amber-600 focus-within:ring-2 focus-within:ring-amber-500/20">
                    <input
                      id="alvo-nivel"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      value={alvo.nivel}
                      onKeyDown={handleNivelKeyDown}
                      onChange={handleNivelConstrucaoChange}
                      placeholder="0"
                      aria-label="Nível da construção"
                      className="w-full min-w-0 h-full bg-transparent px-3.5 text-base font-mono tabular-nums font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
                    />
                    {alvo.nivel !== '' && (
                      <button
                        type="button"
                        onClick={() => onNivelChange('')}
                        aria-label="Limpar nível"
                        className="min-w-[44px] h-full flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-5 border-t border-slate-200">
                <p className="text-sm font-medium text-slate-700 mb-3.5">
                  Custo necessário
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
                  {BASE_RESOURCES.map((recurso) => (
                    <NumericResourceField
                      key={recurso}
                      id={`alvo-custo-${recurso}`}
                      label={RESOURCE_LABELS[recurso]}
                      resource={recurso}
                      value={alvo.custos[recurso]}
                      onChange={(novoValor) =>
                        onCustoConstrucaoChange(recurso, novoValor)
                      }
                    />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div
              id="panel-arsenal"
              role="tabpanel"
              aria-labelledby="tab-arsenal"
              className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 sm:gap-4"
            >
              <div className="sm:col-span-5 space-y-1.5">
                <label
                  htmlFor="tropa-nivel"
                  className="block text-sm font-medium text-slate-700"
                >
                  Nível da tropa
                </label>
                <div className="flex items-center h-12 rounded-xl bg-white border border-slate-300 transition-colors focus-within:border-yellow-600 focus-within:ring-2 focus-within:ring-yellow-500/20">
                  <input
                    id="tropa-nivel"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={arsenal.nivelTropa}
                    onKeyDown={handleNivelKeyDown}
                    onChange={handleNivelTropaInputChange}
                    placeholder="0"
                    aria-label="Nível da tropa"
                    className="w-full min-w-0 h-full bg-transparent px-3.5 text-base font-mono tabular-nums font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                  {arsenal.nivelTropa !== '' && (
                    <button
                      type="button"
                      onClick={() => onNivelTropaChange('')}
                      aria-label="Limpar nível da tropa"
                      className="min-w-[44px] h-full flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="sm:col-span-7">
                <NumericResourceField
                  id="arsenal-custo-ouro"
                  label="Custo de Ouro"
                  resource="ouro"
                  value={arsenal.custoOuro}
                  onChange={onArsenalCustoOuroChange}
                />
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 sm:px-6 sm:py-4 border-t border-slate-200 bg-slate-50/70 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 active:scale-[0.98] text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
