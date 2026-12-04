export type DateKey = string; // 'YYYY-MM-DD' in local time

export type Sex = 'male' | 'female' | 'other';
export type Goal = 'lose_fat' | 'build_muscle' | 'endurance' | 'general';
export type FitnessLevel = 'beginner' | 'intermediate' | 'advanced';
export type Equipment = 'none' | 'dumbbells' | 'gym';
export type Activity = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type StatKey = 'str' | 'agi' | 'end' | 'vit' | 'foc';
export type Rank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';
export type Unit = 'reps' | 'sec' | 'km' | 'min';
export type DayStatus = 'pending' | 'cleared' | 'partial' | 'missed' | 'rest';
export type FoodTag = 'whole' | 'processed' | 'sugary';
export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type FoodGroup =
  | 'grains' | 'meat' | 'seafood' | 'dairy_eggs' | 'plant_protein' | 'vegetables'
  | 'fruit' | 'nuts_fats' | 'drinks' | 'snacks_sweets' | 'supplements'
  // Dish types (complete dishes rather than single ingredients)
  | 'mixed_dishes' | 'soups_stews' | 'street_food' | 'desserts'
  // Drink types
  | 'coffee_tea' | 'milk_tea' | 'juices_shakes' | 'soft_drinks' | 'energy_drinks' | 'sports_drinks' | 'alcohol';
export type Cuisine =
  | 'home' | 'filipino' | 'japanese' | 'korean' | 'chinese' | 'thai_viet' | 'indian' | 'asian'
  | 'southeast_asian' | 'mediterranean' | 'middle_eastern' | 'african' | 'italian' | 'mexican'
  | 'latin_american' | 'western' | 'fast_food' | 'restaurant' | 'convenience' | 'cafe';

export interface Profile {
  name: string;
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  activity: Activity;
  fitness: FitnessLevel;
  goal: Goal;
  equipment: Equipment;
  /** Weekdays (0 = Sunday) that are scheduled recovery days. */
  restDays: number[];
  reminderHour: number;
  reminderMinute: number;
  createdAt: DateKey;
}

export type Stats = Record<StatKey, number>;

export interface QuestTask {
  id: string;
  exerciseId: string;
  label: string;
  unit: Unit;
  target: number;
  done: number;
  stat: StatKey;
  /** Extra difficulty from the aligned stat, e.g. 0.12 = +12% (absent before v1.6). */
  boost?: number;
}

export interface IntensityBreakdown {
  /** Gradual progression multiplier earned from consistent training. */
  base: number;
  /** Fractional adjustment from the previous day's diet, e.g. +0.12. */
  diet: number;
  /** Flat additive load from recently missed days. */
  penalty: number;
  /** Final clamped multiplier applied to quest targets. */
  total: number;
  reasons: string[];
}

export interface DayRecord {
  date: DateKey;
  isRest: boolean;
  /** Day the profile was created: missing it carries no penalty. */
  grace: boolean;
  intensity: IntensityBreakdown;
  tasks: QuestTask[];
  penaltyTasks: QuestTask[];
  status: DayStatus;
  claimed: boolean;
  penaltyCleared: boolean;
  completion: number;
  xpDelta: number;
  workouts: string[];
  evaluated: boolean;
  /** Bonus-point milestones already paid out for this day (e.g. 'half'). */
  milestones?: string[];
}

export interface FoodEntry {
  id: string;
  date: DateKey;
  name: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  tag: FoodTag;
  time: number;
  /** Optional on entries logged before v1.2. */
  meal?: MealSlot;
  group?: FoodGroup;
}

export interface WeightEntry {
  date: DateKey;
  kg: number;
}

export interface Photo {
  id: string;
  uri: string;
  date: DateKey;
  level: number;
  note: string;
}

export interface WorkoutSession {
  id: string;
  workoutId: string;
  date: DateKey;
  durationSec: number;
  xp: number;
}

export type MessageKind = 'levelup' | 'penalty' | 'quest' | 'clear' | 'achievement' | 'info' | 'rank' | 'weekly' | 'points';

export interface SystemMessage {
  id: string;
  date: DateKey;
  kind: MessageKind;
  title: string;
  body: string;
  read: boolean;
}

export interface Avatar {
  color: string;
  emblem: string;
}

export interface Settings {
  notifications: boolean;
  eveningWarning: boolean;
  haptics: boolean;
  /** Blue-flame animations. Optional so older saves default to on. */
  effects?: boolean;
  /** Notify when a new app version is released (default on). */
  updateAlerts?: boolean;
  /** Count steps to auto-fill Run/Walk tasks (needs motion permission). */
  autoActivity?: boolean;
}

export interface GeoPoint {
  lat: number;
  lon: number;
  /** Epoch ms. */
  t: number;
  accuracy?: number;
}

export type MoveMode = 'walk' | 'run' | 'drive' | 'still';

export interface TrackingSession {
  startedAt: number;
  last: GeoPoint | null;
  /** Distance on foot (walking + running); vehicle distance is kept separately. */
  km: number;
  runKm: number;
  walkSec: number;
  movingSec: number;
  points: number;
  /** Current detected activity (absent on sessions from before v1.6). */
  mode?: MoveMode;
  /** Last few segment speeds (m/s) used to smooth the mode. */
  speeds?: number[];
  driveKm?: number;
  driveSec?: number;
  /** While in a vehicle: when speed first dropped to on-foot levels. */
  slowSince?: number | null;
}

export interface DayActivity {
  steps: number;
  walkMin: number;
  runKm: number;
  km: number;
  /** iOS: steps already read from motion history today. */
  historySteps?: number;
  /** Portions of runKm / walkMin already added to the quest (avoids rounding loss). */
  creditedRunKm?: number;
  creditedWalkMin?: number;
}

export interface SocialState {
  playerId: string;
  /** Device secret proving ownership of the leaderboard entry (never shown). */
  secret: string;
  nickname: string;
  joined: boolean;
  lastSubmit: number;
  lastError: string | null;
}

export interface UpdateInfo {
  version: string;
  url: string;
  apkUrl: string | null;
  /** Unsigned iOS build for sideloading (absent on releases before v1.4). */
  ipaUrl?: string | null;
  notes: string;
  publishedAt: string;
}

export interface UpdateState {
  lastCheck: number;
  latest: UpdateInfo | null;
  notifiedVersion: string | null;
  dismissedVersion: string | null;
  error: string | null;
}

export interface GameData {
  onboarded: boolean;
  profile: Profile | null;
  level: number;
  xp: number;
  totalXp: number;
  /** Level-up points waiting to be auto-allocated on the next quest clear. */
  statPoints: number;
  /** Points earned through progress milestones; assigned by the player. */
  bonusPoints: number;
  /** Current rank. Level only makes you eligible; the weekly update promotes. */
  rank: Rank;
  weekly: WeeklyReport[];
  /** Monday of the most recent weekly update that has been generated. */
  lastWeeklyUpdate: DateKey | null;
  stats: Stats;
  streak: number;
  bestStreak: number;
  /** Base intensity multiplier that grows with consistent clears. */
  progression: number;
  days: Record<DateKey, DayRecord>;
  foods: FoodEntry[];
  water: Record<DateKey, number>;
  weights: WeightEntry[];
  photos: Photo[];
  sessions: WorkoutSession[];
  achievements: Record<string, DateKey>;
  activeTitle: string | null;
  avatar: Avatar;
  messages: SystemMessage[];
  lastEvaluated: DateKey | null;
  settings: Settings;
  /** App update checks (optional: absent on saves from before v1.3). */
  updates?: UpdateState;
  /** Steps, walking minutes and running km per day (from v1.5). */
  activity?: Record<DateKey, DayActivity>;
  /** Active GPS walk/run session, if any. */
  tracking?: TrackingSession | null;
  /** Online leaderboard membership (opt-in). */
  social?: SocialState;
  /** Lifetime reps / distance per exercise id. */
  lifetime: Record<string, number>;
}

export interface ReadinessBreakdown {
  /** Each component is 0–1. */
  consistency: number;
  completion: number;
  load: number;
  nutrition: number;
  recovery: number;
}

export interface Readiness {
  /** 0–100 "level-up factor": can the body handle the next rank? */
  factor: number;
  breakdown: ReadinessBreakdown;
  tips: string[];
  trainingDays: number;
}

export interface WeeklyReport {
  id: string;
  /** Monday the update ran. It covers the 7 days before it. */
  date: DateKey;
  from: DateKey;
  to: DateKey;
  cleared: number;
  partial: number;
  missed: number;
  rest: number;
  avgIntensity: number;
  netXp: number;
  readiness: Readiness;
  review: { from: Rank; to: Rank; passed: boolean } | null;
}
