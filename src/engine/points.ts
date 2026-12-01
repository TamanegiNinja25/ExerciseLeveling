/**
 * Two kinds of stat points:
 *  - `statPoints` come from levelling up and are distributed automatically
 *    when a daily quest is cleared, toward the stats that quest trained.
 *  - `bonusPoints` are earned through progress milestones and are assigned by
 *    the player.
 */
import { pushMessage, STAT_LABELS } from './leveling';
import type { DateKey, DayRecord, GameData, QuestTask, StatKey } from './types';

const TRAINABLE: StatKey[] = ['str', 'agi', 'end', 'vit'];

/**
 * Splits `points` across stats in proportion to how many quest tasks trained
 * each one, using largest-remainder rounding so the total is exact.
 */
export function distribute(points: number, tasks: Pick<QuestTask, 'stat'>[]): Partial<Record<StatKey, number>> {
  if (points <= 0) return {};
  const weights = new Map<StatKey, number>();
  for (const t of tasks) weights.set(t.stat, (weights.get(t.stat) ?? 0) + 1);
  if (weights.size === 0) TRAINABLE.forEach((s) => weights.set(s, 1));
  const total = [...weights.values()].reduce((a, b) => a + b, 0);
  const shares = [...weights.entries()].map(([stat, w]) => {
    const exact = (points * w) / total;
    return { stat, base: Math.floor(exact), rem: exact - Math.floor(exact) };
  });
  let left = points - shares.reduce((a, s) => a + s.base, 0);
  shares.sort((a, b) => b.rem - a.rem || a.stat.localeCompare(b.stat));
  for (const s of shares) {
    if (left <= 0) break;
    s.base += 1;
    left -= 1;
  }
  const out: Partial<Record<StatKey, number>> = {};
  for (const s of shares) if (s.base > 0) out[s.stat] = s.base;
  return out;
}

/** Applies all pending level-up points according to the cleared quest. */
export function autoAllocate(d: GameData, tasks: QuestTask[], date: DateKey): Partial<Record<StatKey, number>> {
  const split = distribute(d.statPoints, tasks);
  if (d.statPoints <= 0) return split;
  for (const [stat, n] of Object.entries(split) as [StatKey, number][]) d.stats[stat] += n;
  const summary = (Object.entries(split) as [StatKey, number][])
    .map(([stat, n]) => `+${n} ${STAT_LABELS[stat].short}`)
    .join(', ');
  pushMessage(d, date, 'points', 'Stats auto-allocated', `${d.statPoints} level-up point${d.statPoints === 1 ? '' : 's'} applied from today's quest: ${summary}.`);
  d.statPoints = 0;
  return split;
}

export function grantBonus(d: GameData, n: number, reason: string, date: DateKey): void {
  if (n <= 0) return;
  d.bonusPoints += n;
  pushMessage(d, date, 'points', `+${n} bonus point${n === 1 ? '' : 's'}`, `${reason} Assign bonus points on the Status screen.`);
}

/** Pays a bonus once per day per milestone key. */
export function milestone(d: GameData, rec: DayRecord, key: string, n: number, reason: string): boolean {
  rec.milestones ??= [];
  if (rec.milestones.includes(key)) return false;
  rec.milestones.push(key);
  grantBonus(d, n, reason, rec.date);
  return true;
}

export function allocateBonus(d: GameData, stat: StatKey): void {
  if (d.bonusPoints <= 0) return;
  d.bonusPoints -= 1;
  d.stats[stat] += 1;
}
