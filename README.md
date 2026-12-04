<p align="center">
  <img src="assets/icon.png" width="120" alt="Exercise Leveling icon" />
</p>

<h1 align="center">Exercise Leveling</h1>

<p align="center"><b>LEVEL UP YOUR EXERCISE!</b><br/>
A fitness RPG for Android that turns real workouts into daily quests, with a calendar that steadily raises (or lowers) your training intensity based on what you ate.</p>

<p align="center">
  <a href="https://github.com/TamanegiNinja25/ExerciseLeveling/releases/latest"><img alt="Download APK" src="https://img.shields.io/github/v/release/TamanegiNinja25/ExerciseLeveling?label=Download%20APK&color=8B5CF6"></a>
  <a href="https://github.com/TamanegiNinja25/ExerciseLeveling/actions/workflows/build.yml"><img alt="Build" src="https://github.com/TamanegiNinja25/ExerciseLeveling/actions/workflows/build.yml/badge.svg"></a>
  <img alt="License" src="https://img.shields.io/badge/license-MIT-F59E0B">
  <img alt="Expo SDK" src="https://img.shields.io/badge/Expo%20SDK-58-0B0D14">
</p>

---

## 📸 Screenshots

<p align="center">
  <img src="docs/screenshots/status.jpg" width="200" alt="Status" />
  <img src="docs/screenshots/quest.jpg" width="200" alt="Daily quest" />
  <img src="docs/screenshots/calendar.jpg" width="200" alt="Training calendar" />
  <img src="docs/screenshots/fuel.jpg" width="200" alt="Fuel / nutrition" />
</p>

---

## ✨ Features

### Core RPG loop
- **Player registration**: a lifestyle questionnaire (body stats, activity, fitness level, goal, equipment, recovery days, reminder time) builds your personal plan.
- **Daily quests**: push-ups, sit-ups, squats, a run, and one goal-specific task, all scaled to your level. Clear them before midnight.
- **XP, levels & ranks**: gain XP and climb from **E-Rank to S-Rank**. Reaching a rank's level (D at Lv 10, C at 20, B at 35, A at 50, S at 70) makes you **eligible**, not promoted.
- **Weekly update & rank trials**: every **Monday** your last 7 days get a **level-up factor** (0–100) that estimates whether your body can handle the next rank. It weighs consistency 35%, completion 15%, load tolerance 15%, nutrition 20% and recovery 15%. **70+ promotes you one rank** (+3 bonus points and a flame burst). Below 70 you stay, get specific tips, and the next weekly update checks again.
- **Five stats** (STR · AGI · END · VIT · FOC) that grow from the exercises you do. Your **Power** score sums them up.
- **Automatic allocation**: each level gives 3 stat points, which are applied automatically when you clear a daily quest, in proportion to the stats that quest trained.
- **Stats shape your training**: every point a stat gains makes the exercises it trains **1% harder** from the next quest (STR → push-ups & presses, AGI → runs, jumps & cardio, END → sit-ups, planks & core, VIT → squats, legs & walks, FOC → stretching & mobility), up to +100%. Boosted tasks show a `+N% STR` tag, and guided workouts scale the same way.
- **Bonus points** you assign yourself, earned along the way: reaching 50% of the daily quest (+1), finishing a workout (+1, or +2 for A/S-rank), clearing a penalty quest (+1), every 7 days of streak (+2), each achievement (+1), and each rank promotion (+3).
- **Penalties**: miss a daily quest and you **lose XP**, your **streak resets**, and the next day spawns a **penalty quest**. Ignore that too and you lose more.
- **Streaks, achievements & titles**: 20 achievements, each worth a bonus point, and unlockable titles to show under your name.
- **System log**: level-ups, rank-ups, penalties and achievements, each delivered as a notice.

### 🏆 Leaderboard (opt-in)
- Compete on **All-time XP** or **This week** (XP gained over the last 7 days after penalties, i.e. who's improving most).
- Joining is optional: pick a public nickname. Only **nickname, level, rank, total XP, streaks and weekly XP** are shared. Food logs, photos, weight and body data never leave the phone.
- Progress syncs automatically (on launch and when you reopen the app, at most every 10 minutes). You can leave at any time and your entry is deleted.
- Backend: a Supabase table that anyone can read. Writes go only through a function that checks the device's secret (no sign-in needed); see [`supabase/migrations`](supabase/migrations).

### 👟 Walk / run tracking
- **Track walk/run** (Status screen, or **TRACK** on the Run/Walk task): GPS measures distance and speed and keeps going with the screen off (Android shows a "Tracking your walk / run" notification). Moving faster than **6.5 km/h** counts as running and fills the **Run (km)** bar; slower movement counts as walking and fills the **Walk (min)** bar.
- **Drive mode:** a sustained speed above **18 km/h** (car, bus, jeepney, bike) switches the session to *In a vehicle*. That distance is shown separately and **never** fills your quest. Speed is smoothed over the last few GPS fixes, and you leave drive mode only after ~90 s at walking pace, so red lights and traffic don't count as a run.
- **Auto-detect walking & running:** counts steps with the phone's motion sensor. 130+ steps/min is running (distance from a stride estimated from your height) and 60+ is walking. On **iPhone** it also reads the day's step history, so walks count even while the app is closed. On **Android**, steps are only reported while the app is open, so start a tracked session for walks with the phone in your pocket.
- GPS points and step counts stay on the device.

### Training
- **18 ranked workouts (E → S)** for bodyweight, dumbbells or a full gym. You can attempt workouts up to one rank above your own.
- **Exercise levels**: 60 exercises arranged in six category ladders (**Push, Pull, Core, Legs, Cardio, Mobility**), each from **Level 1 Foundation** to **Level 6 Master**, e.g. wall push-up → incline → push-up → diamond → archer → pseudo-planche. Your rank unlocks higher levels (E: 1–2, D: 3, C: 4, B: 5, A/S: 6).
- **Tutorials for every exercise**: step-by-step instructions, an **animated rep-tempo guide** (lower / pause / lift), breathing cues, common mistakes, and links to the easier and harder progressions. You can open them from the library, any workout step, or any daily quest task (the **?** icon).
- **Exercise swap**: replace any movement with another that targets the same muscle group and suits your equipment.
- **Guided session runner**: set tracking, countdowns for timed sets, auto rest timers, and haptics.
- Reps done in workouts **also count toward today's daily quest**.

### 🗓️ Calendar-based progressive intensity (diet-driven)
Each day's quest targets are multiplied by an **intensity** that's fixed when the day starts:

```
intensity = clamp( base × (1 + diet) + penalty , 0.5 , 3.0 )
```

| Component | How it moves |
|---|---|
| **Base progression** | +2% per cleared day, +0.5% per partial day, −3% per missed day (detraining). Floor 1.0×, cap 2.5×. |
| **Diet** (last 3 days of food logs, weighted **50 / 30 / 20**) | Each day scores: calorie surplus >115% → up to **+30%** (halved if you're bulking) · under-fuelled <70% → **−15%** for safety · protein goal met → **+5%** · each processed/sugary item → **+3%** (max +15%) · nothing logged → **+5%**. One big meal spreads out as roughly +15% → +9% → +6% instead of spiking a single day. |
| **Penalty load** | +0.10× for each missed day in the last 7 (max +0.40×) |

- **Monthly calendar** colour-codes every day (cleared / partial / missed / recovery), shows its multiplier, and marks workouts and penalties.
- **Tomorrow's forecast** shows the intensity you'll get if you clear today vs. if you miss it, and updates live as you log meals.
- **Day report**: tap any date for its intensity breakdown, quest log, penalty quest, nutrition vs. targets, water and workouts.
- **Monthly summary & intensity trend chart**: clear rate, average intensity, net XP.

### Nutrition ("Fuel")
- Personal **calorie, macro and water targets** (Mifflin–St Jeor BMR × activity × goal).
- **1,790 built-in foods, dishes and drinks** for breakfast (460+), lunch (1,000+), dinner (900+) and snacks (800+), in **22 groups**: 8 nutrient groups (grains, meat, seafood, eggs & dairy, plant protein, vegetables, fruit, nuts & fats), 4 dish types (rice & mixed dishes, soups & stews, street food, desserts & kakanin), snacks and supplements, and **8 drink categories** (coffee & tea, milk tea, juices & shakes, soft drinks, **energy drinks**, **sports & ion drinks** like Pocari Sweat, alcohol, and water & other drinks). They span **20 cuisines**: a deep **Filipino** menu (silog meals, tocino, pork sisig, adobo, sinigang, kare-kare, bicol express, pancit, lumpia, kakanin, street food…) plus Japanese, Korean, Chinese, Thai & Vietnamese, Indonesian & Malaysian, Indian, Middle Eastern, Mediterranean, African, Italian, Mexican, Latin American, Western, **restaurant** dishes, fast food, convenience store and café.
- **Fast-food chain and brand menus** (140+ chains and brands): Jollibee, McDonald's, KFC, Mang Inasal, Chowking, Greenwich, Starbucks, 7-Eleven, Lawson and more, searchable by name or brand, with a **Chain / brand** filter. Values are typical servings and approximate, so check the packaging or menu. You can also add custom entries.
- **Food log by time of day**: Breakfast / Lunch / Dinner / Snack, each with its calorie target. Pick servings (×0.5–×2), filter by group, category or "suits this meal", and see a **food-group coverage** check for the day.
- **Meal plan by time of day**: for each meal, 3 options built from the food database to hit that meal's share of your calories, biased toward your goal (protein-forward for fat loss and muscle, carb-forward for endurance). **Shuffle** for new ideas or **log a whole option** in one tap.
- **Meal rhythm & body impact**: the app tracks which of breakfast, lunch, dinner and snack you actually ate. All three main meals means the body is well fuelled (**+3%** tomorrow). Each skipped main meal means recovery suffers, so tomorrow's intensity is eased (**−4%** each). Each meal shows its effect on your body (morning energy, afternoon performance, overnight recovery, steady blood sugar). For today, a meal only counts as skipped once its time window has passed.
- **Water tracker**.
- A live **"impact on tomorrow"** readout. While the day is still in progress, low calories so far aren't counted as under-fuelling.

### Progress
- **Victory photos** from the camera or gallery, copied into app storage and stamped with your level.
- **Body-weight log** with a trend chart (it also updates your calorie targets).
- **Lifetime totals** for every exercise.

### Quality of life
- **Daily reminder** plus a **9 PM deadline warning** (local notifications).
- **Update notifications**: the app checks GitHub Releases on launch and when reopened (at most every 6 hours). When a new version exists, you get a notification and a banner with release notes and a one-tap APK download. **Settings → App updates** has a manual check and an on/off switch.
- **Blue-flame effects**: an animated fire aura around your avatar that grows with your streak, rising embers, and a full-screen fire burst on **Quest Cleared**, **Level Up** and **Rank Up**. With the OS reduce-motion setting on, the flames stay still, and you can turn them off in Settings.
- **Avatar customisation**: colours, plus emblems that unlock with level.
- Works fully **offline**. All data stays on your device (AsyncStorage).

---

## 📲 Install

### Android

1. Open the **[latest release](https://github.com/TamanegiNinja25/ExerciseLeveling/releases/latest)** and download `ExerciseLeveling-vX.Y.Z.apk`.
2. On your phone, allow **Install unknown apps** for your browser or file manager.
3. Open the APK and install it. Android 7.0+ is supported (arm64, armv7, x86_64).

### iOS (iPhone & iPad, iOS 16.4+)
Each release also includes an **unsigned `.ipa`** and an **iOS Simulator build**:

- **iPhone / iPad (sideloading):** download `ExerciseLeveling-vX.Y.Z-ios-unsigned.ipa` and install it with [AltStore](https://altstore.io) or [Sideloadly](https://sideloadly.io). They sign it with your own Apple ID. With a free Apple ID the app must be refreshed every 7 days. Re-sideload new versions with the same Apple ID to keep your progress.
- **iOS Simulator (Mac):** unzip `ExerciseLeveling-vX.Y.Z-ios-simulator.zip` and drag the `.app` onto a running simulator.
- **Signed builds / TestFlight:** with an Apple Developer account, run `npx eas-cli@latest build -p ios --profile production` (config in [`eas.json`](eas.json)).

The in-app update notifier works on iOS too. It opens the release page instead of downloading an APK.

📖 **Step-by-step iOS guide** (Sideloadly, AltStore, Developer Mode, updating, troubleshooting): [docs/INSTALL_IOS.md](docs/INSTALL_IOS.md)

> Unless the repository has release-signing secrets configured, release APKs are signed with the standard React Native debug key. That's fine for sideloading and in-place upgrades, but not for the Play Store. See **Release signing** below.

---

## 🛠️ Development

**Stack:** Expo SDK 58 · React Native 0.88 · React 19 · Expo Router · TypeScript · Zustand (persisted to AsyncStorage) · expo-notifications · expo-image-picker · expo-file-system

**Requirements:** Node **22.13+**. For native builds: JDK 17 and the Android SDK (Android), or a Mac with **Xcode 26.4+** (iOS).

```bash
npm install
npm start            # Expo dev server (press "w" for web preview)
npm run typecheck    # tsc --noEmit
npm test             # engine unit tests (node:test via tsx)
npm run android      # local native dev build (needs Android SDK)
```

### Build a release APK locally

```bash
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease
# → android/app/build/outputs/apk/release/app-release.apk
```

### Project layout

```
src/
  app/                 Expo Router screens
    (tabs)/            Status · Quest · Train · Calendar · Fuel
    workout/[id].tsx   Workout detail + guided session runner
    day/[date].tsx     Calendar day report
    onboarding.tsx     Player registration wizard
    progress.tsx  achievements.tsx  settings.tsx  messages.tsx
  engine/              Pure game rules (no React)
    game.ts            Day lifecycle: ensureDay / closeDay / rollover, quest claims, workouts
    intensity.ts       Progression, diet modifier, penalty load, projections
    leveling.ts        XP curve, ranks, stats
    quests.ts          Daily & penalty quest generation
    nutrition.ts       BMR/TDEE targets, totals, meal plans
    achievements.ts    Achievements & titles
  data/                Exercise catalogue, workouts, food presets
  store/useGame.ts     Zustand store (clone → engine mutation → commit)
  components/          UI kit and TaskRow
tests/engine.test.ts   Engine unit tests
scripts/configure-signing.mjs   Optional CI release signing
```

### CI / Releases

[`.github/workflows/build.yml`](.github/workflows/build.yml) typechecks and tests, then builds the **Android APK** (Ubuntu) and the **iOS unsigned IPA + simulator app** (macOS, Xcode 26) on every push and PR, uploading them as workflow artifacts. **Pushing a `v*` tag** publishes a GitHub Release with all of them attached. The release still goes out if only the iOS build fails:

```bash
git tag v1.0.1 && git push origin v1.0.1
```

#### Release signing (optional)
Add these repository secrets to sign with your own key:

| Secret | Value |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | `base64 -w0 release.jks` |
| `ANDROID_KEYSTORE_PASSWORD` | keystore password |
| `ANDROID_KEY_ALIAS` | key alias |
| `ANDROID_KEY_PASSWORD` | key password |

> Changing the signing key means users have to uninstall the old build before installing the new one.

---

## ⚠️ Disclaimer

Exercise Leveling is a motivational tool, not medical advice. Check with a healthcare professional before starting a new exercise or diet programme, and stop if you feel pain. The intensity system deliberately **lowers** targets when you under-eat. Listen to your body.

## 📄 License

[MIT](LICENSE) © 2026 TamanegiNinja25

Exercise Leveling is an original, independent project inspired by the general "level up your workouts" fitness-RPG genre. It isn't affiliated with any other app, game or franchise.
