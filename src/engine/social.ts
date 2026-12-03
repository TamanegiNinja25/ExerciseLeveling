import { addDays, todayKey } from './dates';
import type { GameData } from './types';

/** XP earned over the last 7 days (net of penalties, never below 0) — the "improving" board. */
export function weeklyXp(d: GameData, today = todayKey()): number {
  let sum = 0;
  for (let i = 0; i < 7; i++) sum += d.days[addDays(today, -i)]?.xpDelta ?? 0;
  return Math.max(0, sum);
}
