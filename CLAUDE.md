# CLAUDE.md

Guidance for Claude Code (and humans) working in this repository, plus a running log of changes.
**Update the Changelog section with every meaningful change.**

@AGENTS.md

## Project snapshot

- **What:** Exercise Leveling, an offline fitness RPG for Android. Daily quests, XP/levels/ranks E→S, stats, penalties, ranked workouts, nutrition logging, and a calendar where each day's training intensity is derived from consistency, the previous day's diet, and recent misses.
- **Stack:** Expo SDK 58, React Native 0.88, React 19.3, Expo Router (`src/app`), TypeScript (strict), Zustand + AsyncStorage persistence.
- **Platforms:** Android is primary (APK via CI). iOS builds unsigned in CI (sideload, see `docs/INSTALL_IOS.md`). Web runs for previews.

## Commands

```bash
npm start             # dev server
npm run typecheck     # must pass before committing
npm test              # engine tests (tsx + node:test). Needs Node 22+.
npx expo export --platform web   # quick bundle sanity check without Android SDK
```

**Device testing:** an Android phone may be attached over USB (`adb devices`; SDK at `%LOCALAPPDATA%\Android\Sdk`). Install the CI or release APK with `adb install -r <apk>`, which keeps the user's data (CI builds use the same debug keystore). Treat the phone's app data as the user's real progress: look, don't log food or tick tasks. Local Gradle builds need a JDK ≤ 23 and fail inside a sandbox that blocks loopback sockets, so prefer the CI artifact.

The release APK and iOS builds are made in GitHub Actions (`.github/workflows/build.yml`): `expo prebuild` → `./gradlew assembleRelease`. Pushing a `v*` tag publishes a GitHub Release.

## Architecture rules

1. **Game rules live in `src/engine/` and stay React-free.** Engine functions mutate a *draft* `GameData`. The store (`src/store/useGame.ts`) does `structuredClone → engine fn → set()`. Don't put rules in screens.
2. **Engine and data files use relative imports** (not `@/`) so `tsx` tests can run them without path mapping. Screens and components may use `@/`.
3. **Dates are local `YYYY-MM-DD` keys** (`engine/dates.ts`). Never compare `Date` objects directly for day logic.
4. **Day lifecycle:** `ensureDay` fixes a day's intensity and tasks when the day is first created. `closeDay` finalises a past day (partial XP, misses, XP loss, streak, progression). `rollover(today)` runs on launch, on foreground, and at midnight, and back-fills up to 60 unopened days.
5. **Intensity formula:** `clamp(base × (1 + diet) + penalty, 0.5, 3.0)`. Tunables are the exported constants at the top of `engine/intensity.ts` and `engine/game.ts`. If you change them, update the README table and the tests.
6. The **first day (`grace`)** never penalises and ignores the diet modifier.
7. **Persisted state shape** is `GameData` (`engine/types.ts`) under the storage key `exercise-leveling/v1`. If you change the shape incompatibly, bump `STORE_VERSION` and extend `migrate()` in `engine/migrate.ts` (covered by tests).
8. Native config goes in `app.json` and config plugins. Never commit `android/` or `ios/` (CNG).
10. **Rank is stored state.** Never derive the player's rank from level in UI code; use `g.rank`. `rankForLevel()` means "eligible for".
9. Content must stay original: no names, characters, art or text from existing franchises.

## Release checklist

1. Bump `expo.version`, `expo.android.versionCode` **and** `expo.ios.buildNumber` in `app.json`, plus `version` in `package.json`.
2. Update `RELEASE_NOTES.md` and the Changelog below.
3. `npm run typecheck && npm test`
4. Commit, then `git tag vX.Y.Z && git push origin main --tags`.

## Changelog

### v1.6.0 (2026-12-04)
- **Drive mode** (`engine/activity.ts`): `classifySegment` returns `'drive'` at ≥ `DRIVE_SPEED_MS` (5 m/s, 18 km/h). Only speeds above `MAX_SPEED_MS` (70 m/s) count as a glitch. `nextMode()` picks the session's `MoveMode` from the **median** of the last `SPEED_WINDOW` (5) segment speeds, with hysteresis: once in `drive`, it stays there until the median has been below `DRIVE_EXIT_SPEED_MS` (2.5 m/s) for `DRIVE_EXIT_SEC` (90 s). Drive distance goes to `TrackingSession.driveKm/driveSec` and is never credited. The median lags a couple of fixes when the pace changes, and the tests allow for that. `track.tsx` shows a mode badge and a Vehicle km stat. Cycling above 18 km/h also reads as a vehicle.
- **Stat boosts** (`engine/leveling.ts`): `statBoosts(stats, fitness)` adds `STAT_BOOST_PER_POINT` (1%) per point above `startingStats(fitness)`, capped at `STAT_BOOST_CAP` (+100%). `generateDailyTasks(..., boosts)` multiplies each task by its exercise's stat boost and stores `QuestTask.boost`, which `TaskRow` shows as `+N% STR`. It is applied in `ensureDay`, so boosts take effect from the next generated quest. Penalty tasks are not boosted. Workout steps use `boostedAmount()`. `STAT_EXERCISES` labels which exercises each stat drives.
- **Foods: 1,790** (+1,071). New files in `src/data/dishes/`:
  - `chains.ts`: fast-food, café and convenience-store menus; `Row[9]` is the brand.
  - `drinks.ts`: branded energy, sports and ion drinks, sodas, bottled teas, dairy and alcohol, plus generated coffee sizes, milk-tea sweetness levels, juices and shakes.
  - `generated.ts`: protein × cooking method, rice bowls, pasta, sandwiches, salads, pizza, restaurant dishes, packaged snacks, noodle soups, egg breakfasts and smoothies. kcal is computed from the macros.

  Filipino viands also get a "… with rice" meal row. The new drink `FoodGroup`s (`kind: 'drink'`) are `coffee_tea`, `milk_tea`, `juices_shakes`, `soft_drinks`, `energy_drinks`, `sports_drinks` and `alcohol`. `drinkGroup()` re-groups legacy `drinks` rows by name. There is a new cuisine, `restaurant`. Names are deduplicated case-insensitively (first wins). `BRANDS` lists brands by item count.
- **Fuel food sheet:** search matches brands too, a **Chain / brand** chip row filters by brand, each row shows its brand, and a note says the values are approximate. `buildMealPlan` skips drink groups.
- **Gotcha:** the shell hook collapses `\\b` in commands, so a regex written from a shell script can end up with a literal backspace (0x08). Edit regexes with the Edit tool and grep for control characters afterwards.

### v1.5.0 (2026-12-03)
- **Leaderboard** (`src/leaderboard.ts`, `src/app/leaderboard.tsx`, `supabase/migrations/*`): Supabase project `frluvpjmtaokpiszfnnp` (PersonalProjectsOrg). `public.leaderboard` is publicly readable (RLS select policy, no write grants). Writes go only through the `SECURITY DEFINER` RPCs `submit_score` / `leave_leaderboard`, which verify a per-device secret whose bcrypt hash sits in the non-exposed `private.leaderboard_keys`, validate input, block duplicate nicknames case-insensitively, and throttle to once per 30 s. The client uses REST with the **publishable key** (meant to be public). Opt-in, nickname only; `GameData.social` holds the identity. `weeklyXp()` is in `engine/social.ts`. Free Supabase projects pause after ~1 week idle; restore from the dashboard if the board stops loading.
- **Walk/run tracking** (`engine/activity.ts`, `src/tracking.ts`, `src/app/track.tsx`): GPS session via `expo-location` background updates and the `expo-task-manager` task `exercise-leveling-track` (registered when `_layout.tsx` imports `@/tracking`). Speed ≥ `RUN_SPEED_MS` (1.8 m/s) is running km, ≥ 0.5 m/s is walking time; fixes worse than 35 m or faster than 9 m/s are dropped. Passive steps via `expo-sensors` Pedometer: Android watches while the app is open (30 s cadence windows); iOS syncs `getStepCountAsync` history. `creditActivity()` adds to the `run`/`walk` quest tasks through `addTaskProgress` → `setTaskDone`, crediting only whole hundredths (`creditedRunKm` / `creditedWalkMin`) so tiny GPS increments aren't rounded away. Task precision is now 0.01.
- Store `dataOf()` now filters out functions generically (no hand-maintained action list).
- CI: `pod install` retries up to 3× and CocoaPods downloads are cached. The first v1.5.0 iOS build failed when React Native's prebuilt-core download from repo.reactnative.dev stalled.

### v1.4.0 (2026-12-03)
- **Foods: 719 presets** (from 245). Regional collections live in `src/data/dishes/` (`filipino`, `east_asia`, `south_southeast_asia`, `world`, `staples`) as compact `Row`s (`dishes/types.ts`) and are concatenated in `foods.ts`. New cuisines: `southeast_asian`, `middle_eastern`, `african`, `latin_american`. Tests enforce 500–1000 foods, 150+ per meal, unique names and plausible macros.
- **Meal planner scales**: `buildMealPlan()` samples each role with a seeded shuffle (`POOL_CAP`, mulberry32) instead of trying every combination, about 15 ms per day's plan. Food search renders at most `MAX_RESULTS` (80) rows.
- **iOS compatibility**: `app.json` iOS config (bundle id, buildNumber, encryption flag), `eas.json` for signed EAS builds, keyboard avoidance in `Screen` and the food sheet, and iOS-aware update flow (`openUpdate` opens the release page; `UPDATE_HOW_TO` / `UPDATE_ACTION` wording; `UpdateInfo.ipaUrl`).
- **CI** renamed to `.github/workflows/build.yml`: `check` → `build` (Android) + `ios` (macOS 26, Xcode latest-stable, unsigned `.ipa` + simulator `.zip`) → `release` (on tags, needs only Android). The `ios` job attaches its own files to the tag's release, so a slow macOS queue or an iOS failure never blocks a release. iOS user guide: `docs/INSTALL_IOS.md`.

### v1.3.2 (2026-12-02)
- Fuel food log: meal-window text truncates instead of colliding with the calorie count ("Between meals / post-workout0/229" on the Infinix), and the snack window is shortened to "Between meals".

### v1.3.1 (2026-12-02)
- Status tiles: labels stay on one line (`adjustsFontSizeToFit`). "WORKOUTS" wrapped on a 1080px-wide Infinix X6833B.

### v1.3.0 (2026-12-02)
- **Foods**: 245 presets. New `Cuisine` values (filipino, korean, chinese, thai_viet, indian, mediterranean, italian, mexican; `asian` relabelled "Other Asian") and dish-type `FoodGroup`s (`mixed_dishes`, `soups_stews`, `street_food`, `desserts`). `GROUP_INFO[g].kind` (`nutrient` | `dish` | `other`) decides which groups count toward the Fuel tab's daily food-group check. The meal-plan builder treats `mixed_dishes` as mains and `soups_stews` as sides.
- **Meal rhythm** (`engine/nutrition.ts → mealRhythm`): `totalsFor()` now records `slots` eaten (legacy entries without `meal` fall back to `slotForTime(time)`). All 3 main meals give `+REGULAR_MEALS_BONUS` (3%); each skipped main meal gives `−SKIPPED_MEAL_EASE` (4%). For a day in progress, a meal is only "skipped" after `MEAL_DEADLINE`. Folded into `dietModifier()` (so it flows through the 3-day blend) and shown in a new Fuel panel.
- **Update notifier** (`src/updates.ts`, `engine/version.ts`): fetches `releases/latest` from GitHub on launch/foreground (throttled with `CHECK_INTERVAL_MS`), stores `GameData.updates`, sends one local notification per new version (`notifyUpdate`, channel `app-updates`; tap opens the release page), shows `UpdateBanner` on Status, and adds a Settings → App updates panel. `settings.updateAlerts` toggles alerts. Update bookkeeping survives "Reset all data".

### v1.2.0 (2026-12-01)
- **Rank trials & weekly updates** (`engine/ranks.ts`): `GameData.rank` is now stored. `rankForLevel()` only gives *eligibility*. `runWeeklyUpdates()` (called in `rollover`) runs every Monday, computes `computeReadiness()` over the previous 7 days (weights in `READINESS_WEIGHTS`, pass at `READINESS_PASS = 70`), promotes at most one rank, and stores a `WeeklyReport`. Failed trials are re-checked the next Monday. New `/weekly` screen, plus a trial panel on Status. Unread rank-ups trigger the flame burst on launch.
- **Points** (`engine/points.ts`): `statPoints` (from levels) are auto-allocated on quest clear via `distribute()` (largest remainder, by the stats the quest trained). The new `bonusPoints` come from milestones (`milestone()` stores once-per-day keys in `DayRecord.milestones`), achievements, streaks and promotions, and are spent with `allocateBonus`.
- **Food**: `data/foods.ts` has 129 foods with `group`, `cuisine` and `meals`. `FoodEntry` gains optional `meal` and `group`. `engine/nutrition.ts` adds `MEAL_SLOTS`, `slotShare`, `slotForTime` and `buildMealPlan()`, which scores combinations against each slot's calorie share and the goal. The Fuel tab is rewritten (log grouped by meal, group/category filters, servings, food-group coverage, one-tap log of a meal option).
- **Training**: every exercise has `category`, `tier` (1–6) and a `tutorial` (steps, mistakes, breathing, tempo). Push/pull/core/legs/cardio/mobility ladders cover all 6 tiers (60 exercises). `maxTierForRank()` gates levels by rank, and workouts lock via `canAttempt()` (up to rank + 1). New `/exercise/[id]` tutorial screen with an animated `TempoGuide`; the Train tab has a Workouts | Exercise levels switch.
- **Persistence v2** (`engine/migrate.ts`): unspent v1 stat points become bonus points, the rank is kept, and weekly updates start from the current week (no backlog).

### v1.1.0 (2026-11-24)
- **Diet smoothing:** `blendDiet()` in `engine/intensity.ts` takes a 50/30/20 weighted average of the last 3 days' diet modifiers (newest first), renormalised when there's less history. Only the newest day uses the in-progress rule. The day report explains the blend. Tests cover the weights and a feast spreading +15% → +9% → +6%.
- **Blue-flame effects** (`components/Flame.tsx`, RN `Animated` + `expo-linear-gradient`, no new native deps): `FlameAura` (avatar fire scaled by streak), `Embers`, `GlowText`, and `FlameBurst`, a full-screen celebration fired from `(tabs)/_layout.tsx` for messages that arrive while the app is open (rank > level-up > quest clear). New message kind `clear` for daily quest clears.
- `useFlameMode()`: `settings.effects === false` → off; OS reduce motion → still flames (no flicker or embers); otherwise animated. `Settings.effects` is optional, so older saves default to on.

### v1.0.0 UI polish (2026-11-23, before tagging)
Driven by a snapshot review with 4 weeks of simulated data:
- **Forecast fix:** `dietModifier(..., inProgress)` no longer flags a day still in progress as "under-fuelled" (a 3 PM lunch-only log showed −15%). Used by the Fuel impact panel and `projectIntensity`. Surplus/junk still count immediately. Test added.
- Status: intensity breakdown chips (Base / Diet / Penalty), next-rank hint, stat "+" buttons hidden behind an "Assign N pts" toggle, banner shows only fresh unread notices (priority: penalty > rank > level-up > achievement) and can be dismissed (`markMessagesRead(id)`).
- Quest: tasks come first, the intensity breakdown moves below, finished tasks collapse their controls (tap to reopen).
- Calendar: cells use a single colour scale (status). Multipliers are neutral text.
- Panel headers truncate long titles instead of colliding with the right-side value.
- README screenshot gallery (`docs/screenshots/`).

### v1.0.0 (2026-11-23)
Initial release.
- Expo SDK 58 / Expo Router app scaffold with dark "system window" UI kit and a generated chevron icon set.
- Onboarding questionnaire → profile, calorie/macro/water targets, Day-1 quest preview.
- Daily quest engine: fitness-level and goal-based tasks, intensity scaling, recovery days, quest claiming with XP/stat rewards and streaks.
- Penalty system: XP loss on missed days, penalty quests (half the unfinished work plus burpees), extra loss if the penalty is ignored, 7-day penalty load on intensity.
- Leveling: XP curve `80 + 40L + 5L²`, ranks E(1) D(10) C(20) B(35) A(50) S(70), 3 stat points per level, Power score.
- Calendar tab: month grid by status and intensity, tomorrow's forecast (clear vs. miss), monthly summary, intensity trend. Day report screen with full breakdown.
- Fuel tab: food log (30 presets + custom, whole/processed/sugary tags), macros, water, live diet → intensity impact, goal-based meal plan.
- Train tab: 18 ranked workouts (E→S) with level locks, equipment/muscle filters, same-muscle exercise swap, guided runner with rest timers. Workout reps count toward the daily quest.
- Progress: victory photos (copied into app documents), weight log + chart, lifetime totals.
- 20 achievements with titles, system message log, avatar colour/emblem customisation.
- Local notifications: daily reminder + 9 PM deadline warning.
- CI: typecheck + tests + release APK build, GitHub Release on `v*` tags, optional signing via secrets.
