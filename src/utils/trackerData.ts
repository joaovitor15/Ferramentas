import type {
  HqUnlockStep,
  InstanceUpgradePlan,
  ItemGroupPlan,
  SectionAggregateTotals,
  SeparatedResourceTotals,
  StaticCategoryKey,
  StaticDataFile,
  StaticItemData,
  StaticLevelData,
  StaticResourceKey,
  TrackerCatalogItem,
  TrackerItemProgress,
  TrackerProgressMap,
  TrackerSectionKey,
} from '../types/tracker';

export const STATIC_DATA_URL = '/assets/aistudio/static_data_a4bbd13a.json';
export const HQ_ITEM_ID = 1000001;
export const ARMORY_ITEM_ID = 1000007;

export const STATIC_CATEGORIES: readonly {
  key: StaticCategoryKey;
  labelPt: string;
  rawKey: StaticCategoryKey;
}[] = [
  { key: 'buildings', labelPt: 'Construções', rawKey: 'buildings' },
  { key: 'troops', labelPt: 'Tropas', rawKey: 'troops' },
  {
    key: 'gunboat_abilities',
    labelPt: 'Canhoneira',
    rawKey: 'gunboat_abilities',
  },
  { key: 'mines', labelPt: 'Minas', rawKey: 'mines' },
  { key: 'heroes', labelPt: 'Heróis', rawKey: 'heroes' },
] as const;

export const TRACKER_SECTIONS: readonly {
  key: TrackerSectionKey;
  labelPt: string;
  columnHeader: string;
}[] = [
  { key: 'defense', labelPt: 'Defesas', columnHeader: 'Defesa' },
  { key: 'army', labelPt: 'Exército', columnHeader: 'Exército' },
  { key: 'resource', labelPt: 'Recursos', columnHeader: 'Recurso' },
  { key: 'support', labelPt: 'Suporte', columnHeader: 'Suporte' },
  { key: 'troops', labelPt: 'Tropas', columnHeader: 'Tropa' },
  {
    key: 'gunboat_abilities',
    labelPt: 'Canhoneira',
    columnHeader: 'Habilidade',
  },
  { key: 'mines', labelPt: 'Minas', columnHeader: 'Mina' },
  { key: 'heroes', labelPt: 'Heróis', columnHeader: 'Herói' },
  { key: 'all', labelPt: 'Todos', columnHeader: 'Item' },
] as const;

export const RESOURCE_META: Record<
  StaticResourceKey,
  {
    rawKey: StaticResourceKey;
    labelPt: string;
    shortPt: string;
    iconKey: 'madeira' | 'pedra' | 'ferro' | 'ouro';
    textClass: string;
  }
> = {
  wood: {
    rawKey: 'wood',
    labelPt: 'Madeira (wood)',
    shortPt: 'wood',
    iconKey: 'madeira',
    textClass: 'text-orange-800',
  },
  stone: {
    rawKey: 'stone',
    labelPt: 'Pedra (stone)',
    shortPt: 'stone',
    iconKey: 'pedra',
    textClass: 'text-slate-700',
  },
  iron: {
    rawKey: 'iron',
    labelPt: 'Ferro (iron)',
    shortPt: 'iron',
    iconKey: 'ferro',
    textClass: 'text-sky-700',
  },
  gold: {
    rawKey: 'gold',
    labelPt: 'Ouro (gold)',
    shortPt: 'gold',
    iconKey: 'ouro',
    textClass: 'text-yellow-700',
  },
};

const RESOURCE_ORDER: readonly StaticResourceKey[] = [
  'wood',
  'stone',
  'iron',
  'gold',
];

const integerFormatter = new Intl.NumberFormat('pt-BR', {
  maximumFractionDigits: 0,
});

export function formatNumber(value: number): string {
  return integerFormatter.format(value);
}

/**
 * Formata custo compacto no estilo Clash Ninja (ex: 1.4M, 270K, 50).
 * Valores exatos permanecem intactos no cálculo e disponíveis via tooltip/alternância.
 */
export function formatCompactCost(value: number): string {
  if (!Number.isFinite(value)) return '—';
  if (value === 0) return '0';
  if (value >= 1_000_000) {
    const m = value / 1_000_000;
    const formatted = Number.isInteger(m)
      ? String(m)
      : Number(m.toFixed(2)).toString();
    return `${formatted}M`;
  }
  if (value >= 1_000) {
    const k = value / 1_000;
    const formatted = Number.isInteger(k)
      ? String(k)
      : Number(k.toFixed(1)).toString();
    return `${formatted}K`;
  }
  return String(value);
}

/**
 * Formata `build_time` (em segundos) em meses/dias/horas/minutos/segundos.
 */
export function formatBuildTimeSeconds(totalSec: number): string {
  if (!Number.isFinite(totalSec) || totalSec < 0) {
    return '—';
  }
  if (totalSec === 0) {
    return '0s';
  }

  const totalSeconds = Math.floor(totalSec);
  const months = Math.floor(totalSeconds / (30 * 86400));
  const remAfterMonths = totalSeconds % (30 * 86400);
  const days = Math.floor(remAfterMonths / 86400);
  const hours = Math.floor((remAfterMonths % 86400) / 3600);
  const minutes = Math.floor((remAfterMonths % 3600) / 60);
  const seconds = remAfterMonths % 60;

  const parts: string[] = [];
  if (months > 0) parts.push(`${months}mês`);
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0 && months === 0) parts.push(`${minutes}m`);
  if (seconds > 0 && months === 0 && days === 0 && hours === 0) {
    parts.push(`${seconds}s`);
  }

  return parts.length > 0 ? parts.join(' ') : `${seconds}s`;
}

export async function loadStaticData(): Promise<StaticDataFile> {
  const response = await fetch(STATIC_DATA_URL, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(
      `Falha ao carregar static_data.json (HTTP ${response.status}).`,
    );
  }
  const parsed = (await response.json()) as unknown;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Conteúdo de static_data.json inválido.');
  }
  const obj = parsed as Partial<StaticDataFile>;
  const requiredCategories: StaticCategoryKey[] = [
    'buildings',
    'troops',
    'gunboat_abilities',
    'mines',
    'heroes',
  ];
  for (const key of requiredCategories) {
    if (!Array.isArray(obj[key])) {
      throw new Error(`Categoria obrigatória ausente em static_data.json: ${key}`);
    }
  }
  return obj as StaticDataFile;
}

function resolveSection(
  category: StaticCategoryKey,
  itemType: string,
): Exclude<TrackerSectionKey, 'all'> {
  if (category === 'buildings') {
    switch (itemType) {
      case 'Defense':
        return 'defense';
      case 'Army':
        return 'army';
      case 'Resource':
        return 'resource';
      case 'Support':
      case 'Headquarters':
      default:
        return 'support';
    }
  }
  return category;
}

export function buildTrackerCatalog(data: StaticDataFile): TrackerCatalogItem[] {
  const buildingNamesById = new Map<number, string>();
  for (const building of data.buildings) {
    buildingNamesById.set(building._id, building.name);
  }

  const unlocksByTargetId = new Map<number, HqUnlockStep[]>();
  const hqBuilding = data.buildings.find((b) => b._id === HQ_ITEM_ID);
  if (hqBuilding) {
    for (const lv of hqBuilding.levels) {
      if (!Array.isArray(lv.unlocks)) continue;
      for (const unlock of lv.unlocks) {
        const list = unlocksByTargetId.get(unlock._id) ?? [];
        list.push({ hqLevel: lv.level, quantity: unlock.quantity });
        unlocksByTargetId.set(unlock._id, list);
      }
    }
  }

  const catalog: TrackerCatalogItem[] = [];

  for (const cat of STATIC_CATEGORIES) {
    const items: StaticItemData[] = data[cat.key];
    for (const item of items) {
      const costKeySet = new Set<StaticResourceKey>();
      let hasReqHq = false;
      let hasReqArmory = false;
      let minLevel = Number.POSITIVE_INFINITY;
      let maxLevel = 0;

      for (const lv of item.levels) {
        if (lv.level < minLevel) minLevel = lv.level;
        if (lv.level > maxLevel) maxLevel = lv.level;
        if (lv.required_hq !== undefined) hasReqHq = true;
        if (lv.required_armory !== undefined) hasReqArmory = true;
        for (const rk of RESOURCE_ORDER) {
          if (lv.build_cost && lv.build_cost[rk] !== undefined) {
            costKeySet.add(rk);
          }
        }
      }

      const hqUnlockSteps = unlocksByTargetId.get(item._id) ?? [];
      const totalUnlockedAcrossHq = hqUnlockSteps.reduce(
        (acc, step) => acc + step.quantity,
        0,
      );

      const resolvedMinLevel = Number.isFinite(minLevel) ? minLevel : 0;
      const isNonHqBuilding = cat.key === 'buildings' && item._id !== HQ_ITEM_ID;

      catalog.push({
        id: item._id,
        extraId: item.id,
        name: item.name,
        type: item.type,
        category: cat.key,
        section: resolveSection(cat.key, item.type),
        upgradeBuildingId: item.upgrade_building,
        upgradeBuildingName:
          item.upgrade_building !== undefined
            ? buildingNamesById.get(item.upgrade_building)
            : undefined,
        levels: item.levels,
        minLevel: resolvedMinLevel,
        initialLevel: isNonHqBuilding ? 0 : resolvedMinLevel,
        maxLevel,
        costKeys: RESOURCE_ORDER.filter((k) => costKeySet.has(k)),
        requirementField: hasReqHq
          ? 'required_hq'
          : hasReqArmory
            ? 'required_armory'
            : null,
        hqUnlockSteps,
        totalUnlockedAcrossHq,
        usesMultipleInstances: isNonHqBuilding,
      });
    }
  }

  return catalog;
}

export function getUnlockedQuantityAtHq(
  item: TrackerCatalogItem,
  hqLevel: number,
): number | null {
  if (item.hqUnlockSteps.length === 0) {
    return null;
  }
  if (hqLevel <= 0) {
    return 0;
  }
  return item.hqUnlockSteps
    .filter((step) => step.hqLevel <= hqLevel)
    .reduce((acc, step) => acc + step.quantity, 0);
}

/**
 * Maior nível permitido de um item com campo `required_hq` dado o QG global.
 * Ex: Sniper Tower no QG 2 -> retorna 1 (nível 2 exige required_hq: 3).
 */
export function getMaxLevelForHq(
  item: TrackerCatalogItem,
  hqLevel: number,
): number {
  if (item.id === HQ_ITEM_ID) {
    return item.maxLevel;
  }
  let maxAllowed = 0;
  for (const lv of item.levels) {
    if (lv.required_hq !== undefined && lv.required_hq <= hqLevel) {
      if (lv.level > maxAllowed) {
        maxAllowed = lv.level;
      }
    }
  }
  return maxAllowed;
}

/**
 * Maior nível de Armory permitido no QG global.
 */
export function getMaxArmoryForHq(
  catalog: TrackerCatalogItem[],
  hqLevel: number,
): number {
  const armory = catalog.find((item) => item.id === ARMORY_ITEM_ID);
  if (!armory) return 0;
  return getMaxLevelForHq(armory, hqLevel);
}

/**
 * Maior nível permitido de um item com campo `required_armory` dado o nível-limite do Armory.
 */
export function getMaxLevelForArmory(
  item: TrackerCatalogItem,
  armoryCap: number,
): number {
  let maxAllowed = 0;
  for (const lv of item.levels) {
    if (lv.required_armory !== undefined && lv.required_armory <= armoryCap) {
      if (lv.level > maxAllowed) {
        maxAllowed = lv.level;
      }
    }
  }
  return maxAllowed;
}

export function getStoredItemProgress(
  progressMap: TrackerProgressMap,
  itemId: number,
): TrackerItemProgress {
  const entry = progressMap[String(itemId)];
  if (!entry) {
    return { instanceLevels: [], customTargetLevel: null };
  }
  return entry;
}

export function getCurrentArmoryLevel(
  progressMap: TrackerProgressMap,
  maxArmoryForHq: number,
): number {
  const raw =
    getStoredItemProgress(progressMap, ARMORY_ITEM_ID).instanceLevels[0] ?? 0;
  return Math.max(0, Math.min(raw, maxArmoryForHq));
}

function addSeparatedCosts(
  target: SeparatedResourceTotals,
  source: SeparatedResourceTotals,
): void {
  for (const rk of RESOURCE_ORDER) {
    const val = source[rk];
    if (val !== undefined) {
      target[rk] = (target[rk] ?? 0) + val;
    }
  }
}

export function computeItemGroupPlan(
  item: TrackerCatalogItem,
  progressMap: TrackerProgressMap,
  hqLevel: number,
  maxArmoryForHq: number,
  currentArmoryLevel: number,
): ItemGroupPlan {
  const stored = getStoredItemProgress(progressMap, item.id);

  // Headquarters em si: sempre 1 instância no nível global hqLevel
  if (item.id === HQ_ITEM_ID) {
    const currentLevel = Math.max(1, Math.min(item.maxLevel, hqLevel));
    const maxAllowedLevel = item.maxLevel;
    const customTargetLevel =
      stored.customTargetLevel !== null &&
      stored.customTargetLevel > currentLevel &&
      stored.customTargetLevel <= maxAllowedLevel
        ? stored.customTargetLevel
        : null;
    const effectiveTargetLevel =
      customTargetLevel ?? Math.min(item.maxLevel, currentLevel + 1);
    const remainingLevels = item.levels.filter(
      (lv) => lv.level > currentLevel && lv.level <= effectiveTargetLevel,
    );
    const resourceTotals: SeparatedResourceTotals = {};
    let totalBuildTimeSeconds = 0;
    for (const lv of remainingLevels) {
      addSeparatedCosts(resourceTotals, lv.build_cost);
      totalBuildTimeSeconds += lv.build_time;
    }
    const inst: InstanceUpgradePlan = {
      instanceIndex: 0,
      currentLevel,
      minSelectableLevel: 1,
      maxAllowedLevel,
      upgradableMaxLevel: maxAllowedLevel,
      effectiveTargetLevel,
      remainingLevels,
      remainingCount: remainingLevels.length,
      armoryBlockedCount: 0,
      nextBlockedArmoryRequired: null,
      resourceTotals,
      totalBuildTimeSeconds,
    };

    return {
      item,
      unlocked: true,
      usesArmoryCap: false,
      unlockHqRequired: 1,
      unlockArmoryRequired: null,
      instanceCount: 1,
      unlockedMineQuantity: null,
      maxAllowedLevel,
      upgradableMaxLevel: maxAllowedLevel,
      customTargetLevel,
      effectiveTargetLevel,
      instances: [inst],
      totalRemainingUpgrades: inst.remainingCount,
      armoryBlockedCount: 0,
      totalCompletedLevels: currentLevel,
      totalTargetLevels: maxAllowedLevel,
      resourceTotals,
      totalBuildTimeSeconds,
      isFullyMaxedForCap: currentLevel >= maxAllowedLevel,
    };
  }

  let unlocked = true;
  let unlockHqRequired: number | null = null;
  let unlockArmoryRequired: number | null = null;
  let instanceCount = 1;
  let unlockedMineQuantity: number | null = null;
  let maxAllowedLevel = 0;
  let upgradableMaxLevel = 0;
  let usesArmoryCap = false;

  if (item.category === 'buildings') {
    const qty = getUnlockedQuantityAtHq(item, hqLevel) ?? 0;
    unlockHqRequired =
      item.hqUnlockSteps[0]?.hqLevel ?? item.levels[0]?.required_hq ?? 1;
    unlocked = qty > 0;
    instanceCount = qty;
    maxAllowedLevel = unlocked ? getMaxLevelForHq(item, hqLevel) : 0;
    upgradableMaxLevel = maxAllowedLevel;
  } else if (item.category === 'heroes') {
    unlockHqRequired = item.levels[0]?.required_hq ?? 1;
    maxAllowedLevel = getMaxLevelForHq(item, hqLevel);
    upgradableMaxLevel = maxAllowedLevel;
    unlocked = maxAllowedLevel > 0;
    instanceCount = unlocked ? 1 : 0;
  } else if (item.category === 'mines') {
    usesArmoryCap = true;
    const qty = getUnlockedQuantityAtHq(item, hqLevel) ?? 0;
    unlockHqRequired = item.hqUnlockSteps[0]?.hqLevel ?? null;
    unlockedMineQuantity = qty;
    unlocked = qty > 0;
    maxAllowedLevel = unlocked
      ? getMaxLevelForArmory(item, maxArmoryForHq)
      : 0;
    upgradableMaxLevel = unlocked
      ? Math.min(
          maxAllowedLevel,
          getMaxLevelForArmory(item, currentArmoryLevel),
        )
      : 0;
    instanceCount = unlocked ? 1 : 0;
  } else {
    // troops e gunboat_abilities: o QG libera até o Armory máximo do QG;
    // o Armory atual libera upgrades até required_armory <= currentArmoryLevel,
    // e o restante até o teto do QG aparece bloqueado em vermelho.
    usesArmoryCap = true;
    unlockArmoryRequired = item.levels[0]?.required_armory ?? 0;
    maxAllowedLevel = getMaxLevelForArmory(item, maxArmoryForHq);
    upgradableMaxLevel = Math.min(
      maxAllowedLevel,
      getMaxLevelForArmory(item, currentArmoryLevel),
    );
    unlocked = maxAllowedLevel > 0;
    instanceCount = unlocked ? 1 : 0;
  }

  const customTargetLevel =
    unlocked &&
    stored.customTargetLevel !== null &&
    stored.customTargetLevel >= 1 &&
    stored.customTargetLevel <= maxAllowedLevel
      ? stored.customTargetLevel
      : null;

  const effectiveTargetLevel = unlocked
    ? (customTargetLevel ?? maxAllowedLevel)
    : 0;

  const minSelectableLevel = Math.min(item.initialLevel, upgradableMaxLevel);

  const instances: InstanceUpgradePlan[] = [];
  const groupResourceTotals: SeparatedResourceTotals = {};
  let groupTotalBuildTimeSeconds = 0;
  let totalRemainingUpgrades = 0;
  let groupArmoryBlockedCount = 0;
  let totalCompletedLevels = 0;
  let totalTargetLevels = 0;

  for (let idx = 0; idx < instanceCount; idx++) {
    const rawLevel = stored.instanceLevels[idx] ?? item.initialLevel;
    // Limita o nível atual ao máximo efetivamente liberado (QG para prédios/heróis; Armory atual para tropas/canhoneira/minas)
    const currentLevel = Math.max(
      minSelectableLevel,
      Math.min(rawLevel, upgradableMaxLevel),
    );
    const instTarget = Math.max(currentLevel, effectiveTargetLevel);

    // Garante filtragem nível a nível contra o requisito de QG (ou Armory máximo do QG)
    const remainingLevels: StaticLevelData[] = item.levels.filter((lv) => {
      if (lv.level <= currentLevel || lv.level > instTarget) return false;
      if (usesArmoryCap) {
        return (
          lv.required_armory !== undefined &&
          lv.required_armory <= maxArmoryForHq
        );
      }
      return lv.required_hq !== undefined && lv.required_hq <= hqLevel;
    });

    const instResources: SeparatedResourceTotals = {};
    let instBuildTime = 0;
    let instArmoryBlocked = 0;
    let nextBlockedArmoryRequired: number | null = null;

    for (const lv of remainingLevels) {
      addSeparatedCosts(instResources, lv.build_cost);
      instBuildTime += lv.build_time;
      if (
        usesArmoryCap &&
        lv.required_armory !== undefined &&
        lv.required_armory > currentArmoryLevel
      ) {
        instArmoryBlocked += 1;
        if (nextBlockedArmoryRequired === null) {
          nextBlockedArmoryRequired = lv.required_armory;
        }
      }
    }

    addSeparatedCosts(groupResourceTotals, instResources);
    groupTotalBuildTimeSeconds += instBuildTime;
    totalRemainingUpgrades += remainingLevels.length;
    groupArmoryBlockedCount += instArmoryBlocked;
    totalCompletedLevels += currentLevel;
    totalTargetLevels += instTarget;

    instances.push({
      instanceIndex: idx,
      currentLevel,
      minSelectableLevel,
      maxAllowedLevel,
      upgradableMaxLevel,
      effectiveTargetLevel: instTarget,
      remainingLevels,
      remainingCount: remainingLevels.length,
      armoryBlockedCount: instArmoryBlocked,
      nextBlockedArmoryRequired,
      resourceTotals: instResources,
      totalBuildTimeSeconds: instBuildTime,
    });
  }

  return {
    item,
    unlocked,
    usesArmoryCap,
    unlockHqRequired,
    unlockArmoryRequired,
    instanceCount,
    unlockedMineQuantity,
    maxAllowedLevel,
    upgradableMaxLevel,
    customTargetLevel,
    effectiveTargetLevel,
    instances,
    totalRemainingUpgrades,
    armoryBlockedCount: groupArmoryBlockedCount,
    totalCompletedLevels,
    totalTargetLevels,
    resourceTotals: groupResourceTotals,
    totalBuildTimeSeconds: groupTotalBuildTimeSeconds,
    isFullyMaxedForCap: unlocked && totalRemainingUpgrades === 0,
  };
}

export function computeSectionTotals(
  groups: ItemGroupPlan[],
): SectionAggregateTotals {
  const resourceTotals: SeparatedResourceTotals = {};
  let totalRemainingUpgrades = 0;
  let armoryBlockedCount = 0;
  let totalCompletedLevels = 0;
  let totalTargetLevels = 0;
  let totalBuildTimeSeconds = 0;

  for (const group of groups) {
    if (!group.unlocked || group.item.id === HQ_ITEM_ID) continue;
    addSeparatedCosts(resourceTotals, group.resourceTotals);
    totalRemainingUpgrades += group.totalRemainingUpgrades;
    armoryBlockedCount += group.armoryBlockedCount;
    totalCompletedLevels += group.totalCompletedLevels;
    totalTargetLevels += group.totalTargetLevels;
    totalBuildTimeSeconds += group.totalBuildTimeSeconds;
  }

  return {
    groups,
    totalRemainingUpgrades,
    armoryBlockedCount,
    totalCompletedLevels,
    totalTargetLevels,
    resourceTotals,
    totalBuildTimeSeconds,
  };
}

export function getPresentResourceKeys(
  costs: SeparatedResourceTotals,
): StaticResourceKey[] {
  return RESOURCE_ORDER.filter(
    (key) => costs[key] !== undefined && (costs[key] ?? 0) > 0,
  );
}

export function getAllDeclaredResourceKeys(
  costs: SeparatedResourceTotals,
): StaticResourceKey[] {
  return RESOURCE_ORDER.filter((key) => costs[key] !== undefined);
}

export function getCategoryLabel(category: StaticCategoryKey): string {
  return (
    STATIC_CATEGORIES.find((c) => c.key === category)?.labelPt ?? category
  );
}

export function getSectionMeta(section: TrackerSectionKey) {
  return (
    TRACKER_SECTIONS.find((s) => s.key === section) ?? TRACKER_SECTIONS[0]
  );
}
