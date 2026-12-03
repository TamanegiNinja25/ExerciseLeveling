/**
 * Walking / running detection. Turns GPS points and step counts into
 * "running km" and "walking minutes", which fill the daily quest's Run (km)
 * and Walk (min) tasks. Pure functions: platform sensors live in src/tracking.ts.
 */
import { addDays } from './dates';
import type { DateKey, DayActivity, GameData, GeoPoint, TrackingSession } from './types';

/** ≥ 6.5 km/h counts as running (a slow jog still qualifies). */
export const RUN_SPEED_MS = 1.8;
/** Below 1.8 km/h you're standing around, not walking. */
export const WALK_SPEED_MS = 0.5;
/** Faster than this (~32 km/h) is a car or a GPS glitch, not you. */
export const MAX_SPEED_MS = 9;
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

export type Mode = 'run' | 'walk' | 'still' | 'invalid';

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
  return { startedAt: now, last: null, km: 0, runKm: 0, walkSec: 0, movingSec: 0, points: 0 };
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
      if (seg.mode === 'run') {
        s.runKm += seg.km;
        earned.runKm += seg.km;
      } else if (seg.mode === 'walk') {
        s.walkSec += seg.sec;
        earned.walkMin += seg.sec / 60;
      }
      if (seg.mode === 'run' || seg.mode === 'walk') {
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
