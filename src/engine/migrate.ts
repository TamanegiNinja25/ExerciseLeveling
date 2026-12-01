import { addDays, weekday } from './dates';
import { rankForLevel } from './leveling';
import type { DateKey, GameData } from './types';

export const STORE_VERSION = 2;

/**
 * Upgrades persisted state from older app versions.
 * v1 → v2: unspent manual stat points become bonus points, rank is stored
 * (keeping the rank the player already had), and weekly updates start fresh
 * from the most recent Monday so no backlog of reports is generated.
 */
export function migrate(persisted: unknown, version: number, today: DateKey): GameData {
  const d = persisted as GameData & Record<string, unknown>;
  if (version < 2) {
    d.bonusPoints = (d.bonusPoints ?? 0) + (d.statPoints ?? 0);
    d.statPoints = 0;
    d.rank = d.rank ?? rankForLevel(d.level ?? 1);
    d.weekly = d.weekly ?? [];
    const sinceMonday = (weekday(today) + 6) % 7;
    d.lastWeeklyUpdate = d.lastWeeklyUpdate ?? (d.profile ? addDays(today, -sinceMonday) : null);
  }
  return d;
}
