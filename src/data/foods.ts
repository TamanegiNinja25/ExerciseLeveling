import type { Cuisine, FoodGroup, FoodTag, MealSlot } from '../engine/types';
import { CHAINS } from './dishes/chains';
import { DRINKS } from './dishes/drinks';
import { EAST_ASIA } from './dishes/east_asia';
import { GENERATED } from './dishes/generated';
import { FILIPINO } from './dishes/filipino';
import { SOUTH_SOUTHEAST_ASIA } from './dishes/south_southeast_asia';
import { STAPLES } from './dishes/staples';
import type { Row } from './dishes/types';
import { WORLD } from './dishes/world';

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
  /** Restaurant chain or product brand, when the item is a branded menu item. */
  brand?: string;
}

export const TAG_LABEL: Record<FoodTag, string> = {
  whole: 'Whole food',
  processed: 'Processed',
  sugary: 'Sugary',
};

/** `nutrient` groups count toward the daily food-group check; `dish` groups describe prepared dishes. */
export const GROUP_INFO: Record<FoodGroup, { label: string; icon: string; kind: 'nutrient' | 'dish' | 'drink' | 'other' }> = {
  grains: { label: 'Grains & starches', icon: 'rice', kind: 'nutrient' },
  meat: { label: 'Meat & poultry', icon: 'food-drumstick', kind: 'nutrient' },
  seafood: { label: 'Fish & seafood', icon: 'fish', kind: 'nutrient' },
  dairy_eggs: { label: 'Eggs & dairy', icon: 'egg', kind: 'nutrient' },
  plant_protein: { label: 'Plant protein', icon: 'sprout', kind: 'nutrient' },
  vegetables: { label: 'Vegetables', icon: 'carrot', kind: 'nutrient' },
  fruit: { label: 'Fruit', icon: 'food-apple', kind: 'nutrient' },
  nuts_fats: { label: 'Nuts & healthy fats', icon: 'peanut', kind: 'nutrient' },
  mixed_dishes: { label: 'Rice & mixed dishes', icon: 'bowl-mix', kind: 'dish' },
  soups_stews: { label: 'Soups & stews', icon: 'pot-steam', kind: 'dish' },
  street_food: { label: 'Street food', icon: 'food-takeout-box', kind: 'dish' },
  desserts: { label: 'Desserts & kakanin', icon: 'cupcake', kind: 'dish' },
  snacks_sweets: { label: 'Snacks & sweets', icon: 'cookie', kind: 'other' },
  coffee_tea: { label: 'Coffee & tea', icon: 'coffee', kind: 'drink' },
  milk_tea: { label: 'Milk tea & boba', icon: 'cup-outline', kind: 'drink' },
  juices_shakes: { label: 'Juices & shakes', icon: 'blender', kind: 'drink' },
  soft_drinks: { label: 'Sodas & soft drinks', icon: 'bottle-soda', kind: 'drink' },
  energy_drinks: { label: 'Energy drinks', icon: 'lightning-bolt', kind: 'drink' },
  sports_drinks: { label: 'Sports & ion drinks', icon: 'water-plus', kind: 'drink' },
  alcohol: { label: 'Beer, wine & spirits', icon: 'glass-cocktail', kind: 'drink' },
  drinks: { label: 'Water & other drinks', icon: 'cup-water', kind: 'drink' },
  supplements: { label: 'Supplements', icon: 'bottle-tonic-plus', kind: 'other' },
};

export const CUISINE_LABEL: Record<Cuisine, string> = {
  home: 'Home-cooked',
  filipino: 'Filipino',
  japanese: 'Japanese',
  korean: 'Korean',
  chinese: 'Chinese',
  thai_viet: 'Thai & Vietnamese',
  indian: 'Indian',
  southeast_asian: 'Indonesian & Malaysian',
  asian: 'Other Asian',
  mediterranean: 'Mediterranean',
  middle_eastern: 'Middle Eastern',
  african: 'African',
  italian: 'Italian',
  mexican: 'Mexican',
  latin_american: 'Latin American',
  western: 'Western',
  fast_food: 'Fast food',
  restaurant: 'Restaurant',
  convenience: 'Convenience store',
  cafe: 'Café & bakery',
};

export const MEAL_LETTER: Record<string, MealSlot> = { B: 'breakfast', L: 'lunch', D: 'dinner', S: 'snack' };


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
  ['Kimchi (100g)', 25, 2, 4, 0, 'whole', 'vegetables', 'korean', 'LD'],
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
  ['Pho (1 bowl)', 450, 25, 60, 10, 'whole', 'soups_stews', 'thai_viet', 'LD'],
  ['Bibimbap', 600, 25, 85, 18, 'whole', 'mixed_dishes', 'korean', 'LD'],
  ['Fried rice (1 plate)', 650, 18, 85, 25, 'processed', 'mixed_dishes', 'chinese', 'LD'],
  ['Pad thai', 700, 25, 85, 28, 'processed', 'mixed_dishes', 'thai_viet', 'LD'],
  // ── Filipino: silog breakfasts ──
  ['Tocilog (tocino, garlic rice, egg)', 680, 28, 88, 24, 'processed', 'mixed_dishes', 'filipino', 'BL'],
  ['Tapsilog (beef tapa, garlic rice, egg)', 650, 35, 75, 22, 'whole', 'mixed_dishes', 'filipino', 'BL'],
  ['Longsilog (longganisa, garlic rice, egg)', 720, 26, 80, 32, 'processed', 'mixed_dishes', 'filipino', 'BL'],
  ['Bangsilog (fried bangus, garlic rice, egg)', 640, 34, 72, 24, 'whole', 'mixed_dishes', 'filipino', 'BL'],
  ['Cornsilog (corned beef, garlic rice, egg)', 620, 26, 74, 24, 'processed', 'mixed_dishes', 'filipino', 'B'],
  ['Hotsilog (hotdog, garlic rice, egg)', 600, 20, 78, 22, 'processed', 'mixed_dishes', 'filipino', 'B'],
  ['Spamsilog (spam, garlic rice, egg)', 690, 22, 76, 32, 'processed', 'mixed_dishes', 'filipino', 'B'],
  ['Tocino (100g)', 300, 18, 20, 16, 'processed', 'meat', 'filipino', 'B'],
  ['Longganisa (2 pcs)', 300, 14, 8, 24, 'processed', 'meat', 'filipino', 'B'],
  ['Beef tapa (100g)', 230, 26, 6, 11, 'whole', 'meat', 'filipino', 'B'],
  ['Garlic fried rice / sinangag (1 cup)', 300, 5, 52, 8, 'whole', 'grains', 'filipino', 'BLD'],
  ['Pandesal (2 pcs)', 240, 7, 44, 4, 'processed', 'grains', 'filipino', 'BS'],
  ['Arroz caldo (1 bowl)', 320, 18, 45, 7, 'whole', 'soups_stews', 'filipino', 'BLS'],
  ['Lugaw with egg (1 bowl)', 250, 9, 42, 5, 'whole', 'soups_stews', 'filipino', 'BS'],
  ['Champorado (1 bowl)', 350, 6, 68, 6, 'sugary', 'desserts', 'filipino', 'BS'],
  ['Taho (1 cup)', 220, 9, 38, 3, 'sugary', 'street_food', 'filipino', 'BS'],
  // ── Filipino: ulam (mains) ──
  ['Pork sisig (sizzling plate)', 560, 28, 6, 46, 'processed', 'meat', 'filipino', 'LD'],
  ['Pork sisig with rice', 800, 32, 60, 46, 'processed', 'mixed_dishes', 'filipino', 'LD'],
  ['Bangus sisig', 380, 30, 6, 26, 'whole', 'seafood', 'filipino', 'LD'],
  ['Chicken adobo (2 pcs)', 420, 36, 6, 26, 'whole', 'meat', 'filipino', 'LD'],
  ['Pork adobo (150g)', 480, 30, 6, 36, 'whole', 'meat', 'filipino', 'LD'],
  ['Adobong kangkong', 120, 4, 10, 8, 'whole', 'vegetables', 'filipino', 'LD'],
  ['Sinigang na baboy (1 bowl)', 380, 26, 14, 24, 'whole', 'soups_stews', 'filipino', 'LD'],
  ['Sinigang na hipon (1 bowl)', 220, 26, 12, 6, 'whole', 'soups_stews', 'filipino', 'LD'],
  ['Tinolang manok (1 bowl)', 300, 30, 12, 14, 'whole', 'soups_stews', 'filipino', 'LD'],
  ['Nilagang baka (1 bowl)', 420, 34, 18, 22, 'whole', 'soups_stews', 'filipino', 'LD'],
  ['Bulalo (1 bowl)', 520, 38, 14, 34, 'whole', 'soups_stews', 'filipino', 'D'],
  ['Kare-kare', 600, 32, 18, 44, 'whole', 'soups_stews', 'filipino', 'LD'],
  ['Dinuguan', 450, 28, 8, 34, 'whole', 'soups_stews', 'filipino', 'LD'],
  ['Lechon kawali (150g)', 650, 30, 2, 58, 'processed', 'meat', 'filipino', 'LD'],
  ['Lechon (150g)', 600, 32, 0, 52, 'whole', 'meat', 'filipino', 'LD'],
  ['Crispy pata (¼ portion)', 900, 50, 2, 76, 'processed', 'meat', 'filipino', 'D'],
  ['Bistek Tagalog', 420, 36, 10, 24, 'whole', 'meat', 'filipino', 'LD'],
  ['Chicken inasal (leg quarter)', 450, 40, 4, 30, 'whole', 'meat', 'filipino', 'LD'],
  ['Inihaw na liempo (150g)', 620, 28, 4, 54, 'whole', 'meat', 'filipino', 'LD'],
  ['Pork menudo', 450, 25, 18, 30, 'whole', 'mixed_dishes', 'filipino', 'LD'],
  ['Chicken afritada', 400, 30, 20, 22, 'whole', 'mixed_dishes', 'filipino', 'LD'],
  ['Beef caldereta', 520, 34, 18, 34, 'whole', 'mixed_dishes', 'filipino', 'LD'],
  ['Pinakbet', 220, 8, 22, 12, 'whole', 'vegetables', 'filipino', 'LD'],
  ['Laing', 300, 6, 14, 26, 'whole', 'vegetables', 'filipino', 'LD'],
  ['Ginataang kalabasa at sitaw', 250, 6, 22, 16, 'whole', 'vegetables', 'filipino', 'LD'],
  ['Daing na bangus (fried milkfish)', 380, 34, 2, 26, 'whole', 'seafood', 'filipino', 'BLD'],
  ['Kinilaw na isda', 180, 26, 8, 4, 'whole', 'seafood', 'filipino', 'LD'],
  ['Paksiw na isda', 260, 30, 6, 12, 'whole', 'seafood', 'filipino', 'LD'],
  ['Pancit canton (1 plate)', 450, 16, 62, 15, 'processed', 'mixed_dishes', 'filipino', 'LDS'],
  ['Pancit bihon (1 plate)', 380, 16, 58, 9, 'whole', 'mixed_dishes', 'filipino', 'LDS'],
  ['Pancit palabok (1 plate)', 520, 20, 70, 18, 'processed', 'mixed_dishes', 'filipino', 'LS'],
  ['Filipino-style sweet spaghetti', 560, 18, 78, 18, 'sugary', 'mixed_dishes', 'filipino', 'LS'],
  ['Lumpiang shanghai (6 pcs)', 360, 14, 24, 24, 'processed', 'street_food', 'filipino', 'LDS'],
  ['Lumpiang sariwa (1 pc)', 250, 8, 30, 11, 'whole', 'vegetables', 'filipino', 'LS'],
  ['Fried chicken with rice (fast-food meal)', 700, 35, 70, 30, 'processed', 'meat', 'fast_food', 'LD'],
  ['Burger steak with rice', 600, 22, 72, 24, 'processed', 'mixed_dishes', 'fast_food', 'LD'],
  // ── Filipino: street food, merienda & desserts ──
  ['Pork BBQ skewers (3)', 450, 30, 24, 26, 'processed', 'street_food', 'filipino', 'LDS'],
  ['Kwek-kwek (5 pcs)', 300, 10, 28, 16, 'processed', 'street_food', 'filipino', 'S'],
  ['Fish balls (10 pcs) with sauce', 280, 10, 36, 10, 'processed', 'street_food', 'filipino', 'S'],
  ['Isaw (3 sticks)', 250, 18, 10, 15, 'processed', 'street_food', 'filipino', 'S'],
  ['Banana cue (1 stick)', 270, 1, 50, 8, 'sugary', 'street_food', 'filipino', 'S'],
  ['Turon (2 pcs)', 340, 3, 56, 12, 'sugary', 'desserts', 'filipino', 'S'],
  ['Puto (3 pcs)', 210, 4, 44, 2, 'sugary', 'desserts', 'filipino', 'BS'],
  ['Bibingka (1 pc)', 320, 7, 50, 10, 'sugary', 'desserts', 'filipino', 'BS'],
  ['Ensaymada', 350, 6, 42, 17, 'sugary', 'desserts', 'filipino', 'BS'],
  ['Halo-halo', 450, 7, 85, 10, 'sugary', 'desserts', 'filipino', 'S'],
  ['Leche flan (1 slice)', 250, 7, 36, 9, 'sugary', 'desserts', 'filipino', 'S'],
  ['Ube halaya (100g)', 280, 3, 54, 6, 'sugary', 'desserts', 'filipino', 'S'],
  ['Buko juice (300ml)', 60, 1, 14, 0, 'whole', 'drinks', 'filipino', 'S'],
  ["Sago't gulaman (350ml)", 180, 0, 45, 0, 'sugary', 'drinks', 'filipino', 'S'],
  ['Calamansi juice (250ml)', 120, 0, 30, 0, 'sugary', 'drinks', 'filipino', 'BS'],
  // ── Korean ──
  ['Kimchi jjigae (1 bowl)', 300, 20, 15, 18, 'whole', 'soups_stews', 'korean', 'LD'],
  ['Sundubu jjigae (1 bowl)', 280, 20, 10, 18, 'whole', 'soups_stews', 'korean', 'LD'],
  ['Beef bulgogi with rice', 650, 32, 80, 20, 'whole', 'mixed_dishes', 'korean', 'LD'],
  ['Samgyeopsal (150g pork belly)', 750, 25, 0, 70, 'whole', 'meat', 'korean', 'D'],
  ['Korean fried chicken (5 pcs)', 700, 40, 30, 46, 'processed', 'meat', 'korean', 'DS'],
  ['Tteokbokki', 400, 8, 80, 5, 'processed', 'street_food', 'korean', 'LS'],
  ['Kimbap (1 roll)', 450, 12, 70, 12, 'whole', 'mixed_dishes', 'korean', 'LS'],
  ['Japchae', 350, 8, 50, 12, 'whole', 'mixed_dishes', 'korean', 'LD'],
  // ── Chinese ──
  ['Kung pao chicken', 500, 30, 20, 32, 'whole', 'mixed_dishes', 'chinese', 'LD'],
  ['Sweet and sour pork', 600, 22, 60, 30, 'processed', 'mixed_dishes', 'chinese', 'LD'],
  ['Beef with broccoli', 400, 32, 15, 22, 'whole', 'meat', 'chinese', 'LD'],
  ['Mapo tofu', 350, 18, 10, 26, 'whole', 'plant_protein', 'chinese', 'LD'],
  ['Wonton noodle soup', 400, 20, 55, 10, 'processed', 'soups_stews', 'chinese', 'LD'],
  ['Siomai (4 pcs)', 220, 12, 16, 12, 'processed', 'street_food', 'chinese', 'LS'],
  ['Siopao asado (1 pc)', 300, 12, 44, 8, 'processed', 'street_food', 'chinese', 'BS'],
  ['Hainanese chicken rice', 600, 32, 70, 20, 'whole', 'mixed_dishes', 'chinese', 'L'],
  // ── Thai & Vietnamese ──
  ['Thai green curry with chicken', 500, 28, 15, 36, 'whole', 'mixed_dishes', 'thai_viet', 'LD'],
  ['Pad kra pao (basil chicken) with rice', 650, 32, 75, 22, 'whole', 'mixed_dishes', 'thai_viet', 'LD'],
  ['Tom yum soup', 200, 18, 10, 9, 'whole', 'soups_stews', 'thai_viet', 'LD'],
  ['Banh mi', 550, 25, 65, 20, 'processed', 'street_food', 'thai_viet', 'LS'],
  ['Fresh spring rolls (2)', 180, 8, 30, 3, 'whole', 'vegetables', 'thai_viet', 'LS'],
  ['Mango sticky rice', 450, 6, 80, 12, 'sugary', 'desserts', 'thai_viet', 'S'],
  // ── Indian ──
  ['Chicken tikka masala', 500, 34, 14, 34, 'whole', 'mixed_dishes', 'indian', 'LD'],
  ['Butter chicken', 550, 32, 12, 40, 'whole', 'mixed_dishes', 'indian', 'LD'],
  ['Chicken biryani', 600, 28, 80, 18, 'whole', 'mixed_dishes', 'indian', 'LD'],
  ['Tandoori chicken (2 pcs)', 300, 40, 4, 12, 'whole', 'meat', 'indian', 'LD'],
  ['Dal (lentil curry)', 250, 14, 36, 6, 'whole', 'plant_protein', 'indian', 'LD'],
  ['Chana masala', 300, 12, 42, 9, 'whole', 'plant_protein', 'indian', 'LD'],
  ['Naan (1)', 260, 8, 45, 5, 'processed', 'grains', 'indian', 'LD'],
  ['Roti / chapati (2)', 200, 6, 36, 4, 'whole', 'grains', 'indian', 'BLD'],
  ['Samosa (2)', 320, 6, 36, 18, 'processed', 'street_food', 'indian', 'S'],
  // ── Mexican ──
  ['Chicken tacos (3)', 450, 30, 40, 18, 'whole', 'mixed_dishes', 'mexican', 'LD'],
  ['Beef burrito', 750, 35, 85, 28, 'processed', 'mixed_dishes', 'mexican', 'LD'],
  ['Chicken quesadilla', 500, 25, 40, 26, 'processed', 'mixed_dishes', 'mexican', 'LS'],
  ['Chicken fajitas', 450, 36, 30, 20, 'whole', 'mixed_dishes', 'mexican', 'LD'],
  ['Pozole (1 bowl)', 350, 22, 30, 14, 'whole', 'soups_stews', 'mexican', 'LD'],
  ['Guacamole & tortilla chips', 400, 5, 36, 28, 'processed', 'snacks_sweets', 'mexican', 'S'],
  // ── Italian ──
  ['Lasagna', 600, 32, 45, 32, 'processed', 'mixed_dishes', 'italian', 'LD'],
  ['Mushroom risotto', 450, 12, 65, 14, 'whole', 'mixed_dishes', 'italian', 'LD'],
  ['Pesto pasta', 600, 15, 70, 28, 'whole', 'mixed_dishes', 'italian', 'LD'],
  ['Chicken parmigiana', 650, 45, 30, 38, 'processed', 'meat', 'italian', 'LD'],
  ['Minestrone soup', 180, 7, 28, 4, 'whole', 'soups_stews', 'italian', 'LD'],
  ['Caprese salad', 300, 16, 6, 24, 'whole', 'vegetables', 'italian', 'LS'],
  ['Tiramisu (1 slice)', 420, 7, 40, 26, 'sugary', 'desserts', 'italian', 'S'],
  // ── Mediterranean & Middle Eastern ──
  ['Chicken shawarma wrap', 550, 35, 50, 22, 'processed', 'street_food', 'mediterranean', 'LD'],
  ['Falafel (5 pcs)', 330, 13, 32, 18, 'processed', 'plant_protein', 'mediterranean', 'LS'],
  ['Lamb kebab (2 skewers)', 450, 35, 6, 32, 'whole', 'meat', 'mediterranean', 'LD'],
  ['Greek salad', 300, 8, 14, 24, 'whole', 'vegetables', 'mediterranean', 'LD'],
  ['Tabbouleh', 180, 4, 22, 9, 'whole', 'vegetables', 'mediterranean', 'LD'],
  ['Lentil soup (1 bowl)', 250, 15, 38, 4, 'whole', 'soups_stews', 'mediterranean', 'LD'],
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

/** Core list above plus the regional dish collections in ./dishes. */
const BASE_ROWS: Row[] = [...ROWS, ...FILIPINO, ...EAST_ASIA, ...SOUTH_SOUTHEAST_ASIA, ...WORLD, ...STAPLES, ...CHAINS, ...DRINKS, ...GENERATED];

/** Filipino viands are usually ordered as rice meals: "<ulam> with rice" (+1 cup rice). */
const RICE_MEAL_GROUPS: FoodGroup[] = ['meat', 'seafood', 'plant_protein', 'vegetables', 'soups_stews'];
const RICE_MEALS: Row[] = BASE_ROWS.filter(
  ([name, , , , , , group, cuisine, meals]) =>
    cuisine === 'filipino' && RICE_MEAL_GROUPS.includes(group) && /[LD]/.test(meals) && !/rice/i.test(name),
).map(([name, kcal, p, c, f, tag]) => [`${name} with rice`, kcal + 240, p + 4, c + 53, f, tag, 'mixed_dishes', 'filipino', 'LD'] as Row);

/** Older rows used the catch-all 'drinks' group; sort them into the drink categories. */
function drinkGroup(name: string, group: FoodGroup): FoodGroup {
  if (group !== 'drinks') return group;
  const n = name.toLowerCase();
  if (/beer|wine|soju|sake|whisk|vodka|rum|gin\b/.test(n)) return 'alcohol';
  if (/bubble|milk tea|boba/.test(n)) return 'milk_tea';
  if (/sports|electrolyte|pocari|gatorade/.test(n)) return 'sports_drinks';
  if (/soda|cola|sprite|iced tea/.test(n)) return 'soft_drinks';
  if (/kombucha/.test(n)) return 'soft_drinks';
  if (/coffee|kape|barako|latte|frappuccino|americano|cappuccino|chai|teh |\btea|chocolate/.test(n)) return 'coffee_tea';
  if (/juice|shake|smoothie|lassi|gulaman|coconut water|melon/.test(n)) return 'juices_shakes';
  return group;
}

const seen = new Set<string>();
const ALL_ROWS: Row[] = [...BASE_ROWS, ...RICE_MEALS]
  // Generated families can collide with hand-written dishes; the first one wins.
  .filter((r) => !seen.has(r[0].toLowerCase()) && !!seen.add(r[0].toLowerCase()))
  .map((r) => {
    const g = drinkGroup(r[0], r[6]);
    return g === r[6] ? r : ([...r.slice(0, 6), g, ...r.slice(7)] as Row);
  });

export const FOOD_PRESETS: FoodPreset[] = ALL_ROWS.map(([name, kcal, protein, carbs, fat, tag, group, cuisine, meals, brand]) => ({
  name, kcal, protein, carbs, fat, tag, group, cuisine,
  meals: meals.split('').map((l) => MEAL_LETTER[l]),
  ...(brand ? { brand } : {}),
}));

/** Brands / chains with at least one item, most items first. */
export const BRANDS: string[] = (() => {
  const counts = new Map<string, number>();
  for (const f of FOOD_PRESETS) if (f.brand) counts.set(f.brand, (counts.get(f.brand) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([b]) => b);
})();
