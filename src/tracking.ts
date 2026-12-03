/**
 * Sensors for the walk/run tracker.
 *  - GPS session: background location updates (Android foreground service with
 *    a notification, iOS background location) fed to the activity engine.
 *  - Passive steps: Android counts steps while the app is open; iOS reads the
 *    day's step history from the motion coprocessor (works even while closed).
 * The TaskManager task must be defined at module load, so this file is
 * imported from the root layout.
 */
import * as Location from 'expo-location';
import { Pedometer } from 'expo-sensors';
import * as TaskManager from 'expo-task-manager';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import type { GeoPoint } from './engine/types';
import { useGame, waitForHydration } from './store/useGame';

export const LOCATION_TASK = 'exercise-leveling-track';

if (Platform.OS !== 'web') {
  TaskManager.defineTask<{ locations: Location.LocationObject[] }>(LOCATION_TASK, async ({ data, error }) => {
    if (error || !data?.locations?.length) return;
    await waitForHydration();
    const fixes: GeoPoint[] = data.locations.map((l) => ({
      lat: l.coords.latitude,
      lon: l.coords.longitude,
      t: l.timestamp,
      accuracy: l.coords.accuracy ?? undefined,
    }));
    useGame.getState().recordLocations(fixes);
  });
}

export type StartResult = { ok: true; background: boolean } | { ok: false; reason: string };

export async function startTracking(): Promise<StartResult> {
  if (Platform.OS === 'web') return { ok: false, reason: 'GPS tracking needs the Android or iOS app.' };
  if (!(await Location.hasServicesEnabledAsync())) return { ok: false, reason: 'Turn on Location in your phone settings first.' };
  const fg = await Location.requestForegroundPermissionsAsync();
  if (!fg.granted) return { ok: false, reason: 'Location permission is needed to measure your distance.' };
  // "Always" lets iOS keep tracking with the screen off; Android uses a foreground service either way.
  const bg = await Location.requestBackgroundPermissionsAsync().catch(() => ({ granted: false }));

  if (await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK).catch(() => false)) {
    await Location.stopLocationUpdatesAsync(LOCATION_TASK);
  }
  useGame.getState().startTrackingSession();
  try {
    await Location.startLocationUpdatesAsync(LOCATION_TASK, {
      accuracy: Location.Accuracy.BestForNavigation,
      distanceInterval: 5,
      timeInterval: 3000,
      activityType: Location.ActivityType.Fitness,
      pausesUpdatesAutomatically: false,
      showsBackgroundLocationIndicator: true,
      foregroundService: {
        notificationTitle: 'Tracking your walk / run',
        notificationBody: 'Distance and time are filling your daily quest.',
        notificationColor: '#8B5CF6',
      },
    });
  } catch (e) {
    useGame.getState().stopTrackingSession();
    return { ok: false, reason: e instanceof Error ? e.message : String(e) };
  }
  return { ok: true, background: bg.granted };
}

export async function stopTracking(): Promise<void> {
  if (Platform.OS !== 'web' && (await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK).catch(() => false))) {
    await Location.stopLocationUpdatesAsync(LOCATION_TASK);
  }
  useGame.getState().stopTrackingSession();
}

/** If the app was killed mid-session, make sure the stored state matches reality. */
export async function reconcileTracking(): Promise<void> {
  if (Platform.OS === 'web') return;
  const running = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK).catch(() => false);
  const g = useGame.getState();
  if (!running && g.tracking) g.stopTrackingSession();
}

export async function enableAutoActivity(): Promise<boolean> {
  if (Platform.OS === 'web' || !(await Pedometer.isAvailableAsync().catch(() => false))) return false;
  const p = await Pedometer.requestPermissionsAsync();
  return p.granted;
}

function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Passive step detection while the setting is on. Android: live step counter
 * while the app is open, credited in 30-second windows (cadence decides
 * walking vs running). iOS: syncs today's step history on launch/foreground.
 */
export function usePassiveSteps(enabled: boolean): void {
  useEffect(() => {
    if (!enabled || Platform.OS === 'web') return;
    let cancelled = false;
    const cleanups: (() => void)[] = [];

    (async () => {
      if (!(await Pedometer.isAvailableAsync().catch(() => false))) return;
      if (!(await Pedometer.getPermissionsAsync()).granted) return;
      if (cancelled) return;

      if (Platform.OS === 'ios') {
        const sync = async () => {
          const r = await Pedometer.getStepCountAsync(startOfToday(), new Date()).catch(() => null);
          if (r) useGame.getState().syncHistorySteps(r.steps);
        };
        await sync();
        const sub = AppState.addEventListener('change', (s) => s === 'active' && void sync());
        const timer = setInterval(sync, 60_000);
        cleanups.push(() => sub.remove(), () => clearInterval(timer));
        return;
      }

      let total = 0;
      let credited = 0;
      let windowStart = Date.now();
      const sub = Pedometer.watchStepCount((r) => (total = r.steps));
      const timer = setInterval(() => {
        const now = Date.now();
        const steps = total - credited;
        if (steps > 0) useGame.getState().recordSteps(steps, (now - windowStart) / 1000);
        credited = total;
        windowStart = now;
      }, 30_000);
      cleanups.push(() => sub.remove(), () => clearInterval(timer));
    })();

    return () => {
      cancelled = true;
      cleanups.forEach((c) => c());
    };
  }, [enabled]);
}
