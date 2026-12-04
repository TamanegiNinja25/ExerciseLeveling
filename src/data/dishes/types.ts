import type { Cuisine, FoodGroup, FoodTag } from '../../engine/types';

/**
 * Compact food row: name, kcal, protein g, carbs g, fat g, tag, group, cuisine,
 * the meals it suits as letters (B = breakfast, L = lunch, D = dinner, S = snack),
 * and optionally the brand or chain. Values are typical single servings and
 * approximate; branded items vary by country and recipe.
 */
export type Row = [name: string, kcal: number, protein: number, carbs: number, fat: number, tag: FoodTag, group: FoodGroup, cuisine: Cuisine, meals: string, brand?: string];
