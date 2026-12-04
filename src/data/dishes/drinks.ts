import type { FoodTag } from '../../engine/types';
import type { Row } from './types';

/** Approximate label values for a typical serving; formulations vary by country. */
// prettier-ignore
const BRANDED: Row[] = [
  // ── Energy drinks ──
  ['Red Bull (250ml)', 110, 0, 27, 0, 'sugary', 'energy_drinks', 'convenience', 'BS', 'Red Bull'],
  ['Red Bull Sugarfree (250ml)', 5, 0, 1, 0, 'processed', 'energy_drinks', 'convenience', 'BS', 'Red Bull'],
  ['Red Bull Zero (250ml)', 5, 0, 1, 0, 'processed', 'energy_drinks', 'convenience', 'BS', 'Red Bull'],
  ['Red Bull (473ml)', 210, 0, 52, 0, 'sugary', 'energy_drinks', 'convenience', 'S', 'Red Bull'],
  ['Monster Energy original (473ml)', 210, 0, 54, 0, 'sugary', 'energy_drinks', 'convenience', 'S', 'Monster'],
  ['Monster Ultra White (zero sugar, 473ml)', 10, 0, 3, 0, 'processed', 'energy_drinks', 'convenience', 'S', 'Monster'],
  ['Monster Ultra Paradise (zero sugar, 473ml)', 10, 0, 3, 0, 'processed', 'energy_drinks', 'convenience', 'S', 'Monster'],
  ['Monster Mango Loco (473ml)', 210, 0, 53, 0, 'sugary', 'energy_drinks', 'convenience', 'S', 'Monster'],
  ['Monster Pipeline Punch (473ml)', 200, 0, 51, 0, 'sugary', 'energy_drinks', 'convenience', 'S', 'Monster'],
  ['Monster Java Mean Bean (443ml)', 190, 7, 32, 4, 'sugary', 'energy_drinks', 'convenience', 'BS', 'Monster'],
  ['Rockstar original (473ml)', 230, 0, 61, 0, 'sugary', 'energy_drinks', 'convenience', 'S', 'Rockstar'],
  ['Bang Energy (zero sugar, 473ml)', 0, 0, 0, 0, 'processed', 'energy_drinks', 'convenience', 'S', 'Bang'],
  ['Celsius Sparkling Orange (355ml)', 10, 0, 2, 0, 'processed', 'energy_drinks', 'convenience', 'S', 'Celsius'],
  ['Celsius Peach Vibe (355ml)', 10, 0, 2, 0, 'processed', 'energy_drinks', 'convenience', 'S', 'Celsius'],
  ['Prime Energy (355ml)', 10, 0, 2, 0, 'processed', 'energy_drinks', 'convenience', 'S', 'Prime'],
  ['C4 Energy (473ml)', 0, 0, 0, 0, 'processed', 'energy_drinks', 'convenience', 'S', 'C4'],
  ['Cobra Energy Drink (350ml)', 160, 0, 40, 0, 'sugary', 'energy_drinks', 'filipino', 'S', 'Cobra'],
  ['Sting Energy (330ml)', 140, 0, 35, 0, 'sugary', 'energy_drinks', 'southeast_asian', 'S', 'Sting'],
  ['Extra Joss (1 sachet in water)', 30, 0, 7, 0, 'sugary', 'energy_drinks', 'southeast_asian', 'S', 'Extra Joss'],
  ['Lipovitan (100ml)', 70, 0, 17, 0, 'sugary', 'energy_drinks', 'japanese', 'S', 'Lipovitan'],
  ['Krating Daeng (150ml)', 105, 0, 26, 0, 'sugary', 'energy_drinks', 'thai_viet', 'S', 'Krating Daeng'],
  ['Lucozade Energy Original (380ml)', 165, 0, 34, 0, 'sugary', 'energy_drinks', 'western', 'S', 'Lucozade'],
  ['Reign Total Body Fuel (473ml)', 10, 0, 3, 0, 'processed', 'energy_drinks', 'convenience', 'S', 'Reign'],
  ['Ghost Energy (473ml)', 5, 0, 2, 0, 'processed', 'energy_drinks', 'convenience', 'S', 'Ghost'],
  // ── Sports & ion drinks ──
  ['Pocari Sweat (500ml)', 125, 0, 31, 0, 'sugary', 'sports_drinks', 'japanese', 'BLDS', 'Pocari Sweat'],
  ['Pocari Sweat (350ml can)', 88, 0, 22, 0, 'sugary', 'sports_drinks', 'japanese', 'S', 'Pocari Sweat'],
  ['Pocari Sweat Ion Water (500ml)', 55, 0, 13, 0, 'whole', 'sports_drinks', 'japanese', 'S', 'Pocari Sweat'],
  ['Pocari Sweat Jelly (180g)', 65, 0, 16, 0, 'sugary', 'sports_drinks', 'japanese', 'S', 'Pocari Sweat'],
  ['Aquarius (500ml)', 95, 0, 24, 0, 'sugary', 'sports_drinks', 'japanese', 'S', 'Aquarius'],
  ['Aquarius Zero (500ml)', 0, 0, 0, 0, 'processed', 'sports_drinks', 'japanese', 'S', 'Aquarius'],
  ['Gatorade Lemon-Lime (500ml)', 130, 0, 34, 0, 'sugary', 'sports_drinks', 'western', 'S', 'Gatorade'],
  ['Gatorade Blue Bolt (500ml)', 130, 0, 34, 0, 'sugary', 'sports_drinks', 'western', 'S', 'Gatorade'],
  ['Gatorade Orange (500ml)', 130, 0, 34, 0, 'sugary', 'sports_drinks', 'western', 'S', 'Gatorade'],
  ['Gatorade Fruit Punch (500ml)', 130, 0, 34, 0, 'sugary', 'sports_drinks', 'western', 'S', 'Gatorade'],
  ['Gatorade Zero (500ml)', 10, 0, 2, 0, 'processed', 'sports_drinks', 'western', 'S', 'Gatorade'],
  ['Gatorlyte (591ml)', 50, 0, 13, 0, 'processed', 'sports_drinks', 'western', 'S', 'Gatorade'],
  ['G2 low sugar (591ml)', 40, 0, 10, 0, 'processed', 'sports_drinks', 'western', 'S', 'Gatorade'],
  ['Powerade Mountain Blast (500ml)', 130, 0, 35, 0, 'sugary', 'sports_drinks', 'western', 'S', 'Powerade'],
  ['Powerade Zero (500ml)', 0, 0, 0, 0, 'processed', 'sports_drinks', 'western', 'S', 'Powerade'],
  ['BodyArmor SportWater (700ml)', 0, 0, 0, 0, 'whole', 'sports_drinks', 'western', 'S', 'BodyArmor'],
  ['BodyArmor Strawberry Banana (473ml)', 120, 0, 30, 0, 'sugary', 'sports_drinks', 'western', 'S', 'BodyArmor'],
  ['Prime Hydration (500ml)', 25, 0, 6, 0, 'processed', 'sports_drinks', 'western', 'S', 'Prime'],
  ['Liquid I.V. (1 stick in water)', 45, 0, 11, 0, 'processed', 'sports_drinks', 'western', 'S', 'Liquid I.V.'],
  ['Hydrite (1 tablet in water)', 25, 0, 6, 0, 'processed', 'sports_drinks', 'filipino', 'S', 'Hydrite'],
  ['Vitaminwater XXX (591ml)', 100, 0, 27, 0, 'sugary', 'sports_drinks', 'western', 'S', 'Vitaminwater'],
  ['Vitaminwater Zero (591ml)', 0, 0, 0, 0, 'processed', 'sports_drinks', 'western', 'S', 'Vitaminwater'],
  ['100Plus (325ml)', 85, 0, 21, 0, 'sugary', 'sports_drinks', 'southeast_asian', 'S', '100Plus'],
  ['Lucozade Sport (500ml)', 140, 0, 35, 0, 'sugary', 'sports_drinks', 'western', 'S', 'Lucozade'],
  ['Electrolit (625ml)', 65, 0, 16, 0, 'processed', 'sports_drinks', 'mexican', 'S', 'Electrolit'],
  ['Oral rehydration salts (1 sachet in water)', 30, 0, 7, 0, 'whole', 'sports_drinks', 'home', 'S'],
  // ── Sodas & soft drinks ──
  ['Coca-Cola (330ml)', 140, 0, 35, 0, 'sugary', 'soft_drinks', 'convenience', 'LDS', 'Coca-Cola'],
  ['Coca-Cola (500ml)', 210, 0, 53, 0, 'sugary', 'soft_drinks', 'convenience', 'LDS', 'Coca-Cola'],
  ['Coke Zero (330ml)', 1, 0, 0, 0, 'processed', 'soft_drinks', 'convenience', 'LDS', 'Coca-Cola'],
  ['Diet Coke (330ml)', 1, 0, 0, 0, 'processed', 'soft_drinks', 'convenience', 'LDS', 'Coca-Cola'],
  ['Pepsi (330ml)', 145, 0, 37, 0, 'sugary', 'soft_drinks', 'convenience', 'LDS', 'Pepsi'],
  ['Pepsi Max / Zero Sugar (330ml)', 1, 0, 0, 0, 'processed', 'soft_drinks', 'convenience', 'LDS', 'Pepsi'],
  ['Sprite (330ml)', 130, 0, 33, 0, 'sugary', 'soft_drinks', 'convenience', 'LDS', 'Sprite'],
  ['Sprite Zero (330ml)', 0, 0, 0, 0, 'processed', 'soft_drinks', 'convenience', 'LDS', 'Sprite'],
  ['7UP (330ml)', 130, 0, 33, 0, 'sugary', 'soft_drinks', 'convenience', 'LDS', '7UP'],
  ['Mountain Dew (330ml)', 160, 0, 42, 0, 'sugary', 'soft_drinks', 'convenience', 'LDS', 'Mountain Dew'],
  ['Royal Tru-Orange (330ml)', 150, 0, 38, 0, 'sugary', 'soft_drinks', 'filipino', 'LDS', 'Royal'],
  ['Fanta Orange (330ml)', 150, 0, 38, 0, 'sugary', 'soft_drinks', 'convenience', 'LDS', 'Fanta'],
  ['Fanta Grape (330ml)', 160, 0, 40, 0, 'sugary', 'soft_drinks', 'convenience', 'LDS', 'Fanta'],
  ['Dr Pepper (330ml)', 140, 0, 36, 0, 'sugary', 'soft_drinks', 'convenience', 'LDS', 'Dr Pepper'],
  ['A&W Root Beer (330ml)', 160, 0, 42, 0, 'sugary', 'soft_drinks', 'convenience', 'LDS', 'A&W'],
  ['Sarsi (330ml)', 140, 0, 35, 0, 'sugary', 'soft_drinks', 'filipino', 'LDS', 'Sarsi'],
  ['Mirinda Orange (330ml)', 160, 0, 40, 0, 'sugary', 'soft_drinks', 'convenience', 'LDS', 'Mirinda'],
  ['Schweppes Ginger Ale (330ml)', 120, 0, 30, 0, 'sugary', 'soft_drinks', 'convenience', 'LDS', 'Schweppes'],
  ['Schweppes Tonic Water (330ml)', 110, 0, 28, 0, 'sugary', 'soft_drinks', 'convenience', 'DS', 'Schweppes'],
  ['Ramune (200ml)', 90, 0, 22, 0, 'sugary', 'soft_drinks', 'japanese', 'S', 'Ramune'],
  ['Calpis Soda (500ml)', 230, 1, 56, 0, 'sugary', 'soft_drinks', 'japanese', 'S', 'Calpis'],
  ['Sparkling water (unsweetened)', 0, 0, 0, 0, 'whole', 'soft_drinks', 'home', 'BLDS'],
  ['Kombucha, ginger (330ml)', 50, 0, 12, 0, 'whole', 'soft_drinks', 'cafe', 'S'],
  // ── Bottled teas & coffee ──
  ['C2 Green Tea Apple (500ml)', 160, 0, 40, 0, 'sugary', 'coffee_tea', 'filipino', 'LDS', 'C2'],
  ['C2 Cool & Clean Lemon (355ml)', 110, 0, 27, 0, 'sugary', 'coffee_tea', 'filipino', 'LDS', 'C2'],
  ['Nestea Iced Tea Lemon (330ml)', 110, 0, 27, 0, 'sugary', 'coffee_tea', 'convenience', 'LDS', 'Nestea'],
  ['Lipton Iced Tea Lemon (500ml)', 140, 0, 35, 0, 'sugary', 'coffee_tea', 'convenience', 'LDS', 'Lipton'],
  ['Arizona Green Tea with Honey (680ml)', 210, 0, 51, 0, 'sugary', 'coffee_tea', 'convenience', 'LDS', 'Arizona'],
  ['Ito En Oi Ocha (unsweetened, 500ml)', 0, 0, 0, 0, 'whole', 'coffee_tea', 'japanese', 'BLDS', 'Ito En'],
  ['Kirin Afternoon Tea milk tea (500ml)', 190, 4, 38, 2, 'sugary', 'milk_tea', 'japanese', 'S', 'Kirin'],
  ['Nescafé 3-in-1 Original (1 sachet)', 70, 1, 11, 2, 'sugary', 'coffee_tea', 'filipino', 'BS', 'Nescafé'],
  ['Kopiko Brown Coffee (1 sachet)', 110, 1, 21, 3, 'sugary', 'coffee_tea', 'southeast_asian', 'BS', 'Kopiko'],
  ['Great Taste White (1 sachet)', 110, 1, 20, 3, 'sugary', 'coffee_tea', 'filipino', 'BS', 'Great Taste'],
  ['Kopiko 78°C bottled coffee (240ml)', 150, 3, 26, 4, 'sugary', 'coffee_tea', 'southeast_asian', 'S', 'Kopiko'],
  ['Starbucks Frappuccino bottled (281ml)', 200, 6, 32, 4, 'sugary', 'coffee_tea', 'convenience', 'S', 'Starbucks'],
  ['Boss canned coffee (185g)', 70, 1, 13, 1, 'sugary', 'coffee_tea', 'japanese', 'BS', 'Boss'],
  // ── Milk, dairy & protein drinks ──
  ['Yakult (80ml)', 50, 1, 11, 0, 'sugary', 'dairy_eggs', 'japanese', 'BS', 'Yakult'],
  ['Dutch Mill yogurt drink (180ml)', 120, 3, 24, 1, 'sugary', 'dairy_eggs', 'southeast_asian', 'BS', 'Dutch Mill'],
  ['Milo (1 serving with milk)', 220, 9, 32, 7, 'sugary', 'dairy_eggs', 'southeast_asian', 'BS', 'Milo'],
  ['Milo ready-to-drink (180ml)', 120, 3, 21, 2, 'sugary', 'dairy_eggs', 'southeast_asian', 'BS', 'Milo'],
  ['Ovaltine (1 serving with milk)', 220, 9, 32, 6, 'sugary', 'dairy_eggs', 'western', 'BS', 'Ovaltine'],
  ['Bear Brand powdered milk (1 glass)', 160, 8, 12, 9, 'whole', 'dairy_eggs', 'filipino', 'BS', 'Bear Brand'],
  ['Banana milk (Binggrae, 240ml)', 210, 7, 33, 6, 'sugary', 'dairy_eggs', 'korean', 'BS', 'Binggrae'],
  ['Strawberry milk (240ml)', 210, 7, 33, 6, 'sugary', 'dairy_eggs', 'convenience', 'BS'],
  ['Vitasoy soy milk (250ml)', 150, 7, 20, 5, 'sugary', 'plant_protein', 'chinese', 'BS', 'Vitasoy'],
  ['Almond milk, unsweetened (250ml)', 40, 1, 2, 3, 'whole', 'nuts_fats', 'home', 'BS'],
  ['Oat milk (250ml)', 120, 3, 16, 5, 'processed', 'grains', 'home', 'BS'],
  ['Fairlife Core Power (414ml)', 170, 26, 9, 4, 'processed', 'supplements', 'western', 'S', 'Fairlife'],
  ['Premier Protein shake (325ml)', 160, 30, 5, 3, 'processed', 'supplements', 'western', 'BS', 'Premier Protein'],
  ['Muscle Milk (414ml)', 160, 25, 9, 4, 'processed', 'supplements', 'western', 'S', 'Muscle Milk'],
  ['Ensure (237ml)', 220, 9, 33, 6, 'processed', 'supplements', 'western', 'BS', 'Ensure'],
  ['Anlene milk drink (1 glass)', 150, 9, 18, 4, 'processed', 'dairy_eggs', 'southeast_asian', 'BS', 'Anlene'],
  // ── Beer, wine & spirits ──
  ['San Miguel Pale Pilsen (330ml)', 145, 1, 12, 0, 'processed', 'alcohol', 'filipino', 'DS', 'San Miguel'],
  ['San Mig Light (330ml)', 100, 1, 6, 0, 'processed', 'alcohol', 'filipino', 'DS', 'San Miguel'],
  ['Red Horse (500ml)', 300, 2, 19, 0, 'processed', 'alcohol', 'filipino', 'DS', 'Red Horse'],
  ['Heineken (330ml)', 140, 1, 11, 0, 'processed', 'alcohol', 'western', 'DS', 'Heineken'],
  ['Corona Extra (355ml)', 150, 1, 14, 0, 'processed', 'alcohol', 'mexican', 'DS', 'Corona'],
  ['Asahi Super Dry (350ml)', 150, 1, 11, 0, 'processed', 'alcohol', 'japanese', 'DS', 'Asahi'],
  ['Sapporo (350ml)', 145, 1, 11, 0, 'processed', 'alcohol', 'japanese', 'DS', 'Sapporo'],
  ['Guinness Draught (440ml)', 180, 1, 14, 0, 'processed', 'alcohol', 'western', 'DS', 'Guinness'],
  ['IPA craft beer (355ml)', 210, 2, 18, 0, 'processed', 'alcohol', 'western', 'DS'],
  ['Light beer (355ml)', 105, 1, 6, 0, 'processed', 'alcohol', 'western', 'DS'],
  ['Red wine (150ml glass)', 125, 0, 4, 0, 'processed', 'alcohol', 'mediterranean', 'D'],
  ['White wine (150ml glass)', 120, 0, 4, 0, 'processed', 'alcohol', 'mediterranean', 'D'],
  ['Soju (1 bottle, 360ml)', 540, 0, 0, 0, 'processed', 'alcohol', 'korean', 'D'],
  ['Sake (180ml)', 200, 1, 9, 0, 'processed', 'alcohol', 'japanese', 'D'],
  ['Whiskey (1 shot, 44ml)', 100, 0, 0, 0, 'processed', 'alcohol', 'western', 'DS'],
  ['Vodka (1 shot, 44ml)', 95, 0, 0, 0, 'processed', 'alcohol', 'western', 'DS'],
  ['Tanduay Rhum (1 shot)', 100, 0, 0, 0, 'processed', 'alcohol', 'filipino', 'DS', 'Tanduay'],
  ['Rum & Coke', 190, 0, 25, 0, 'sugary', 'alcohol', 'western', 'DS'],
  ['Gin tonic', 170, 0, 16, 0, 'sugary', 'alcohol', 'western', 'DS'],
  ['Ginebra San Miguel gin (1 shot)', 100, 0, 0, 0, 'processed', 'alcohol', 'filipino', 'DS', 'Ginebra'],
  ['Highball (whisky soda)', 110, 0, 0, 0, 'processed', 'alcohol', 'japanese', 'DS'],
  ['Strong Zero chu-hi (350ml)', 210, 0, 10, 0, 'sugary', 'alcohol', 'japanese', 'DS', 'Suntory'],
  ['Margarita', 270, 0, 36, 0, 'sugary', 'alcohol', 'mexican', 'DS'],
  ['Mojito', 220, 0, 25, 0, 'sugary', 'alcohol', 'latin_american', 'DS'],
  ['Hard seltzer (355ml)', 100, 0, 2, 0, 'processed', 'alcohol', 'western', 'DS'],
];

const gen = (name: string, p: number, c: number, f: number, tag: FoodTag, group: Row[6], cuisine: Row[7], meals: string, brand?: string): Row => [
  name, Math.round(p * 4 + c * 4 + f * 9), p, c, f, tag, group, cuisine, meals, ...(brand ? [brand] : []),
] as Row;

// ── Coffee shop drinks × size ─────────────────────────────────────────────
// Per tall (12 oz / 355ml) with whole milk: protein, carbs, fat.
const COFFEE: [string, number, number, number, FoodTag][] = [
  ['Caffè latte', 12, 17, 7, 'whole'],
  ['Cappuccino', 8, 12, 5, 'whole'],
  ['Flat white', 10, 14, 6, 'whole'],
  ['Caffè mocha', 10, 33, 8, 'sugary'],
  ['White chocolate mocha', 11, 46, 11, 'sugary'],
  ['Caramel macchiato', 9, 32, 7, 'sugary'],
  ['Vanilla latte', 11, 32, 6, 'sugary'],
  ['Hazelnut latte', 11, 31, 6, 'sugary'],
  ['Spanish latte', 9, 38, 8, 'sugary'],
  ['Iced Americano', 1, 3, 0, 'whole'],
  ['Cold brew', 1, 1, 0, 'whole'],
  ['Cold brew with sweet cream', 2, 14, 7, 'sugary'],
  ['Matcha green tea latte', 10, 34, 6, 'sugary'],
  ['Chai tea latte', 6, 35, 4, 'sugary'],
  ['Dirty chai latte', 7, 36, 5, 'sugary'],
  ['Hot chocolate (café)', 11, 38, 10, 'sugary'],
  ['Caramel Frappuccino', 4, 50, 11, 'sugary'],
  ['Mocha Frappuccino', 5, 52, 11, 'sugary'],
  ['Java chip Frappuccino', 5, 58, 13, 'sugary'],
  ['Matcha Frappuccino', 5, 54, 10, 'sugary'],
  ['Pink Drink (strawberry açaí with coconut milk)', 1, 24, 2, 'sugary'],
  ['Strawberry açaí refresher', 0, 20, 0, 'sugary'],
];
const SIZES: [string, number][] = [['tall 12oz', 1], ['grande 16oz', 1.33], ['venti 20oz', 1.66]];
const COFFEE_ROWS: Row[] = COFFEE.flatMap(([n, p, c, f, tag]) => SIZES.map(([size, k]) =>
  gen(`${n} (${size})`, Math.round(p * k), Math.round(c * k), Math.round(f * k), tag, n.includes('refresher') || n.includes('Pink') ? 'juices_shakes' : 'coffee_tea', 'cafe', 'BS')));
// Oat-milk versions of the milk-based drinks (tall + grande).
const OAT_ROWS: Row[] = COFFEE.filter(([, p]) => p >= 6).flatMap(([n, p, c, f, tag]) => SIZES.slice(0, 2).map(([size, k]) =>
  gen(`${n} with oat milk (${size})`, Math.round(p * 0.35 * k), Math.round((c + 6) * k), Math.round((f * 0.9) * k), tag, 'coffee_tea', 'cafe', 'BS')));

// ── Milk tea / boba × sweetness ───────────────────────────────────────────
const MILK_TEA: [string, number, number, number][] = [
  ['Classic milk tea', 3, 50, 8], ['Wintermelon milk tea', 2, 58, 7], ['Okinawa milk tea', 3, 62, 8],
  ['Hokkaido milk tea', 3, 60, 9], ['Taro milk tea', 3, 58, 9], ['Matcha milk tea', 4, 52, 8],
  ['Brown sugar boba milk', 6, 68, 9], ['Thai milk tea', 4, 56, 9], ['Jasmine green milk tea', 3, 46, 7],
  ['Cheese foam black tea', 4, 40, 12], ['Oolong milk tea', 3, 46, 7], ['Strawberry milk tea', 3, 56, 7],
  ['Chocolate milk tea', 4, 60, 9], ['Mango green tea', 0, 50, 0], ['Passion fruit green tea', 0, 46, 0],
];
const SWEET: [string, number][] = [['100% sugar, with pearls', 1], ['50% sugar, with pearls', 0.78], ['0% sugar, no pearls', 0.3]];
const MILK_TEA_ROWS: Row[] = MILK_TEA.flatMap(([n, p, c, f]) => SWEET.map(([s, k]) =>
  gen(`${n} (large, ${s})`, p, Math.round(c * k), f, k < 0.5 ? 'processed' : 'sugary', 'milk_tea', 'cafe', 'S')));

// ── Juices & fruit shakes ────────────────────────────────────────────────
const FRUITS: [string, number, number][] = [ // carbs per 350ml fresh juice, protein
  ['Mango', 50, 1], ['Avocado', 22, 3], ['Strawberry', 30, 1], ['Banana', 45, 2], ['Watermelon', 28, 1],
  ['Pineapple', 42, 1], ['Buko (young coconut)', 24, 1], ['Calamansi', 34, 0], ['Dalandan', 36, 1],
  ['Guyabano (soursop)', 44, 1], ['Apple', 40, 0], ['Orange', 36, 2], ['Grape', 50, 1], ['Carrot', 28, 2],
  ['Melon', 32, 1], ['Papaya', 30, 1], ['Dragon fruit', 30, 2], ['Lychee', 46, 1], ['Mixed berries', 34, 1], ['Kiwi', 38, 2],
];
const JUICE_ROWS: Row[] = FRUITS.flatMap(([n, c, p]) => [
  gen(`${n} juice, fresh (350ml)`, p, c, 0, 'whole', 'juices_shakes', 'home', 'BS'),
  gen(`${n} shake with milk & sugar (large)`, p + 4, Math.round(c * 1.25 + 12), n === 'Avocado' ? 18 : 5, 'sugary', 'juices_shakes', 'filipino', 'S'),
]);

// ── Sizes of fast-food fountain drinks ───────────────────────────────────
const FOUNTAIN: [string, number][] = [['Cola', 27], ['Lemon-lime soda', 26], ['Orange soda', 30], ['Iced tea (sweetened)', 22], ['Root beer', 30]];
const FOUNTAIN_ROWS: Row[] = FOUNTAIN.flatMap(([n, c100]) => ([['small 350ml', 3.5], ['medium 500ml', 5], ['large 750ml', 7.5]] as [string, number][]).map(([s, k]) =>
  gen(`${n} fountain drink (${s})`, 0, Math.round((c100 / 2.7) * k), 0, 'sugary', n.includes('tea') ? 'coffee_tea' : 'soft_drinks', 'fast_food', 'LDS')));

export const DRINKS: Row[] = [...BRANDED, ...COFFEE_ROWS, ...OAT_ROWS, ...MILK_TEA_ROWS, ...JUICE_ROWS, ...FOUNTAIN_ROWS];
