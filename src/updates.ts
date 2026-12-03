/**
 * In-app update notifier. Checks the latest GitHub Release (at most every 6
 * hours, on launch and when the app returns to the foreground), and when a
 * newer version exists it shows a banner and sends one local notification
 * per version.
 */
import Constants from 'expo-constants';
import { Linking, Platform } from 'react-native';
import { isNewer, plainNotes } from './engine/version';
import type { UpdateInfo, UpdateState } from './engine/types';
import { notifyUpdate } from './notifications';
import { useGame } from './store/useGame';

export const REPO = 'TamanegiNinja25/ExerciseLeveling';
export const APP_VERSION = Constants.expoConfig?.version ?? '0.0.0';
export const CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000;

export async function fetchLatestRelease(): Promise<UpdateInfo> {
  const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
  const j = (await res.json()) as {
    tag_name: string;
    html_url: string;
    body?: string;
    published_at: string;
    assets?: { name: string; browser_download_url: string }[];
  };
  const asset = (ext: string) => j.assets?.find((a) => a.name.toLowerCase().endsWith(ext))?.browser_download_url ?? null;
  return {
    version: String(j.tag_name).replace(/^v/i, ''),
    url: j.html_url,
    apkUrl: asset('.apk'),
    ipaUrl: asset('.ipa'),
    notes: plainNotes(j.body ?? ''),
    publishedAt: j.published_at,
  };
}

/** True when a newer release is known and the user hasn't dismissed it. */
export function availableUpdate(u: UpdateState | undefined): UpdateInfo | null {
  if (!u?.latest || !isNewer(u.latest.version, APP_VERSION)) return null;
  return u.latest;
}

let inFlight: Promise<void> | null = null;

export function checkForUpdates(force = false): Promise<void> {
  if (inFlight) return inFlight;
  const { updates, setUpdates } = useGame.getState();
  if (!force && updates && Date.now() - updates.lastCheck < CHECK_INTERVAL_MS) return Promise.resolve();

  inFlight = (async () => {
    try {
      const latest = await fetchLatestRelease();
      setUpdates({ lastCheck: Date.now(), latest, error: null });
      const s = useGame.getState();
      const wantsAlerts = s.settings.updateAlerts !== false && s.settings.notifications;
      if (isNewer(latest.version, APP_VERSION) && wantsAlerts && s.updates?.notifiedVersion !== latest.version) {
        await notifyUpdate(latest.version, APP_VERSION, latest.url);
        setUpdates({ notifiedVersion: latest.version });
      }
    } catch (e) {
      setUpdates({ lastCheck: Date.now(), error: e instanceof Error ? e.message : String(e) });
    } finally {
      inFlight = null;
    }
  })();
  return inFlight;
}

/**
 * Android: opens the APK download directly. iOS can't install files from the
 * browser, so it opens the release page, which links the .ipa for AltStore /
 * Sideloadly and explains how to re-sideload.
 */
export function openUpdate(info: UpdateInfo): void {
  const target = Platform.OS === 'android' ? info.apkUrl ?? info.url : info.url;
  void Linking.openURL(target);
}

/** Platform-appropriate wording for how an update gets installed. */
export const UPDATE_HOW_TO = Platform.select({
  ios: 'Re-sideload it with AltStore or Sideloadly using the same Apple ID to keep your progress.',
  default: 'It installs over your current app and keeps your progress.',
});
export const UPDATE_ACTION = Platform.select({ ios: 'Open release', default: 'Download' });
