import { FOOD_PRESETS, type FoodPreset } from '../data/foods';
import type { Activity, DateKey, FoodEntry, FoodGroup, Goal, MealSlot, Profile } from './types';

const ACTIVITY_FACTOR: Record<Activity, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

const GOAL_CALORIE_ADJ: Record<Goal, number> = {
  lose_fat: -0.2,
  build_muscle: 0.1,
  endurance: 0.05,
  general: 0,
};

const PROTEIN_PER_KG: Record<Goal, number> = {
  lose_fat: 2.0,
  build_muscle: 2.0,
  endurance: 1.6,
  general: 1.4,
};

export interface Targets {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  waterMl: number;
  bmr: number;
  tdee: number;
}

/** Mifflin–St Jeor BMR → TDEE → goal-adjusted daily targets. */
export function computeTargets(p: Profile): Targets {
  const sexOffset = p.sex === 'male' ? 5 : p.sex === 'female' ? -161 : -78;
  const bmr = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + sexOffset;
  const tdee = bmr * ACTIVITY_FACTOR[p.activity];
  const kcal = Math.round(tdee * (1 + GOAL_CALORIE_ADJ[p.goal]));
  const protein = Math.round(p.weightKg * PROTEIN_PER_KG[p.goal]);
  const fat = Math.round((kcal * 0.25) / 9);
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return { kcal, protein, carbs, fat, waterMl: Math.round(p.weightKg * 35), bmr: Math.round(bmr), tdee: Math.round(tdee) };
}

export interface DayTotals {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  entries: number;
  processed: number;
}

export function totalsFor(foods: FoodEntry[], date: DateKey): DayTotals {
  const t: DayTotals = { kcal: 0, protein: 0, carbs: 0, fat: 0, entries: 0, processed: 0 };
  for (const f of foods) {
    if (f.date !== date) continue;
    t.kcal += f.kcal;
    t.protein += f.protein;
    t.carbs += f.carbs;
    t.fat += f.fat;
    t.entries += 1;
    if (f.tag !== 'whole') t.processed += 1;
  }
  return t;
}

export interface SlotInfo {
  slot: MealSlot;
  label: string;
  icon: string;
  window: string;
}

export const MEAL_SLOTS: SlotInfo[] = [
  { slot: 'breakfast', label: 'Breakfast', icon: 'weather-sunset-up', window: '6:00–10:00' },
  { slot: 'lunch', label: 'Lunch', icon: 'weather-sunny', window: '11:00–14:00' },
  { slot: 'dinner', label: 'Dinner', icon: 'weather-night', window: '17:00–21:00' },
  { slot: 'snack', label: 'Snack', icon: 'cookie', window: 'Between meals / post-workout' },
];

/** Share of the daily calorie target per meal, by goal. */
const SLOT_SHARE: Record<Goal, Record<MealSlot, number>> = {
  lose_fat: { breakfast: 0.25, lunch: 0.35, dinner: 0.3, snack: 0.1 },
  build_muscle: { breakfast: 0.25, lunch: 0.3, dinner: 0.3, snack: 0.15 },
  endurance: { breakfast: 0.3, lunch: 0.3, dinner: 0.3, snack: 0.1 },
  general: { breakfast: 0.25, lunch: 0.35, dinner: 0.3, snack: 0.1 },
};

export function slotShare(goal: Goal, slot: MealSlot): number {
  return SLOT_SHARE[goal][slot];
}

/** The meal you're most likely logging right now. */
export function slotForTime(date = new Date()): MealSlot {
  const h = date.getHours() + date.getMinutes() / 60;
  if (h >= 4 && h < 10.5) return 'breakfast';
  if (h >= 10.5 && h < 15) return 'lunch';
  if (h >= 17 && h < 22) return 'dinner';
  return 'snack';
}

export interface MealOption {
  items: FoodPreset[];
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface SlotPlan extends SlotInfo {
  targetKcal: number;
  options: MealOption[];
}

const MAIN_GROUPS: FoodGroup[] = ['meat', 'seafood', 'dairy_eggs', 'plant_protein', 'supplements'];
const BASE_GROUPS: FoodGroup[] = ['grains', 'fruit'];
const SIDE_GROUPS: FoodGroup[] = ['vegetables', 'fruit', 'nuts_fats', 'dairy_eggs', 'plant_protein'];

function sum(items: FoodPreset[]): MealOption {
  return items.reduce<MealOption>(
    (o, f) => ({ items: o.items, kcal: o.kcal + f.kcal, protein: o.protein + f.protein, carbs: o.carbs + f.carbs, fat: o.fat + f.fat }),
    { items, kcal: 0, protein: 0, carbs: 0, fat: 0 },
  );
}

/** Lower is better: distance from the calorie target plus goal-specific penalties. */
function score(o: MealOption, target: number, goal: Goal): number {
  let s = Math.abs(o.kcal - target) / target;
  const proteinShare = (o.protein * 4) / Math.max(1, o.kcal);
  const carbShare = (o.carbs * 4) / Math.max(1, o.kcal);
  if (goal === 'lose_fat' || goal === 'build_muscle') s += Math.max(0, 0.3 - proteinShare);
  if (goal === 'endurance') s += Math.max(0, 0.5 - carbShare) * 0.6;
  if (goal === 'general') s += Math.max(0, 0.2 - proteinShare) * 0.5;
  for (const f of o.items) s += f.tag === 'processed' ? 0.08 : f.tag === 'sugary' ? 0.25 : 0;
  return s;
}

/**
 * Builds 3 meal options per time of day from the food database, sized to that
 * meal's share of the calorie target and biased toward the goal. `seed`
 * (e.g. the day number) rotates which good options are shown.
 */
export function buildMealPlan(targets: Targets, goal: Goal, seed = 0): SlotPlan[] {
  return MEAL_SLOTS.map((info) => {
    const target = Math.round(targets.kcal * SLOT_SHARE[goal][info.slot]);
    const pool = FOOD_PRESETS.filter((f) => f.meals.includes(info.slot) && f.tag !== 'sugary' && f.kcal > 0);
    const mains = pool.filter((f) => MAIN_GROUPS.includes(f.group));
    const bases = pool.filter((f) => BASE_GROUPS.includes(f.group));
    const sides = pool.filter((f) => SIDE_GROUPS.includes(f.group));

    const combos: MealOption[] = [];
    if (info.slot === 'snack') {
      for (const a of pool) {
        combos.push(sum([a]));
        for (const b of pool) if (b.name > a.name && b.group !== a.group) combos.push(sum([a, b]));
      }
    } else {
      for (const m of mains) {
        combos.push(sum([m]));
        for (const b of bases) {
          if (b === m) continue;
          combos.push(sum([m, b]));
          for (const sd of sides) if (sd !== m && sd !== b && sd.group !== b.group) combos.push(sum([m, b, sd]));
        }
      }
    }

    // Best options, each built around a different first item for variety.
    combos.sort((x, y) => score(x, target, goal) - score(y, target, goal));
    const distinct: MealOption[] = [];
    const usedLead = new Set<string>();
    for (const c of combos) {
      if (usedLead.has(c.items[0].name)) continue;
      usedLead.add(c.items[0].name);
      distinct.push(c);
      if (distinct.length >= 9) break;
    }
    const n = distinct.length;
    const options = n <= 3 ? distinct : [0, 3, 6].map((k) => distinct[(seed + k) % n]);
    return { ...info, targetKcal: target, options };
  });
}

export const GOAL_LABEL: Record<Goal, string> = {
  lose_fat: 'Lose fat',
  build_muscle: 'Build muscle',
  endurance: 'Endurance',
  general: 'General fitness',
};
