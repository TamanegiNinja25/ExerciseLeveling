import type { Cuisine, FoodGroup, FoodTag } from '../../engine/types';
import type { Row } from './types';

/** Builds a row whose calories come from its macros (4/4/9 kcal per gram). */
const gen = (name: string, p: number, c: number, f: number, tag: FoodTag, group: FoodGroup, cuisine: Cuisine, meals: string, brand?: string): Row =>
  [name, Math.round(p * 4 + c * 4 + f * 9), p, c, f, tag, group, cuisine, meals, ...(brand ? [brand] : [])] as Row;

// ── Protein × cooking method (150 g cooked portion) ───────────────────────
const PROTEINS: [name: string, p: number, f: number, c: number, group: FoodGroup][] = [
  ['chicken breast', 46, 5, 0, 'meat'],
  ['chicken thigh', 37, 15, 0, 'meat'],
  ['pork belly', 25, 60, 0, 'meat'],
  ['pork chop', 40, 18, 0, 'meat'],
  ['beef sirloin', 45, 15, 0, 'meat'],
  ['ground beef', 39, 22, 0, 'meat'],
  ['salmon', 31, 20, 0, 'seafood'],
  ['tilapia', 39, 4, 0, 'seafood'],
  ['bangus (milkfish)', 32, 16, 0, 'seafood'],
  ['shrimp', 32, 2, 1, 'seafood'],
  ['squid', 27, 3, 5, 'seafood'],
  ['tofu', 24, 13, 4, 'plant_protein'],
];
const METHODS: [label: (p: string) => string, dp: number, dc: number, df: number, tag: FoodTag, cuisine: Cuisine][] = [
  [(p) => `Grilled ${p}`, 0, 0, 3, 'whole', 'home'],
  [(p) => `Fried ${p} (breaded)`, 3, 12, 14, 'processed', 'home'],
  [(p) => `${cap(p)} adobo`, 1, 6, 6, 'whole', 'filipino'],
  [(p) => `${cap(p)} teriyaki`, 1, 14, 2, 'processed', 'japanese'],
  [(p) => `Sweet & sour ${p}`, 1, 28, 8, 'processed', 'chinese'],
  [(p) => `${cap(p)} curry`, 2, 10, 14, 'whole', 'asian'],
  [(p) => `Garlic butter ${p}`, 0, 2, 14, 'whole', 'western'],
  [(p) => `Steamed ${p} with ginger & scallion`, 0, 2, 1, 'whole', 'chinese'],
  [(p) => `BBQ-glazed ${p}`, 0, 18, 4, 'processed', 'western'],
  [(p) => `${cap(p)} stir-fry with vegetables`, 3, 12, 8, 'whole', 'chinese'],
];
function cap(s: string) {
  return s[0].toUpperCase() + s.slice(1);
}
const PROTEIN_DISHES: Row[] = PROTEINS.flatMap(([p, pp, pf, pc, group]) =>
  METHODS.map(([label, dp, dc, df, tag, cuisine]) => gen(`${label(p)} (150g)`, pp + dp, pc + dc, pf + df, tag, group, cuisine, 'LD')));

// ── Pasta × sauce (1 restaurant plate) ────────────────────────────────────
const SHAPES = ['Spaghetti', 'Penne', 'Fettuccine', 'Linguine', 'Macaroni'];
const SAUCES: [string, number, number, number, FoodTag][] = [
  ['with tomato basil sauce', 14, 88, 12, 'whole'],
  ['bolognese', 30, 82, 20, 'whole'],
  ['with pesto', 16, 80, 30, 'whole'],
  ['carbonara', 28, 80, 32, 'processed'],
  ['Alfredo', 22, 82, 40, 'processed'],
  ['aglio e olio', 14, 82, 22, 'whole'],
  ['with seafood marinara', 32, 84, 14, 'whole'],
];
const PASTA: Row[] = SHAPES.flatMap((s) => SAUCES.map(([sauce, p, c, f, tag]) => gen(`${s} ${sauce}`, p, c, f, tag, 'mixed_dishes', 'italian', 'LD')));

// ── Sandwiches (bread × filling) ──────────────────────────────────────────
const BREADS: [string, number, number, number][] = [['white bread', 6, 34, 2], ['whole-wheat bread', 8, 30, 3], ['ciabatta', 9, 44, 4], ['baguette', 9, 48, 2], ['croissant', 6, 31, 14], ['pandesal', 6, 40, 4], ['tortilla wrap', 8, 36, 8]];
const FILLINGS: [string, number, number, number, FoodTag][] = [
  ['Ham & cheese', 18, 4, 14, 'processed'], ['Egg salad', 13, 2, 18, 'processed'], ['Tuna mayo', 20, 2, 14, 'processed'],
  ['Grilled chicken', 28, 2, 6, 'whole'], ['Roast beef', 24, 2, 8, 'processed'], ['Peanut butter & jelly', 8, 22, 16, 'sugary'],
  ['Grilled vegetable & hummus', 7, 14, 10, 'whole'], ['Turkey & avocado', 22, 6, 14, 'whole'],
];
const SANDWICHES: Row[] = FILLINGS.flatMap(([fill, fp, fc, ff, tag]) => BREADS.map(([bread, bp, bc, bf]) =>
  gen(`${fill} sandwich on ${bread}`, fp + bp, fc + bc, ff + bf, tag, 'mixed_dishes', bread === 'pandesal' ? 'filipino' : 'western', 'BLS')));

// ── Salads (base × protein) ───────────────────────────────────────────────
const SALAD_BASES: [string, number, number, number][] = [['Garden salad', 3, 12, 8], ['Caesar salad', 6, 14, 20], ['Greek salad', 6, 12, 18], ['Spinach salad', 4, 10, 10]];
const SALAD_PROTEINS: [string, number, number, number][] = [['chicken', 30, 0, 4], ['tuna', 26, 0, 2], ['salmon', 25, 0, 12], ['egg', 12, 1, 10], ['tofu', 14, 3, 8], ['shrimp', 24, 1, 2]];
const SALADS: Row[] = SALAD_BASES.flatMap(([b, bp, bc, bf]) => SALAD_PROTEINS.map(([pr, pp, pc, pf]) =>
  gen(`${b} with ${pr}`, bp + pp, bc + pc, bf + pf, 'whole', 'vegetables', 'western', 'LD')));

// ── Pizza (1 slice of a 14" pizza, and an 8" personal pizza) ──────────────
const PIZZAS: [string, number, number, number][] = [
  ['Cheese', 12, 32, 10], ['Pepperoni', 13, 31, 13], ['Hawaiian', 13, 33, 10], ['Supreme', 14, 33, 14], ['Meat lovers', 16, 32, 17],
  ['BBQ chicken', 15, 36, 11], ['Margherita', 11, 31, 9], ['Four cheese', 14, 31, 14], ['Veggie', 11, 33, 9], ['Buffalo chicken', 15, 32, 12],
  ['Tuna & onion', 15, 32, 10], ['Garlic shrimp', 14, 32, 11],
];
const PIZZA: Row[] = PIZZAS.flatMap(([n, p, c, f]) => [
  gen(`${n} pizza (1 slice, 14")`, p, c, f, 'processed', 'grains', 'fast_food', 'LDS'),
  gen(`${n} personal pizza (8")`, p * 2.6, c * 2.6, f * 2.6, 'processed', 'grains', 'fast_food', 'LD'),
]);

// ── Restaurant dishes ─────────────────────────────────────────────────────
// prettier-ignore
const RESTAURANT: Row[] = [
  ['Ribeye steak (300g) with fries', 1150, 70, 45, 76, 'whole', 'meat', 'restaurant', 'D'],
  ['Filet mignon (200g) with vegetables', 520, 50, 12, 30, 'whole', 'meat', 'restaurant', 'D'],
  ['T-bone steak (350g)', 900, 80, 0, 64, 'whole', 'meat', 'restaurant', 'D'],
  ['Wagyu steak (150g)', 650, 36, 0, 56, 'whole', 'meat', 'restaurant', 'D'],
  ['Prime rib (250g) with jus', 820, 58, 4, 64, 'whole', 'meat', 'restaurant', 'D'],
  ['Lamb rack (4 chops)', 720, 44, 2, 60, 'whole', 'meat', 'restaurant', 'D'],
  ['Grilled lobster tail with butter', 420, 38, 2, 28, 'whole', 'seafood', 'restaurant', 'D'],
  ['Seafood platter (grilled)', 650, 70, 14, 32, 'whole', 'seafood', 'restaurant', 'D'],
  ['Garlic butter crab (1 crab)', 520, 40, 8, 36, 'whole', 'seafood', 'restaurant', 'D'],
  ['Buttered shrimp (Filipino restaurant)', 480, 34, 6, 36, 'whole', 'seafood', 'restaurant', 'LD'],
  ['Sizzling gambas', 420, 30, 6, 30, 'whole', 'seafood', 'restaurant', 'DS'],
  ['Calamares (fried squid rings)', 450, 22, 34, 24, 'processed', 'seafood', 'restaurant', 'DS'],
  ['Crispy pata (full, shared ÷4)', 900, 50, 2, 76, 'processed', 'meat', 'restaurant', 'D'],
  ['Sizzling bulalo steak', 700, 46, 14, 50, 'whole', 'meat', 'restaurant', 'D'],
  ['Korean BBQ set (pork & beef, 1 person)', 950, 60, 50, 56, 'whole', 'meat', 'restaurant', 'D'],
  ['Samgyupsal unlimited (typical plate)', 1200, 50, 60, 84, 'whole', 'meat', 'restaurant', 'D'],
  ['Shabu-shabu (1 person)', 650, 50, 40, 30, 'whole', 'soups_stews', 'restaurant', 'D'],
  ['Sukiyaki (1 person)', 750, 40, 60, 36, 'processed', 'soups_stews', 'restaurant', 'D'],
  ['Dim sum platter (8 pcs)', 520, 24, 50, 24, 'processed', 'street_food', 'restaurant', 'LS'],
  ['Yang chow fried rice (restaurant platter ÷3)', 450, 14, 64, 15, 'processed', 'mixed_dishes', 'restaurant', 'LD'],
  ['Lechon macau', 620, 30, 4, 54, 'processed', 'meat', 'restaurant', 'LD'],
  ['Hainanese chicken (½ chicken, shared ÷2)', 520, 46, 2, 36, 'whole', 'meat', 'restaurant', 'LD'],
  ['Peking duck (restaurant, 6 wraps)', 900, 44, 60, 52, 'processed', 'meat', 'restaurant', 'D'],
  ['Omakase sushi course (12 pcs)', 800, 50, 110, 16, 'whole', 'seafood', 'restaurant', 'D'],
  ['Tempura moriawase', 520, 18, 44, 30, 'processed', 'seafood', 'restaurant', 'LD'],
  ['Ramen with chashu & egg (restaurant)', 850, 36, 84, 40, 'processed', 'soups_stews', 'restaurant', 'LD'],
  ['Chicken parm with spaghetti', 1100, 66, 100, 48, 'processed', 'mixed_dishes', 'restaurant', 'D'],
  ['Lasagna (restaurant portion)', 900, 46, 60, 52, 'processed', 'mixed_dishes', 'restaurant', 'D'],
  ['Risotto ai funghi (restaurant)', 650, 16, 80, 28, 'whole', 'mixed_dishes', 'restaurant', 'D'],
  ['Eggs Florentine', 600, 26, 34, 40, 'processed', 'dairy_eggs', 'restaurant', 'B'],
  ['Steak & eggs brunch', 850, 60, 30, 54, 'whole', 'mixed_dishes', 'restaurant', 'B'],
  ['Chicken & waffles', 1000, 46, 90, 50, 'processed', 'mixed_dishes', 'restaurant', 'BL'],
  ['Club house sandwich with fries', 1000, 48, 90, 50, 'processed', 'meat', 'restaurant', 'L'],
  ['Fish tacos (restaurant, 3)', 650, 32, 60, 30, 'processed', 'seafood', 'restaurant', 'LD'],
  ['Pad thai (restaurant)', 900, 32, 110, 36, 'processed', 'mixed_dishes', 'restaurant', 'LD'],
  ['Butter chicken with naan & rice', 1150, 46, 120, 52, 'processed', 'mixed_dishes', 'restaurant', 'D'],
  ['Mixed grill platter (Middle Eastern)', 1000, 80, 40, 58, 'whole', 'meat', 'restaurant', 'D'],
  ['Paella (restaurant portion)', 800, 40, 90, 28, 'whole', 'mixed_dishes', 'restaurant', 'D'],
  ['Caesar salad with grilled chicken (restaurant)', 650, 42, 22, 44, 'processed', 'vegetables', 'restaurant', 'L'],
  ['Lava cake with ice cream', 650, 8, 70, 38, 'sugary', 'desserts', 'restaurant', 'S'],
  ['Crème brûlée', 380, 5, 34, 25, 'sugary', 'desserts', 'restaurant', 'S'],
  ['Panna cotta', 320, 4, 30, 20, 'sugary', 'desserts', 'restaurant', 'S'],
  ['Buffet plate (typical mixed)', 1100, 50, 110, 50, 'processed', 'mixed_dishes', 'restaurant', 'LD'],
  ['Kids meal: chicken nuggets & fries', 600, 22, 60, 30, 'processed', 'meat', 'restaurant', 'LD'],
  ['Kinilaw platter (restaurant)', 300, 40, 12, 8, 'whole', 'seafood', 'restaurant', 'LD'],
  ['Sinigang na hipon (restaurant bowl, shared ÷2)', 260, 30, 14, 8, 'whole', 'soups_stews', 'restaurant', 'LD'],
];

// ── Packaged snacks, biscuits, sweets (one pack / serving) ───────────────
// prettier-ignore
const PACKAGED: Row[] = [
  ['Piattos (40g)', 210, 2, 24, 12, 'processed', 'snacks_sweets', 'filipino', 'S', 'Jack \'n Jill'],
  ['Nova multigrain chips (40g)', 200, 3, 26, 10, 'processed', 'snacks_sweets', 'filipino', 'S', 'Jack \'n Jill'],
  ['Chippy (27g)', 140, 2, 17, 7, 'processed', 'snacks_sweets', 'filipino', 'S', 'Jack \'n Jill'],
  ['Oishi Prawn Crackers (60g)', 300, 4, 38, 15, 'processed', 'snacks_sweets', 'filipino', 'S', 'Oishi'],
  ['Clover Chips (26g)', 130, 2, 16, 7, 'processed', 'snacks_sweets', 'filipino', 'S', 'Leslie\'s'],
  ['Pringles Original (40g)', 210, 2, 21, 13, 'processed', 'snacks_sweets', 'convenience', 'S', 'Pringles'],
  ["Lay's Classic (28g)", 160, 2, 15, 10, 'processed', 'snacks_sweets', 'convenience', 'S', "Lay's"],
  ['Doritos Nacho Cheese (28g)', 150, 2, 18, 8, 'processed', 'snacks_sweets', 'convenience', 'S', 'Doritos'],
  ['Cheetos Crunchy (28g)', 160, 2, 15, 10, 'processed', 'snacks_sweets', 'convenience', 'S', 'Cheetos'],
  ['Tortilla chips with salsa (30g + 2 tbsp)', 150, 2, 20, 7, 'processed', 'snacks_sweets', 'convenience', 'S'],
  ['Popcorn, butter (microwave bag ½)', 250, 3, 25, 15, 'processed', 'snacks_sweets', 'convenience', 'S'],
  ['SkyFlakes crackers (1 pack, 25g)', 110, 2, 17, 4, 'processed', 'snacks_sweets', 'filipino', 'BS', 'M.Y. San'],
  ['Fita crackers (1 pack, 30g)', 140, 2, 20, 6, 'processed', 'snacks_sweets', 'filipino', 'S', 'M.Y. San'],
  ['Hansel Mocha sandwich (1 pack)', 140, 2, 20, 6, 'sugary', 'snacks_sweets', 'filipino', 'S', 'Rebisco'],
  ['Rebisco crackers (1 pack)', 140, 2, 21, 5, 'processed', 'snacks_sweets', 'filipino', 'S', 'Rebisco'],
  ['Oreo (3 cookies)', 160, 1, 25, 7, 'sugary', 'snacks_sweets', 'convenience', 'S', 'Oreo'],
  ['Bread Pan toasted bread (1 pack)', 120, 2, 18, 4, 'processed', 'snacks_sweets', 'filipino', 'S', 'Jack \'n Jill'],
  ['Choco Mucho bar', 160, 2, 22, 7, 'sugary', 'snacks_sweets', 'filipino', 'S', 'Rebisco'],
  ['Cream-O (1 pack)', 170, 2, 24, 7, 'sugary', 'snacks_sweets', 'filipino', 'S', 'Jack \'n Jill'],
  ['Cloud 9 bar', 170, 3, 21, 8, 'sugary', 'snacks_sweets', 'filipino', 'S', 'Jack \'n Jill'],
  ['KitKat 4-finger (41.5g)', 210, 3, 26, 11, 'sugary', 'snacks_sweets', 'convenience', 'S', 'KitKat'],
  ['Snickers (50g)', 250, 4, 31, 12, 'sugary', 'snacks_sweets', 'convenience', 'S', 'Snickers'],
  ['M&M\'s peanut (45g)', 230, 4, 26, 12, 'sugary', 'snacks_sweets', 'convenience', 'S', "M&M's"],
  ['Toblerone (35g)', 190, 2, 21, 10, 'sugary', 'snacks_sweets', 'convenience', 'S', 'Toblerone'],
  ['Ferrero Rocher (3 pcs)', 220, 3, 17, 16, 'sugary', 'snacks_sweets', 'convenience', 'S', 'Ferrero'],
  ['Gummy bears (40g)', 130, 3, 31, 0, 'sugary', 'snacks_sweets', 'convenience', 'S'],
  ['Pocky chocolate (1 box)', 200, 3, 28, 8, 'sugary', 'snacks_sweets', 'japanese', 'S', 'Pocky'],
  ['Yan Yan (1 box)', 250, 3, 33, 12, 'sugary', 'snacks_sweets', 'japanese', 'S', 'Meiji'],
  ['Choco pie (1)', 140, 1, 20, 6, 'sugary', 'snacks_sweets', 'korean', 'S', 'Lotte'],
  ['Mamon (Goldilocks)', 220, 4, 32, 8, 'sugary', 'desserts', 'filipino', 'BS', 'Goldilocks'],
  ['Polvoron (Goldilocks, 1 pc)', 90, 1, 11, 5, 'sugary', 'desserts', 'filipino', 'S', 'Goldilocks'],
  ['Ensaymada (Goldilocks)', 380, 6, 44, 20, 'sugary', 'desserts', 'filipino', 'BS', 'Goldilocks'],
  ['Red Ribbon chocolate cake (1 slice)', 400, 5, 52, 20, 'sugary', 'desserts', 'filipino', 'S', 'Red Ribbon'],
  ['Red Ribbon black forest (1 slice)', 380, 5, 48, 19, 'sugary', 'desserts', 'filipino', 'S', 'Red Ribbon'],
  ['Selecta Rocky Road ice cream (1 cup)', 300, 5, 38, 15, 'sugary', 'desserts', 'filipino', 'S', 'Selecta'],
  ['Selecta Double Dutch ice cream (1 cup)', 300, 5, 38, 15, 'sugary', 'desserts', 'filipino', 'S', 'Selecta'],
  ['Magnum Classic', 260, 3, 25, 17, 'sugary', 'desserts', 'convenience', 'S', 'Magnum'],
  ['Cornetto', 230, 3, 28, 12, 'sugary', 'desserts', 'convenience', 'S', 'Cornetto'],
  ['Häagen-Dazs vanilla (½ cup)', 270, 5, 22, 18, 'sugary', 'desserts', 'convenience', 'S', 'Häagen-Dazs'],
  ['Ben & Jerry\'s Chocolate Fudge Brownie (½ cup)', 280, 5, 34, 14, 'sugary', 'desserts', 'convenience', 'S', "Ben & Jerry's"],
  ['Dirty ice cream (sorbetes, 2 scoops)', 180, 3, 28, 6, 'sugary', 'desserts', 'filipino', 'S'],
  ['Kellogg\'s Corn Flakes with milk', 220, 8, 38, 4, 'processed', 'grains', 'convenience', 'B', "Kellogg's"],
  ['Kellogg\'s Froot Loops with milk', 240, 7, 42, 4, 'sugary', 'grains', 'convenience', 'B', "Kellogg's"],
  ['Nestlé Koko Krunch with milk', 230, 8, 38, 5, 'sugary', 'grains', 'convenience', 'B', 'Nestlé'],
  ['Cheerios with milk', 200, 8, 32, 5, 'whole', 'grains', 'convenience', 'B', 'Cheerios'],
  ['Special K with milk', 210, 10, 34, 3, 'processed', 'grains', 'convenience', 'B', "Kellogg's"],
  ['Quaker instant oatmeal (1 packet)', 150, 4, 27, 3, 'processed', 'grains', 'convenience', 'B', 'Quaker'],
  ['Muesli with yogurt', 330, 12, 52, 8, 'whole', 'grains', 'cafe', 'B'],
  ['Gardenia classic white bread (2 slices)', 150, 5, 28, 2, 'processed', 'grains', 'filipino', 'BS', 'Gardenia'],
  ['Gardenia whole wheat (2 slices)', 140, 6, 24, 2, 'whole', 'grains', 'filipino', 'BS', 'Gardenia'],
  ['Pan de sal with peanut butter (2)', 330, 11, 46, 12, 'processed', 'grains', 'filipino', 'BS'],
  ['Cheese bread', 230, 6, 32, 9, 'processed', 'grains', 'filipino', 'BS'],
  ['Pianono (1 slice)', 180, 3, 28, 6, 'sugary', 'desserts', 'filipino', 'S'],
  ['Hopia (2 pcs)', 260, 5, 40, 9, 'sugary', 'desserts', 'filipino', 'S'],
  ['Egg pie (1 slice)', 290, 7, 34, 14, 'sugary', 'desserts', 'filipino', 'S'],
  ['Brazo de Mercedes (1 slice)', 260, 6, 36, 10, 'sugary', 'desserts', 'filipino', 'S'],
  ['Ube roll (1 slice)', 250, 4, 36, 10, 'sugary', 'desserts', 'filipino', 'S'],
  ['Crinkles (2 pcs)', 200, 3, 30, 8, 'sugary', 'desserts', 'filipino', 'S'],
  ['Revel bar (1 pc)', 230, 3, 30, 11, 'sugary', 'desserts', 'filipino', 'S'],
  ['Pretzel (soft, 1 large)', 390, 10, 80, 4, 'processed', 'snacks_sweets', 'cafe', 'S'],
  ['Cup noodles (1 cup)', 300, 6, 38, 13, 'processed', 'grains', 'convenience', 'LS', 'Nissin'],
  ['Lucky Me Pancit Canton (1 pack)', 330, 7, 44, 14, 'processed', 'grains', 'filipino', 'LS', 'Lucky Me'],
  ['Lucky Me beef mami (1 pack)', 280, 6, 38, 11, 'processed', 'soups_stews', 'filipino', 'LS', 'Lucky Me'],
  ['Shin Ramyun (1 pack)', 500, 10, 79, 16, 'processed', 'soups_stews', 'korean', 'LS', 'Nongshim'],
  ['Samyang Buldak ramen (1 pack)', 530, 12, 85, 16, 'processed', 'grains', 'korean', 'LS', 'Samyang'],
  ['Indomie Mi Goreng (1 pack)', 380, 8, 52, 16, 'processed', 'grains', 'southeast_asian', 'LS', 'Indomie'],
  ['Protein bar (high-protein, 60g)', 220, 20, 22, 8, 'processed', 'supplements', 'convenience', 'S'],
  ['Rice cake with peanut butter', 170, 5, 16, 9, 'processed', 'snacks_sweets', 'home', 'S'],
  ['Trail mix bar', 180, 4, 22, 9, 'processed', 'snacks_sweets', 'convenience', 'S'],
  ['Dark chocolate 70% (40g)', 230, 3, 18, 17, 'processed', 'snacks_sweets', 'convenience', 'S'],
];

// ── Noodle soups (bowl) ──────────────────────────────────────────────────
const NOODLE_BASES: [string, number, number, number][] = [['Egg noodle soup', 8, 50, 6], ['Rice noodle soup', 4, 52, 2], ['Udon soup', 8, 60, 2], ['Glass noodle soup', 1, 46, 1], ['Misua soup', 6, 40, 3]];
const NOODLE_TOPS: [string, number, number, number][] = [['beef', 24, 0, 10], ['chicken', 22, 0, 6], ['seafood', 22, 2, 4], ['wonton', 14, 10, 8]];
const NOODLE_SOUPS: Row[] = NOODLE_BASES.flatMap(([b, bp, bc, bf]) => NOODLE_TOPS.map(([t, tp, tc, tf]) =>
  gen(`${b} with ${t}`, bp + tp, bc + tc, bf + tf, 'whole', 'soups_stews', 'asian', 'BLD')));

// ── Rice bowls of the sauced protein dishes (+1 cup rice) ─────────────────
const RICE_BOWL_METHODS = [2, 3, 4, 5, 8]; // adobo, teriyaki, sweet & sour, curry, BBQ-glazed
const RICE_BOWLS: Row[] = PROTEINS.flatMap(([p, pp, pf, pc, group]) => RICE_BOWL_METHODS.map((i) => {
  const [label, dp, dc, df, tag, cuisine] = METHODS[i];
  void group;
  return gen(`${label(p)} rice bowl`, pp + dp + 4, pc + dc + 53, pf + df, tag, 'mixed_dishes', cuisine, 'LD');
}));

// ── Egg breakfasts (2 eggs × side) ───────────────────────────────────────
const EGG_STYLES: [string, number][] = [['Fried eggs', 10], ['Scrambled eggs', 12], ['Boiled eggs', 10], ['Poached eggs', 10], ['Sunny-side-up eggs', 10]];
const EGG_SIDES: [string, number, number, number, Cuisine][] = [['garlic rice', 5, 52, 8, 'filipino'], ['toast', 6, 30, 4, 'western'], ['pandesal (2)', 7, 44, 4, 'filipino']];
const EGG_BREAKFASTS: Row[] = EGG_STYLES.flatMap(([style, fat]) => EGG_SIDES.map(([side, sp, sc, sf, cuisine]) =>
  gen(`${style} (2) with ${side}`, 13 + sp, 1 + sc, fat + sf, 'whole', 'mixed_dishes', cuisine, 'B')));

// ── Protein smoothies ────────────────────────────────────────────────────
const SMOOTHIES: [string, number, number, number][] = [
  ['Banana peanut butter protein smoothie', 32, 45, 12], ['Berry protein smoothie', 28, 34, 4], ['Chocolate oat protein smoothie', 32, 48, 8],
  ['Mango coconut smoothie', 6, 52, 10], ['Green spinach & apple smoothie', 5, 36, 2], ['Strawberry banana smoothie', 6, 50, 3],
  ['Coffee protein shake', 30, 12, 4], ['Avocado cacao smoothie', 8, 30, 20], ['Pineapple ginger smoothie', 3, 44, 1], ['Peanut butter & jelly smoothie', 14, 52, 14],
];
const SMOOTHIE_ROWS: Row[] = SMOOTHIES.map(([n, p, c, f]) => gen(n, p, c, f, 'whole', 'juices_shakes', 'cafe', 'BS'));

export const GENERATED: Row[] = [
  ...PROTEIN_DISHES, ...RICE_BOWLS, ...PASTA, ...SANDWICHES, ...SALADS, ...PIZZA, ...RESTAURANT, ...PACKAGED,
  ...NOODLE_SOUPS, ...EGG_BREAKFASTS, ...SMOOTHIE_ROWS,
];
