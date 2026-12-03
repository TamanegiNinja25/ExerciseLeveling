import type { Cuisine, FoodGroup, FoodTag } from '../../engine/types';

/**
 * Compact food row: name, kcal, protein g, carbs g, fat g, tag, group, cuisine,
 * and the meals it suits as letters (B = breakfast, L = lunch, D = dinner, S = snack).
 * Values are typical single servings.
 */
export type Row = [name: string, kcal: number, protein: number, carbs: number, fat: number, tag: FoodTag, group: FoodGroup, cuisine: Cuisine, meals: string];
