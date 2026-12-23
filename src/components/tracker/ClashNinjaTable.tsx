import {
  ArrowUp,
  Bomb,
  Check,
  Crosshair,
  Crown,
  Flame,
  Hammer,
  Lock,
  Shield,
  Swords,
  Warehouse,
} from 'lucide-react';
import { ResourceIcon } from '../ResourceIcons';
import type {
  InstanceUpgradePlan,
  ItemGroupPlan,
  SeparatedResourceTotals,
  StaticLevelData,
  StaticResourceKey,
} from '../../types/tracker';
import {
  HQ_ITEM_ID,
  RESOURCE_META,
  formatBuildTimeSeconds,
  formatCompactCost,
  formatNumber,
  getAllDeclaredResourceKeys,
  getPresentResourceKeys,
} from '../../utils/trackerData';

interface ClashNinjaTableProps {
  sectionHeaderLabel: string;
  groups: ItemGroupPlan[];
  hqLevel: number;
  maxArmoryForHq: number;
  currentArmoryLevel: number;
  exactNumbers: boolean;
  onSetInstanceLevel: (
    itemId: number,
    instanceIndex: number,
    level: number,
  ) => void;
  onSetCustomTarget: (itemId: number, targetLevel: number | null) => void;
  onSetAllInstancesToMax: (
    itemId: number,
    maxLevel: number,
    count: number,
  ) => void;
}

function ItemTypeIcon({
  category,
  type,
  className = 'w-5 h-5',
}: {
  category: ItemGroupPlan['item']['category'];
  type: string;
  className?: string;
}) {
  if (category === 'heroes') {
    return <Crown className={className} aria-hidden="true" />;
  }
  if (category === 'mines') {
    return <Bomb className={className} aria-hidden="true" />;
  }
  if (category === 'gunboat_abilities') {
    return <Flame className={className} aria-hidden="true" />;
  }
  if (category === 'troops') {
    return <Swords className={className} aria-hidden="true" />;
  }
  switch (type) {
    case 'Defense':
      return <Crosshair className={className} aria-hidden="true" />;
    case 'Army':
      return <Swords className={className} aria-hidden="true" />;
    case 'Resource':
      return <Warehouse className={className} aria-hidden="true" />;
    case 'Headquarters':
      return <Shield className={className} aria-hidden="true" />;
    default:
      return <Hammer className={className} aria-hidden="true" />;
  }
}

function formatCostValue(value: number, exact: boolean): string {
  return exact ? formatNumber(value) : formatCompactCost(value);
}

function InlineResourceList({
  costs,
  exact,
  showZerosIfAllZero = true,
  size = 'sm',
  forceColorClass,
}: {
  costs: SeparatedResourceTotals;
  exact: boolean;
  showZerosIfAllZero?: boolean;
  size?: 'xs' | 'sm';
  forceColorClass?: string;
}) {
  let keys: StaticResourceKey[] = getPresentResourceKeys(costs);
  if (keys.length === 0 && showZerosIfAllZero) {
    const declared = getAllDeclaredResourceKeys(costs);
    if (declared.length > 0) {
      keys = [declared[0]];
    }
  }

  if (keys.length === 0) {
    return (
      <span className={`font-mono ${forceColorClass ?? 'text-slate-500'}`}>
        0
      </span>
    );
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
      {keys.map((rk) => {
        const meta = RESOURCE_META[rk];
        const val = costs[rk] ?? 0;
        return (
          <span
            key={rk}
            title={`${meta.labelPt}: ${formatNumber(val)}`}
            className={`inline-flex items-center gap-1 font-mono tabular-nums font-bold ${
              size === 'xs' ? 'text-xs' : 'text-[13px]'
            } ${forceColorClass ?? meta.textClass}`}
          >
            <ResourceIcon
              resource={meta.iconKey}
              className={
                size === 'xs' ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'
              }
            />
            <span>{formatCostValue(val, exact)}</span>
          </span>
        );
      })}
    </span>
  );
}

function UpgradeStepRow({
  lv,
  exact,
  blockedByArmory,
  currentArmoryLevel,
}: {
  lv: StaticLevelData;
  exact: boolean;
  blockedByArmory: boolean;
  currentArmoryLevel: number;
}) {
  const reqText =
    lv.required_hq !== undefined
      ? `required_hq: ${lv.required_hq}`
      : lv.required_armory !== undefined
        ? `required_armory: ${lv.required_armory}`
        : '';

  const tooltip = [
    `Nível ${lv.level}`,
    reqText,
    blockedByArmory
      ? `Bloqueado pelo Armory atual (Nv ${currentArmoryLevel})`
      : '',
    `Tempo: ${formatNumber(lv.build_time)}s`,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div
      title={tooltip}
      className={
        blockedByArmory
          ? 'flex items-center justify-between gap-2 py-1 px-2 rounded-lg bg-rose-50 border border-rose-200/90 text-xs text-rose-700'
          : 'flex items-center justify-between gap-2 py-0.5 px-1 text-xs'
      }
    >
      <div className="flex items-center gap-2 min-w-0 flex-wrap">
        <span
          className={`whitespace-nowrap font-mono tabular-nums ${
            blockedByArmory
              ? 'text-rose-700 font-semibold'
              : 'text-slate-600 font-medium'
          }`}
        >
          Nv {lv.level}:
        </span>
        <InlineResourceList
          costs={lv.build_cost}
          exact={exact}
          size="xs"
          forceColorClass={blockedByArmory ? 'text-rose-700' : undefined}
        />
        {blockedByArmory && lv.required_armory !== undefined && (
          <span className="font-mono tabular-nums text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-200 whitespace-nowrap">
            Armory {lv.required_armory}
          </span>
        )}
      </div>

      <span
        className={`font-mono tabular-nums font-medium whitespace-nowrap shrink-0 ${
          blockedByArmory ? 'text-rose-700' : 'text-slate-700'
        }`}
      >
        {formatBuildTimeSeconds(lv.build_time)}
      </span>
    </div>
  );
}

function InstanceUpgradesCellContent({
  instance,
  itemMaxFileLevel,
  currentArmoryLevel,
  exact,
}: {
  instance: InstanceUpgradePlan;
  itemMaxFileLevel: number;
  currentArmoryLevel: number;
  exact: boolean;
}) {
  if (instance.remainingCount === 0) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <Check
            className="w-3.5 h-3.5 text-emerald-600 shrink-0"
            aria-hidden="true"
          />
          <span>
            {instance.currentLevel >= itemMaxFileLevel
              ? `Nível máximo do arquivo (${itemMaxFileLevel})`
              : `Máximo permitido para o limite atual (Nv ${instance.effectiveTargetLevel})`}
          </span>
        </span>
        {instance.currentLevel < itemMaxFileLevel && (
          <span className="text-emerald-700 font-mono tabular-nums">
            Máx. no JSON: {itemMaxFileLevel}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-5 gap-y-1.5">
        {instance.remainingLevels.map((lv) => {
          const blockedByArmory =
            lv.required_armory !== undefined &&
            lv.required_armory > currentArmoryLevel;
          return (
            <UpgradeStepRow
              key={lv.level}
              lv={lv}
              exact={exact}
              blockedByArmory={blockedByArmory}
              currentArmoryLevel={currentArmoryLevel}
            />
          );
        })}
      </div>

      <div
        title={`Tempo total: ${formatNumber(instance.totalBuildTimeSeconds)} segundos`}
        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-slate-700"
      >
        <span className="font-semibold font-mono tabular-nums text-slate-800 whitespace-nowrap">
          {instance.remainingCount}{' '}
          {instance.remainingCount === 1 ? 'Nível' : 'Níveis'}
        </span>
        <span className="text-slate-400" aria-hidden="true">
          –
        </span>
        <InlineResourceList
          costs={instance.resourceTotals}
          exact={exact}
          size="xs"
        />
        <span className="text-slate-400" aria-hidden="true">
          –
        </span>
        <span className="font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
          {formatBuildTimeSeconds(instance.totalBuildTimeSeconds)}
        </span>
        {instance.armoryBlockedCount > 0 && (
          <>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="font-semibold text-rose-700 whitespace-nowrap">
              {instance.armoryBlockedCount} bloq. (Armory)
            </span>
          </>
        )}
      </div>
    </div>
  );
}

function InstanceLevelControls({
  group,
  instance,
  currentArmoryLevel,
  onSetInstanceLevel,
}: {
  group: ItemGroupPlan;
  instance: InstanceUpgradePlan;
  currentArmoryLevel: number;
  onSetInstanceLevel: (
    itemId: number,
    instanceIndex: number,
    level: number,
  ) => void;
}) {
  const canUpgrade = instance.currentLevel < instance.upgradableMaxLevel;
  const blockedAtCurrentArmory =
    !canUpgrade &&
    instance.nextBlockedArmoryRequired !== null &&
    instance.upgradableMaxLevel < instance.maxAllowedLevel;

  const levelOptions: number[] = [];
  for (
    let lv = instance.minSelectableLevel;
    lv <= instance.upgradableMaxLevel;
    lv++
  ) {
    levelOptions.push(lv);
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between sm:justify-center gap-3">
        <div className="flex items-center gap-2 min-w-0">
          {group.instanceCount > 1 && (
            <span className="font-mono tabular-nums text-xs font-medium text-slate-500 w-6 shrink-0">
              #{instance.instanceIndex + 1}
            </span>
          )}
          <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 shrink-0">
            <ItemTypeIcon
              category={group.item.category}
              type={group.item.type}
              className="w-4 h-4"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label={`Nível de ${group.item.name}${
              group.instanceCount > 1 ? ` #${instance.instanceIndex + 1}` : ''
            }`}
            value={instance.currentLevel}
            onChange={(e) =>
              onSetInstanceLevel(
                group.item.id,
                instance.instanceIndex,
                Number(e.target.value),
              )
            }
            className="min-h-[40px] sm:min-h-[38px] px-2.5 py-1 rounded-xl bg-white border border-slate-300 font-mono tabular-nums text-sm font-bold text-slate-900 hover:border-slate-400 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 cursor-pointer transition-colors"
          >
            {levelOptions.map((lv) => (
              <option key={lv} value={lv}>
                {lv}/{instance.maxAllowedLevel}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={!canUpgrade}
            onClick={() =>
              onSetInstanceLevel(
                group.item.id,
                instance.instanceIndex,
                instance.currentLevel + 1,
              )
            }
            title={
              canUpgrade
                ? `Subir para nível ${instance.currentLevel + 1}`
                : blockedAtCurrentArmory
                  ? `Suba o Armory para o nível ${instance.nextBlockedArmoryRequired} para liberar o próximo nível`
                  : `Limitado ao máximo atual (${instance.maxAllowedLevel})`
            }
            aria-label={`Subir nível de ${group.item.name}${
              group.instanceCount > 1 ? ` #${instance.instanceIndex + 1}` : ''
            }`}
            className="min-h-[40px] min-w-[40px] sm:min-h-[38px] sm:min-w-[38px] rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.96] text-white inline-flex items-center justify-center border border-blue-700/20 shadow-2xs transition-all disabled:opacity-35 disabled:bg-slate-200 disabled:text-slate-500 disabled:border-slate-200 disabled:cursor-not-allowed disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50"
          >
            <ArrowUp className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
          </button>
        </div>
      </div>

      {blockedAtCurrentArmory ? (
        <div className="text-[11px] font-semibold text-rose-700 text-right sm:text-center">
          Requer Armory Nv {instance.nextBlockedArmoryRequired}
        </div>
      ) : (
        group.usesArmoryCap &&
        instance.upgradableMaxLevel < instance.maxAllowedLevel && (
          <div className="text-[11px] text-slate-500 text-right sm:text-center font-mono tabular-nums">
            Armory {currentArmoryLevel}: até Nv {instance.upgradableMaxLevel}
          </div>
        )
      )}
    </div>
  );
}

function GroupLeftSummary({
  group,
  hqLevel,
  maxArmoryForHq,
  currentArmoryLevel,
  exact,
  onSetCustomTarget,
  onSetAllInstancesToMax,
}: {
  group: ItemGroupPlan;
  hqLevel: number;
  maxArmoryForHq: number;
  currentArmoryLevel: number;
  exact: boolean;
  onSetCustomTarget: (itemId: number, targetLevel: number | null) => void;
  onSetAllInstancesToMax: (
    itemId: number,
    maxLevel: number,
    count: number,
  ) => void;
}) {
  const isHq = group.item.id === HQ_ITEM_ID;
  const hasUpgradableHeadroom =
    group.upgradableMaxLevel > 0 &&
    group.instances.some((inst) => inst.currentLevel < group.upgradableMaxLevel);

  return (
    <div className="flex flex-col items-center text-center gap-2.5">
      <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 shadow-2xs flex items-center justify-center text-slate-700">
        <ItemTypeIcon
          category={group.item.category}
          type={group.item.type}
          className="w-5 h-5"
        />
      </div>

      <div className="space-y-0.5">
        <div className="text-sm font-bold text-slate-900 leading-snug">
          {group.item.name}
        </div>
        <div className="text-[11px] text-slate-500 font-mono tabular-nums">
          _id: {group.item.id}
          {group.unlockedMineQuantity !== null
            ? ` · ×${group.unlockedMineQuantity} minas`
            : group.instanceCount > 1
              ? ` · ×${group.instanceCount}`
              : ''}
        </div>
        {!isHq && (
          <div className="text-[11px] text-slate-500 leading-tight">
            {group.usesArmoryCap
              ? `Teto QG ${hqLevel} (Armory ${maxArmoryForHq}): Nv ${group.maxAllowedLevel}`
              : `Máx. QG ${hqLevel}: Nv ${group.maxAllowedLevel}`}
          </div>
        )}
      </div>

      {/* Caixa de resumo total do grupo (estrutura Clash Ninja no tema claro do app) */}
      <div
        title={`Tempo total do grupo: ${formatNumber(group.totalBuildTimeSeconds)} segundos`}
        className="w-full max-w-[192px] rounded-xl bg-white border border-slate-200 shadow-2xs px-2.5 py-2 space-y-1.5"
      >
        {group.totalRemainingUpgrades > 0 ? (
          <>
            <div className="text-xs font-semibold text-slate-800 font-mono tabular-nums">
              {group.totalRemainingUpgrades}{' '}
              {group.totalRemainingUpgrades === 1 ? 'Melhoria' : 'Melhorias'}
            </div>

            <div className="flex flex-col items-center gap-1">
              {getPresentResourceKeys(group.resourceTotals).map((rk) => {
                const meta = RESOURCE_META[rk];
                const val = group.resourceTotals[rk] ?? 0;
                return (
                  <span
                    key={rk}
                    title={`${meta.labelPt}: ${formatNumber(val)}`}
                    className={`inline-flex items-center gap-1 font-mono tabular-nums text-xs font-bold ${meta.textClass}`}
                  >
                    <ResourceIcon
                      resource={meta.iconKey}
                      className="w-3.5 h-3.5 shrink-0"
                    />
                    <span>{formatCostValue(val, exact)}</span>
                  </span>
                );
              })}
            </div>

            <div className="text-xs font-mono tabular-nums font-medium text-slate-600">
              {formatBuildTimeSeconds(group.totalBuildTimeSeconds)}
            </div>

            {group.armoryBlockedCount > 0 && (
              <div className="text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2 py-1 leading-tight">
                {group.armoryBlockedCount}{' '}
                {group.armoryBlockedCount === 1
                  ? 'nível exige'
                  : 'níveis exigem'}{' '}
                Armory &gt; {currentArmoryLevel}
              </div>
            )}
          </>
        ) : (
          <div className="text-xs font-semibold text-emerald-700">
            Máximo no limite (Nv {group.effectiveTargetLevel})
          </div>
        )}
      </div>

      {/* Alvo opcional + atalho "Max" */}
      {!isHq && group.maxAllowedLevel > 1 && (
        <div className="w-full max-w-[192px] space-y-1.5 pt-1">
          <div className="flex items-center justify-between gap-1.5 text-[11px] text-slate-600">
            <label htmlFor={`target-${group.item.id}`} className="font-medium">
              Alvo:
            </label>
            <select
              id={`target-${group.item.id}`}
              value={group.customTargetLevel ?? ''}
              onChange={(e) => {
                const v = e.target.value;
                onSetCustomTarget(group.item.id, v ? Number(v) : null);
              }}
              className="px-2 py-1 rounded-lg bg-white border border-slate-300 font-mono tabular-nums text-[11px] font-medium text-slate-800 hover:border-slate-400 focus:outline-none focus:border-slate-900"
            >
              <option value="">Máx. QG ({group.maxAllowedLevel})</option>
              {Array.from(
                { length: group.maxAllowedLevel },
                (_, idx) => idx + 1,
              ).map((lv) => (
                <option key={lv} value={lv}>
                  Nv {lv}
                </option>
              ))}
            </select>
          </div>

          {hasUpgradableHeadroom && (
            <button
              type="button"
              onClick={() =>
                onSetAllInstancesToMax(
                  group.item.id,
                  group.upgradableMaxLevel,
                  group.instanceCount,
                )
              }
              className="w-full py-1.5 px-2.5 rounded-lg text-[11px] font-medium bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
            >
              {group.upgradableMaxLevel < group.maxAllowedLevel
                ? `Marcar até Armory (Nv ${group.upgradableMaxLevel})`
                : `Marcar tudo Nv ${group.maxAllowedLevel}`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function ClashNinjaTable({
  sectionHeaderLabel,
  groups,
  hqLevel,
  maxArmoryForHq,
  currentArmoryLevel,
  exactNumbers,
  onSetInstanceLevel,
  onSetCustomTarget,
  onSetAllInstancesToMax,
}: ClashNinjaTableProps) {
  if (groups.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-600">
        Nenhum item encontrado nesta seção para o QG {hqLevel} e filtros
        aplicados.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Tabela Desktop/Tablet — estrutura 3 colunas Clash Ninja com visual claro do app */}
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-slate-100/90 text-slate-800 border-b border-slate-200">
              <th className="py-3 px-4 text-center text-xs sm:text-sm font-bold tracking-wide uppercase w-[215px] border-r border-slate-200">
                {sectionHeaderLabel}
              </th>
              <th className="py-3 px-4 text-center text-xs sm:text-sm font-bold tracking-wide uppercase w-[215px] border-r border-slate-200">
                Nível
              </th>
              <th className="py-3 px-4 text-center text-xs sm:text-sm font-bold tracking-wide uppercase">
                Melhorias
              </th>
            </tr>
          </thead>

          <tbody>
            {groups.map((group, groupIndex) => {
              const isFirstGroup = groupIndex === 0;

              if (!group.unlocked) {
                return (
                  <tr
                    key={group.item.id}
                    className={`${
                      isFirstGroup ? '' : 'border-t-2 border-slate-200'
                    } bg-slate-50/70 text-slate-500`}
                  >
                    <td className="py-4 px-4 border-r border-slate-200 text-center">
                      <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                        <Lock
                          className="w-3.5 h-3.5 text-slate-400"
                          aria-hidden="true"
                        />
                        <span>{group.item.name}</span>
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                        _id: {group.item.id}
                      </div>
                    </td>
                    <td className="py-4 px-4 border-r border-slate-200 text-center font-mono text-xs text-slate-500">
                      Bloqueado
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-600">
                      {group.unlockHqRequired !== null
                        ? `Desbloqueia no Headquarters nível ${group.unlockHqRequired} (atual: QG ${hqLevel}).`
                        : group.unlockArmoryRequired !== null
                          ? `Requer Armory nível ${group.unlockArmoryRequired} (required_armory: ${group.unlockArmoryRequired}).`
                          : 'Não disponível no QG atual.'}
                    </td>
                  </tr>
                );
              }

              return group.instances.map((inst, idx) => (
                <tr
                  key={`${group.item.id}-${inst.instanceIndex}`}
                  className={
                    idx === 0
                      ? isFirstGroup
                        ? ''
                        : 'border-t-2 border-slate-200'
                      : 'border-t border-slate-200/80'
                  }
                >
                  {idx === 0 && (
                    <td
                      rowSpan={group.instances.length}
                      className="align-middle bg-slate-50/70 border-r border-slate-200 px-4 py-4"
                    >
                      <GroupLeftSummary
                        group={group}
                        hqLevel={hqLevel}
                        maxArmoryForHq={maxArmoryForHq}
                        currentArmoryLevel={currentArmoryLevel}
                        exact={exactNumbers}
                        onSetCustomTarget={onSetCustomTarget}
                        onSetAllInstancesToMax={onSetAllInstancesToMax}
                      />
                    </td>
                  )}

                  <td className="align-middle bg-white border-r border-slate-200 px-4 py-3.5">
                    <InstanceLevelControls
                      group={group}
                      instance={inst}
                      currentArmoryLevel={currentArmoryLevel}
                      onSetInstanceLevel={onSetInstanceLevel}
                    />
                  </td>

                  <td className="align-middle bg-white px-4 py-3">
                    <InstanceUpgradesCellContent
                      instance={inst}
                      itemMaxFileLevel={group.item.maxLevel}
                      currentArmoryLevel={currentArmoryLevel}
                      exact={exactNumbers}
                    />
                  </td>
                </tr>
              ));
            })}
          </tbody>
        </table>
      </div>

      {/* Layout Mobile responsivo no tema claro do app */}
      <div className="md:hidden space-y-3.5">
        {groups.map((group) => {
          if (!group.unlocked) {
            return (
              <div
                key={group.item.id}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 flex items-center justify-between gap-2"
              >
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                  <Lock
                    className="w-3.5 h-3.5 text-slate-400"
                    aria-hidden="true"
                  />
                  <span>{group.item.name}</span>
                </span>
                <span className="font-mono text-slate-500">
                  {group.unlockHqRequired !== null
                    ? `QG ${group.unlockHqRequired}`
                    : group.unlockArmoryRequired !== null
                      ? `Armory ${group.unlockArmoryRequired}`
                      : 'Bloqueado'}
                </span>
              </div>
            );
          }

          return (
            <section
              key={group.item.id}
              className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden"
            >
              <div className="bg-slate-50 px-4 py-3 flex items-center justify-between gap-2 border-b border-slate-200">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 shrink-0">
                    <ItemTypeIcon
                      category={group.item.category}
                      type={group.item.type}
                      className="w-4 h-4"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 truncate">
                      {group.item.name}
                    </h3>
                    <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                      {group.totalRemainingUpgrades}{' '}
                      {group.totalRemainingUpgrades === 1
                        ? 'melhoria'
                        : 'melhorias'}{' '}
                      ·{' '}
                      {group.usesArmoryCap
                        ? `Teto QG ${hqLevel} (Arm. ${maxArmoryForHq}): Nv ${group.maxAllowedLevel}`
                        : `Máx. QG ${hqLevel}: Nv ${group.maxAllowedLevel}`}
                      {group.instanceCount > 1
                        ? ` · ×${group.instanceCount}`
                        : ''}
                    </div>
                  </div>
                </div>

                {group.totalRemainingUpgrades > 0 && (
                  <span className="font-mono tabular-nums text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0">
                    {formatBuildTimeSeconds(group.totalBuildTimeSeconds)}
                  </span>
                )}
              </div>

              {group.totalRemainingUpgrades > 0 && (
                <div className="px-4 py-2 bg-slate-50/50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-600 font-medium">Total:</span>
                  <InlineResourceList
                    costs={group.resourceTotals}
                    exact={exactNumbers}
                    size="xs"
                  />
                </div>
              )}

              <div className="divide-y divide-slate-200">
                {group.instances.map((inst) => (
                  <div
                    key={inst.instanceIndex}
                    className="p-3.5 space-y-3 bg-white"
                  >
                    <InstanceLevelControls
                      group={group}
                      instance={inst}
                      currentArmoryLevel={currentArmoryLevel}
                      onSetInstanceLevel={onSetInstanceLevel}
                    />
                    <InstanceUpgradesCellContent
                      instance={inst}
                      itemMaxFileLevel={group.item.maxLevel}
                      currentArmoryLevel={currentArmoryLevel}
                      exact={exactNumbers}
                    />
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
