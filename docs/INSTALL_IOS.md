# Installing Exercise Leveling on iPhone & iPad

Exercise Leveling isn't on the App Store. Each [GitHub release](https://github.com/TamanegiNinja25/ExerciseLeveling/releases/latest) includes an **unsigned iOS app** (`ExerciseLeveling-vX.Y.Z-ios-unsigned.ipa`). A sideloading tool signs it with *your* Apple ID and installs it on your device.

## What you need
- An **iPhone or iPad on iOS 16.4 or newer**
- A **Windows PC or Mac** and a USB cable (needed for the first install)
- An **Apple ID**. A free one works.

| Apple ID | App stays valid for | Notes |
|---|---|---|
| Free | **7 days**, then it must be refreshed | Up to 3 sideloaded apps at a time |
| Paid Apple Developer ($99/yr) | 1 year | Can also use TestFlight / EAS (see below) |

---

## Option A: Sideloadly (easiest, Windows or Mac)
1. **Download the `.ipa`** from the latest release onto your computer.
2. Install **[Sideloadly](https://sideloadly.io)**. On **Windows**, also install **iTunes** and **iCloud** from Apple's website (not the Microsoft Store versions) so the iPhone driver is present.
3. Connect your iPhone with USB, unlock it, and tap **Trust This Computer**.
4. Open Sideloadly, **drag the `.ipa` into the window**, enter your **Apple ID**, and press **Start**. Enter the password and 2-factor code if asked. These go to Apple, not to this app.
5. On the iPhone, go to **Settings → General → VPN & Device Management**, tap your Apple ID under *Developer App*, and choose **Trust**.
6. **iOS 16+:** turn on **Settings → Privacy & Security → Developer Mode**, let the phone restart, then confirm **Turn On**.
7. Open **Exercise Leveling**. 🎉

## Option B: AltStore (auto-refresh over Wi-Fi)
1. Install **AltServer** on your computer from [altstore.io](https://altstore.io) and use it to install **AltStore** on your iPhone (follow its on-screen steps).
2. On the iPhone, open the [latest release](https://github.com/TamanegiNinja25/ExerciseLeveling/releases/latest) in **Safari**, download the `.ipa`, and save it to **Files**.
3. Open **AltStore → My Apps → +** and pick the `.ipa`.
4. Trust the developer and enable Developer Mode as in steps 5–6 above.
5. Keep AltServer running on your computer on the same Wi-Fi. AltStore then refreshes the app before the 7-day limit.

---

## First launch on iOS
- Allow **notifications** when asked. They power the daily quest reminder, the 9 PM deadline warning, and update alerts.
- Allow **camera / photos** only when you add a victory photo.
- Everything is stored **on your device**. There's no account or sign-in.

## Updating to a new version
1. When a new version is out, the app shows an **"Update available"** notification and banner. On iOS it opens the **release page**.
2. Download the new `.ipa` and install it with **the same tool and the same Apple ID** you used before.
3. **Don't delete the app first.** Installing over it keeps all your progress (level, rank, history, photos).

## iOS Simulator (Mac with Xcode)
Download `ExerciseLeveling-vX.Y.Z-ios-simulator.zip`, unzip it, start a simulator, then either drag `Exercise Leveling.app` onto it or run:

```bash
xcrun simctl install booted "Exercise Leveling.app"
```

## Signed builds (Apple Developer account)
To build a properly signed app (for TestFlight or ad-hoc installs) instead of sideloading:

```bash
npx eas-cli@latest build -p ios --profile production
```

Configuration lives in [`eas.json`](../eas.json). The bundle identifier is `io.github.tamanegininja25.exerciseleveling`.

## Troubleshooting
| Problem | Fix |
|---|---|
| "Untrusted Developer" / "Unable to verify app" | Settings → General → VPN & Device Management → Trust your Apple ID |
| Developer Mode option missing | Install once with Sideloadly/AltStore while connected by USB; the switch then appears |
| App won't open after a week | Free Apple ID signing expired. Refresh in AltStore or re-install with Sideloadly; your data is kept |
| "Maximum number of apps" | Free Apple IDs allow 3 sideloaded apps. Remove one you don't use |
| Sideloadly can't see the iPhone (Windows) | Install the non-Store iTunes, reconnect, unlock the phone and tap Trust |
