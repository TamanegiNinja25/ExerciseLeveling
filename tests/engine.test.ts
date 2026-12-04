import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDays, diffDays, monthGrid } from '../src/engine/dates';
import { createInitialData, rollover, setTaskDone, startGame } from '../src/engine/game';
import { blendDiet, computeIntensity, dietModifier, nextProgression, projectIntensity } from '../src/engine/intensity';
import { grantXp, loseXp, rankForLevel, xpToNext } from '../src/engine/leveling';
import { computeTargets, type DayTotals } from '../src/engine/nutrition';
import { generateDailyTasks } from '../src/engine/quests';
import { getExercise } from '../src/data/exercises';
import type { FoodEntry, GameData, Profile } from '../src/engine/types';

const START = '2026-01-05'; // a Monday

function profile(over: Partial<Profile> = {}): Profile {
  return {
    name: 'Tester', sex: 'male', age: 30, heightCm: 175, weightKg: 75, activity: 'moderate',
    fitness: 'beginner', goal: 'general', equipment: 'none', restDays: [], reminderHour: 7,
    reminderMinute: 0, createdAt: START, ...over,
  };
}

function newGame(over: Partial<Profile> = {}): GameData {
  const d = createInitialData();
  startGame(d, profile(over));
  return d;
}

function clearDay(d: GameData, date: string) {
  for (const t of d.days[date].tasks) setTaskDone(d, date, t.id, t.target);
}

/** Logs `kcal` split across breakfast, lunch and dinner. */
function logThreeMeals(d: GameData, date: string, kcal: number, tag: FoodEntry['tag'] = 'whole') {
  for (const meal of ['breakfast', 'lunch', 'dinner'] as const) {
    d.foods.push({ id: `${date}_${meal}`, date, name: meal, kcal: kcal / 3, protein: 0, carbs: 0, fat: 0, tag, meal, time: 0 });
  }
}

const totals = (o: Partial<DayTotals>): DayTotals => ({ kcal: 0, protein: 0, carbs: 0, fat: 0, entries: 1, processed: 0, ...o });

test('dates: arithmetic and month grid', () => {
  assert.equal(addDays('2026-01-31', 1), '2026-02-01');
  assert.equal(diffDays('2026-03-01', '2026-03-31'), 30);
  const grid = monthGrid(2026, 1); // Feb 2026 starts on Sunday
  assert.equal(grid[0], '2026-02-01');
  assert.equal(grid.length % 7, 0);
});

test('leveling: xp curve, multi-level gain, rank thresholds, no de-level', () => {
  const d = createInitialData();
  assert.equal(xpToNext(1), 125);
  grantXp(d, xpToNext(1) + xpToNext(2) + 10, START);
  assert.equal(d.level, 3);
  assert.equal(d.xp, 10);
  assert.equal(d.statPoints, 6);
  assert.equal(loseXp(d, 1000), 10);
  assert.equal(d.level, 3);
  assert.equal(rankForLevel(9), 'E');
  assert.equal(rankForLevel(10), 'D');
  assert.equal(rankForLevel(70), 'S');
});

test('nutrition: Mifflin–St Jeor targets', () => {
  const t = computeTargets(profile());
  assert.equal(t.bmr, Math.round(10 * 75 + 6.25 * 175 - 5 * 30 + 5));
  assert.equal(t.kcal, Math.round(t.bmr * 1.55));
  assert.equal(t.protein, Math.round(75 * 1.4));
});

test('diet modifier: surplus raises, under-fuelling lowers, junk is taxed', () => {
  const targets = computeTargets(profile());
  assert.equal(dietModifier({ ...totals({}), entries: 0 }, targets, 'general').value, 0.05);
  assert.equal(dietModifier(totals({ kcal: targets.kcal }), targets, 'general').value, 0);
  const surplus = dietModifier(totals({ kcal: targets.kcal * 1.5 }), targets, 'general').value;
  assert.equal(surplus, 0.3);
  const bulk = dietModifier(totals({ kcal: targets.kcal * 1.5 }), targets, 'build_muscle').value;
  assert.equal(bulk, 0.15);
  assert.equal(dietModifier(totals({ kcal: targets.kcal * 0.5 }), targets, 'general').value, -0.15);
  const junk = dietModifier(totals({ kcal: targets.kcal, processed: 10 }), targets, 'general').value;
  assert.equal(junk, 0.15);
});

test('diet modifier: an unfinished day is not treated as under-fuelled', () => {
  const targets = computeTargets(profile());
  const lunchOnly = totals({ kcal: targets.kcal * 0.3 });
  assert.equal(dietModifier(lunchOnly, targets, 'general').value, -0.15);
  assert.equal(dietModifier(lunchOnly, targets, 'general', true).value, 0);
  // A surplus already eaten still counts mid-day.
  assert.equal(dietModifier(totals({ kcal: targets.kcal * 1.5 }), targets, 'general', true).value, 0.3);
});

test('diet blend: 50/30/20 weighted average, renormalised for short history', () => {
  assert.equal(blendDiet([]), 0);
  assert.equal(blendDiet([0.3]), 0.3);
  assert.ok(Math.abs(blendDiet([0.3, 0]) - 0.1875) < 1e-9); // 0.15 / 0.8
  assert.ok(Math.abs(blendDiet([0.33, 0, -0.15]) - 0.135) < 1e-9);
  assert.ok(Math.abs(blendDiet([0.1, 0.1, 0.1, 9]) - 0.1) < 1e-9); // only 3 days count
});

test('game: one feast is spread across the next three days', () => {
  const d = newGame();
  const targets = computeTargets(d.profile!);
  const day1 = addDays(START, 1);
  // Normal days around a single feast on day 3, each eaten as 3 main meals (+3% regular-meal bonus).
  const log = [[START, 1], [day1, 1], [addDays(START, 2), 1.5], [addDays(START, 3), 1], [addDays(START, 4), 1]] as const;
  for (const [date, ratio] of log) logThreeMeals(d, date, targets.kcal * ratio);
  const diets = [3, 4, 5].map((n) => computeIntensity(d, addDays(START, n)).diet);
  // Daily values: normal 0.03, feast 0.33 → weighted 50/30/20 as the feast ages.
  assert.deepEqual(diets, [0.18, 0.12, 0.09]);
});

test('quests: targets scale with intensity', () => {
  const p = profile();
  const base = generateDailyTasks(p, 1, false);
  const hard = generateDailyTasks(p, 1.5, false);
  assert.equal(base[0].target, 10);
  assert.equal(hard[0].target, 15);
  assert.equal(generateDailyTasks(p, 2, true)[0].exerciseId, 'walk');
});

test('progression: clamps to floor and cap', () => {
  assert.equal(nextProgression(1, 'missed'), 1);
  assert.equal(nextProgression(1, 'cleared'), 1.02);
  assert.equal(nextProgression(2.5, 'cleared'), 2.5);
});

test('game: clearing grants XP and streak; progression rises after rollover', () => {
  const d = newGame();
  clearDay(d, START);
  assert.equal(d.days[START].claimed, true);
  assert.equal(d.streak, 1);
  assert.ok(d.totalXp > 0);
  rollover(d, addDays(START, 1));
  assert.equal(d.days[START].status, 'cleared');
  assert.equal(d.progression, 1.02);
  assert.equal(d.days[addDays(START, 1)].intensity.base, 1.02);
});

test('game: first day is a grace day; later misses cost XP and spawn a penalty quest', () => {
  const d = newGame();
  rollover(d, addDays(START, 1));
  assert.equal(d.days[START].status, 'missed');
  assert.equal(d.days[START].xpDelta, 0);
  assert.equal(d.days[addDays(START, 1)].penaltyTasks.length, 0);

  const day2 = addDays(START, 1);
  clearDay(d, day2);
  const xpBefore = d.xp;
  rollover(d, addDays(START, 3)); // day 3 missed (app not opened)
  const day3 = d.days[addDays(START, 2)];
  assert.equal(day3.status, 'missed');
  assert.ok(day3.xpDelta < 0);
  assert.ok(d.xp < xpBefore);
  assert.equal(d.streak, 0);

  const day4 = d.days[addDays(START, 3)];
  assert.ok(day4.penaltyTasks.length > 0);
  assert.equal(day4.intensity.penalty, 0.1);
});

test('game: diet logged yesterday changes today\'s intensity', () => {
  const d = newGame();
  const targets = computeTargets(d.profile!);
  logThreeMeals(d, START, targets.kcal * 1.5, 'processed');
  clearDay(d, START);
  const projected = projectIntensity(d, addDays(START, 1), 'cleared');
  rollover(d, addDays(START, 1));
  const today = d.days[addDays(START, 1)];
  // surplus +30%, 3 processed items +9%, all 3 main meals +3%
  assert.equal(today.intensity.diet, 0.42);
  assert.equal(today.intensity.total, projected.total);
  assert.equal(today.intensity.total, computeIntensity(d, addDays(START, 1)).total);
  assert.ok(today.intensity.total > 1.3);
});

test('game: rest days never penalise', () => {
  const d = newGame({ restDays: [2] }); // Tuesdays
  clearDay(d, START);
  rollover(d, addDays(START, 2)); // Tuesday untouched
  const tue = d.days[addDays(START, 1)];
  assert.equal(tue.isRest, true);
  assert.equal(tue.status, 'rest');
  assert.equal(d.streak, 1);
});

// ── v1.2: points, ranks, weekly updates, meal plans, data integrity ────────
import { FOOD_PRESETS } from '../src/data/foods';
import { CATEGORY_INFO, EXERCISES, ladder, maxTierForRank, type ExerciseCategory } from '../src/data/exercises';
import { WORKOUTS } from '../src/data/workouts';
import { distribute } from '../src/engine/points';
import { computeReadiness, isEligible, nextMonday, READINESS_PASS } from '../src/engine/ranks';
import { migrate } from '../src/engine/migrate';
import { buildMealPlan, slotForTime } from '../src/engine/nutrition';

test('points: distribute is proportional and exact (largest remainder)', () => {
  const tasks = [{ stat: 'str' }, { stat: 'end' }, { stat: 'vit' }, { stat: 'agi' }, { stat: 'agi' }] as const;
  const split = distribute(6, [...tasks]);
  assert.equal(Object.values(split).reduce((a, b) => a + (b ?? 0), 0), 6);
  assert.equal(split.agi, 3); // 2/5 of 6 = 2.4 → largest remainder wins the spare point
  assert.deepEqual(distribute(0, [...tasks]), {});
});

test('points: level-up points auto-allocate when the quest is cleared', () => {
  const d = newGame();
  d.statPoints = 3;
  const before = { ...d.stats };
  clearDay(d, START);
  assert.equal(d.statPoints, 0);
  const gained = (Object.keys(d.stats) as (keyof typeof before)[]).reduce((a, k) => a + d.stats[k] - before[k], 0);
  // +1 per trained stat from clearing (4 distinct stats) + 3 auto-allocated (+ any from a level-up on this clear).
  assert.ok(gained >= 7);
  assert.ok(d.messages.some((m) => m.title === 'Stats auto-allocated'));
});

test('points: halfway bonus is paid once per day; achievements pay bonus points', () => {
  const d = newGame();
  const tasks = d.days[START].tasks;
  setTaskDone(d, START, tasks[0].id, tasks[0].target);
  setTaskDone(d, START, tasks[1].id, tasks[1].target);
  setTaskDone(d, START, tasks[2].id, tasks[2].target);
  const afterHalf = d.bonusPoints;
  assert.ok(afterHalf >= 1);
  setTaskDone(d, START, tasks[2].id, 0);
  setTaskDone(d, START, tasks[2].id, tasks[2].target);
  assert.equal(d.days[START].milestones!.filter((m) => m === 'half').length, 1);
});

function logGoodDay(d: GameData, date: string) {
  const t = computeTargets(d.profile!);
  d.foods.push({ id: `g_${date}`, date, name: 'Plan', kcal: t.kcal, protein: t.protein, carbs: 0, fat: 0, tag: 'whole', time: 0 });
}

test('ranks: level only makes you eligible; a strong week promotes on Monday', () => {
  const d = newGame();
  grantXp(d, 50_000, START);
  assert.ok(d.level >= 10);
  assert.equal(d.rank, 'E');
  assert.ok(isEligible(d));
  assert.ok(d.messages.some((m) => m.title.startsWith('Rank trial unlocked')));
  for (let i = 0; i < 7; i++) {
    const day = addDays(START, i);
    rollover(d, day);
    clearDay(d, day);
    logGoodDay(d, day);
  }
  const monday = nextMonday(START);
  rollover(d, monday);
  assert.equal(d.lastWeeklyUpdate, monday);
  const report = d.weekly[0];
  assert.ok(report.readiness.factor >= READINESS_PASS, `factor ${report.readiness.factor}`);
  assert.deepEqual(report.review, { from: 'E', to: 'D', passed: true });
  assert.equal(d.rank, 'D'); // one rank per weekly update, even if level qualifies for more
});

test('ranks: a weak week fails the trial and is re-checked the following Monday', () => {
  const d = newGame();
  grantXp(d, 50_000, START);
  rollover(d, nextMonday(START)); // nothing cleared all week
  assert.equal(d.rank, 'E');
  assert.equal(d.weekly[0].review!.passed, false);
  assert.ok(d.weekly[0].readiness.tips.length > 0);
  // Strong second week → promoted at the next update.
  const m1 = nextMonday(START);
  for (let i = 0; i < 7; i++) {
    const day = addDays(m1, i);
    rollover(d, day);
    clearDay(d, day);
    logGoodDay(d, day);
  }
  rollover(d, addDays(m1, 7));
  assert.equal(d.weekly.length, 2);
  assert.equal(d.rank, 'D');
});

test('ranks: readiness components are each 0–1 and weighted into 0–100', () => {
  const d = newGame();
  const r = computeReadiness(d, START, addDays(START, 6));
  for (const v of Object.values(r.breakdown)) assert.ok(v >= 0 && v <= 1);
  assert.ok(r.factor >= 0 && r.factor <= 100);
});

test('migrate v1 → v2: unspent points become bonus, rank kept, no weekly backlog', () => {
  const old: Record<string, unknown> = { ...createInitialData(), level: 22, statPoints: 30, profile: profile() };
  delete old.bonusPoints; delete old.rank; delete old.weekly; delete old.lastWeeklyUpdate;
  const d = migrate(old, 1, '2026-12-03'); // a Thursday
  assert.equal(d.bonusPoints, 30);
  assert.equal(d.statPoints, 0);
  assert.equal(d.rank, 'C');
  assert.equal(d.lastWeeklyUpdate, '2026-11-30'); // that week's Monday
});

test('meal plan: 4 time-of-day slots with options near each slot target', () => {
  const targets = computeTargets(profile({ goal: 'lose_fat' }));
  const plan = buildMealPlan(targets, 'lose_fat', 3);
  assert.deepEqual(plan.map((p) => p.slot), ['breakfast', 'lunch', 'dinner', 'snack']);
  for (const slot of plan) {
    assert.equal(slot.options.length, 3);
    for (const o of slot.options) {
      assert.ok(Math.abs(o.kcal - slot.targetKcal) / slot.targetKcal < 0.35, `${slot.slot}: ${o.kcal} vs ${slot.targetKcal}`);
      assert.ok(o.items.every((f) => f.meals.includes(slot.slot)));
    }
  }
  assert.equal(slotForTime(new Date(2026, 0, 1, 8)), 'breakfast');
  assert.equal(slotForTime(new Date(2026, 0, 1, 19)), 'dinner');
  assert.equal(slotForTime(new Date(2026, 0, 1, 15, 30)), 'snack');
});

test('data: foods, exercise ladders, tutorials and workout references are valid', () => {
  assert.ok(FOOD_PRESETS.length >= 100);
  assert.equal(new Set(FOOD_PRESETS.map((f) => f.name)).size, FOOD_PRESETS.length);
  for (const f of FOOD_PRESETS) assert.ok(f.meals.length > 0 && f.meals.every(Boolean), f.name);
  assert.equal(new Set(EXERCISES.map((e) => e.id)).size, EXERCISES.length);
  for (const cat of Object.keys(CATEGORY_INFO) as ExerciseCategory[]) {
    const tiers = new Set(ladder(cat).map((e) => e.tier));
    for (let t = 1; t <= 6; t++) assert.ok(tiers.has(t as 1), `${cat} missing tier ${t}`);
  }
  for (const e of EXERCISES) assert.ok(e.tutorial.steps.length >= 3 && e.tutorial.mistakes.length >= 1, e.id);
  for (const w of WORKOUTS) for (const s of w.steps) assert.doesNotThrow(() => getExercise(s.exerciseId));
  assert.equal(maxTierForRank('E'), 2);
  assert.equal(maxTierForRank('S'), 6);
});

// ── v1.3: meal rhythm, dish categories, update checks ─────────────────────
import { mealRhythm } from '../src/engine/nutrition';
import { compareVersions, isNewer, plainNotes } from '../src/engine/version';
import { CUISINE_LABEL, GROUP_INFO } from '../src/data/foods';

test('meal rhythm: all 3 main meals +3%, each skipped main meal −4%', () => {
  assert.equal(mealRhythm(['breakfast', 'lunch', 'dinner']).value, 0.03);
  assert.equal(mealRhythm(['breakfast', 'lunch', 'dinner', 'snack']).level, 'well');
  const noBreakfast = mealRhythm(['lunch', 'dinner']);
  assert.equal(noBreakfast.value, -0.04);
  assert.equal(noBreakfast.slots.find((s) => s.slot === 'breakfast')!.status, 'skipped');
  assert.equal(mealRhythm(['snack']).value, -0.12);
  assert.equal(mealRhythm([]).level, 'unknown');
});

test('meal rhythm: today only counts a meal as skipped once its window has passed', () => {
  const morning = mealRhythm(['breakfast'], true, new Date(2026, 0, 5, 9, 0));
  assert.equal(morning.value, 0);
  assert.equal(morning.level, 'steady');
  const afternoon = mealRhythm(['breakfast'], true, new Date(2026, 0, 5, 16, 0));
  assert.equal(afternoon.value, -0.04); // lunch window (until 15:00) has passed
  assert.equal(afternoon.slots.find((s) => s.slot === 'dinner')!.status, 'pending');
});

test('meal rhythm feeds the diet modifier', () => {
  const targets = computeTargets(profile());
  const base = { kcal: targets.kcal, entries: 3 };
  assert.equal(dietModifier(totals({ ...base, slots: ['breakfast', 'lunch', 'dinner'] }), targets, 'general').value, 0.03);
  assert.equal(dietModifier(totals({ ...base, slots: ['lunch', 'dinner'] }), targets, 'general').value, -0.04);
});

test('foods: Filipino and other dish categories are present and valid', () => {
  for (const name of ['Tocino (100g)', 'Pork sisig (sizzling plate)', 'Tocilog (tocino, garlic rice, egg)', 'Chicken adobo (2 pcs)', 'Sinigang na baboy (1 bowl)', 'Halo-halo']) {
    assert.ok(FOOD_PRESETS.some((f) => f.name === name), name);
  }
  for (const c of Object.keys(CUISINE_LABEL)) assert.ok(FOOD_PRESETS.some((f) => f.cuisine === c), `no foods for cuisine ${c}`);
  for (const g of Object.keys(GROUP_INFO)) assert.ok(FOOD_PRESETS.some((f) => f.group === g), `no foods in group ${g}`);
  assert.ok(FOOD_PRESETS.length >= 500, `only ${FOOD_PRESETS.length} foods`);
});

test('version compare and release notes formatting', () => {
  assert.equal(compareVersions('1.10.0', '1.9.9'), 1);
  assert.equal(compareVersions('v1.2.0', '1.2.0'), 0);
  assert.equal(compareVersions('1.2', '1.2.1'), -1);
  assert.ok(isNewer('1.3.0', '1.2.0'));
  assert.ok(!isNewer('1.2.0', '1.2.0'));
  assert.equal(plainNotes('## Title\n**Bold** and `code` [link](http://x)'), 'Title\nBold and code link');
});

test('foods: 1700+ dishes, drinks and chain items with deep choice for every meal', () => {
  assert.ok(FOOD_PRESETS.length >= 1700 && FOOD_PRESETS.length <= 2500, `${FOOD_PRESETS.length}`);
  for (const meal of ['breakfast', 'lunch', 'dinner', 'snack'] as const) {
    assert.ok(FOOD_PRESETS.filter((f) => f.meals.includes(meal)).length >= 150, `few ${meal} foods`);
  }
  for (const f of FOOD_PRESETS) {
    assert.ok(f.kcal >= 0 && f.protein >= 0 && f.carbs >= 0 && f.fat >= 0, f.name);
    // Macros shouldn't wildly exceed the stated calories (4/4/9 kcal per gram, with slack for fibre and rounding).
    assert.ok(f.protein * 4 + f.carbs * 4 + f.fat * 9 <= f.kcal * 1.35 + 20, `macros too high: ${f.name}`);
  }
});

test('meal plan stays fast with the large food list', () => {
  const t0 = Date.now();
  for (let i = 0; i < 10; i++) buildMealPlan(computeTargets(profile()), 'general', i);
  assert.ok(Date.now() - t0 < 2000, 'meal plan too slow');
});

// ── v1.5: walk/run detection ───────────────────────────────────────────────
import { addFixes, classifySegment, creditSteps, emptySession, haversineKm } from '../src/engine/activity';
import { creditActivity } from '../src/engine/game';
import { weeklyXp } from '../src/engine/social';

/** A straight line north from Manila: `metersPerFix` apart, `sec` apart. */
function path(n: number, metersPerFix: number, sec: number, accuracy = 5) {
  const dLat = metersPerFix / 111_195; // metres per degree of latitude
  return Array.from({ length: n }, (_, i) => ({ lat: 14.5995 + i * dLat, lon: 120.9842, t: 1_700_000_000_000 + i * sec * 1000, accuracy }));
}

test('activity: haversine and speed classification', () => {
  assert.ok(Math.abs(haversineKm({ lat: 0, lon: 0 }, { lat: 0, lon: 1 }) - 111.19) < 0.1);
  const [a, b] = path(2, 30, 10); // 3 m/s → running
  assert.equal(classifySegment(a, b).mode, 'run');
  const [c, d] = path(2, 12, 10); // 1.2 m/s → walking
  assert.equal(classifySegment(c, d).mode, 'walk');
  const [e, f] = path(2, 2, 10); // 0.2 m/s → standing
  assert.equal(classifySegment(e, f).mode, 'still');
  const [g, h] = path(2, 200, 10); // 20 m/s → vehicle
  assert.equal(classifySegment(g, h).mode, 'drive');
  const [i, j] = path(2, 1000, 10); // 100 m/s → GPS glitch
  assert.equal(classifySegment(i, j).mode, 'invalid');
});

test('activity: GPS session accumulates run km and walk time, ignoring bad fixes', () => {
  const s = emptySession(0);
  const run = path(101, 25, 10); // 100 segments × 25 m at 2.5 m/s = 2.5 km running
  const credit = addFixes(s, run);
  assert.ok(Math.abs(s.runKm - 2.5) < 0.01, `${s.runKm}`);
  assert.ok(Math.abs(credit.runKm - 2.5) < 0.01);
  const last = run[run.length - 1];
  const walk = path(61, 10, 10).map((p) => ({ ...p, lat: p.lat + (last.lat - 14.5995), t: last.t + 10_000 + (p.t - 1_700_000_000_000) }));
  addFixes(s, walk); // 60 segments × 10 s at 1 m/s = 10 min walking
  // The speed median lags a couple of fixes behind a change of pace.
  assert.ok(Math.abs(s.walkSec - 610) < 40, `${s.walkSec}`);
  const before = s.points;
  addFixes(s, [{ ...walk[walk.length - 1], t: walk[walk.length - 1].t + 5000, accuracy: 80 }]); // inaccurate fix ignored
  assert.equal(s.points, before);
});

test('activity: step cadence decides running vs walking', () => {
  const run = creditSteps(160 * 5, 300, 175); // 160 spm for 5 min
  assert.ok(run.runKm > 0.8 && run.walkMin === 0);
  const walk = creditSteps(100 * 5, 300, 175); // 100 spm
  assert.equal(walk.runKm, 0);
  assert.equal(walk.walkMin, 5);
  assert.deepEqual(creditSteps(20, 300, 175), { runKm: 0, walkMin: 0, km: 0 }); // fidgeting
});

test('activity: tiny GPS increments fill the Run task without rounding loss', () => {
  const d = newGame();
  const run = d.days[START].tasks.find((t) => t.exerciseId === 'run')!;
  // 400 increments of 5 m = 2.0 km, each far below the 0.01 km task precision.
  for (let i = 0; i < 400; i++) creditActivity(d, START, { runKm: 0.005, walkMin: 0, km: 0.005 });
  assert.ok(Math.abs(d.activity![START].runKm - 2) < 1e-6);
  assert.equal(run.done, Math.min(2, run.done)); // sanity
  assert.ok(run.done >= 1.99, `run task only got ${run.done}`);
  assert.ok(run.done >= run.target); // beginner target is ~1 km → task completes
});

test('activity: walking minutes fill the Walk task on recovery days', () => {
  const d = newGame({ restDays: [1] }); // START is a Monday → recovery day
  const walk = d.days[START].tasks.find((t) => t.exerciseId === 'walk')!;
  for (let i = 0; i < 25; i++) creditActivity(d, START, { runKm: 0, walkMin: 1, km: 0.08 });
  assert.ok(walk.done >= walk.target);
  assert.equal(d.days[START].claimed, d.days[START].tasks.every((t) => t.done >= t.target));
});

test('leaderboard: weekly XP sums the last 7 days and never goes negative', () => {
  const d = newGame();
  d.days[START].xpDelta = 100;
  d.days[addDays(START, -1)] = { ...d.days[START], date: addDays(START, -1), xpDelta: -300 };
  assert.equal(weeklyXp(d, START), 0);
  d.days[addDays(START, -2)] = { ...d.days[START], date: addDays(START, -2), xpDelta: 500 };
  assert.equal(weeklyXp(d, START), 300);
});

// ── v1.6: drive mode, stat boosts, chains & drinks ─────────────────────────
import { startingStats, statBoosts, STAT_BOOST_CAP } from '../src/engine/leveling';
import { boostedAmount } from '../src/engine/quests';
import { BRANDS } from '../src/data/foods';

test('activity: sustained vehicle speed is logged as drive and never credited', () => {
  const s = emptySession(0);
  const drive = path(61, 100, 10); // 10 m/s for 10 min = 6 km in a car
  const credit = addFixes(s, drive);
  assert.equal(s.mode, 'drive');
  assert.ok(Math.abs((s.driveKm ?? 0) - 6) < 0.05, `${s.driveKm}`);
  assert.ok(credit.runKm < 0.3 && s.runKm < 0.3, 'warm-up fixes before the median settles only');
  // Stuck in traffic at a jog's pace: still in the vehicle for the first 90 s.
  const last = drive[drive.length - 1];
  const shift = (pts: ReturnType<typeof path>, from: { lat: number; t: number }) =>
    pts.map((p) => ({ ...p, lat: p.lat + (from.lat - 14.5995), t: from.t + 10_000 + (p.t - 1_700_000_000_000) }));
  const crawl = shift(path(7, 20, 10), last); // 2 m/s for 60 s
  addFixes(s, crawl);
  assert.equal(s.mode, 'drive');
  assert.equal(s.runKm < 0.3, true);
  // Out of the car and walking for 3 min: back on foot after the exit window.
  const walk = shift(path(19, 12, 10), crawl[crawl.length - 1]);
  addFixes(s, walk);
  assert.equal(s.mode, 'walk');
  assert.ok(s.walkSec > 0);
});

test('stat boosts: +1% per point gained in a stat, capped', () => {
  const start = startingStats('beginner');
  assert.deepEqual(statBoosts(start, 'beginner'), { str: 0, agi: 0, end: 0, vit: 0, foc: 0 });
  const b = statBoosts({ ...start, str: start.str + 10, agi: start.agi + 250 }, 'beginner');
  assert.equal(b.str, 0.1);
  assert.equal(b.agi, STAT_BOOST_CAP);
  assert.equal(statBoosts({ ...start, vit: 0 }, 'beginner').vit, 0, 'never negative');
  assert.equal(boostedAmount(20, 'reps', 0.1), 22);
  assert.equal(boostedAmount(20, 'reps', 0), 20);
});

test('stat boosts: STR raises push-ups only', () => {
  const p = profile();
  const plain = generateDailyTasks(p, 1, false);
  const boosted = generateDailyTasks(p, 1, false, { str: 0.1 });
  const push = (ts: typeof plain) => ts.find((t) => t.exerciseId === 'pushup')!;
  assert.equal(push(boosted).target, Math.round(push(plain).target * 1.1));
  assert.equal(push(boosted).boost, 0.1);
  for (const t of boosted) if (t.stat !== 'str') assert.equal(t.target, plain.find((x) => x.id === t.id)!.target, t.id);
});

test('game: allocated stat points make the next quest harder', () => {
  const d = newGame();
  d.stats.str += 20;
  rollover(d, addDays(START, 1));
  const push = d.days[addDays(START, 1)].tasks.find((t) => t.exerciseId === 'pushup');
  assert.equal(push?.boost, 0.2);
});

test('foods: chains, brands and every drink category are present', () => {
  const drinkGroups = (Object.keys(GROUP_INFO) as (keyof typeof GROUP_INFO)[]).filter((g) => GROUP_INFO[g].kind === 'drink');
  assert.ok(drinkGroups.length >= 7);
  for (const g of drinkGroups) assert.ok(FOOD_PRESETS.some((f) => f.group === g), `empty drink group ${g}`);
  const find = (re: RegExp) => FOOD_PRESETS.find((f) => re.test(f.name));
  assert.equal(find(/^Pocari Sweat/)?.group, 'sports_drinks');
  assert.equal(find(/^Red Bull/)?.group, 'energy_drinks');
  assert.equal(find(/^Green tea$/)?.group, 'coffee_tea');
  assert.ok(BRANDS.length >= 100);
  for (const chain of ['Jollibee', "McDonald's", 'Mang Inasal', '7-Eleven']) assert.ok(BRANDS.includes(chain), chain);
  assert.equal(new Set(FOOD_PRESETS.map((f) => f.name.toLowerCase())).size, FOOD_PRESETS.length, 'duplicate names');
  // The meal planner builds meals from food, not drinks.
  for (const slot of buildMealPlan(computeTargets(profile()), 'general', 3))
    for (const o of slot.options) for (const f of o.items) assert.notEqual(GROUP_INFO[f.group].kind, 'drink', f.name);
});
