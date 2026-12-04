import type { CatchItem } from './types';

export type Warning = { kind: 'size' | 'season'; message: string };

function inClosedSeason(caughtAt: string, start: string, end: string) {
  const md = caughtAt.slice(5, 10); // 'YYYY-MM-DD' → 'MM-DD'
  return start <= end
    ? md >= start && md <= end // 같은 해 안의 기간 (예: 06-01 ~ 07-31)
    : md >= start || md <= end; // 연말을 넘기는 기간 (예: 12-01 ~ 01-31)
}

export function getWarnings(item: CatchItem): Warning[] {
  const warnings: Warning[] = [];

  if (
    item.length_cm != null &&
    item.species_min_length_cm != null &&
    item.length_cm < item.species_min_length_cm
  ) {
    const type = item.species_length_type ? ` (${item.species_length_type} 기준)` : '';
    warnings.push({
      kind: 'size',
      message: `금지체장 미만: 등록된 기준 ${item.species_min_length_cm}cm${type}보다 작습니다`,
    });
  }

  if (
    item.species_closed_start &&
    item.species_closed_end &&
    inClosedSeason(item.caught_at, item.species_closed_start, item.species_closed_end)
  ) {
    warnings.push({
      kind: 'season',
      message: `금어기(${item.species_closed_start} ~ ${item.species_closed_end})에 해당하는 날짜입니다`,
    });
  }

  return warnings;
}