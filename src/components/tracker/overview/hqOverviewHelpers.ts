import type {
  ItemGroupPlan,
  TrackerCatalogItem,
  TrackerSectionKey,
} from '../../../types/tracker';
import { TRACKER_SECTIONS } from '../../../utils/trackerData';

export interface SectionProgressItem {
  key: Exclude<TrackerSectionKey, 'all'>;
  labelPt: string;
  unlockedCount: number;
  completedLevels: number;
  targetLevels: number;
  pct: number;
}

export function computeSectionProgressList(
  allGroups: ItemGroupPlan[],
  hqItemId: number,
): SectionProgressItem[] {
  const sections = TRACKER_SECTIONS.filter(
    (
      s,
    ): s is {
      key: Exclude<TrackerSectionKey, 'all'>;
      labelPt: string;
      columnHeader: string;
    } => s.key !== 'all',
  );

  return sections.map((sec) => {
    const groups = allGroups.filter(
      (g) => g.item.id !== hqItemId && g.item.section === sec.key && g.unlocked,
    );
    let completed = 0;
    let target = 0;
    for (const g of groups) {
      completed += g.totalCompletedLevels;
      target += g.totalTargetLevels;
    }
    const pct = target > 0 ? Math.round((completed / target) * 100) : 0;
    return {
      key: sec.key,
      labelPt: sec.labelPt,
      unlockedCount: groups.length,
      completedLevels: completed,
      targetLevels: target,
      pct,
    };
  });
}

export function getNextHqExtraUnlockNames(
  catalog: TrackerCatalogItem[],
  nextHqLevel: number,
  hqUnlocksIds: Set<number>,
): string[] {
  const names: string[] = [];
  for (const item of catalog) {
    if (item.category === 'buildings') continue;
    if (hqUnlocksIds.has(item.id)) continue;
    const req = item.unlockHq ?? item.levels[0]?.required_hq;
    if (req === nextHqLevel) {
      names.push(item.name);
    }
  }
  return names;
}
