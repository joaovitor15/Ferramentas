import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bomb,
  Clock,
  Crosshair,
  Crown,
  Download,
  Flame,
  Hammer,
  Info,
  LayoutGrid,
  RotateCcw,
  Search,
  Shield,
  Swords,
  Undo2,
  Upload,
  Warehouse,
  X,
} from 'lucide-react';
import { ResourceIcon } from '../ResourceIcons';
import { SegmentedTabs, type SegmentedTabOption } from '../SegmentedTabs';
import type {
  ArmoryCapMode,
  ItemGroupPlan,
  SeparatedResourceTotals,
  TrackerCatalogItem,
  TrackerProgressMap,
  TrackerSectionKey,
} from '../../types/tracker';
import {
  ARMORY_ITEM_ID,
  HQ_ITEM_ID,
  RESOURCE_META,
  TRACKER_SECTIONS,
  buildTrackerCatalog,
  computeItemGroupPlan,
  computeSectionTotals,
  formatBuildTimeSeconds,
  formatCompactCost,
  formatNumber,
  getCurrentArmoryLevel,
  getMaxArmoryForHq,
  getPresentResourceKeys,
  getSectionMeta,
  loadStaticData,
} from '../../utils/trackerData';
import {
  type SavedTrackerState,
  clearSavedTrackerState,
  downloadProgressJson,
  loadSavedTrackerState,
  saveTrackerState,
} from '../../utils/trackerStorage';
import { ClashNinjaTable } from './ClashNinjaTable';
import { TrackerImportModal } from './TrackerImportModal';
import { TrackerLimitationsPanel } from './TrackerLimitationsPanel';

interface TrackerViewProps {
  onVoltar: () => void;
}

const SECTION_ICONS: Record<TrackerSectionKey, React.ReactNode> = {
  defense: <Crosshair className="w-4 h-4" />,
  army: <Swords className="w-4 h-4" />,
  resource: <Warehouse className="w-4 h-4" />,
  support: <Hammer className="w-4 h-4" />,
  troops: <Shield className="w-4 h-4" />,
  gunboat_abilities: <Flame className="w-4 h-4" />,
  mines: <Bomb className="w-4 h-4" />,
  heroes: <Crown className="w-4 h-4" />,
  all: <LayoutGrid className="w-4 h-4" />,
};

function SidebarResourceRows({
  costs,
  exact,
}: {
  costs: SeparatedResourceTotals;
  exact: boolean;
}) {
  const keys = getPresentResourceKeys(costs);
  if (keys.length === 0) {
    return (
      <p className="text-xs text-emerald-700 font-medium">
        Nenhum recurso restante.
      </p>
    );
  }

  return (
    <div className="space-y-1.5">
      {keys.map((rk) => {
        const meta = RESOURCE_META[rk];
        const amount = costs[rk] ?? 0;
        return (
          <div
            key={rk}
            title={`${meta.labelPt}: ${formatNumber(amount)}`}
            className="flex items-center justify-between gap-2 text-xs"
          >
            <span className={`inline-flex items-center gap-1.5 ${meta.textClass}`}>
              <ResourceIcon
                resource={meta.iconKey}
                className="w-3.5 h-3.5 shrink-0"
              />
              <span className="text-slate-600 font-medium">{meta.rawKey}</span>
            </span>
            <span
              className={`font-mono tabular-nums font-bold ${meta.textClass}`}
            >
              {exact ? formatNumber(amount) : formatCompactCost(amount)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function TrackerView({ onVoltar }: TrackerViewProps) {
  const [catalog, setCatalog] = useState<TrackerCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [hqLevel, setHqLevel] = useState<number>(1);
  const [armoryCapMode, setArmoryCapMode] =
    useState<ArmoryCapMode>('hq_max_armory');
  const [progressMap, setProgressMap] = useState<TrackerProgressMap>({});
  const [hydrated, setHydrated] = useState(false);

  const [activeSection, setActiveSection] =
    useState<TrackerSectionKey>('defense');
  const [searchQuery, setSearchQuery] = useState('');
  const [hideMaxed, setHideMaxed] = useState(false);
  const [showLocked, setShowLocked] = useState(false);
  const [exactNumbers, setExactNumbers] = useState(false);

  const [importModalOpen, setImportModalOpen] = useState(false);
  const [limitationsOpen, setLimitationsOpen] = useState(false);

  const [noticeText, setNoticeText] = useState<string | null>(null);
  const [undoSnapshot, setUndoSnapshot] = useState<SavedTrackerState | null>(
    null,
  );
  const noticeTimerRef = useRef<number | null>(null);

  const showNotice = useCallback(
    (message: string, withUndo?: SavedTrackerState) => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      setNoticeText(message);
      setUndoSnapshot(withUndo ?? null);
      noticeTimerRef.current = window.setTimeout(() => {
        setNoticeText(null);
        setUndoSnapshot(null);
        noticeTimerRef.current = null;
      }, 6000);
    },
    [],
  );

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const rawData = await loadStaticData();
      const builtCatalog = buildTrackerCatalog(rawData);
      setCatalog(builtCatalog);
      const saved = loadSavedTrackerState(builtCatalog);
      setHqLevel(saved.hqLevel);
      setArmoryCapMode(saved.armoryCapMode);
      setProgressMap(saved.progress);
      setHydrated(true);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Erro ao carregar os dados de static_data.json.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCatalog();
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, [fetchCatalog]);

  useEffect(() => {
    if (!hydrated) return;
    saveTrackerState({ hqLevel, armoryCapMode, progress: progressMap });
  }, [hqLevel, armoryCapMode, progressMap, hydrated]);

  const hqMaxLevel = useMemo(
    () => catalog.find((item) => item.id === HQ_ITEM_ID)?.maxLevel ?? 29,
    [catalog],
  );

  const maxArmoryForHq = useMemo(
    () => getMaxArmoryForHq(catalog, hqLevel),
    [catalog, hqLevel],
  );

  const currentArmoryLevel = useMemo(
    () => getCurrentArmoryLevel(progressMap, maxArmoryForHq),
    [progressMap, maxArmoryForHq],
  );

  // Calcula todos os 59 grupos com a regra combinada: QG (teto global) + Armory atual (bloqueios em vermelho)
  const allGroups = useMemo<ItemGroupPlan[]>(
    () =>
      catalog.map((item) =>
        computeItemGroupPlan(
          item,
          progressMap,
          hqLevel,
          maxArmoryForHq,
          currentArmoryLevel,
        ),
      ),
    [catalog, progressMap, hqLevel, maxArmoryForHq, currentArmoryLevel],
  );

  const handleGlobalHqChange = useCallback(
    (nextHq: number) => {
      const clamped = Math.max(1, Math.min(hqMaxLevel, nextHq));
      setHqLevel(clamped);
    },
    [hqMaxLevel],
  );

  const handleGlobalArmoryChange = useCallback(
    (nextArmory: number) => {
      const clamped = Math.max(0, Math.min(maxArmoryForHq, nextArmory));
      const key = String(ARMORY_ITEM_ID);
      setProgressMap((prev) => {
        const existing = prev[key] ?? {
          instanceLevels: [],
          customTargetLevel: null,
        };
        return {
          ...prev,
          [key]: {
            instanceLevels: [clamped],
            customTargetLevel: existing.customTargetLevel,
          },
        };
      });
    },
    [maxArmoryForHq],
  );

  const handleSetInstanceLevel = useCallback(
    (itemId: number, instanceIndex: number, nextLevel: number) => {
      if (itemId === HQ_ITEM_ID) {
        handleGlobalHqChange(nextLevel);
        return;
      }

      const group = allGroups.find((g) => g.item.id === itemId);
      if (!group || !group.unlocked) return;

      const minLv =
        group.instances[instanceIndex]?.minSelectableLevel ??
        group.item.initialLevel;
      const clamped = Math.max(
        minLv,
        Math.min(group.upgradableMaxLevel, nextLevel),
      );
      const key = String(itemId);

      setProgressMap((prev) => {
        const existing = prev[key] ?? {
          instanceLevels: [],
          customTargetLevel: null,
        };
        const nextInstances = [...existing.instanceLevels];
        while (nextInstances.length < group.instanceCount) {
          nextInstances.push(group.item.initialLevel);
        }
        nextInstances[instanceIndex] = clamped;

        return {
          ...prev,
          [key]: {
            instanceLevels: nextInstances,
            customTargetLevel: existing.customTargetLevel,
          },
        };
      });
    },
    [allGroups, handleGlobalHqChange],
  );

  const handleSetAllInstancesToMax = useCallback(
    (itemId: number, maxLevel: number, count: number) => {
      const key = String(itemId);
      setProgressMap((prev) => {
        const existing = prev[key] ?? {
          instanceLevels: [],
          customTargetLevel: null,
        };
        const nextInstances = [...existing.instanceLevels];
        for (let i = 0; i < count; i++) {
          nextInstances[i] = maxLevel;
        }
        return {
          ...prev,
          [key]: {
            instanceLevels: nextInstances,
            customTargetLevel: existing.customTargetLevel,
          },
        };
      });
    },
    [],
  );

  const handleSetCustomTarget = useCallback(
    (itemId: number, targetLevel: number | null) => {
      const key = String(itemId);
      setProgressMap((prev) => {
        const existing = prev[key] ?? {
          instanceLevels: [],
          customTargetLevel: null,
        };
        return {
          ...prev,
          [key]: {
            instanceLevels: existing.instanceLevels,
            customTargetLevel: targetLevel,
          },
        };
      });
    },
    [],
  );

  const handleResetAll = useCallback(() => {
    const backup: SavedTrackerState = {
      hqLevel,
      armoryCapMode,
      progress: progressMap,
    };
    clearSavedTrackerState();
    setHqLevel(1);
    setArmoryCapMode('hq_max_armory');
    setProgressMap({});
    showNotice('Progresso zerado (QG redefinido para 1).', backup);
  }, [hqLevel, armoryCapMode, progressMap, showNotice]);

  const handleUndoReset = useCallback(() => {
    if (!undoSnapshot) return;
    setHqLevel(undoSnapshot.hqLevel);
    setArmoryCapMode(undoSnapshot.armoryCapMode);
    setProgressMap(undoSnapshot.progress);
    setUndoSnapshot(null);
    setNoticeText(null);
  }, [undoSnapshot]);

  const handleExport = useCallback(() => {
    downloadProgressJson({ hqLevel, armoryCapMode, progress: progressMap });
    showNotice(`Progresso do QG ${hqLevel} exportado em JSON.`);
  }, [hqLevel, armoryCapMode, progressMap, showNotice]);

  const handleImportApply = useCallback(
    (
      payload: {
        hqLevel: number;
        armoryCapMode: ArmoryCapMode;
        progress: TrackerProgressMap;
      },
      summaryText: string,
    ) => {
      setHqLevel(payload.hqLevel);
      setArmoryCapMode(payload.armoryCapMode);
      setProgressMap(payload.progress);
      showNotice(summaryText);
    },
    [showNotice],
  );

  const sectionGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allGroups.filter((group) => {
      if (activeSection !== 'all' && group.item.section !== activeSection) {
        return false;
      }
      if (!showLocked && !group.unlocked) {
        return false;
      }
      if (hideMaxed && group.isFullyMaxedForCap) {
        return false;
      }
      if (!q) return true;
      return (
        group.item.name.toLowerCase().includes(q) ||
        String(group.item.id).includes(q) ||
        group.item.type.toLowerCase().includes(q) ||
        group.item.category.toLowerCase().includes(q)
      );
    });
  }, [allGroups, activeSection, showLocked, hideMaxed, searchQuery]);

  const activeSectionTotals = useMemo(
    () => computeSectionTotals(sectionGroups),
    [sectionGroups],
  );

  const globalTotals = useMemo(
    () => computeSectionTotals(allGroups),
    [allGroups],
  );

  const sectionBadgeCounts = useMemo(() => {
    const map: Record<TrackerSectionKey, number> = {
      defense: 0,
      army: 0,
      resource: 0,
      support: 0,
      troops: 0,
      gunboat_abilities: 0,
      mines: 0,
      heroes: 0,
      all: 0,
    };
    for (const group of allGroups) {
      if (!group.unlocked) continue;
      map[group.item.section] += 1;
      map.all += 1;
    }
    return map;
  }, [allGroups]);

  const sectionTabOptions = useMemo<
    readonly SegmentedTabOption<TrackerSectionKey>[]
  >(
    () =>
      TRACKER_SECTIONS.map((sec) => ({
        value: sec.key,
        label: `${sec.labelPt} (${sectionBadgeCounts[sec.key]})`,
        icon: SECTION_ICONS[sec.key],
      })),
    [sectionBadgeCounts],
  );

  const sectionMeta = getSectionMeta(activeSection);

  const completionPct =
    globalTotals.totalTargetLevels > 0
      ? Math.round(
          (globalTotals.totalCompletedLevels / globalTotals.totalTargetLevels) *
            100,
        )
      : 0;

  return (
    <div className="flex-1 flex flex-col bg-white text-slate-900">
      {/* Header padrão do aplicativo */}
      <header className="sm:sticky sm:top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 sm:py-0 sm:min-h-16 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onVoltar}
              className="min-h-[40px] px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-sm font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-400 active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/50 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Voltar</span>
            </button>

            <h1 className="font-display text-[1.375rem] sm:text-[1.65rem] font-bold tracking-wide text-slate-900 leading-snug sm:leading-tight truncate">
              Tracker de Progresso · QG {hqLevel}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLimitationsOpen(true)}
              className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-400 transition-colors cursor-pointer"
            >
              <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Dados e Limitações</span>
            </button>

            <button
              type="button"
              onClick={handleExport}
              disabled={loading || !!loadError}
              className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-400 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Exportar</span>
            </button>

            <button
              type="button"
              onClick={() => setImportModalOpen(true)}
              disabled={loading || !!loadError}
              className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-400 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Importar</span>
            </button>

            <button
              type="button"
              onClick={handleResetAll}
              disabled={loading || !!loadError}
              className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-400 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Zerar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-5 sm:space-y-6">
        {loading && (
          <div className="space-y-4" aria-busy="true">
            <div className="h-28 rounded-2xl bg-slate-100 animate-pulse" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-9 h-96 rounded-2xl bg-slate-100 animate-pulse" />
              <div className="lg:col-span-3 h-72 rounded-2xl bg-slate-100 animate-pulse" />
            </div>
          </div>
        )}

        {!loading && loadError && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 space-y-3">
            <div className="flex items-center gap-2 text-rose-800 font-semibold">
              <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Erro ao carregar static_data.json</span>
            </div>
            <p className="text-sm text-rose-700">{loadError}</p>
            <button
              type="button"
              onClick={() => void fetchCatalog()}
              className="min-h-[40px] px-4 py-2 rounded-xl text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {!loading && !loadError && (
          <>
            {/* Painel de controle no padrão do app (QG + Armory + busca + SegmentedTabs) */}
            <section className="bg-slate-50 border border-slate-200/90 rounded-2xl p-3.5 sm:p-4 space-y-3.5">
              <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
                {/* Seletores globais de QG e Arsenal */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="global-hq-select"
                      className="text-sm font-semibold text-slate-900 whitespace-nowrap"
                    >
                      QG atual:
                    </label>
                    <select
                      id="global-hq-select"
                      value={hqLevel}
                      onChange={(e) =>
                        handleGlobalHqChange(Number(e.target.value))
                      }
                      className="min-h-[40px] px-3 rounded-xl bg-white border border-slate-300 font-mono tabular-nums text-sm font-bold text-slate-900 hover:border-slate-400 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 cursor-pointer transition-colors"
                    >
                      {Array.from(
                        { length: hqMaxLevel },
                        (_, idx) => idx + 1,
                      ).map((lv) => (
                        <option key={lv} value={lv}>
                          QG {lv}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label
                      htmlFor="global-armory-select"
                      className="text-sm font-semibold text-slate-900 whitespace-nowrap"
                    >
                      Seu Arsenal (Armory):
                    </label>
                    {maxArmoryForHq > 0 ? (
                      <>
                        <select
                          id="global-armory-select"
                          value={currentArmoryLevel}
                          onChange={(e) =>
                            handleGlobalArmoryChange(Number(e.target.value))
                          }
                          className="min-h-[40px] px-3 rounded-xl bg-white border border-slate-300 font-mono tabular-nums text-sm font-bold text-slate-900 hover:border-slate-400 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 cursor-pointer transition-colors"
                        >
                          {Array.from(
                            { length: maxArmoryForHq + 1 },
                            (_, idx) => idx,
                          ).map((lv) => (
                            <option key={lv} value={lv}>
                              Armory Nv {lv}
                            </option>
                          ))}
                        </select>
                        <span className="text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap">
                          (máx. QG {hqLevel}: Nv {maxArmoryForHq})
                        </span>
                      </>
                    ) : (
                      <span className="text-xs font-medium text-slate-500 bg-white border border-slate-200 rounded-xl px-3 py-2">
                        Desbloqueia no QG 4
                      </span>
                    )}
                  </div>
                </div>

                {/* Busca + filtros */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 sm:w-60 sm:flex-none">
                    <Search
                      className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      aria-label="Pesquisar item"
                      placeholder="Pesquisar item ou _id..."
                      className="w-full min-h-[40px] pl-10 pr-9 py-1.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 hover:border-slate-400 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-colors"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Limpar pesquisa"
                        className="min-h-[36px] min-w-[36px] absolute right-1 top-1/2 -translate-y-1/2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 inline-flex items-center justify-center transition-colors"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setHideMaxed((prev) => !prev)}
                    aria-pressed={hideMaxed}
                    className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium border whitespace-nowrap transition-colors cursor-pointer ${
                      hideMaxed
                        ? 'bg-blue-50 border-blue-200 text-blue-700 font-semibold'
                        : 'bg-white border-slate-300 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    Ocultar maximizados
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowLocked((prev) => !prev)}
                    aria-pressed={showLocked}
                    className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium border whitespace-nowrap transition-colors cursor-pointer ${
                      showLocked
                        ? 'bg-blue-50 border-blue-200 text-blue-700 font-semibold'
                        : 'bg-white border-slate-300 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    Mostrar bloqueados
                  </button>

                  <button
                    type="button"
                    onClick={() => setExactNumbers((prev) => !prev)}
                    aria-pressed={exactNumbers}
                    className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium border whitespace-nowrap transition-colors cursor-pointer ${
                      exactNumbers
                        ? 'bg-blue-50 border-blue-200 text-blue-700 font-semibold'
                        : 'bg-white border-slate-300 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    {exactNumbers ? 'Números exatos' : 'Números compactos'}
                  </button>
                </div>
              </div>

              {/* Tabs padrão do aplicativo (SegmentedTabs) */}
              <div className="pt-2.5 border-t border-slate-200/80 flex justify-center">
                <SegmentedTabs
                  options={sectionTabOptions}
                  value={activeSection}
                  onChange={setActiveSection}
                  ariaLabel="Categorias do tracker"
                  roleMode="tablist"
                />
              </div>

              {/* Aviso contextual quando há upgrades em vermelho aguardando melhoria do Arsenal */}
              {activeSectionTotals.armoryBlockedCount > 0 && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-800 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    <strong className="font-semibold">
                      {activeSectionTotals.armoryBlockedCount}{' '}
                      {activeSectionTotals.armoryBlockedCount === 1
                        ? 'melhoria em vermelho'
                        : 'melhorias em vermelho'}
                    </strong>{' '}
                    estão dentro do teto do QG {hqLevel} (Armory máx.{' '}
                    {maxArmoryForHq}), mas exigem subir o seu{' '}
                    <span className="font-semibold">Arsenal (Armory)</span>{' '}
                    acima do nível atual ({currentArmoryLevel}).
                  </span>
                </div>
              )}

              {/* Transparência quando a categoria não possui desbloqueio por QG no static_data.json */}
              {(activeSection === 'troops' ||
                activeSection === 'gunboat_abilities') && (
                <div className="rounded-xl bg-white border border-slate-200 px-3.5 py-2 text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">
                    Nota dos dados:
                  </span>{' '}
                  <span className="font-mono">static_data.json</span> não
                  informa <span className="font-mono">required_hq</span> nem{' '}
                  <span className="font-mono">unlocks</span> de QG para{' '}
                  {activeSection === 'troops'
                    ? 'Tropas'
                    : 'Habilidades da Canhoneira'}{' '}
                  (apenas <span className="font-mono">required_armory</span>). O
                  tracker aplica o teto de{' '}
                  <span className="font-mono">required_armory</span> pelo Armory
                  máximo do QG {hqLevel} (Nv {maxArmoryForHq}) sem inventar o QG
                  de desbloqueio.
                </div>
              )}
            </section>

            {/* Layout principal: Tabela Clash Ninja (9 col) + Painel de Resumo (3 col) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-9 min-w-0">
                <ClashNinjaTable
                  sectionHeaderLabel={sectionMeta.columnHeader}
                  groups={sectionGroups}
                  hqLevel={hqLevel}
                  maxArmoryForHq={maxArmoryForHq}
                  currentArmoryLevel={currentArmoryLevel}
                  exactNumbers={exactNumbers}
                  onSetInstanceLevel={handleSetInstanceLevel}
                  onSetCustomTarget={handleSetCustomTarget}
                  onSetAllInstancesToMax={handleSetAllInstancesToMax}
                />
              </div>

              {/* Painel lateral direito no estilo claro do app */}
              <aside className="lg:col-span-3 lg:sticky lg:top-20 space-y-4">
                {/* Bloco de Tempo Restante (em segundos, soma sequencial) */}
                <div className="rounded-2xl border border-slate-200/90 bg-slate-50 overflow-hidden">
                  <div className="bg-white px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-800">
                      <Clock
                        className="w-4 h-4 text-slate-500"
                        aria-hidden="true"
                      />
                      <span>Tempo restante</span>
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {sectionMeta.labelPt}
                    </span>
                  </div>

                  <div className="p-4">
                    <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-2 shadow-2xs">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs text-slate-600">
                          Seção ({sectionMeta.labelPt}):
                        </span>
                        <span
                          title={`${formatNumber(
                            activeSectionTotals.totalBuildTimeSeconds,
                          )} segundos`}
                          className="font-mono tabular-nums text-sm font-bold text-slate-900"
                        >
                          {formatBuildTimeSeconds(
                            activeSectionTotals.totalBuildTimeSeconds,
                          )}
                        </span>
                      </div>

                      <div className="flex items-baseline justify-between gap-2 text-xs text-slate-500 pt-1.5 border-t border-slate-100">
                        <span>Base toda (QG {hqLevel}):</span>
                        <span
                          title={`${formatNumber(
                            globalTotals.totalBuildTimeSeconds,
                          )} segundos`}
                          className="font-mono tabular-nums font-semibold text-slate-700"
                        >
                          {formatBuildTimeSeconds(
                            globalTotals.totalBuildTimeSeconds,
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bloco de Recursos Restantes (separados) */}
                <div className="rounded-2xl border border-slate-200/90 bg-slate-50 overflow-hidden">
                  <div className="bg-white px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wide text-slate-800">
                      Recursos ({sectionMeta.labelPt})
                    </span>
                    <span className="text-xs font-mono tabular-nums text-slate-500">
                      {activeSectionTotals.totalRemainingUpgrades} melh.
                    </span>
                  </div>

                  <div className="p-4 space-y-3">
                    <div className="rounded-xl bg-white border border-slate-200 p-3 shadow-2xs">
                      <SidebarResourceRows
                        costs={activeSectionTotals.resourceTotals}
                        exact={exactNumbers}
                      />
                    </div>

                    <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-2 shadow-2xs">
                      <div className="flex items-center justify-between text-xs pb-1.5 border-b border-slate-100">
                        <span className="font-semibold text-slate-800">
                          Total QG {hqLevel}
                        </span>
                        <span className="font-mono tabular-nums text-slate-500">
                          {globalTotals.totalRemainingUpgrades} melh.
                        </span>
                      </div>
                      <SidebarResourceRows
                        costs={globalTotals.resourceTotals}
                        exact={exactNumbers}
                      />
                    </div>
                  </div>
                </div>

                {/* Bloco de Progresso do QG + Status do Arsenal */}
                <div className="rounded-2xl border border-slate-200/90 bg-slate-50 p-4 space-y-3">
                  <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-2 shadow-2xs">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800">
                        Progresso no QG {hqLevel}
                      </span>
                      <span className="font-mono tabular-nums font-bold text-emerald-700">
                        {completionPct}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 transition-all duration-200"
                        style={{ width: `${completionPct}%` }}
                      />
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-slate-500">
                      {globalTotals.totalCompletedLevels} /{' '}
                      {globalTotals.totalTargetLevels} níveis concluídos
                    </div>
                  </div>

                  <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-2 shadow-2xs text-xs">
                    <div className="font-semibold text-slate-900 pb-1 border-b border-slate-100">
                      Limites globais ativos
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-600">QG atual:</span>
                      <span className="font-mono tabular-nums font-bold text-slate-900">
                        QG {hqLevel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-600">
                        Armory máx. do QG {hqLevel}:
                      </span>
                      <span className="font-mono tabular-nums font-bold text-slate-900">
                        {maxArmoryForHq > 0 ? `Nv ${maxArmoryForHq}` : 'QG 4'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-600">Seu Armory atual:</span>
                      <span className="font-mono tabular-nums font-bold text-blue-700">
                        {maxArmoryForHq > 0
                          ? `Nv ${currentArmoryLevel}`
                          : 'Bloqueado'}
                      </span>
                    </div>
                    {globalTotals.armoryBlockedCount > 0 ? (
                      <p className="text-[11px] font-medium text-rose-700 leading-snug pt-1 border-t border-slate-100">
                        {globalTotals.armoryBlockedCount}{' '}
                        {globalTotals.armoryBlockedCount === 1
                          ? 'melhoria em vermelho aguarda'
                          : 'melhorias em vermelho aguardam'}{' '}
                        nível maior do seu Armory.
                      </p>
                    ) : (
                      <p className="text-[11px] text-slate-500 leading-snug pt-1 border-t border-slate-100">
                        {maxArmoryForHq > 0
                          ? 'Nenhuma melhoria bloqueada pelo nível atual do Armory.'
                          : 'Desbloqueia no QG 4 para liberar melhorias de Tropas, Canhoneira e Minas.'}
                      </p>
                    )}
                  </div>
                </div>
              </aside>
            </div>
          </>
        )}
      </main>

      {/* Modal de Importação JSON */}
      <TrackerImportModal
        open={importModalOpen}
        catalog={catalog}
        onClose={() => setImportModalOpen(false)}
        onImport={handleImportApply}
      />

      {/* Modal de Dados e Limitações */}
      {limitationsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Dados e limitações do static_data.json"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs"
        >
          <div className="w-full max-w-3xl max-h-[90dvh] bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col">
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200">
              <h2 className="font-display text-2xl font-bold tracking-wide text-slate-900">
                Dados e Limitações
              </h2>
              <button
                type="button"
                onClick={() => setLimitationsOpen(false)}
                aria-label="Fechar"
                className="min-h-[40px] min-w-[40px] rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto">
              <TrackerLimitationsPanel catalog={catalog} />
            </div>
          </div>
        </div>
      )}

      {/* Aviso / Desfazer no padrão claro do app */}
      {noticeText && (
        <div
          role="status"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-40"
        >
          <div className="bg-white border border-slate-300 rounded-xl px-4 py-3 shadow-lg flex items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-medium text-slate-800">
              {noticeText}
            </span>
            {undoSnapshot && (
              <button
                type="button"
                onClick={handleUndoReset}
                className="min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-300 hover:bg-amber-100 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Desfazer</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
