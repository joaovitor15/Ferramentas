import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Anchor,
  ArrowDown,
  CheckCircle2,
  Shield,
} from 'lucide-react';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { LeadersView } from './components/LeadersView';
import { ResourceSection } from './components/ResourceSection';
import { ResultPanel } from './components/ResultPanel';
import { UpgradeTargetModal } from './components/UpgradeTargetModal';
import { UpgradeTargetSummary } from './components/UpgradeTargetSummary';
import { TrackerView } from './components/tracker/TrackerView';
import { CocTrackerView } from './components/coc/CocTrackerView';
import { JornadaView } from './components/jornada/JornadaView';
import { InvestmentsView } from './components/investimentos/InvestmentsView';
import { ToastNotice } from './components/ToastNotice';
import { useAuth } from './hooks/useAuth';
import { useCloudSync } from './hooks/useCloudSync';
import { useLeadersSync } from './hooks/useLeadersSync';
import type { LeaderCopiesMap } from './types/leaders';
import type {
  AppScreen,
  CalculatorState,
  ComparisonMode,
  ConstructionResourceKey,
  ResourceKey,
  TargetTab,
} from './types/resources';
import { calcularRecursos } from './utils/calculator';
import {
  carregarLideresSalvos,
  salvarLideres,
} from './utils/leadersStorage';
import {
  carregarAbaSalva,
  carregarEstadoSalvo,
  carregarModoComparacaoSalvo,
  criarEstadoInicial,
  limparEstadoSalvo,
  salvarAba,
  salvarEstado,
  salvarModoComparacao,
} from './utils/storage';

function possuiAlgumValor(estado: CalculatorState): boolean {
  return Boolean(
    estado.base.madeira ||
      estado.base.pedra ||
      estado.base.ferro ||
      estado.base.ouro ||
      estado.barco.madeira ||
      estado.barco.pedra ||
      estado.barco.ferro ||
      estado.barco.ouro ||
      estado.alvo.construcao.trim() ||
      estado.alvo.nivel ||
      estado.alvo.custos.madeira ||
      estado.alvo.custos.pedra ||
      estado.alvo.custos.ferro ||
      estado.arsenal.nivelTropa ||
      estado.arsenal.custoOuro,
  );
}

function resolverTelaInicial(): AppScreen {
  if (typeof window === 'undefined') {
    return 'home';
  }
  const params = new URLSearchParams(window.location.search);
  const tela = params.get('tela') || window.location.hash.replace(/^#/, '');
  if (
    tela === 'tracker' ||
    tela === 'calculadora' ||
    tela === 'recrutamento' ||
    tela === 'coc' ||
    tela === 'jornada' ||
    tela === 'investimentos'
  ) {
    return tela;
  }
  return 'home';
}

export default function App() {
  const [telaAtiva, setTelaAtiva] = useState<AppScreen>(() =>
    resolverTelaInicial(),
  );
  const [estado, setEstado] = useState<CalculatorState>(() => carregarEstadoSalvo());
  const [copiasPorLider, setCopiasPorLider] = useState<LeaderCopiesMap>(() =>
    carregarLideresSalvos(),
  );
  const [abaAtiva, setAbaAtiva] = useState<TargetTab>(() => carregarAbaSalva());
  const [modoComparacao, setModoComparacao] = useState<ComparisonMode>(() =>
    carregarModoComparacaoSalvo(),
  );
  const [modalAlvoAberto, setModalAlvoAberto] = useState(false);
  const [estadoDesfazer, setEstadoDesfazer] = useState<CalculatorState | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  const { user } = useAuth();

  const handleHydrateFromCloud = useCallback((estadoNuvem: CalculatorState) => {
    setEstado(estadoNuvem);
  }, []);

  const handleHydrateLideresFromCloud = useCallback(
    (mapaNuvem: LeaderCopiesMap) => {
      salvarLideres(mapaNuvem);
      setCopiasPorLider(mapaNuvem);
    },
    [],
  );

  const handleLideresChange = useCallback((proximoMapa: LeaderCopiesMap) => {
    salvarLideres(proximoMapa);
    setCopiasPorLider(proximoMapa);
  }, []);

  useCloudSync(user, estado, handleHydrateFromCloud);
  useLeadersSync(user, copiasPorLider, handleHydrateLideresFromCloud);

  useEffect(() => {
    salvarEstado(estado);
  }, [estado]);

  useEffect(() => {
    salvarLideres(copiasPorLider);
  }, [copiasPorLider]);

  useEffect(() => {
    salvarAba(abaAtiva);
  }, [abaAtiva]);

  useEffect(() => {
    salvarModoComparacao(modoComparacao);
  }, [modoComparacao]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const resultado = useMemo(
    () => calcularRecursos(estado, abaAtiva, modoComparacao),
    [estado, abaAtiva, modoComparacao],
  );
  const temDadosPreenchidos = useMemo(() => possuiAlgumValor(estado), [estado]);

  const limparTemporizadorDesfazer = () => {
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    setEstadoDesfazer(null);
  };

  const handleBaseChange = (recurso: ResourceKey, valor: string) => {
    limparTemporizadorDesfazer();
    setEstado((anterior) => ({
      ...anterior,
      base: {
        ...anterior.base,
        [recurso]: valor,
      },
    }));
  };

  const handleBarcoChange = (recurso: ResourceKey, valor: string) => {
    limparTemporizadorDesfazer();
    setEstado((anterior) => ({
      ...anterior,
      barco: {
        ...anterior.barco,
        [recurso]: valor,
      },
    }));
  };

  const handleConstrucaoChange = (valor: string) => {
    limparTemporizadorDesfazer();
    setEstado((anterior) => ({
      ...anterior,
      alvo: {
        ...anterior.alvo,
        construcao: valor,
      },
    }));
  };

  const handleNivelChange = (valor: string) => {
    limparTemporizadorDesfazer();
    setEstado((anterior) => ({
      ...anterior,
      alvo: {
        ...anterior.alvo,
        nivel: valor,
      },
    }));
  };

  const handleCustoConstrucaoChange = (
    recurso: ConstructionResourceKey,
    valor: string,
  ) => {
    limparTemporizadorDesfazer();
    setEstado((anterior) => ({
      ...anterior,
      alvo: {
        ...anterior.alvo,
        custos: {
          ...anterior.alvo.custos,
          [recurso]: valor,
        },
      },
    }));
  };

  const handleNivelTropaChange = (valor: string) => {
    limparTemporizadorDesfazer();
    setEstado((anterior) => ({
      ...anterior,
      arsenal: {
        ...anterior.arsenal,
        nivelTropa: valor,
      },
    }));
  };

  const handleArsenalCustoOuroChange = (valor: string) => {
    limparTemporizadorDesfazer();
    setEstado((anterior) => ({
      ...anterior,
      arsenal: {
        ...anterior.arsenal,
        custoOuro: valor,
      },
    }));
  };

  const handleLimparTudo = () => {
    if (!temDadosPreenchidos) {
      return;
    }

    const copiaAnterior = estado;
    limparEstadoSalvo();
    setEstado(criarEstadoInicial());
    setEstadoDesfazer(copiaAnterior);

    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
    }
    undoTimerRef.current = window.setTimeout(() => {
      setEstadoDesfazer(null);
      undoTimerRef.current = null;
    }, 6000);
  };

  const handleDesfazerLimpeza = () => {
    if (!estadoDesfazer) {
      return;
    }
    setEstado(estadoDesfazer);
    limparTemporizadorDesfazer();
  };

  const handleIrParaResultado = () => {
    const el = document.getElementById('resultado');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const resumoFaltantesCurto = resultado.faltantes
    .map((item) => item.rotulo)
    .join(', ');

  const handleVoltarInicio = () => {
    setModalAlvoAberto(false);
    setTelaAtiva('home');
  };

  const handleVoltarTracker = () => {
    setModalAlvoAberto(false);
    setTelaAtiva('tracker');
  };

  return (
    <div className="min-h-dvh flex flex-col bg-white text-slate-900">
      {telaAtiva === 'home' && <HomeView onAbrirTela={setTelaAtiva} />}

      {telaAtiva === 'calculadora' && (
        <div className="flex-1 flex flex-col">
          <Header
            temDadosPreenchidos={temDadosPreenchidos}
            onLimparTudo={handleLimparTudo}
            onVoltar={handleVoltarTracker}
          />

          <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-24 sm:pt-6 lg:py-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:items-start">
              <div className="lg:col-span-7 space-y-4 sm:space-y-5">
                <UpgradeTargetSummary
                  abaAtiva={abaAtiva}
                  onAbaChange={setAbaAtiva}
                  alvo={estado.alvo}
                  arsenal={estado.arsenal}
                  onEditarAlvo={() => setModalAlvoAberto(true)}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                  <ResourceSection
                    idPrefix="base"
                    titulo="Base"
                    subtitulo="Recursos armazenados na sua ilha"
                    icone={<Shield className="w-5 h-5" aria-hidden="true" />}
                    valores={estado.base}
                    onChange={handleBaseChange}
                  />

                  <ResourceSection
                    idPrefix="barco"
                    titulo="Barco dos nativos"
                    subtitulo="Recursos acumulados prontos para coletar"
                    icone={<Anchor className="w-5 h-5" aria-hidden="true" />}
                    valores={estado.barco}
                    onChange={handleBarcoChange}
                  />
                </div>
              </div>

              <div className="lg:col-span-5 lg:sticky lg:top-24">
                <ResultPanel
                  resultado={resultado}
                  modoComparacao={modoComparacao}
                  onModoComparacaoChange={setModoComparacao}
                />
              </div>
            </div>
          </main>

          <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-2">
            <button
              type="button"
              onClick={handleIrParaResultado}
              className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border flex items-center justify-between gap-3 text-left transition-colors active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/50 ${
                resultado.suficiente
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                {resultado.suficiente ? (
                  <CheckCircle2
                    className="w-5 h-5 text-emerald-700 shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertTriangle
                    className="w-5 h-5 text-rose-700 shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span className="text-sm font-semibold truncate">
                  {resultado.suficiente
                    ? 'Recursos suficientes'
                    : `Falta: ${resumoFaltantesCurto}`}
                </span>
              </span>

              <span className="text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0">
                <span>Ver resultado</span>
                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </button>
          </div>

          {estadoDesfazer && (
            <ToastNotice
              message="Todos os campos foram limpos."
              onUndo={handleDesfazerLimpeza}
              className="bottom-20 lg:bottom-5"
            />
          )}

          <UpgradeTargetModal
            open={modalAlvoAberto}
            onClose={() => setModalAlvoAberto(false)}
            abaAtiva={abaAtiva}
            onAbaChange={setAbaAtiva}
            alvo={estado.alvo}
            arsenal={estado.arsenal}
            onConstrucaoChange={handleConstrucaoChange}
            onNivelChange={handleNivelChange}
            onCustoConstrucaoChange={handleCustoConstrucaoChange}
            onNivelTropaChange={handleNivelTropaChange}
            onArsenalCustoOuroChange={handleArsenalCustoOuroChange}
          />
        </div>
      )}

      {telaAtiva === 'recrutamento' && (
        <LeadersView
          copiasPorLider={copiasPorLider}
          onChange={handleLideresChange}
          onVoltar={handleVoltarTracker}
        />
      )}

      {telaAtiva === 'tracker' && (
        <TrackerView
          user={user}
          onVoltar={handleVoltarInicio}
          onAbrirCalculadora={() => setTelaAtiva('calculadora')}
          onAbrirRecrutamento={() => setTelaAtiva('recrutamento')}
        />
      )}

      {telaAtiva === 'coc' && (
        <CocTrackerView user={user} onVoltar={handleVoltarInicio} />
      )}

      {telaAtiva === 'jornada' && (
        <JornadaView user={user} onVoltar={handleVoltarInicio} />
      )}

      {telaAtiva === 'investimentos' && (
        <InvestmentsView user={user} onVoltar={handleVoltarInicio} />
      )}
    </div>
  );
}
