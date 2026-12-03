/**
 * Opt-in online leaderboard (Supabase). Players choose a public nickname; only
 * nickname, level, rank, total XP, streaks and weekly XP are shared. Writes go
 * through the `submit_score` RPC, which checks this device's secret, so only
 * this phone can update its entry. The publishable key is meant to ship in
 * apps: it can only read the board and call the two RPCs.
 */
import * as Crypto from 'expo-crypto';
import { weeklyXp } from './engine/social';
import type { GameData, Rank } from './engine/types';
import { useGame } from './store/useGame';
import { APP_VERSION } from './updates';

const SUPABASE_URL = 'https://frluvpjmtaokpiszfnnp.supabase.co';
const PUBLISHABLE_KEY = 'sb_publishable_SJbigrH0Pp8C5P-U_EMMKQ_zarM8dBm';
/** Background syncs happen at most this often; manual refreshes ignore it. */
const AUTO_SUBMIT_MS = 10 * 60 * 1000;

export interface BoardEntry {
  player_id: string;
  nickname: string;
  level: number;
  rank: Rank;
  total_xp: number;
  streak: number;
  best_streak: number;
  weekly_xp: number;
  updated_at: string;
}

export type BoardKind = 'all' | 'week';

const headers = { apikey: PUBLISHABLE_KEY, 'Content-Type': 'application/json' };

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { ...init, headers: { ...headers, ...(init?.headers ?? {}) } });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error((body && (body.message as string)) || `Leaderboard error ${res.status}`);
  return body as T;
}

export function fetchBoard(kind: BoardKind, limit = 100): Promise<BoardEntry[]> {
  const order = kind === 'week' ? 'weekly_xp.desc,total_xp.desc' : 'total_xp.desc,level.desc';
  return call<BoardEntry[]>(`leaderboard?select=player_id,nickname,level,rank,total_xp,streak,best_streak,weekly_xp,updated_at&order=${order}&limit=${limit}`);
}

export { weeklyXp };

function scorePayload(d: GameData) {
  const s = d.social!;
  return {
    p_player: s.playerId,
    p_secret: s.secret,
    p_nickname: s.nickname,
    p_level: d.level,
    p_rank: d.rank,
    p_total_xp: d.totalXp,
    p_streak: d.streak,
    p_best_streak: d.bestStreak,
    p_weekly_xp: weeklyXp(d),
    p_app_version: APP_VERSION,
  };
}

/** Creates this device's identity (once) and joins with `nickname`. */
export async function joinBoard(nickname: string): Promise<void> {
  const g = useGame.getState();
  const existing = g.social;
  const playerId = existing?.playerId || Crypto.randomUUID();
  const secret = existing?.secret || Array.from(Crypto.getRandomBytes(32), (b) => b.toString(16).padStart(2, '0')).join('');
  g.setSocial({ playerId, secret, nickname: nickname.trim() });
  try {
    await call<string>('rpc/submit_score', { method: 'POST', body: JSON.stringify(scorePayload(useGame.getState())) });
    useGame.getState().setSocial({ joined: true, lastSubmit: Date.now(), lastError: null });
  } catch (e) {
    useGame.getState().setSocial({ joined: false, lastError: e instanceof Error ? e.message : String(e) });
    throw e;
  }
}

/** Pushes the latest progress. Throttled unless `force`; silent when not joined. */
export async function syncScore(force = false): Promise<void> {
  const g = useGame.getState();
  const s = g.social;
  if (!s?.joined || !g.profile) return;
  if (!force && Date.now() - s.lastSubmit < AUTO_SUBMIT_MS) return;
  try {
    await call<string>('rpc/submit_score', { method: 'POST', body: JSON.stringify(scorePayload(g)) });
    useGame.getState().setSocial({ lastSubmit: Date.now(), lastError: null });
  } catch (e) {
    useGame.getState().setSocial({ lastError: e instanceof Error ? e.message : String(e) });
  }
}

export async function leaveBoard(): Promise<void> {
  const s = useGame.getState().social;
  if (s?.playerId && s.secret) {
    await call<boolean>('rpc/leave_leaderboard', { method: 'POST', body: JSON.stringify({ p_player: s.playerId, p_secret: s.secret }) });
  }
  useGame.getState().setSocial({ joined: false, lastError: null });
}
