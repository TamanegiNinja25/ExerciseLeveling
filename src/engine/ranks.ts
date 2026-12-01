/**
 * Rank promotion. Reaching a rank's level only makes you *eligible*. Every
 * Monday a weekly update scores the previous 7 days with a 0–100 "level-up
 * factor" (readiness) that estimates whether your body can handle the next
 * rank. 70+ promotes you one rank; otherwise you stay and are re-checked at the
 * next weekly update.
 */
import { addDays, diffDays, formatShort, weekday } from './dates';
import { pushMessage, rankForLevel, rankIndex, RANK_ORDER, uid } from './leveling';
import { computeTargets, totalsFor } from './nutrition';
import { grantBonus } from './points';
import { taskCompletion } from './quests';
import type { DateKey, GameData, Rank, Readiness, ReadinessBreakdown, WeeklyReport } from './types';

export const READINESS_PASS = 70;
export const PROMOTION_BONUS = 3;
export const MAX_REPORTS = 52;

export const READINESS_WEIGHTS: ReadinessBreakdown = {
  consistency: 0.35,
  completion: 0.15,
  load: 0.15,
  nutrition: 0.2,
  recovery: 0.15,
};

export const READINESS_LABEL: Record<keyof ReadinessBreakdown, { name: string; desc: string }> = {
  consistency: { name: 'Consistency', desc: 'Training days where the daily quest was cleared.' },
  completion: { name: 'Completion', desc: 'Average share of each daily quest finished.' },
  load: { name: 'Load tolerance', desc: 'Completion weighted by intensity: hard days count more.' },
  nutrition: { name: 'Nutrition', desc: 'Days with 80–120% of calories and 80%+ of protein.' },
  recovery: { name: 'Recovery', desc: 'Recovery days taken and penalty quests cleared.' },
};

export function nextRank(r: Rank): Rank | null {
  const i = rankIndex(r);
  return i < RANK_ORDER.length - 1 ? RANK_ORDER[i + 1] : null;
}

/** True when your level qualifies for a higher rank than you hold. */
export function isEligible(d: GameData): boolean {
  return rankIndex(rankForLevel(d.level)) > rankIndex(d.rank);
}

/** First Monday strictly after `date`. */
export function nextMonday(date: DateKey): DateKey {
  const offset = ((8 - weekday(date)) % 7) || 7;
  return addDays(date, offset);
}

export function upcomingWeeklyUpdate(d: GameData, today: DateKey): DateKey {
  const created = d.profile?.createdAt ?? today;
  let m = d.lastWeeklyUpdate ? addDays(d.lastWeeklyUpdate, 7) : nextMonday(created);
  while (diffDays(today, m) < 0) m = addDays(m, 7);
  return m;
}

/** Scores the days from `from` to `to` (inclusive). */
export function computeReadiness(d: GameData, from: DateKey, to: DateKey): Readiness {
  const keys: DateKey[] = [];
  for (let k = from; diffDays(k, to) >= 0; k = addDays(k, 1)) keys.push(k);
  const recs = keys.map((k) => d.days[k]).filter((r) => !!r);
  const training = recs.filter((r) => !r.isRest && !r.grace);

  const cleared = training.filter((r) => r.claimed || r.status === 'cleared').length;
  const consistency = training.length ? cleared / training.length : 0;
  const completion = training.length ? training.reduce((a, r) => a + taskCompletion(r.tasks), 0) / training.length : 0;
  const weight = training.reduce((a, r) => a + r.intensity.total, 0);
  const load = weight > 0 ? training.reduce((a, r) => a + taskCompletion(r.tasks) * r.intensity.total, 0) / weight : 0;

  let goodFood = 0;
  if (d.profile) {
    const t = computeTargets(d.profile);
    for (const k of keys) {
      const day = totalsFor(d.foods, k);
      if (day.entries > 0 && day.kcal >= t.kcal * 0.8 && day.kcal <= t.kcal * 1.2 && day.protein >= t.protein * 0.8) goodFood++;
    }
  }
  const nutrition = keys.length ? goodFood / keys.length : 0;

  const restDays = recs.filter((r) => r.isRest);
  const restPart = restDays.length === 0 ? 0.5 : restDays.some((r) => r.claimed) ? 1 : 0.7;
  const penaltyDays = recs.filter((r) => r.penaltyTasks.length > 0);
  const penaltyPart = penaltyDays.length ? penaltyDays.filter((r) => r.penaltyCleared).length / penaltyDays.length : 1;
  const recovery = 0.5 * restPart + 0.5 * penaltyPart;

  const breakdown: ReadinessBreakdown = { consistency, completion, load, nutrition, recovery };
  const factor = Math.round(
    100 * (Object.keys(READINESS_WEIGHTS) as (keyof ReadinessBreakdown)[]).reduce((a, k) => a + READINESS_WEIGHTS[k] * breakdown[k], 0),
  );

  const tips: string[] = [];
  if (consistency < 0.8) tips.push(`Clear more daily quests: ${cleared} of ${training.length} training days cleared.`);
  if (load < 0.8) tips.push('Finish your hardest days; high-intensity days weigh the most.');
  if (nutrition < 0.6) tips.push(`Eat to your targets and log it: ${goodFood} of ${keys.length} days hit calories and protein.`);
  if (recovery < 0.8) tips.push(restDays.length === 0 ? 'Schedule a recovery day in Settings; your body adapts while resting.' : 'Complete recovery days and clear penalty quests.');
  if (completion < 0.85 && consistency >= 0.8) tips.push('Finish every task, not just most of them.');
  if (tips.length === 0) tips.push('Your body is handling the load well. Keep it up.');

  return { factor, breakdown, tips, trainingDays: training.length };
}

/** Readiness over the trailing 7 days ending yesterday — the live preview. */
export function liveReadiness(d: GameData, today: DateKey): Readiness {
  const to = addDays(today, -1);
  const created = d.profile?.createdAt ?? to;
  const from = diffDays(created, addDays(to, -6)) >= 0 ? addDays(to, -6) : created;
  return computeReadiness(d, from, to);
}

function runUpdate(d: GameData, monday: DateKey): WeeklyReport {
  const created = d.profile!.createdAt;
  const to = addDays(monday, -1);
  const from = diffDays(created, addDays(monday, -7)) >= 0 ? addDays(monday, -7) : created;
  const readiness = computeReadiness(d, from, to);

  let cleared = 0, partial = 0, missed = 0, rest = 0, xp = 0, intensitySum = 0, trainingDays = 0;
  for (let k = from; diffDays(k, to) >= 0; k = addDays(k, 1)) {
    const r = d.days[k];
    if (!r) continue;
    xp += r.xpDelta;
    if (r.status === 'cleared') cleared++;
    else if (r.status === 'partial') partial++;
    else if (r.status === 'missed') missed++;
    else if (r.status === 'rest') rest++;
    if (!r.isRest) {
      intensitySum += r.intensity.total;
      trainingDays++;
    }
  }

  let review: WeeklyReport['review'] = null;
  if (isEligible(d)) {
    const target = nextRank(d.rank)!;
    const passed = readiness.factor >= READINESS_PASS;
    review = { from: d.rank, to: target, passed };
    if (passed) {
      d.rank = target;
      pushMessage(d, monday, 'rank', `RANK UP: ${target}-Rank`,
        `Weekly update: level-up factor ${readiness.factor}/100. Your body is ready; ${target}-Rank trials and exercise levels are unlocked.`);
      grantBonus(d, PROMOTION_BONUS, `Promoted to ${target}-Rank.`, monday);
    } else {
      pushMessage(d, monday, 'weekly', `Rank trial: not yet (${readiness.factor}/100)`,
        `${target}-Rank needs a level-up factor of ${READINESS_PASS}. ${readiness.tips[0]} Next check: ${formatShort(addDays(monday, 7))}.`);
    }
  } else {
    pushMessage(d, monday, 'weekly', 'Weekly update',
      `${cleared} cleared, ${missed} missed. Level-up factor ${readiness.factor}/100.`);
  }

  const report: WeeklyReport = {
    id: uid('week'),
    date: monday,
    from,
    to,
    cleared,
    partial,
    missed,
    rest,
    avgIntensity: trainingDays ? Math.round((intensitySum / trainingDays) * 100) / 100 : 0,
    netXp: xp,
    readiness,
    review,
  };
  d.weekly.unshift(report);
  if (d.weekly.length > MAX_REPORTS) d.weekly.length = MAX_REPORTS;
  return report;
}

/** Runs every weekly update (Mondays) that is due on or before `today`. */
export function runWeeklyUpdates(d: GameData, today: DateKey): void {
  if (!d.profile) return;
  let m = d.lastWeeklyUpdate ? addDays(d.lastWeeklyUpdate, 7) : nextMonday(d.profile.createdAt);
  // After a long absence, only the last 8 weeks are evaluated.
  while (diffDays(m, today) > 7 * 8) m = addDays(m, 7);
  while (diffDays(m, today) >= 0) {
    runUpdate(d, m);
    d.lastWeeklyUpdate = m;
    m = addDays(m, 7);
  }
}
