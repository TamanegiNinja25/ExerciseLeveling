/**
 * Walking / running detection. Turns GPS points and step counts into
 * "running km" and "walking minutes", which fill the daily quest's Run (km)
 * and Walk (min) tasks. Pure functions: platform sensors live in src/tracking.ts.
 */
import { addDays } from './dates';
import type { DateKey, DayActivity, GameData, GeoPoint, MoveMode, TrackingSession } from './types';

/** ≥ 6.5 km/h counts as running (a slow jog still qualifies). */
export const RUN_SPEED_MS = 1.8;
/** Below 1.8 km/h you're standing around, not walking. */
export const WALK_SPEED_MS = 0.5;
/** A sustained median above 18 km/h means a vehicle (car, bus, jeepney, bike). */
export const DRIVE_SPEED_MS = 5;
/** To leave vehicle mode, stay below ~9 km/h for this long (you got out and walked). */
export const DRIVE_EXIT_SPEED_MS = 2.5;
export const DRIVE_EXIT_SEC = 90;
/** Faster than ~250 km/h is a GPS glitch. */
export const MAX_SPEED_MS = 70;
/** Segments in the smoothing window. */
export const SPEED_WINDOW = 5;
/** Ignore fixes less accurate than this. */
export const MAX_ACCURACY_M = 35;
/** Steps per minute. */
export const RUN_CADENCE = 130;
export const WALK_CADENCE = 60;
/** A typical brisk walk, used to turn background step history into minutes. */
export const WALK_STEPS_PER_MIN = 110;

const EARTH_KM = 6371;
const rad = (d: number) => (d * Math.PI) / 180;

export function haversineKm(a: Pick<GeoPoint, 'lat' | 'lon'>, b: Pick<GeoPoint, 'lat' | 'lon'>): number {
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.sqrt(h));
}

export type Mode = 'run' | 'walk' | 'drive' | 'still' | 'invalid';

export interface Segment {
  km: number;
  sec: number;
  mode: Mode;
}

/** Classifies the movement between two GPS fixes by its speed. */
export function classifySegment(a: GeoPoint, b: GeoPoint): Segment {
  const sec = (b.t - a.t) / 1000;
  const km = haversineKm(a, b);
  if (sec <= 0 || (b.accuracy ?? 0) > MAX_ACCURACY_M || (a.accuracy ?? 0) > MAX_ACCURACY_M) return { km: 0, sec: Math.max(0, sec), mode: 'invalid' };
  const speed = (km * 1000) / sec;
  if (speed > MAX_SPEED_MS) return { km: 0, sec, mode: 'invalid' };
  if (speed >= DRIVE_SPEED_MS) return { km, sec, mode: 'drive' };
  if (speed >= RUN_SPEED_MS) return { km, sec, mode: 'run' };
  if (speed >= WALK_SPEED_MS) return { km, sec, mode: 'walk' };
  return { km: 0, sec, mode: 'still' };
}

/** Average step length from height: ~41% of height walking, ~65% running. */
export function strideMeters(heightCm: number, running: boolean): number {
  return (heightCm / 100) * (running ? 0.65 : 0.415);
}

export interface Credit {
  runKm: number;
  walkMin: number;
  /** All distance moved, for display. */
  km: number;
}

/** Converts a window of steps into running distance or walking time by cadence. */
export function creditSteps(steps: number, sec: number, heightCm: number): Credit {
  if (steps <= 0 || sec <= 0) return { runKm: 0, walkMin: 0, km: 0 };
  const cadence = steps / (sec / 60);
  if (cadence >= RUN_CADENCE) {
    const km = (steps * strideMeters(heightCm, true)) / 1000;
    return { runKm: km, walkMin: 0, km };
  }
  if (cadence >= WALK_CADENCE) {
    return { runKm: 0, walkMin: sec / 60, km: (steps * strideMeters(heightCm, false)) / 1000 };
  }
  return { runKm: 0, walkMin: 0, km: 0 };
}

export function emptySession(now: number): TrackingSession {
  return { startedAt: now, last: null, km: 0, runKm: 0, walkSec: 0, movingSec: 0, points: 0, mode: 'still', speeds: [], driveKm: 0, driveSec: 0, slowSince: null };
}

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/**
 * Smoothed activity for the latest segment. Uses the median of recent speeds,
 * and once in a vehicle stays there until you've been at on-foot speed for
 * DRIVE_EXIT_SEC, so stop-and-go traffic doesn't count as running.
 */
export function nextMode(s: TrackingSession, speed: number, at: number): MoveMode {
  const speeds = (s.speeds = [...(s.speeds ?? []), speed].slice(-SPEED_WINDOW));
  const m = median(speeds);
  if (m >= DRIVE_SPEED_MS) {
    s.slowSince = null;
    return 'drive';
  }
  if (s.mode === 'drive') {
    if (m >= DRIVE_EXIT_SPEED_MS) {
      s.slowSince = null;
      return 'drive';
    }
    s.slowSince ??= at;
    if (at - s.slowSince < DRIVE_EXIT_SEC * 1000) return 'drive';
    s.slowSince = null;
    s.speeds = speeds.slice(-1); // start fresh on foot
  }
  if (m >= RUN_SPEED_MS) return 'run';
  if (m >= WALK_SPEED_MS) return 'walk';
  return 'still';
}

/**
 * Feeds GPS fixes into the session; returns what's newly earned so the caller
 * can credit the quest. Fixes must be in time order.
 */
export function addFixes(s: TrackingSession, fixes: GeoPoint[]): Credit {
  const earned: Credit = { runKm: 0, walkMin: 0, km: 0 };
  for (const p of fixes) {
    if ((p.accuracy ?? 0) > MAX_ACCURACY_M) continue;
    if (s.last && p.t <= s.last.t) continue;
    if (s.last) {
      const seg = classifySegment(s.last, p);
      if (seg.mode === 'invalid') continue; // GPS glitch: drop this fix, keep the last good one
      const mode = (s.mode = nextMode(s, seg.sec > 0 ? (seg.km * 1000) / seg.sec : 0, p.t));
      if (mode === 'drive') {
        // In a vehicle: logged, but never credited to the quest.
        s.driveKm = (s.driveKm ?? 0) + seg.km;
        s.driveSec = (s.driveSec ?? 0) + seg.sec;
      } else if (mode === 'run') {
        s.runKm += seg.km;
        earned.runKm += seg.km;
      } else if (mode === 'walk') {
        s.walkSec += seg.sec;
        earned.walkMin += seg.sec / 60;
      }
      if (mode === 'run' || mode === 'walk') {
        s.km += seg.km;
        s.movingSec += seg.sec;
        earned.km += seg.km;
      }
    }
    s.last = p;
    s.points += 1;
  }
  return earned;
}

export function emptyDay(): DayActivity {
  return { steps: 0, walkMin: 0, runKm: 0, km: 0 };
}

export function dayActivity(d: GameData, date: DateKey): DayActivity {
  d.activity ??= {};
  return (d.activity[date] ??= emptyDay());
}

/** Keeps only the last 60 days of activity history. */
export function pruneActivity(d: GameData, today: DateKey): void {
  if (!d.activity) return;
  const cutoff = addDays(today, -60);
  for (const k of Object.keys(d.activity)) if (k < cutoff) delete d.activity[k];
}

export const paceLabel = (km: number, sec: number) => {
  if (km < 0.01) return '–';
  const secPerKm = sec / km;
  return `${Math.floor(secPerKm / 60)}:${String(Math.round(secPerKm % 60)).padStart(2, '0')} /km`;
};
