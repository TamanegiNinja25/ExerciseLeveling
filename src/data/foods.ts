import type { Cuisine, FoodGroup, FoodTag, MealSlot } from '../engine/types';

export interface FoodPreset {
  name: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  tag: FoodTag;
  group: FoodGroup;
  cuisine: Cuisine;
  /** Meals this food suits, used for meal-plan suggestions and filtering. */
  meals: MealSlot[];
}

export const TAG_LABEL: Record<FoodTag, string> = {
  whole: 'Whole food',
  processed: 'Processed',
  sugary: 'Sugary',
};

export const GROUP_INFO: Record<FoodGroup, { label: string; icon: string }> = {
  grains: { label: 'Grains & starches', icon: 'rice' },
  meat: { label: 'Meat & poultry', icon: 'food-drumstick' },
  seafood: { label: 'Fish & seafood', icon: 'fish' },
  dairy_eggs: { label: 'Eggs & dairy', icon: 'egg' },
  plant_protein: { label: 'Plant protein', icon: 'sprout' },
  vegetables: { label: 'Vegetables', icon: 'carrot' },
  fruit: { label: 'Fruit', icon: 'food-apple' },
  nuts_fats: { label: 'Nuts & healthy fats', icon: 'peanut' },
  drinks: { label: 'Drinks', icon: 'cup' },
  snacks_sweets: { label: 'Snacks & sweets', icon: 'cookie' },
  supplements: { label: 'Supplements', icon: 'bottle-tonic-plus' },
};

export const CUISINE_LABEL: Record<Cuisine, string> = {
  home: 'Home-cooked',
  japanese: 'Japanese',
  asian: 'Asian',
  western: 'Western',
  fast_food: 'Fast food',
  convenience: 'Convenience store',
  cafe: 'Café & bakery',
};

export const MEAL_LETTER: Record<string, MealSlot> = { B: 'breakfast', L: 'lunch', D: 'dinner', S: 'snack' };

type Row = [name: string, kcal: number, protein: number, carbs: number, fat: number, tag: FoodTag, group: FoodGroup, cuisine: Cuisine, meals: string];

// prettier-ignore
const ROWS: Row[] = [
  // Grains & starches
  ['White rice (1 bowl)', 240, 4, 53, 0, 'whole', 'grains', 'japanese', 'LD'],
  ['Brown rice (1 bowl)', 218, 5, 46, 2, 'whole', 'grains', 'home', 'LD'],
  ['Oatmeal (60g dry)', 228, 8, 40, 4, 'whole', 'grains', 'home', 'B'],
  ['Overnight oats with milk', 320, 13, 50, 8, 'whole', 'grains', 'home', 'B'],
  ['Whole-grain bread (2 slices)', 160, 8, 28, 2, 'whole', 'grains', 'home', 'BL'],
  ['White toast (2 slices)', 180, 6, 34, 2, 'processed', 'grains', 'cafe', 'B'],
  ['Sweet potato (200g)', 172, 3, 40, 0, 'whole', 'grains', 'home', 'LDS'],
  ['Baked potato (200g)', 186, 5, 42, 0, 'whole', 'grains', 'western', 'LD'],
  ['Whole-wheat pasta (cooked, 200g)', 300, 12, 60, 2, 'whole', 'grains', 'western', 'LD'],
  ['Quinoa (cooked, 185g)', 222, 8, 39, 4, 'whole', 'grains', 'home', 'LD'],
  ['Soba noodles (cooked, 200g)', 198, 10, 42, 0, 'whole', 'grains', 'japanese', 'LD'],
  ['Udon noodles (cooked, 250g)', 260, 7, 54, 1, 'processed', 'grains', 'japanese', 'LD'],
  ['Granola (50g)', 240, 5, 32, 10, 'processed', 'grains', 'home', 'BS'],
  ['Whole-grain cereal with milk', 250, 10, 42, 5, 'processed', 'grains', 'home', 'B'],
  ['Corn tortilla (2)', 104, 3, 22, 1, 'whole', 'grains', 'western', 'LD'],
  ['Bagel', 270, 10, 53, 2, 'processed', 'grains', 'cafe', 'B'],
  ['Rice cakes (2)', 70, 2, 15, 0, 'processed', 'grains', 'convenience', 'S'],
  // Meat & poultry
  ['Chicken breast (150g)', 248, 46, 0, 5, 'whole', 'meat', 'home', 'LD'],
  ['Chicken thigh, skinless (150g)', 285, 37, 0, 15, 'whole', 'meat', 'home', 'LD'],
  ['Turkey breast (150g)', 200, 43, 0, 2, 'whole', 'meat', 'western', 'LD'],
  ['Lean beef steak (200g)', 400, 52, 0, 20, 'whole', 'meat', 'western', 'D'],
  ['Beef steak, ribeye (200g)', 540, 48, 0, 38, 'whole', 'meat', 'western', 'D'],
  ['Lean ground beef (150g)', 330, 39, 0, 19, 'whole', 'meat', 'home', 'LD'],
  ['Pork loin (150g)', 290, 41, 0, 13, 'whole', 'meat', 'home', 'LD'],
  ['Ham slices (60g)', 70, 11, 1, 2, 'processed', 'meat', 'western', 'BL'],
  ['Bacon (3 strips)', 160, 12, 0, 12, 'processed', 'meat', 'western', 'B'],
  ['Yakitori (3 skewers)', 280, 30, 6, 14, 'whole', 'meat', 'japanese', 'DS'],
  ['Salad chicken (convenience)', 120, 25, 1, 2, 'whole', 'meat', 'convenience', 'LS'],
  // Fish & seafood
  ['Salmon fillet (150g)', 312, 31, 0, 20, 'whole', 'seafood', 'home', 'LD'],
  ['Tuna, canned in water (120g)', 132, 29, 0, 1, 'whole', 'seafood', 'home', 'LS'],
  ['Mackerel, grilled (120g)', 310, 25, 0, 23, 'whole', 'seafood', 'japanese', 'BLD'],
  ['Shrimp (150g)', 150, 32, 1, 2, 'whole', 'seafood', 'asian', 'LD'],
  ['White fish / cod (180g)', 160, 36, 0, 1, 'whole', 'seafood', 'home', 'LD'],
  ['Sashimi plate (150g)', 220, 36, 0, 8, 'whole', 'seafood', 'japanese', 'D'],
  ['Sushi (8 pieces)', 400, 18, 70, 5, 'processed', 'seafood', 'japanese', 'LD'],
  // Eggs & dairy
  ['Eggs (2 large)', 143, 13, 1, 10, 'whole', 'dairy_eggs', 'home', 'BL'],
  ['Egg whites (4)', 68, 14, 1, 0, 'whole', 'dairy_eggs', 'home', 'B'],
  ['Boiled egg', 72, 6, 0, 5, 'whole', 'dairy_eggs', 'convenience', 'BS'],
  ['Greek yogurt (170g)', 100, 17, 6, 0, 'whole', 'dairy_eggs', 'home', 'BS'],
  ['Plain yogurt (150g)', 90, 5, 7, 5, 'whole', 'dairy_eggs', 'home', 'BS'],
  ['Cottage cheese (150g)', 150, 18, 6, 6, 'whole', 'dairy_eggs', 'western', 'BS'],
  ['Milk (250ml)', 155, 8, 12, 8, 'whole', 'dairy_eggs', 'home', 'BS'],
  ['Cheese (30g)', 120, 7, 0, 10, 'whole', 'dairy_eggs', 'western', 'S'],
  ['Omelette (3 eggs, veg)', 260, 19, 5, 18, 'whole', 'dairy_eggs', 'home', 'B'],
  ['Tamagoyaki (rolled omelette)', 150, 9, 6, 10, 'whole', 'dairy_eggs', 'japanese', 'BL'],
  // Plant protein
  ['Tofu (150g)', 120, 13, 3, 7, 'whole', 'plant_protein', 'japanese', 'LD'],
  ['Natto (1 pack)', 90, 8, 6, 5, 'whole', 'plant_protein', 'japanese', 'B'],
  ['Edamame (100g)', 120, 11, 9, 5, 'whole', 'plant_protein', 'japanese', 'S'],
  ['Lentils (cooked, 200g)', 230, 18, 40, 1, 'whole', 'plant_protein', 'home', 'LD'],
  ['Chickpeas (cooked, 160g)', 270, 15, 45, 4, 'whole', 'plant_protein', 'home', 'LD'],
  ['Black beans (cooked, 170g)', 225, 15, 40, 1, 'whole', 'plant_protein', 'western', 'LD'],
  ['Tempeh (100g)', 190, 20, 8, 11, 'whole', 'plant_protein', 'asian', 'LD'],
  ['Hummus (60g)', 160, 5, 9, 12, 'whole', 'plant_protein', 'home', 'S'],
  // Vegetables
  ['Broccoli (150g)', 50, 4, 10, 1, 'whole', 'vegetables', 'home', 'LD'],
  ['Spinach, sautéed (150g)', 70, 5, 6, 4, 'whole', 'vegetables', 'home', 'BLD'],
  ['Mixed salad (no dressing)', 40, 2, 8, 0, 'whole', 'vegetables', 'home', 'LD'],
  ['Salad with dressing', 150, 3, 10, 11, 'whole', 'vegetables', 'home', 'LD'],
  ['Roasted vegetables (200g)', 140, 4, 18, 6, 'whole', 'vegetables', 'western', 'LD'],
  ['Stir-fried vegetables', 120, 4, 14, 6, 'whole', 'vegetables', 'asian', 'LD'],
  ['Miso soup', 40, 3, 5, 1, 'whole', 'vegetables', 'japanese', 'BLD'],
  ['Vegetable soup (1 bowl)', 100, 4, 16, 2, 'whole', 'vegetables', 'home', 'LD'],
  ['Carrot & cucumber sticks', 45, 1, 10, 0, 'whole', 'vegetables', 'home', 'S'],
  ['Kimchi (100g)', 25, 2, 4, 0, 'whole', 'vegetables', 'asian', 'LD'],
  ['Seaweed salad', 70, 1, 8, 4, 'whole', 'vegetables', 'japanese', 'LD'],
  // Fruit
  ['Banana', 105, 1, 27, 0, 'whole', 'fruit', 'home', 'BS'],
  ['Apple', 95, 0, 25, 0, 'whole', 'fruit', 'home', 'S'],
  ['Mixed berries (150g)', 75, 1, 18, 0, 'whole', 'fruit', 'home', 'BS'],
  ['Orange', 62, 1, 15, 0, 'whole', 'fruit', 'home', 'BS'],
  ['Kiwi (2)', 84, 2, 20, 1, 'whole', 'fruit', 'home', 'BS'],
  ['Mango (150g)', 90, 1, 23, 0, 'whole', 'fruit', 'asian', 'S'],
  ['Grapes (150g)', 104, 1, 27, 0, 'whole', 'fruit', 'home', 'S'],
  ['Dates (3)', 200, 2, 54, 0, 'whole', 'fruit', 'home', 'S'],
  ['Avocado (half)', 160, 2, 9, 15, 'whole', 'fruit', 'home', 'BL'],
  // Nuts & healthy fats
  ['Almonds (30g)', 174, 6, 6, 15, 'whole', 'nuts_fats', 'home', 'S'],
  ['Walnuts (30g)', 196, 5, 4, 20, 'whole', 'nuts_fats', 'home', 'S'],
  ['Peanut butter (2 tbsp)', 190, 8, 7, 16, 'whole', 'nuts_fats', 'home', 'BS'],
  ['Mixed nuts (30g)', 180, 5, 6, 16, 'whole', 'nuts_fats', 'convenience', 'S'],
  ['Olive oil (1 tbsp)', 120, 0, 0, 14, 'whole', 'nuts_fats', 'home', 'LD'],
  ['Chia seeds (2 tbsp)', 120, 4, 10, 8, 'whole', 'nuts_fats', 'home', 'B'],
  ['Trail mix (40g)', 190, 5, 18, 12, 'processed', 'nuts_fats', 'convenience', 'S'],
  // Drinks
  ['Water / tea / black coffee', 0, 0, 0, 0, 'whole', 'drinks', 'home', 'BLDS'],
  ['Café latte (350ml)', 190, 12, 18, 7, 'whole', 'drinks', 'cafe', 'BS'],
  ['Orange juice (250ml)', 112, 2, 26, 0, 'sugary', 'drinks', 'home', 'B'],
  ['Soy milk (250ml)', 105, 8, 8, 4, 'whole', 'drinks', 'home', 'BS'],
  ['Sports drink (500ml)', 125, 0, 31, 0, 'sugary', 'drinks', 'convenience', 'S'],
  ['Soda (350ml)', 150, 0, 39, 0, 'sugary', 'drinks', 'convenience', 'LDS'],
  ['Bubble tea', 350, 2, 70, 7, 'sugary', 'drinks', 'cafe', 'S'],
  ['Frappuccino (grande)', 380, 5, 60, 14, 'sugary', 'drinks', 'cafe', 'S'],
  ['Beer (350ml)', 150, 2, 13, 0, 'processed', 'drinks', 'home', 'DS'],
  // Snacks & sweets
  ['Protein bar', 210, 20, 22, 7, 'processed', 'snacks_sweets', 'convenience', 'S'],
  ['Dark chocolate (20g)', 110, 2, 9, 8, 'processed', 'snacks_sweets', 'home', 'S'],
  ['Chocolate bar', 230, 3, 26, 13, 'sugary', 'snacks_sweets', 'convenience', 'S'],
  ['Potato chips (small bag)', 160, 2, 15, 10, 'processed', 'snacks_sweets', 'convenience', 'S'],
  ['Ice cream (1 cup)', 270, 5, 31, 14, 'sugary', 'snacks_sweets', 'home', 'S'],
  ['Donut', 260, 3, 31, 14, 'sugary', 'snacks_sweets', 'cafe', 'S'],
  ['Croissant', 270, 5, 31, 14, 'processed', 'snacks_sweets', 'cafe', 'BS'],
  ['Muffin', 420, 6, 58, 18, 'sugary', 'snacks_sweets', 'cafe', 'BS'],
  ['Cookies (3)', 210, 2, 30, 9, 'sugary', 'snacks_sweets', 'convenience', 'S'],
  ['Popcorn (30g, plain)', 110, 3, 22, 1, 'whole', 'snacks_sweets', 'home', 'S'],
  ['Mochi (2)', 200, 3, 46, 0, 'sugary', 'snacks_sweets', 'japanese', 'S'],
  // Supplements
  ['Whey protein shake', 120, 24, 3, 1, 'whole', 'supplements', 'home', 'BS'],
  ['Plant protein shake', 130, 22, 6, 2, 'whole', 'supplements', 'home', 'BS'],
  ['Mass gainer shake', 600, 30, 100, 8, 'processed', 'supplements', 'home', 'S'],
  ['Protein pudding', 150, 20, 12, 3, 'processed', 'supplements', 'convenience', 'S'],
  // Ready meals: Japanese & Asian
  ['Onigiri', 180, 4, 38, 1, 'processed', 'grains', 'convenience', 'BLS'],
  ['Bento: rice, fish & vegetables', 620, 30, 85, 16, 'whole', 'seafood', 'japanese', 'L'],
  ['Gyudon (beef bowl)', 700, 25, 95, 22, 'processed', 'meat', 'japanese', 'LD'],
  ['Oyakodon (chicken & egg bowl)', 650, 32, 90, 15, 'whole', 'meat', 'japanese', 'LD'],
  ['Ramen (1 bowl)', 550, 20, 70, 20, 'processed', 'grains', 'japanese', 'LD'],
  ['Katsu curry', 950, 30, 120, 35, 'processed', 'meat', 'japanese', 'LD'],
  ['Chicken teriyaki set', 650, 40, 80, 16, 'whole', 'meat', 'japanese', 'LD'],
  ['Instant noodles', 380, 8, 52, 15, 'processed', 'grains', 'convenience', 'LS'],
  ['Pho (1 bowl)', 450, 25, 60, 10, 'whole', 'grains', 'asian', 'LD'],
  ['Bibimbap', 600, 25, 85, 18, 'whole', 'grains', 'asian', 'LD'],
  ['Fried rice (1 plate)', 650, 18, 85, 25, 'processed', 'grains', 'asian', 'LD'],
  ['Pad thai', 700, 25, 85, 28, 'processed', 'grains', 'asian', 'LD'],
  // Ready meals: Western & fast food
  ['Chicken wrap with salad', 450, 32, 40, 16, 'whole', 'meat', 'western', 'L'],
  ['Turkey sandwich', 400, 28, 42, 12, 'whole', 'meat', 'cafe', 'L'],
  ['Burrito bowl', 650, 35, 75, 22, 'whole', 'meat', 'western', 'LD'],
  ['Spaghetti bolognese', 650, 30, 80, 20, 'whole', 'grains', 'western', 'LD'],
  ['Caesar salad with chicken', 470, 35, 15, 30, 'whole', 'vegetables', 'western', 'L'],
  ['Pancakes (3) with syrup', 520, 10, 90, 14, 'sugary', 'grains', 'cafe', 'B'],
  ['Burger', 550, 25, 45, 30, 'processed', 'meat', 'fast_food', 'LD'],
  ['Cheeseburger meal (with fries & soda)', 1100, 30, 140, 45, 'processed', 'meat', 'fast_food', 'LD'],
  ['Fries (medium)', 365, 4, 48, 17, 'processed', 'grains', 'fast_food', 'LDS'],
  ['Pizza (2 slices)', 570, 24, 70, 22, 'processed', 'grains', 'fast_food', 'LD'],
  ['Fried chicken (3 pcs)', 650, 40, 25, 42, 'processed', 'meat', 'fast_food', 'LD'],
  ['Chicken nuggets (6)', 280, 15, 17, 17, 'processed', 'meat', 'fast_food', 'LS'],
  ['Hot dog', 300, 11, 24, 18, 'processed', 'meat', 'fast_food', 'LS'],
];

export const FOOD_PRESETS: FoodPreset[] = ROWS.map(([name, kcal, protein, carbs, fat, tag, group, cuisine, meals]) => ({
  name, kcal, protein, carbs, fat, tag, group, cuisine,
  meals: meals.split('').map((l) => MEAL_LETTER[l]),
}));
