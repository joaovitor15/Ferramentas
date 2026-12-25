import type { CocLanguage } from '../../../types/coc';

export function formatProgressBarPct(
  pct: number,
  isDecimalPct: boolean | undefined,
  language: CocLanguage,
): string {
  if (pct >= 100) return '100%';
  if (pct <= 0) return '0%';
  if (isDecimalPct) {
    const fixed = pct.toFixed(1);
    return language === 'pt' ? `${fixed.replace('.', ',')}%` : `${fixed}%`;
  }
  return `${Math.round(pct)}%`;
}
